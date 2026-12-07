import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { InitResponse } from '../../shared/apiTypes';
import { IDES_OF_MARCH_CASE, JOAN_OF_ARC_CASE } from '../../shared/cases';
import { resolveRecommendedCase } from '../../shared/dailySchedule';
import {
  createInitialGameState,
  serializeSessionSnapshot,
} from '../../shared/gameReducer';
import {
  executeDossierLaunch,
  executeShelfExpand,
  resolveInitialMountPlan,
  resolveSplashSurface,
} from '../App';
import { HomeCover } from '../components/HomeCover';
import { InlineSplashCard } from '../components/InlineSplashCard';
import {
  clearPendingLaunchIntent,
  consumePendingLaunchIntent,
  detectWebViewMode,
  getInitialWebViewModeSync,
  LAUNCH_INTENT_STORAGE_KEY,
  LAUNCH_INTENT_TTL_MS,
  setCommunityModeForTest,
  setDevvitClientAdapterForTest,
  subscribeWebViewMode,
  tryRequestExpandedMode,
  writePendingLaunchIntent,
} from '../services/communityClient';

const CJK_REGEX = /[\u4e00-\u9fff]/;

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

function createMemoryStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    setItem: (key: string, value: string) => {
      map.set(key, String(value));
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

function makeMockInitData(overrides?: Partial<InitResponse>): InitResponse {
  return {
    dayId: '2026-12-08',
    nightNumber: 1,
    dailyCaseId: IDES_OF_MARCH_CASE.id,
    masterVariant: false,
    postId: 't3_mock_daily',
    subredditName: 'decameron_daily_dev',
    mode: 'devvit',
    profile: {
      username: 'ChroniclerTest',
      streak: 3,
      bestStreak: 3,
      lastSolvedDayId: null,
      casesSolved: 0,
      truthWins: 0,
      solvedCaseIds: [],
      flair: 'Novice Scribe',
    },
    stats: {
      dayId: '2026-12-08',
      caseId: IDES_OF_MARCH_CASE.id,
      totalPlays: 48,
      perfectCount: 12,
      endings: { truth: 24, curved: 10, scapegoat: 6, partial: 5, sealed: 3 },
      avgCandlesLeft: 3.8,
    },
    leaderboard: [],
    savedSession: null,
    todaySubmission: null,
    ...overrides,
  };
}

afterEach(() => {
  setDevvitClientAdapterForTest(null);
  setCommunityModeForTest('local-preview');
});

describe('Devvit WebView Mode Detection & Subscription (communityClient)', () => {
  it('prioritizes @devvit/web/client getWebViewMode in Devvit mode, supports ?view= preview overrides, and defaults to standalone locally', async () => {
    // 1. Standalone local browser (no Devvit host, no query param)
    expect(getInitialWebViewModeSync('')).toBe('standalone');
    expect(await detectWebViewMode('')).toBe('standalone');

    // 2. Local preview query param overrides (?view=inline / ?view=expanded)
    expect(getInitialWebViewModeSync('?view=inline')).toBe('inline');
    expect(await detectWebViewMode('?view=inline')).toBe('inline');
    expect(getInitialWebViewModeSync('?view=expanded')).toBe('expanded');
    expect(await detectWebViewMode('?view=expanded')).toBe('expanded');

    // 3. Devvit runtime prioritizes getWebViewMode() over query params
    let currentDevvitMode: 'inline' | 'expanded' = 'inline';
    setCommunityModeForTest('devvit');
    setDevvitClientAdapterForTest({
      getWebViewMode: () => currentDevvitMode,
    });
    expect(getInitialWebViewModeSync('?view=expanded')).toBe('inline');
    expect(await detectWebViewMode('?view=expanded')).toBe('inline');

    currentDevvitMode = 'expanded';
    expect(getInitialWebViewModeSync('')).toBe('expanded');
    expect(await detectWebViewMode('')).toBe('expanded');
  });

  it('subscribes to inline <-> expanded mode transitions and cleans up listener on unsubscribe', async () => {
    let listener: ((mode: 'inline' | 'expanded') => void) | null = null;
    const addSpy = vi.fn((cb: (mode: 'inline' | 'expanded') => void) => {
      listener = cb;
    });
    const removeSpy = vi.fn((cb: (mode: 'inline' | 'expanded') => void) => {
      if (listener === cb) listener = null;
    });

    setCommunityModeForTest('devvit');
    setDevvitClientAdapterForTest({
      getWebViewMode: () => 'inline',
      addWebViewModeListener: addSpy,
      removeWebViewModeListener: removeSpy,
    });

    const received: string[] = [];
    const unsubscribe = subscribeWebViewMode((mode) => received.push(mode));

    // Allow microtask for loadDevvitClient() to attach listener
    await Promise.resolve();
    expect(addSpy).toHaveBeenCalledTimes(1);
    expect(listener).not.toBeNull();

    listener!('expanded');
    listener!('inline');
    expect(received).toEqual(['expanded', 'inline']);

    unsubscribe();
    expect(removeSpy).toHaveBeenCalledTimes(1);
    expect(listener).toBeNull();
  });

  it('calls requestExpandedMode(nativeEvent, entry ?? "game") only when Devvit is inline', async () => {
    let devvitMode: 'inline' | 'expanded' = 'inline';
    const requestSpy = vi.fn();

    setCommunityModeForTest('devvit');
    setDevvitClientAdapterForTest({
      getWebViewMode: () => devvitMode,
      requestExpandedMode: requestSpy,
    });

    const fakeEvent = { type: 'click', isTrusted: true } as unknown as MouseEvent;

    // Default entry is 'game'
    expect(await tryRequestExpandedMode(fakeEvent)).toBe(true);
    expect(requestSpy).toHaveBeenLastCalledWith(fakeEvent, 'game');

    // Explicit entry 'default' is forwarded
    expect(await tryRequestExpandedMode(fakeEvent, 'default')).toBe(true);
    expect(requestSpy).toHaveBeenLastCalledWith(fakeEvent, 'default');

    // When already expanded, does not re-request
    devvitMode = 'expanded';
    expect(await tryRequestExpandedMode(fakeEvent)).toBe(false);
    expect(requestSpy).toHaveBeenCalledTimes(2);
  });
});

describe('Inline 512px Zero-Scroll Splash Card vs Full 10-Book Shelf', () => {
  it('renders compact zero-scroll InlineSplashCard in inline mode with primary CTA, Browse All 10 Chronicles, and zero 10-book shelf markup', () => {
    expect(resolveSplashSurface('splash', 'inline')).toBe('inline');

    const freshHtml = renderToStaticMarkup(
      React.createElement(InlineSplashCard, {
        featuredCase: IDES_OF_MARCH_CASE,
        nightNumber: 1,
        subredditName: 'decameron_daily_dev',
        hasResume: false,
        isDailyMatch: true,
        totalPlays: 48,
        truthPct: 50,
        onOpenFeatured: () => {},
        onBrowseAll: () => {},
      })
    );

    const decodedFreshHtml = freshHtml.replace(/&#x27;/g, "'");
    expect(decodedFreshHtml).toContain('DECAMERON');
    expect(decodedFreshHtml).toContain('r/decameron_daily_dev');
    expect(decodedFreshHtml).toContain('Night 1');
    expect(decodedFreshHtml).toContain('Tier I');
    expect(decodedFreshHtml).toContain(IDES_OF_MARCH_CASE.title);
    expect(decodedFreshHtml).toContain(IDES_OF_MARCH_CASE.eraLine);
    expect(decodedFreshHtml).toContain('Open the Dossier');
    expect(decodedFreshHtml).toContain('Browse All 10 Chronicles');
    expect(decodedFreshHtml).toContain('data-webview-mode="inline"');
    // Must NOT render the heavy 10-book shelf
    expect(decodedFreshHtml).not.toContain('home-shelf');
    expect(decodedFreshHtml).not.toContain('home-cases-grid');
    expect(decodedFreshHtml).not.toContain('Four Books of the Decameron');
    expect(decodedFreshHtml).not.toMatch(CJK_REGEX);

    // Resumable progress switches primary CTA to Resume Vigil
    const resumeHtml = renderToStaticMarkup(
      React.createElement(InlineSplashCard, {
        featuredCase: JOAN_OF_ARC_CASE,
        nightNumber: 2,
        subredditName: 'decameron_daily_dev',
        hasResume: true,
        isDailyMatch: false,
        onOpenFeatured: () => {},
        onBrowseAll: () => {},
      })
    );
    expect(resumeHtml).toContain('Resume Vigil');
    expect(resumeHtml).toContain('Vigil in Progress');
    expect(resumeHtml).toContain('Browse All 10 Chronicles');
    expect(resumeHtml).not.toMatch(CJK_REGEX);

    // Enforce strict <= 512px zero-scroll CSS contract
    const cssSource = readRepoFile('src/client/styles.css');
    expect(cssSource).toMatch(/\.app\.webview-inline\.phase-splash\s*\{[^}]*max-height:\s*512px[^}]*overflow:\s*hidden/s);
    expect(cssSource).toMatch(/\.inline-splash\s*\{[^}]*max-height:\s*512px[^}]*overflow:\s*hidden/s);
  });

  it('preserves full 10-book HomeCover in standalone and expanded modes without regression', () => {
    expect(resolveSplashSurface('splash', 'standalone')).toBe('home');
    expect(resolveSplashSurface('splash', 'expanded')).toBe('home');
    expect(resolveSplashSurface('playing', 'inline')).toBeNull();

    const init = makeMockInitData({ mode: 'local-preview', postId: null });
    const mountPlan = resolveInitialMountPlan(init, 'standalone', null);
    expect(mountPlan.state.phase).toBe('splash');

    const rec = resolveRecommendedCase([], {
      dayId: init.dayId,
      nightNumber: init.nightNumber,
      caseId: init.dailyCaseId,
      masterVariant: false,
    });
    const html = renderToStaticMarkup(
      React.createElement(HomeCover, {
        selectedCase: IDES_OF_MARCH_CASE,
        dailyCase: IDES_OF_MARCH_CASE,
        recommended: rec,
        initData: init,
        onSelectCase: () => {},
        onBeginRecommended: () => {},
        onBeginDaily: () => {},
        onStartCase: () => {},
        onOpenSources: () => {},
        onOpenSettings: () => {},
      })
    );
    expect(html).toContain('home-shelf');
    expect(html).toContain('home-cases-grid');
    expect(html).toContain('Four Books of the Decameron');
    expect(html).toContain('Begin Vigil');
    expect(html).not.toMatch(CJK_REGEX);
  });
});

describe('One-Click Expanded Seamless Entry & Cross-Iframe Intent Recovery', () => {
  it('calls requestExpandedMode without returning early and synchronously advances state into opening (or resumes saved session)', async () => {
    const callOrder: string[] = [];
    const storage = createMemoryStorage();
    const requestSpy = vi.fn(async () => {
      callOrder.push('requestExpandedMode');
      return true;
    });

    const fakeEvent = { type: 'click', isTrusted: true } as unknown as MouseEvent;
    const init = makeMockInitData();

    // 1. Fresh dossier click from inline -> expands AND advances to opening in a single click
    const outcome = await executeDossierLaunch({
      caseId: IDES_OF_MARCH_CASE.id,
      restart: false,
      nativeEvent: fakeEvent,
      currentMode: 'inline',
      initData: init,
      writeIntent: (intent) => {
        callOrder.push('writePendingLaunchIntent');
        return writePendingLaunchIntent(intent, { storage, now: 1_000 });
      },
      requestExpanded: requestSpy,
    });

    expect(callOrder).toEqual(['writePendingLaunchIntent', 'requestExpandedMode']);
    expect(requestSpy).toHaveBeenCalledWith(fakeEvent, 'game');
    expect(outcome.expandedRequested).toBe(true);
    expect(outcome.nextMode).toBe('expanded');
    expect(outcome.nextState.phase).toBe('opening');
    expect(outcome.nextState.caseDef.id).toBe(IDES_OF_MARCH_CASE.id);
    expect(outcome.resumed).toBe(false);
    expect(outcome.shouldPersist).toBe(true);

    // Launch intent was persisted before requestExpandedMode
    const stored = consumePendingLaunchIntent({ storage, now: 3_000 });
    expect(stored).toEqual({
      action: 'start',
      caseId: IDES_OF_MARCH_CASE.id,
      restart: false,
      ts: 1_000,
    });

    // 2. Resumable session click from inline -> expands AND hydrates in-progress gameplay directly
    const midGame = {
      ...createInitialGameState(JOAN_OF_ARC_CASE, { initialPhase: 'playing' }),
      turn: 3,
      candles: 7,
      notes: ['Notary record contradicts Cauchon'],
    };
    const initWithSave = makeMockInitData({
      savedSession: serializeSessionSnapshot(midGame, '2026-12-08'),
    });

    const resumeOutcome = await executeDossierLaunch({
      caseId: JOAN_OF_ARC_CASE.id,
      restart: false,
      nativeEvent: fakeEvent,
      currentMode: 'inline',
      initData: initWithSave,
      writeIntent: (intent) => writePendingLaunchIntent(intent, { storage, now: 5_000 }),
      requestExpanded: requestSpy,
    });

    expect(resumeOutcome.expandedRequested).toBe(true);
    expect(resumeOutcome.nextMode).toBe('expanded');
    expect(resumeOutcome.resumed).toBe(true);
    expect(resumeOutcome.nextState.phase).toBe('playing');
    expect(resumeOutcome.nextState.turn).toBe(3);
    expect(resumeOutcome.nextState.candles).toBe(7);

    // Guard against regression back to early `if (expanded) return;`
    const appSource = readRepoFile('src/client/App.tsx');
    expect(appSource).not.toContain('if (expanded) return;');
  });

  it('expands to full 10-book Chronicle Shelf when clicking Browse All 10 Chronicles', async () => {
    const storage = createMemoryStorage();
    const requestSpy = vi.fn(async () => true);
    const fakeEvent = { type: 'click', isTrusted: true } as unknown as MouseEvent;

    const outcome = await executeShelfExpand({
      caseId: IDES_OF_MARCH_CASE.id,
      nativeEvent: fakeEvent,
      writeIntent: (intent) => writePendingLaunchIntent(intent, { storage, now: 10_000 }),
      requestExpanded: requestSpy,
    });

    expect(requestSpy).toHaveBeenCalledWith(fakeEvent, 'game');
    expect(outcome.expandedRequested).toBe(true);
    expect(outcome.nextMode).toBe('expanded');
    expect(outcome.phase).toBe('splash');
    expect(resolveSplashSurface(outcome.phase, outcome.nextMode)).toBe('home');

    const stored = consumePendingLaunchIntent({ storage, now: 12_000 });
    expect(stored).toEqual({
      action: 'shelf',
      caseId: IDES_OF_MARCH_CASE.id,
      restart: false,
      ts: 10_000,
    });
  });

  it('recovers and consumes sessionStorage launch intent across iframe reloads in expanded mode and ignores expired intents', () => {
    const storage = createMemoryStorage();
    const init = makeMockInitData();

    // 1. Cross-iframe start intent -> auto-enters opening and consumes storage key
    writePendingLaunchIntent(
      { action: 'start', caseId: JOAN_OF_ARC_CASE.id, restart: false },
      { storage, now: 20_000 }
    );
    const consumedStart = consumePendingLaunchIntent({ storage, now: 24_000 });
    expect(consumedStart?.action).toBe('start');
    expect(storage.getItem(LAUNCH_INTENT_STORAGE_KEY)).toBeNull();
    // Single-consumption check
    expect(consumePendingLaunchIntent({ storage, now: 24_500 })).toBeNull();

    const startPlan = resolveInitialMountPlan(init, 'expanded', consumedStart);
    expect(startPlan.selectedCaseId).toBe(JOAN_OF_ARC_CASE.id);
    expect(startPlan.state.caseDef.id).toBe(JOAN_OF_ARC_CASE.id);
    expect(startPlan.state.phase).toBe('opening');
    expect(startPlan.shouldPersist).toBe(true);

    // 2. Cross-iframe shelf intent -> stays on splash so expanded mode renders full HomeCover shelf
    writePendingLaunchIntent(
      { action: 'shelf', caseId: JOAN_OF_ARC_CASE.id, restart: false },
      { storage, now: 30_000 }
    );
    const consumedShelf = consumePendingLaunchIntent({ storage, now: 35_000 });
    const shelfPlan = resolveInitialMountPlan(init, 'expanded', consumedShelf);
    expect(shelfPlan.state.phase).toBe('splash');
    expect(shelfPlan.selectedCaseId).toBe(JOAN_OF_ARC_CASE.id);
    expect(resolveSplashSurface(shelfPlan.state.phase, 'expanded')).toBe('home');

    // 3. Expired intent (> 15s TTL) is discarded
    writePendingLaunchIntent(
      { action: 'start', caseId: IDES_OF_MARCH_CASE.id, restart: false },
      { storage, now: 40_000 }
    );
    expect(
      consumePendingLaunchIntent({ storage, now: 40_000 + LAUNCH_INTENT_TTL_MS + 1 })
    ).toBeNull();

    // 4. Inline mode keeps splash even when a savedSession exists so Resume Vigil is shown
    const activePlay = createInitialGameState(JOAN_OF_ARC_CASE, { initialPhase: 'playing' });
    const initWithSave = makeMockInitData({
      savedSession: serializeSessionSnapshot(activePlay, '2026-12-08'),
    });
    const inlinePlan = resolveInitialMountPlan(initWithSave, 'inline', null);
    expect(inlinePlan.state.phase).toBe('splash');
    expect(inlinePlan.activeSavedSession?.caseId).toBe(JOAN_OF_ARC_CASE.id);
    expect(resolveSplashSurface(inlinePlan.state.phase, 'inline')).toBe('inline');

    // 5. clearPendingLaunchIntent safely clears storage on goHome / exit protection
    writePendingLaunchIntent(
      { action: 'start', caseId: IDES_OF_MARCH_CASE.id, restart: false },
      { storage, now: 50_000 }
    );
    clearPendingLaunchIntent(storage);
    expect(storage.getItem(LAUNCH_INTENT_STORAGE_KEY)).toBeNull();
  });
});
