import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { InitResponse } from '../../shared/apiTypes';
import {
  IDES_OF_MARCH_CASE,
  JOAN_OF_ARC_CASE,
  PAZZI_CONSPIRACY_CASE,
  PLAYABLE_CASE_LIST,
} from '../../shared/cases';
import { resolveRecommendedCase } from '../../shared/dailySchedule';
import {
  applyClash,
  createInitialGameState,
  getRulesForTier,
  hydrateGameState,
  previewClash,
  resolveVerdict,
  serializeSessionSnapshot,
} from '../../shared/gameReducer';
import {
  resolveConfrontActionMeta,
  resolveWitnessStatusBadge,
  syncInitDataSavedSession,
} from '../App';
import { EndingScreen, formatRemainingContradictionsTip } from '../components/EndingScreen';
import { hasResumableSessionForCase, HomeCover } from '../components/HomeCover';
import { buildVerdictShareCard } from '../../shared/shareCard';

const CJK_REGEX = /[\u4e00-\u9fff]/;

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

function makeMockInitData(overrides?: Partial<InitResponse>): InitResponse {
  return {
    dayId: '2026-12-08',
    nightNumber: 1,
    dailyCaseId: IDES_OF_MARCH_CASE.id,
    masterVariant: false,
    postId: null,
    subredditName: 'DecameronDaily',
    mode: 'local-preview',
    profile: {
      username: 'ChroniclerTest',
      streak: 2,
      bestStreak: 2,
      lastSolvedDayId: null,
      casesSolved: 0,
      truthWins: 0,
      solvedCaseIds: [],
      flair: 'Novice Scribe',
    },
    stats: {
      dayId: '2026-12-08',
      caseId: IDES_OF_MARCH_CASE.id,
      totalPlays: 0,
      perfectCount: 0,
      endings: { truth: 0, curved: 0, scapegoat: 0, partial: 0, sealed: 0 },
      avgCandlesLeft: 0,
    },
    leaderboard: [],
    savedSession: null,
    todaySubmission: null,
    ...overrides,
  };
}

describe('Deep QA Fix P0-1: In-Memory savedSession Sync & Resume Vigil / Resume Dossier', () => {
  it('syncs savedSession into initData across briefing/playing/verdict and clears it on ended', () => {
    const init = makeMockInitData();
    const caseDef = IDES_OF_MARCH_CASE;
    const rule = caseDef.contradictions[0];

    const playing = createInitialGameState(caseDef, { initialPhase: 'playing' });
    const afterClash = applyClash(playing, rule.pair[0], rule.pair[1]);

    // Syncing mid-trial playing state populates initData.savedSession immediately
    const syncedPlaying = syncInitDataSavedSession(init, afterClash);
    expect(syncedPlaying?.savedSession).not.toBeNull();
    expect(syncedPlaying?.savedSession?.caseId).toBe(caseDef.id);
    expect(syncedPlaying?.savedSession?.phase).toBe('playing');
    expect(syncedPlaying?.savedSession?.turn).toBe(afterClash.turn);
    expect(syncedPlaying?.savedSession?.candles).toBe(afterClash.candles);
    expect(syncedPlaying?.savedSession?.usedRuleIds).toEqual(afterClash.usedRuleIds);
    expect(syncedPlaying?.savedSession?.notes).toEqual(afterClash.notes);

    // Hydrating back from in-memory savedSession restores 100% of trial state
    const hydrated = hydrateGameState(caseDef, syncedPlaying!.savedSession!);
    expect(hydrated.turn).toBe(afterClash.turn);
    expect(hydrated.candles).toBe(afterClash.candles);
    expect(hydrated.usedRuleIds).toEqual(afterClash.usedRuleIds);
    expect(hydrated.notes).toEqual(afterClash.notes);
    expect(hydrated.slips.map((s) => s.version)).toEqual(afterClash.slips.map((s) => s.version));

    // Splash phase leaves existing savedSession untouched
    const afterSplash = syncInitDataSavedSession(syncedPlaying, {
      ...afterClash,
      phase: 'splash',
    });
    expect(afterSplash?.savedSession).toEqual(syncedPlaying?.savedSession);

    // Sealing verdict into ended clears savedSession to null
    const officialChoices = Object.fromEntries(
      caseDef.facts.map((f) => [f.id, f.versions.find((v) => v.isOfficial)!.id])
    );
    const ended = resolveVerdict(afterClash, officialChoices);
    const syncedEnded = syncInitDataSavedSession(syncedPlaying, ended);
    expect(syncedEnded?.savedSession).toBeNull();
  });

  it('shows Resume Vigil + Fresh Vigil on recommended card and Resume Dossier + Fresh Vigil on non-recommended shelf cases', () => {
    const rec = resolveRecommendedCase([], {
      dayId: '2026-12-08',
      nightNumber: 1,
      caseId: IDES_OF_MARCH_CASE.id,
      masterVariant: false,
    });

    // 1. In-progress recommended case
    const recState = createInitialGameState(IDES_OF_MARCH_CASE, { initialPhase: 'playing' });
    const recSnapshot = serializeSessionSnapshot({ ...recState, turn: 2, candles: 8 }, '2026-12-08');
    const recInit = makeMockInitData({ savedSession: recSnapshot });

    expect(hasResumableSessionForCase(recInit.savedSession, IDES_OF_MARCH_CASE.id)).toBe(true);
    expect(hasResumableSessionForCase(recInit.savedSession, JOAN_OF_ARC_CASE.id)).toBe(false);

    const recHtml = renderToStaticMarkup(
      React.createElement(HomeCover, {
        selectedCase: IDES_OF_MARCH_CASE,
        dailyCase: IDES_OF_MARCH_CASE,
        recommended: rec,
        initData: recInit,
        onSelectCase: () => {},
        onBeginRecommended: () => {},
        onBeginDaily: () => {},
        onStartCase: () => {},
        onOpenSources: () => {},
        onOpenSettings: () => {},
      })
    );
    expect(recHtml).toContain('Resume Vigil');
    expect(recHtml).toContain('Fresh Vigil');

    // 2. In-progress non-recommended case selected on shelf
    const otherState = createInitialGameState(JOAN_OF_ARC_CASE, { initialPhase: 'playing' });
    const otherSnapshot = serializeSessionSnapshot(
      { ...otherState, turn: 3, candles: 7 },
      '2026-12-08'
    );
    const otherInit = makeMockInitData({ savedSession: otherSnapshot });

    const otherHtml = renderToStaticMarkup(
      React.createElement(HomeCover, {
        selectedCase: JOAN_OF_ARC_CASE,
        dailyCase: IDES_OF_MARCH_CASE,
        recommended: rec,
        initData: otherInit,
        onSelectCase: () => {},
        onBeginRecommended: () => {},
        onBeginDaily: () => {},
        onStartCase: () => {},
        onOpenSources: () => {},
        onOpenSettings: () => {},
      })
    );
    expect(otherHtml).toContain(`Resume Dossier · ${JOAN_OF_ARC_CASE.title}`);
    expect(otherHtml).toContain('Fresh Vigil');
    expect(otherHtml).not.toContain(`Open Dossier · ${JOAN_OF_ARC_CASE.title}`);

    // 3. Ended session must not offer Resume
    const endedSnapshot = serializeSessionSnapshot(
      { ...otherState, phase: 'ended' },
      '2026-12-08'
    );
    expect(hasResumableSessionForCase(endedSnapshot, JOAN_OF_ARC_CASE.id)).toBe(false);

    // 4. App.tsx must forward restart param to startDossier instead of hardcoding true
    const appSource = readRepoFile('src/client/App.tsx');
    expect(appSource).toContain(
      'onStartCase={(e, cid, restart) => void startDossier(e, cid, Boolean(restart))}'
    );
    expect(appSource).not.toContain('onStartCase={(e, cid) => void startDossier(e, cid, true)}');
  });
});

describe('Deep QA Fix P1-1: Confront Cost Preview Matches gameReducer Billing', () => {
  it('returns Press Again + 0 Tapers ONLY for bluff-piercing hits, and 1 Taper (never 0) for repeats', () => {
    // Pick a Tier 2/3 case with a bluff rule
    const bluffCase = PLAYABLE_CASE_LIST.find(
      (c) => (c.difficultyTier ?? 1) >= 2 && c.contradictions.some((r) => Boolean(r.bluff))
    )!;
    const bluffRule = bluffCase.contradictions.find(
      (r) => Boolean(r.bluff) && (r.requiresRules ?? []).length === 0
    )!;
    const tierRules = getRulesForTier(bluffCase.difficultyTier);

    const base = createInitialGameState(bluffCase, { initialPhase: 'playing' });
    // Ensure witness guard is high enough to trigger initial bluff
    const highGuardState = {
      ...base,
      npcs: base.npcs.map((n) =>
        n.id === bluffRule.speakerNpcId ? { ...n, guard: 75, crack: 0 } : n
      ),
    };

    const initialPreview = previewClash(highGuardState, bluffRule.pair[0], bluffRule.pair[1]);
    expect(initialPreview.outcome).toBe('bluff');
    const initialMeta = resolveConfrontActionMeta(highGuardState, initialPreview, tierRules);
    expect(initialMeta.buttonLabel).toBe('Confront');
    expect(initialMeta.costLabel).toBe('1 Taper · Miss 2');
    expect(initialMeta.isFreeBluffPierce).toBe(false);

    // Apply bluff -> rule enters bluffedRuleIds
    const afterBluff = applyClash(highGuardState, bluffRule.pair[0], bluffRule.pair[1]);
    expect(afterBluff.bluffedRuleIds).toContain(bluffRule.id);

    // Lower speaker composure so re-confronting pierces the bluff for 0 tapers
    const readyToPierce = {
      ...afterBluff,
      npcs: afterBluff.npcs.map((n) =>
        n.id === bluffRule.speakerNpcId ? { ...n, guard: 20 } : n
      ),
    };
    const piercePreview = previewClash(readyToPierce, bluffRule.pair[0], bluffRule.pair[1]);
    expect(piercePreview.outcome).toBe('hit');
    const pierceMeta = resolveConfrontActionMeta(readyToPierce, piercePreview, tierRules);
    expect(pierceMeta.buttonLabel).toBe('Press Again');
    expect(pierceMeta.costLabel).toBe('0 Tapers');
    expect(pierceMeta.isFreeBluffPierce).toBe(true);

    // Verify engine actually charges 0 tapers on bluff pierce
    const candlesBeforePierce = readyToPierce.candles;
    const afterPierce = applyClash(readyToPierce, bluffRule.pair[0], bluffRule.pair[1]);
    expect(afterPierce.candles).toBe(candlesBeforePierce);
    expect(afterPierce.usedRuleIds).toContain(bluffRule.id);

    // Now re-selecting the already examined pair produces outcome === 'repeat' and costs 1 taper
    const repeatPreview = previewClash(afterPierce, bluffRule.pair[0], bluffRule.pair[1]);
    expect(repeatPreview.outcome).toBe('repeat');
    const repeatMeta = resolveConfrontActionMeta(afterPierce, repeatPreview, tierRules);
    expect(repeatMeta.buttonLabel).toBe('Confront');
    expect(repeatMeta.costLabel).toBe('1 Taper · Already Examined');
    expect(repeatMeta.costLabel).not.toContain('0 Tapers');
    expect(repeatMeta.isFreeBluffPierce).toBe(false);
    expect(repeatMeta.isRepeat).toBe(true);

    // Verify engine actually charges 1 taper on repeat
    const candlesBeforeRepeat = afterPierce.candles;
    const afterRepeat = applyClash(afterPierce, bluffRule.pair[0], bluffRule.pair[1]);
    expect(afterRepeat.candles).toBe(candlesBeforeRepeat - 1);

    // Tier 1 standard preview shows concise 1 Taper
    const t1Rules = getRulesForTier(1);
    const t1State = createInitialGameState(IDES_OF_MARCH_CASE, { initialPhase: 'playing' });
    const t1Rule = IDES_OF_MARCH_CASE.contradictions[0];
    const t1Preview = previewClash(t1State, t1Rule.pair[0], t1Rule.pair[1]);
    const t1Meta = resolveConfrontActionMeta(t1State, t1Preview, t1Rules);
    expect(t1Meta.buttonLabel).toBe('Confront');
    expect(t1Meta.costLabel).toBe('1 Taper');

    // Verify PC floating hint and mobile inline pill share confrontMeta.costLabel
    const appSource = readRepoFile('src/client/App.tsx');
    expect(appSource).not.toContain("preview?.outcome === 'repeat' ? 'Press Again'");
    expect(appSource).not.toContain("preview?.outcome === 'repeat'\n                      ? '0 Tapers'");
    expect((appSource.match(/\{confrontMeta\.costLabel\}/g) ?? []).length).toBe(2);
  });
});

describe('Deep QA Fix P1-2: ChronicleSourcesModal Escape Key Support', () => {
  it('registers and cleans up a window keydown Escape listener', () => {
    const modalSource = readRepoFile('src/client/components/ChronicleSourcesModal.tsx');
    expect(modalSource).toContain('useEffect');
    expect(modalSource).toContain("if (e.key === 'Escape') onClose()");
    expect(modalSource).toContain("window.addEventListener('keydown', onKeyDown)");
    expect(modalSource).toContain("window.removeEventListener('keydown', onKeyDown)");
  });
});

describe('Deep QA Fix P2-1: Singular/Plural Grammar in Ending Coverage Tip', () => {
  it('formats singular and plural remaining contradictions accurately', () => {
    expect(formatRemainingContradictionsTip(6, 7)).toBe(
      '1 side contradiction remains unexposed. Clear all 7/7 to earn Rank S · Complete Chronicle.'
    );
    expect(formatRemainingContradictionsTip(6, 8)).toBe(
      '2 side contradictions remain unexposed. Clear all 8/8 to earn Rank S · Complete Chronicle.'
    );
    expect(formatRemainingContradictionsTip(5, 6)).toBe(
      'You uncovered all core truths, yet 1 hidden contradiction remains. Expose 6+ to earn Rank S · Iron Quill.'
    );
    expect(formatRemainingContradictionsTip(4, 7)).toBe(
      'You uncovered all core truths, yet 3 hidden contradictions remain. Expose 6+ to earn Rank S · Iron Quill.'
    );
    expect(formatRemainingContradictionsTip(7, 7)).toBeNull();

    // Verify EndingScreen renders singular grammar when exactly 1 side contradiction remains
    const caseDef = PAZZI_CONSPIRACY_CASE;
    const base = createInitialGameState(caseDef, { initialPhase: 'playing' });
    const allTruthChoices = Object.fromEntries(
      caseDef.facts.map((f) => [f.id, f.versions.find((v) => v.isTruth)!.id])
    );
    const totalRules = caseDef.contradictions.length;
    const almostAllRules = caseDef.contradictions.slice(0, totalRules - 1).map((r) => r.id);
    const ended = resolveVerdict(
      {
        ...base,
        candles: 4,
        usedRuleIds: almostAllRules,
        unlockedVersionIds: Object.values(allTruthChoices),
      },
      allTruthChoices
    );
    const html = renderToStaticMarkup(
      React.createElement(EndingScreen, {
        state: ended,
        initData: null,
        shareCardText: buildVerdictShareCard(ended),
        commentPosted: false,
        postingComment: false,
        commentNotice: null,
        onPostComment: () => {},
        onReplay: () => {},
        onHome: () => {},
        onSources: () => {},
      })
    );
    expect(html).toContain('1 side contradiction remains unexposed.');
    expect(html).not.toContain('1 side contradictions remain');
    expect(html).not.toMatch(CJK_REGEX);
  });
});

describe('Deep QA Fix P2-2 & P2-3: Contrast Polish & Locked-Silent Witness Badge', () => {
  it('flags witnesses with guard >= lockAt (and not confessed) as Silent with warning badge styling', () => {
    const tier2Rules = getRulesForTier(2);

    const silentBadge = resolveWitnessStatusBadge(
      { guard: tier2Rules.lockAt, confessed: false, mood: 'guarded' },
      tier2Rules.lockAt
    );
    expect(silentBadge.kind).toBe('locked-silent');
    expect(silentBadge.label).toBe('Silent');
    expect(silentBadge.className).toContain('locked-silent');
    expect(silentBadge.title).toContain('Composure locked');
    expect(silentBadge.title).not.toMatch(CJK_REGEX);

    // Confessed takes precedence over locked-silent
    const confessedBadge = resolveWitnessStatusBadge(
      { guard: 95, confessed: true, mood: 'broken' },
      tier2Rules.lockAt
    );
    expect(confessedBadge.kind).toBe('confessed');
    expect(confessedBadge.label).toBe('Confessed');

    // Below lockAt falls back to standard mood label
    const guardedBadge = resolveWitnessStatusBadge(
      { guard: tier2Rules.lockAt - 1, confessed: false, mood: 'guarded' },
      tier2Rules.lockAt
    );
    expect(guardedBadge.kind).toBe('mood');
    expect(guardedBadge.label).toBe('Guarded');
  });

  it('enforces high-contrast .ending-stamp, deep .cut-name bottom gradient, and .mood-tag.locked-silent styles', () => {
    const cssSource = readRepoFile('src/client/styles.css');
    expect(cssSource).toMatch(/\.ending-stamp\s*\{[^}]*radial-gradient[^}]*backdrop-filter:\s*blur\(2px\)/s);
    expect(cssSource).toMatch(/\.ending-stamp span\s*\{[^}]*color:\s*#ffd8cc[^}]*text-shadow:/s);
    expect(cssSource).toMatch(/\.cut-name\s*\{[^}]*linear-gradient\([\s\S]*?rgba\(10,\s*7,\s*5,\s*0\.94\)[^}]*text-shadow:/s);
    expect(cssSource).toMatch(/\.mood-tag\.locked-silent\s*\{/);
  });
});
