import { Hono } from 'hono';
import type {
  DailySubmissionRecord,
  InitResponse,
  PostCommentRequest,
  PostCommentResponse,
  SaveStateRequest,
  SubmitVerdictRequest,
  SubmitVerdictResponse,
} from '../shared/apiTypes';
import { getCaseById } from '../shared/cases';
import { getUtcDayId, resolveDailyTrial } from '../shared/dailySchedule';
import type { EndingId, FlairRank } from '../shared/types';
import {
  loadDailyLeaderboard,
  loadDailyStats,
  loadUserDay,
  loadUserProfile,
  REDIS_KEYS,
  recordVerdictAtomic,
  saveUserDay,
  type RedisLike,
} from './storage';

export interface CustomPostStylesLike {
  backgroundColor?: string;
  backgroundColorDark?: string;
  heightPixels?: number;
  supportsChromeless?: boolean;
}

export interface RedditLike {
  getCurrentUsername(): Promise<string | undefined>;
  submitCustomPost(opts: {
    subredditName: string;
    title: string;
    entry?: string;
    postData?: Record<string, string | number | boolean>;
    textFallback?: { text: string };
    styles?: CustomPostStylesLike;
  }): Promise<{ id: string; url?: string; permalink?: string }>;
  submitComment(opts: {
    id: string;
    text: string;
    runAs?: 'USER' | 'APP';
  }): Promise<{ id: string; permalink?: string }>;
  setUserFlair(opts: {
    subredditName: string;
    username: string;
    text: string;
    backgroundColor?: string;
    textColor?: 'light' | 'dark';
  }): Promise<void>;
}

export interface ServerContextLike {
  postId?: string;
  subredditName?: string;
  postData?: Record<string, unknown>;
}

export interface ServerDependencies {
  redis: RedisLike;
  reddit: RedditLike;
  getContext: () => ServerContextLike;
  now?: () => Date;
}

const VALID_ENDINGS = new Set<EndingId>(['truth', 'curved', 'scapegoat', 'sealed', 'partial']);
const VALID_GRADES = new Set(['S', 'A', 'B', 'C']);

const FLAIR_COLORS: Record<FlairRank, { bg: string; text: 'light' | 'dark' }> = {
  'Novice Scribe': { bg: '#E6D9BE', text: 'dark' },
  'Town Bailiff': { bg: '#C69C47', text: 'dark' },
  'Royal Inquisitor': { bg: '#8B1E1E', text: 'light' },
  'Grand Chronicler': { bg: '#2B1F1B', text: 'light' },
};

function sanitizeDayId(raw?: string | null, fallbackDate?: Date): string {
  if (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  return getUtcDayId(fallbackDate ?? new Date());
}

function sanitizeCommentText(raw: string): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, 1500);
}

export function createDecameronApp(deps: ServerDependencies): Hono {
  const app = new Hono();
  const nowFn = deps.now ?? (() => new Date());

  async function resolveUsername(): Promise<string> {
    try {
      const name = await deps.reddit.getCurrentUsername();
      if (name && name.trim().length > 0) return name.trim();
    } catch {
      // Guest / logged-out context falls back to anonymous archive visitor
    }
    return 'anonymous_chronicler';
  }

  // 1) GET /api/init
  app.get('/api/init', async (c) => {
    const ctx = deps.getContext();
    const postDayId =
      typeof ctx.postData?.dayId === 'string' ? ctx.postData.dayId : undefined;
    const dayId = sanitizeDayId(c.req.query('dayId') ?? postDayId, nowFn());
    const assignment = resolveDailyTrial(dayId);
    const caseId =
      typeof ctx.postData?.caseId === 'string'
        ? ctx.postData.caseId
        : assignment.caseId;
    const nightNumber =
      typeof ctx.postData?.nightNumber === 'number'
        ? ctx.postData.nightNumber
        : assignment.nightNumber;
    const masterVariant =
      typeof ctx.postData?.masterVariant === 'boolean'
        ? ctx.postData.masterVariant
        : assignment.masterVariant;

    const username = await resolveUsername();
    const [profile, userDay, stats, leaderboard] = await Promise.all([
      loadUserProfile(deps.redis, username),
      loadUserDay(deps.redis, username, dayId),
      loadDailyStats(deps.redis, dayId, caseId),
      loadDailyLeaderboard(deps.redis, dayId, 20),
    ]);

    const payload: InitResponse = {
      dayId,
      nightNumber,
      dailyCaseId: caseId,
      masterVariant,
      postId: ctx.postId ?? null,
      subredditName: ctx.subredditName ?? 'DecameronDaily',
      profile,
      savedSession: userDay.savedSession,
      todaySubmission: userDay.submission,
      stats,
      leaderboard,
      mode: 'devvit',
    };
    return c.json(payload);
  });

  // 2) POST /api/state (breakpoint resume persistence)
  app.post('/api/state', async (c) => {
    const body = await c.req.json<SaveStateRequest>().catch(() => null);
    if (!body?.snapshot || typeof body.snapshot.caseId !== 'string') {
      return c.json({ ok: false, error: 'Invalid session snapshot payload' }, 400);
    }
    const dayId = sanitizeDayId(body.dayId, nowFn());
    const username = await resolveUsername();
    const existing = await loadUserDay(deps.redis, username, dayId);

    await saveUserDay(deps.redis, username, dayId, {
      savedSession: {
        ...body.snapshot,
        dayId,
        updatedAt: nowFn().toISOString(),
      },
      submission: existing.submission,
    });

    return c.json({ ok: true, dayId });
  });

  // 3) POST /api/submit-verdict (atomic stats + leaderboard + streak + Reddit flair)
  app.post('/api/submit-verdict', async (c) => {
    const body = await c.req.json<SubmitVerdictRequest>().catch(() => null);
    if (
      !body ||
      typeof body.caseId !== 'string' ||
      !VALID_ENDINGS.has(body.endingId) ||
      !VALID_GRADES.has(body.gradeCode)
    ) {
      return c.json({ ok: false, error: 'Invalid verdict submission payload' }, 400);
    }

    const dayId = sanitizeDayId(body.dayId, nowFn());
    const username = await resolveUsername();
    const submission: DailySubmissionRecord = {
      dayId,
      caseId: body.caseId,
      endingId: body.endingId,
      gradeCode: body.gradeCode,
      truthCount: Math.max(0, Math.min(4, Math.round(body.truthCount ?? 0))),
      rulesCleared: Math.max(0, Math.min(9, Math.round(body.rulesCleared ?? 0))),
      totalRules: Math.max(1, Math.min(12, Math.round(body.totalRules ?? 9))),
      candlesLeft: Math.max(0, Math.min(10, Math.round(body.candlesLeft ?? 0))),
      turns: Math.max(0, Math.min(50, Math.round(body.turns ?? 0))),
      score: Math.max(0, Math.min(20000, Math.round(body.score ?? 0))),
      submittedAt: nowFn().toISOString(),
      verdictChoices: body.verdictChoices ?? {},
    };

    const result = await recordVerdictAtomic(deps.redis, username, submission);

    // Attempt automatic Reddit User Flair grant when eligible
    let flairUpdated = false;
    const ctx = deps.getContext();
    if (
      !result.alreadySubmitted &&
      ctx.subredditName &&
      username !== 'anonymous_chronicler'
    ) {
      try {
        const style = FLAIR_COLORS[result.profile.flair];
        await deps.reddit.setUserFlair({
          subredditName: ctx.subredditName,
          username,
          text: result.profile.flair,
          backgroundColor: style.bg,
          textColor: style.text,
        });
        flairUpdated = true;
      } catch {
        // Non-fatal if app lacks flair permissions on a test subreddit
        flairUpdated = false;
      }
    }

    const [stats, leaderboard] = await Promise.all([
      loadDailyStats(deps.redis, dayId, submission.caseId),
      loadDailyLeaderboard(deps.redis, dayId, 20),
    ]);

    const response: SubmitVerdictResponse = {
      alreadySubmitted: result.alreadySubmitted,
      submission: result.submission,
      profile: result.profile,
      stats,
      leaderboard,
      flairUpdated,
    };
    return c.json(response);
  });

  // 4) POST /api/post-comment (Wordle-style spoiler-free comment report)
  app.post('/api/post-comment', async (c) => {
    const body = await c.req.json<PostCommentRequest>().catch(() => null);
    if (!body?.commentText || typeof body.commentText !== 'string') {
      return c.json<PostCommentResponse>(
        { ok: false, message: 'Verdict report text is required.' },
        400
      );
    }

    const text = sanitizeCommentText(body.commentText);
    if (text.length < 16) {
      return c.json<PostCommentResponse>(
        { ok: false, message: 'Verdict report text is too short.' },
        400
      );
    }

    const ctx = deps.getContext();
    if (!ctx.postId) {
      return c.json<PostCommentResponse>(
        { ok: false, message: 'No active Reddit post found for this verdict.' },
        400
      );
    }

    const dayId = sanitizeDayId(body.dayId, nowFn());
    const username = await resolveUsername();
    const userDay = await loadUserDay(deps.redis, username, dayId);
    if (userDay.submission?.commentPosted) {
      return c.json<PostCommentResponse>({
        ok: true,
        message: 'Your verdict report has already been posted to today’s thread.',
      });
    }

    try {
      const comment = await deps.reddit.submitComment({
        id: ctx.postId,
        text,
        runAs: 'USER',
      });

      if (userDay.submission) {
        await saveUserDay(deps.redis, username, dayId, {
          ...userDay,
          submission: { ...userDay.submission, commentPosted: true },
        });
      }

      return c.json<PostCommentResponse>({
        ok: true,
        commentId: comment.id,
        permalink: comment.permalink,
        message: 'Verdict sealed in the thread comments.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to post comment';
      return c.json<PostCommentResponse>({ ok: false, message: msg }, 500);
    }
  });

  // 5) GET /api/leaderboard
  app.get('/api/leaderboard', async (c) => {
    const dayId = sanitizeDayId(c.req.query('dayId'), nowFn());
    const assignment = resolveDailyTrial(dayId);
    const caseId = c.req.query('caseId') ?? assignment.caseId;
    const [stats, leaderboard] = await Promise.all([
      loadDailyStats(deps.redis, dayId, caseId),
      loadDailyLeaderboard(deps.redis, dayId, 20),
    ]);
    return c.json({ dayId, caseId, stats, leaderboard });
  });

  // Shared helper for creating today's Daily Trial Interactive Post
  async function publishDailyPost(options?: { force?: boolean; dayId?: string }) {
    const ctx = deps.getContext();
    const subredditName = ctx.subredditName ?? 'DecameronDaily';
    const dayId = sanitizeDayId(options?.dayId, nowFn());
    const assignment = resolveDailyTrial(dayId);
    const caseDef = getCaseById(assignment.caseId);

    if (!options?.force) {
      const existing = await deps.redis.get(REDIS_KEYS.dayPost(dayId));
      if (existing) {
        const parsed = JSON.parse(existing) as { postId: string; url?: string };
        return { created: false, dayId, assignment, postId: parsed.postId, url: parsed.url };
      }
    }

    const titlePrefix = assignment.masterVariant
      ? `Decameron Master Trial · Night ${assignment.nightNumber}`
      : `Decameron · Night ${assignment.nightNumber}`;
    const postTitle = `${titlePrefix}: ${caseDef.title} (${caseDef.eraLine})`;

    const splashDescription = `${caseDef.eraLine} · ${caseDef.locationLine}. Cross-examine three sworn witnesses before ten wax tapers burn out.`;
    const post = await deps.reddit.submitCustomPost({
      subredditName,
      title: postTitle,
      entry: 'default',
      styles: {
        backgroundColor: '#241A15FF',
        backgroundColorDark: '#1A120EFF',
        heightPixels: 512,
      },
      postData: {
        dayId,
        caseId: caseDef.id,
        nightNumber: assignment.nightNumber,
        masterVariant: assignment.masterVariant,
        splashAppDisplayName: 'Decameron',
        splashHeading: postTitle,
        splashDescription,
        splashButtonLabel: 'Open the Dossier',
        splashBackgroundUri: `/art/${caseDef.id}/cover.webp`,
      },
      textFallback: {
        text: `${postTitle} — Open this interactive trial on Reddit to cross-examine three historical witnesses before ten wax tapers burn out.`,
      },
    });

    const canonicalUrl =
      post.url && post.url.startsWith('http')
        ? post.url
        : post.permalink
          ? `https://www.reddit.com${post.permalink}`
          : `https://www.reddit.com/r/${subredditName}/comments/${post.id.replace(/^t3_/, '')}/`;

    await deps.redis.set(
      REDIS_KEYS.dayPost(dayId),
      JSON.stringify({
        postId: post.id,
        url: canonicalUrl,
        caseId: caseDef.id,
        nightNumber: assignment.nightNumber,
        createdAt: nowFn().toISOString(),
      })
    );

    console.log(
      `[Decameron] Published daily post dayId=${dayId} subreddit=r/${subredditName} postId=${post.id} url=${canonicalUrl} title="${postTitle}"`
    );

    return { created: true, dayId, assignment, postId: post.id, url: canonicalUrl };
  }

  // 6) Daily Scheduler endpoint (mounted on both official /internal/* and /api/internal/* paths)
  type DailySchedulerPayload = { force?: boolean; dayId?: string };

  app.post('/internal/scheduler/daily-post', async (c) => {
    const body = await c.req
      .json<DailySchedulerPayload>()
      .catch((): DailySchedulerPayload => ({}));
    const res = await publishDailyPost({
      force: Boolean(body.force),
      dayId: body.dayId,
    });
    return c.json({ ok: true, ...res });
  });

  app.post('/api/internal/scheduler/daily-post', async (c) => {
    const body = await c.req
      .json<DailySchedulerPayload>()
      .catch((): DailySchedulerPayload => ({}));
    const res = await publishDailyPost({
      force: Boolean(body.force),
      dayId: body.dayId,
    });
    return c.json({ ok: true, ...res });
  });

  // 7) Subreddit Mod Menu: "Create Today's Decameron Trial"
  const handleModMenuPost = async () => {
    const res = await publishDailyPost({ force: true });
    return {
      navigateTo: res.url,
      showToast: `Published Decameron Night ${res.assignment.nightNumber} (${res.dayId})!`,
    };
  };

  app.post('/internal/menu/daily-post', async (c) => {
    const uiResp = await handleModMenuPost();
    return c.json(uiResp);
  });

  app.post('/api/internal/menu/daily-post', async (c) => {
    const uiResp = await handleModMenuPost();
    return c.json(uiResp);
  });

  // 8) App Install & Upgrade triggers (idempotent daily post guarantee)
  app.post('/internal/on-app-install', async (c) => {
    try {
      const res = await publishDailyPost({ force: false });
      console.log(
        `[Decameron] onAppInstall complete created=${res.created} postId=${res.postId} url=${res.url ?? ''}`
      );
      return c.json({ ok: true, ...res });
    } catch (err) {
      console.error('[Decameron] onAppInstall failed:', err);
      const msg = err instanceof Error ? err.message : String(err);
      return c.json({ ok: false, error: msg }, 500);
    }
  });

  app.post('/internal/on-app-upgrade', async (c) => {
    try {
      const res = await publishDailyPost({ force: false });
      console.log(
        `[Decameron] onAppUpgrade complete created=${res.created} postId=${res.postId} url=${res.url ?? ''}`
      );
      return c.json({ ok: true, ...res });
    } catch (err) {
      console.error('[Decameron] onAppUpgrade failed:', err);
      const msg = err instanceof Error ? err.message : String(err);
      return c.json({ ok: false, error: msg }, 500);
    }
  });

  // Healthcheck
  app.get('/api/health', (c) => c.json({ ok: true, service: 'decameron-daily' }));

  return app;
}
