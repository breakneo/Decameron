import { describe, it, expect } from 'vitest';
import { createDecameronApp, type RedditLike } from '../app';
import type { RedisLike } from '../storage';
import type { InitResponse, PostCommentResponse, SubmitVerdictResponse } from '../../shared/apiTypes';

function createMemoryRedis(): RedisLike {
  const kv = new Map<string, string>();
  const hashes = new Map<string, Record<string, string>>();
  const zsets = new Map<string, Map<string, number>>();

  return {
    async get(key) {
      return kv.get(key);
    },
    async set(key, value) {
      kv.set(key, value);
      return 'OK';
    },
    async hGetAll(key) {
      return { ...(hashes.get(key) ?? {}) };
    },
    async hSet(key, fieldValues) {
      const cur = hashes.get(key) ?? {};
      Object.assign(cur, fieldValues);
      hashes.set(key, cur);
      return Object.keys(fieldValues).length;
    },
    async hIncrBy(key, field, value) {
      const cur = hashes.get(key) ?? {};
      const next = (Number(cur[field] ?? 0) || 0) + value;
      cur[field] = String(next);
      hashes.set(key, cur);
      return next;
    },
    async zAdd(key, ...members) {
      const set = zsets.get(key) ?? new Map<string, number>();
      for (const m of members) set.set(m.member, m.score);
      zsets.set(key, set);
      return members.length;
    },
    async zRange(key, start, stop, options) {
      const set = zsets.get(key) ?? new Map<string, number>();
      const entries = [...set.entries()].map(([member, score]) => ({ member, score }));
      entries.sort((a, b) => (options?.reverse ? b.score - a.score : a.score - b.score));
      const end = stop < 0 ? entries.length : stop + 1;
      return entries.slice(start, end);
    },
  };
}

describe('Decameron Hono Server API Suite', () => {
  it('handles /api/init, /api/state, /api/submit-verdict (with streak & flair), /api/leaderboard, /api/post-comment, and daily scheduler', async () => {
    const redis = createMemoryRedis();
    const flairCalls: Array<{ username: string; text: string }> = [];
    const comments: Array<{ id: string; text: string }> = [];
    const createdPosts: Array<{
      title: string;
      subredditName: string;
      styles?: { backgroundColor?: string; backgroundColorDark?: string; heightPixels?: number };
      postData?: Record<string, string | number | boolean>;
    }> = [];

    const reddit: RedditLike = {
      async getCurrentUsername() {
        return 'MagistrateCicero';
      },
      async submitCustomPost(opts) {
        createdPosts.push({
          title: opts.title,
          subredditName: opts.subredditName,
          styles: opts.styles,
          postData: opts.postData,
        });
        return { id: `t3_post_${createdPosts.length}`, url: `https://reddit.com/r/${opts.subredditName}/comments/abc` };
      },
      async submitComment(opts) {
        comments.push({ id: opts.id, text: opts.text });
        return { id: `t1_comment_${comments.length}`, permalink: '/r/DecameronDaily/comments/abc/c1' };
      },
      async setUserFlair(opts) {
        flairCalls.push({ username: opts.username, text: opts.text });
      },
    };

    const app = createDecameronApp({
      redis,
      reddit,
      getContext: () => ({
        postId: 't3_today_post',
        subredditName: 'DecameronDaily',
        postData: { dayId: '2026-12-01', caseId: 'ides-of-march', nightNumber: 1, masterVariant: false },
      }),
      now: () => new Date('2026-12-01T12:00:00Z'),
    });

    // 1. /api/init
    const initRes = await app.request('/api/init');
    expect(initRes.status).toBe(200);
    const initData = (await initRes.json()) as InitResponse;
    expect(initData.dayId).toBe('2026-12-01');
    expect(initData.dailyCaseId).toBe('ides-of-march');
    expect(initData.profile.username).toBe('MagistrateCicero');
    expect(initData.profile.flair).toBe('Novice Scribe');
    expect(initData.stats.totalPlays).toBe(0);

    // 2. /api/state save + reload via /api/init
    const saveRes = await app.request('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dayId: '2026-12-01',
        snapshot: {
          caseId: 'ides-of-march',
          dayId: '2026-12-01',
          phase: 'playing',
          candles: 8,
          maxCandles: 10,
          turn: 2,
          npcs: [],
          slips: [],
          usedRuleIds: ['r1-brutus-scroll'],
          bluffedRuleIds: [],
          unlockedVersionIds: ['a_official', 'b_scapegoat'],
          notes: ['Test note'],
          log: [],
          verdictChoices: {},
          ending: null,
          updatedAt: '2026-12-01T12:01:00Z',
        },
      }),
    });
    expect(saveRes.status).toBe(200);

    const initRes2 = await app.request('/api/init');
    const initData2 = (await initRes2.json()) as InitResponse;
    expect(initData2.savedSession?.candles).toBe(8);
    expect(initData2.savedSession?.usedRuleIds).toEqual(['r1-brutus-scroll']);

    // 3. /api/submit-verdict (Day 1 -> streak 1, Day 2 -> streak 2 & Town Bailiff flair!)
    const submit1 = await app.request('/api/submit-verdict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dayId: '2026-12-01',
        caseId: 'ides-of-march',
        endingId: 'truth',
        gradeCode: 'S',
        truthCount: 4,
        rulesCleared: 7,
        totalRules: 9,
        candlesLeft: 4,
        turns: 7,
        score: 8260,
        verdictChoices: { A: 'a_truth', B: 'b_truth', C: 'c_truth', D: 'd_truth' },
      }),
    });
    expect(submit1.status).toBe(200);
    const subData1 = (await submit1.json()) as SubmitVerdictResponse;
    expect(subData1.alreadySubmitted).toBe(false);
    expect(subData1.profile.streak).toBe(1);
    expect(subData1.stats.totalPlays).toBe(1);
    expect(subData1.stats.endings.truth).toBe(1);
    expect(subData1.stats.perfectCount).toBe(1);
    expect(subData1.leaderboard).toHaveLength(1);
    expect(subData1.leaderboard[0].username).toBe('MagistrateCicero');
    expect(flairCalls).toHaveLength(1);

    // Duplicate submission on same day must be idempotent (no double-counting!)
    const submitDup = await app.request('/api/submit-verdict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dayId: '2026-12-01',
        caseId: 'ides-of-march',
        endingId: 'sealed',
        gradeCode: 'C',
        truthCount: 0,
        rulesCleared: 0,
        totalRules: 9,
        candlesLeft: 0,
        turns: 10,
        score: 1000,
        verdictChoices: {},
      }),
    });
    const subDupData = (await submitDup.json()) as SubmitVerdictResponse;
    expect(subDupData.alreadySubmitted).toBe(true);
    expect(subDupData.stats.totalPlays).toBe(1);

    // Next consecutive day -> streak becomes 2 and Flair promotes to Town Bailiff!
    const submitDay2 = await app.request('/api/submit-verdict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dayId: '2026-12-02',
        caseId: 'ides-of-march',
        endingId: 'truth',
        gradeCode: 'S',
        truthCount: 4,
        rulesCleared: 6,
        totalRules: 9,
        candlesLeft: 3,
        turns: 7,
        score: 8000,
        verdictChoices: { A: 'a_truth', B: 'b_truth', C: 'c_truth', D: 'd_truth' },
      }),
    });
    const subData2 = (await submitDay2.json()) as SubmitVerdictResponse;
    expect(subData2.profile.streak).toBe(2);
    expect(subData2.profile.flair).toBe('Town Bailiff');
    expect(flairCalls[1].text).toBe('Town Bailiff');

    // 4. /api/post-comment
    const commentRes = await app.request('/api/post-comment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dayId: '2026-12-01',
        caseId: 'ides-of-march',
        commentText: '📜 **Decameron — Night 1**: 🟩🟩🟩🟩 · 4/4 Truth · 4 tapers left',
      }),
    });
    expect(commentRes.status).toBe(200);
    const commentData = (await commentRes.json()) as PostCommentResponse;
    expect(commentData.ok).toBe(true);
    expect(comments).toHaveLength(1);

    // 5. /api/leaderboard
    const lbRes = await app.request('/api/leaderboard?dayId=2026-12-01');
    expect(lbRes.status).toBe(200);
    const lbData = (await lbRes.json()) as { leaderboard: Array<{ username: string }> };
    expect(lbData.leaderboard[0].username).toBe('MagistrateCicero');

    // 6. Scheduler & Mod Menu post creation (both /internal/* and /api/internal/*)
    const sched1 = await app.request('/api/internal/scheduler/daily-post', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dayId: '2026-12-01' }),
    });
    expect(sched1.status).toBe(200);
    expect(createdPosts).toHaveLength(1);
    expect(createdPosts[0].title).toContain("The Ides of March: Caesar's Last Night");
    expect(createdPosts[0].styles).toMatchObject({
      backgroundColor: '#241A15FF',
      backgroundColorDark: '#1A120EFF',
      heightPixels: 512,
    });
    expect(createdPosts[0].postData).toMatchObject({
      splashAppDisplayName: 'Decameron',
      splashButtonLabel: 'Open the Dossier',
      splashBackgroundUri: '/art/ides-of-march/cover.webp',
    });

    // Second scheduled run on same day is idempotent
    const sched2 = await app.request('/internal/scheduler/daily-post', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dayId: '2026-12-01' }),
    });
    expect(sched2.status).toBe(200);
    expect(createdPosts).toHaveLength(1);

    // Mod Menu forces creation of a fresh test post
    const menuRes = await app.request('/internal/menu/daily-post', { method: 'POST' });
    expect(menuRes.status).toBe(200);
    expect(createdPosts).toHaveLength(2);

    // onAppInstall & onAppUpgrade are idempotent when today's post already exists
    const installRes = await app.request('/internal/on-app-install', { method: 'POST' });
    expect(installRes.status).toBe(200);
    const upgradeRes = await app.request('/internal/on-app-upgrade', { method: 'POST' });
    expect(upgradeRes.status).toBe(200);
    expect(createdPosts).toHaveLength(2);
  });
});
