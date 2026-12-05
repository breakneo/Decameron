import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { InitResponse } from '../../shared/apiTypes';
import {
  ALEXANDER_CUP_CASE,
  IDES_OF_MARCH_CASE,
  IRON_MASK_CASE,
  JOAN_OF_ARC_CASE,
  PLAYABLE_CASE_LIST,
  SEASON_ONE_CATALOG,
} from '../../shared/cases';
import {
  CHRONICLE_CARRIERS,
  resolveChronicleCarrier,
  weaveChronicleEntry,
  type ChronicleCarrierId,
} from '../../shared/chronicleWeave';
import {
  EPOCH_UTC_ISO,
  resolveDailyTrial,
  resolveRecommendedCase,
} from '../../shared/dailySchedule';
import {
  createInitialGameState,
  DOUBT,
  resolveVerdict,
} from '../../shared/gameReducer';
import {
  buildCandleBurnFx,
  FIRST_CASE_ID,
  getCandleUrgencyLevel,
  getCandleUrgencyMeta,
  getWatchInfo,
  shouldShowBriefingRules,
} from '../../shared/progression';
import { WaxSealCrest } from '../components/ClassicalEmblem';
import { EndingScreen } from '../components/EndingScreen';
import { SettingsModal } from '../components/SettingsModal';
import { WaxTapersBar } from '../components/WaxTapersBar';
import {
  buildVerdictCardFilename,
  isSameOriginLocalAsset,
  wrapEnglishLines,
} from '../utils/verdictCardCanvas';

const CJK_REGEX = /[\u4e00-\u9fff]/;
const BANNED_TECH_REGEX = /\b(AI|LLM|Model|System|Bot|Prompt|Player)\b/;

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

function extractRuleBlock(cssSource: string, selectorPattern: RegExp): string {
  const match = cssSource.match(selectorPattern);
  expect(match, `CSS rule matching ${selectorPattern} must exist`).not.toBeNull();
  return match![0];
}

function extractZIndex(cssSource: string, selectorPattern: RegExp): number {
  const block = extractRuleBlock(cssSource, selectorPattern);
  const zMatch = block.match(/z-index\s*:\s*(\d+)/);
  expect(zMatch, `z-index must exist in ${selectorPattern}`).not.toBeNull();
  return Number(zMatch![1]);
}

describe('P0-1: Sticky Topbar, Stacking Context & Viewport Alignment Guardrails', () => {
  const appSource = readRepoFile('src/client/App.tsx');
  const cssSource = readRepoFile('src/client/styles.css');
  const tourSource = readRepoFile('src/client/components/OnboardingTour.tsx');

  it('wires ResizeObserver to sync --sticky-topbar-h and mounts WaxTapersBar in sticky header', () => {
    expect(appSource).toContain('ResizeObserver');
    expect(appSource).toContain("'--sticky-topbar-h'");
    expect(appSource).toContain('ref={topbarRef}');
    expect(appSource).toContain('<WaxTapersBar');
    expect(appSource).toContain('pendingCandleFxRef');
    expect(tourSource).toContain('topGuard');
    expect(tourSource).toContain("step.id === 'candles'");
  });

  it('configures .topbar with sticky positioning, safe-area inset, opaque blur, shadow, and overflow: visible', () => {
    const appBlock = extractRuleBlock(cssSource, /^\.app\s*\{[^}]+\}/m);
    expect(appBlock).toContain('overflow-x: clip');
    expect(appBlock).not.toMatch(/overflow\s*:\s*(hidden|auto|scroll)/);

    const topbarBlock = extractRuleBlock(cssSource, /^\.topbar\s*\{[^}]+\}/m);
    expect(topbarBlock).toContain('position: sticky');
    expect(topbarBlock).toContain('top: 0');
    expect(topbarBlock).toContain('overflow: visible');
    expect(topbarBlock).toContain('env(safe-area-inset-top)');
    expect(topbarBlock).toContain('backdrop-filter:');
    expect(topbarBlock).toContain('box-shadow:');
    expect(topbarBlock).toContain('linear-gradient');

    const candlesBlock = extractRuleBlock(cssSource, /^\.candles\s*\{[^}]+\}/m);
    expect(candlesBlock).toContain('overflow: visible');
    expect(candlesBlock).not.toMatch(/overflow\s*:\s*(hidden|clip)/);
  });

  it('keeps .topbar z-index strictly above board/tabs/vignette/dock/watch-banner and strictly below drawers, cutscenes, and modals', () => {
    const topbarZ = extractZIndex(cssSource, /^\.topbar\s*\{[^}]+\}/m);
    const playZ = extractZIndex(cssSource, /^\.play\s*\{[^}]+\}/m);
    const mobileTabsZ = extractZIndex(
      cssSource,
      /\.mobile-tabs\s*\{[^}]*position:\s*sticky[^}]+\}/
    );
    const vignetteZ = extractZIndex(cssSource, /^\.stage-candle-vignette\s*\{[^}]+\}/m);
    const dockZ = extractZIndex(cssSource, /^\.dock\s*\{[^}]+\}/m);
    const watchBannerZ = extractZIndex(cssSource, /^\.watch-banner\s*\{[^}]+\}/m);

    const mobileNotesDrawerZ = extractZIndex(
      cssSource,
      /\.notes,\s*\.phase-playing \.notes\s*\{[^}]+\}/
    );
    const cineZ = extractZIndex(cssSource, /^\.cine\s*\{[^}]+\}/m);
    const cutZ = extractZIndex(cssSource, /^\.cut\s*\{[^}]+\}/m);
    const modalZ = extractZIndex(cssSource, /^\.modal\s*\{[^}]+\}/m);
    const tourZ = extractZIndex(cssSource, /^\.tour-root\s*\{[^}]+\}/m);
    const glossZ = extractZIndex(cssSource, /^\.gloss-pop\s*\{[^}]+\}/m);

    expect(topbarZ).toBeGreaterThan(playZ);
    expect(topbarZ).toBeGreaterThan(mobileTabsZ);
    expect(topbarZ).toBeGreaterThan(vignetteZ);
    expect(topbarZ).toBeGreaterThan(dockZ);
    expect(topbarZ).toBeGreaterThan(watchBannerZ);

    expect(topbarZ).toBeLessThan(mobileNotesDrawerZ);
    expect(topbarZ).toBeLessThan(cineZ);
    expect(topbarZ).toBeLessThan(cutZ);
    expect(topbarZ).toBeLessThan(modalZ);
    expect(topbarZ).toBeLessThan(tourZ);
    expect(topbarZ).toBeLessThan(glossZ);
  });

  it('aligns desktop ledger, mobile tabs, and watch banner via --sticky-topbar-h and adapts to short viewports', () => {
    const notesBlock = extractRuleBlock(cssSource, /^\.phase-playing \.notes\s*\{[^}]+\}/m);
    expect(notesBlock).toContain('var(--sticky-topbar-h');

    const mobileTabsBlock = extractRuleBlock(
      cssSource,
      /\.mobile-tabs\s*\{[^}]*position:\s*sticky[^}]+\}/
    );
    expect(mobileTabsBlock).toContain('var(--sticky-topbar-h');

    const watchBannerBlock = extractRuleBlock(cssSource, /^\.watch-banner\s*\{[^}]+\}/m);
    expect(watchBannerBlock).toContain('var(--sticky-topbar-h');

    expect(cssSource).toMatch(/@media\s*\(max-height:\s*520px\)\s*and\s*\(max-width:\s*860px\)/);
    expect(cssSource).toContain('prefers-reduced-motion: reduce');
  });
});

describe('P0-2: Night 1 Exclusive Briefing Rules Gate', () => {
  it('enables briefing rules strictly for ides-of-march and hides them on all other 9 nights', () => {
    expect(PLAYABLE_CASE_LIST).toHaveLength(10);
    expect(shouldShowBriefingRules(FIRST_CASE_ID)).toBe(true);

    const nonNight1 = PLAYABLE_CASE_LIST.filter((c) => c.id !== FIRST_CASE_ID);
    expect(nonNight1).toHaveLength(9);
    for (const c of nonNight1) {
      expect(shouldShowBriefingRules(c.id), `${c.id} must hide briefing rules`).toBe(false);
    }

    const appSource = readRepoFile('src/client/App.tsx');
    expect(appSource).toContain('const showBriefingRules = shouldShowBriefingRules(state.caseDef.id);');
    expect(appSource).toContain('{showBriefingRules && (');
  });
});

describe('P0-3: WaxTapersBar Staggered Flicker, Extinguish Feedback & Three-Tier Urgency', () => {
  it('classifies candles accurately into calm (>=6), tense (3-5), and critical (<=2)', () => {
    for (const c of [10, 9, 8, 7, 6]) {
      expect(getCandleUrgencyLevel(c, 10)).toBe('calm');
      expect(getCandleUrgencyMeta(c, 10).alertBadge).toBeUndefined();
    }
    for (const c of [5, 4, 3]) {
      expect(getCandleUrgencyLevel(c, 10)).toBe('tense');
      expect(getCandleUrgencyMeta(c, 10).alertBadge).toBeUndefined();
    }
    expect(getCandleUrgencyMeta(2, 10)).toEqual({ level: 'critical', alertBadge: 'Dawn Nears' });
    expect(getCandleUrgencyMeta(1, 10)).toEqual({ level: 'critical', alertBadge: 'Last Taper' });
    expect(getCandleUrgencyMeta(0, 10)).toEqual({ level: 'critical', alertBadge: 'Daybreak' });
  });

  it('builds burn, heavy miss, tier-1 miss, free pierce, repeat-null, and watch milestone FX accurately', () => {
    const burn1 = buildCandleBurnFx({
      beforeCandles: 10,
      afterCandles: 9,
      maxCandles: 10,
      tier: 2,
      outcome: 'hit',
    });
    expect(burn1).toMatchObject({
      kind: 'burn',
      cost: 1,
      label: '-1 Taper',
      extinguishedIndices: [9],
      heavyShock: false,
    });
    expect(burn1?.milestone).toBeUndefined();

    const miss2 = buildCandleBurnFx({
      beforeCandles: 8,
      afterCandles: 6,
      maxCandles: 10,
      tier: 3,
      outcome: 'miss',
    });
    expect(miss2).toMatchObject({
      kind: 'miss',
      cost: 2,
      label: 'Misstep · -2 Tapers',
      extinguishedIndices: [6, 7],
      heavyShock: true,
    });
    expect(miss2?.milestone).toContain('Midnight Vigil');

    const tier1Miss = buildCandleBurnFx({
      beforeCandles: 9,
      afterCandles: 8,
      maxCandles: 10,
      tier: 1,
      outcome: 'miss',
    });
    expect(tier1Miss).toMatchObject({
      kind: 'miss',
      cost: 1,
      label: 'Misstep · -1 Taper',
      extinguishedIndices: [8],
      heavyShock: false,
    });

    const freeFx = buildCandleBurnFx({
      beforeCandles: 5,
      afterCandles: 5,
      maxCandles: 10,
      tier: 3,
      outcome: 'hit',
      piercedBluff: true,
    });
    expect(freeFx).toMatchObject({
      kind: 'free',
      cost: 0,
      label: 'Excuse Pierced · 0 Tapers',
      extinguishedIndices: [],
      heavyShock: false,
    });

    expect(
      buildCandleBurnFx({
        beforeCandles: 5,
        afterCandles: 5,
        maxCandles: 10,
        tier: 2,
        outcome: 'repeat',
      })
    ).toBeNull();

    const intoFifth = buildCandleBurnFx({
      beforeCandles: 4,
      afterCandles: 2,
      maxCandles: 10,
      tier: 3,
      outcome: 'miss',
    });
    expect(intoFifth?.milestone).toContain('Final Embers');
    expect(intoFifth?.extinguishedIndices).toEqual([2, 3]);
  });

  it('renders staggered independent flame delays, three urgency classes, and snuff/spark/smoke FX', () => {
    const calmHtml = renderToStaticMarkup(
      React.createElement(WaxTapersBar, {
        candles: 8,
        maxCandles: 10,
        watchInfo: getWatchInfo(8, 10, 2),
        urgency: getCandleUrgencyMeta(8, 10),
        missCandleCost: 2,
        fx: null,
      })
    );
    expect(calmHtml).toContain('urgency-calm');
    expect(calmHtml).toContain('data-tour="candles"');
    expect(calmHtml).not.toContain('candle-alert-pill');
    const delays = [...calmHtml.matchAll(/--flame-delay:([^;"]+)/g)].map((m) => m[1]);
    expect(delays).toHaveLength(10);
    expect(new Set(delays).size).toBeGreaterThanOrEqual(8);

    const tenseHtml = renderToStaticMarkup(
      React.createElement(WaxTapersBar, {
        candles: 4,
        maxCandles: 10,
        watchInfo: getWatchInfo(4, 10, 2),
        urgency: getCandleUrgencyMeta(4, 10),
        missCandleCost: 2,
        fx: null,
      })
    );
    expect(tenseHtml).toContain('urgency-tense');
    expect(tenseHtml).not.toContain('candle-alert-pill');

    const fx = buildCandleBurnFx({
      beforeCandles: 3,
      afterCandles: 1,
      maxCandles: 10,
      tier: 3,
      outcome: 'miss',
    })!;
    const criticalHtml = renderToStaticMarkup(
      React.createElement(WaxTapersBar, {
        candles: 1,
        maxCandles: 10,
        watchInfo: getWatchInfo(1, 10, 3),
        urgency: getCandleUrgencyMeta(1, 10),
        missCandleCost: 2,
        fx: { ...fx, seq: 1 },
      })
    );
    expect(criticalHtml).toContain('urgency-critical');
    expect(criticalHtml).toContain('shake-heavy');
    expect(criticalHtml).toContain('candles-flash heavy');
    expect(criticalHtml).toContain('candle-snuff-flame');
    expect(criticalHtml).toContain('candle-spark-burst burst-l');
    expect(criticalHtml).toContain('candle-spark-burst burst-r');
    expect(criticalHtml).toContain('candle-ember');
    expect(criticalHtml).toContain('candle-smoke wisp-a');
    expect(criticalHtml).toContain('candle-smoke wisp-b');
    expect(criticalHtml).toContain('Last Taper');
    expect(criticalHtml).toContain('Misstep · -2 Tapers');
    expect((criticalHtml.match(/candle-unit extinguishing/g) ?? []).length).toBe(2);
    expect((criticalHtml.match(/candle-unit lit/g) ?? []).length).toBe(1);
  });
});

describe('P1: Western Dynamic Parchment Chronicle Weaving & Offline Verdict Card', () => {
  it('routes all 10 Season 1 cases accurately to the 4 Western historical carriers', () => {
    const expected: Record<string, ChronicleCarrierId> = {
      'ides-of-march': 'roman-papyrus',
      'alexander-cup': 'roman-papyrus',
      'knights-templar': 'medieval-vellum',
      'joan-of-arc': 'medieval-vellum',
      'princes-in-the-tower': 'medieval-vellum',
      'pazzi-conspiracy': 'renaissance-folio',
      'martin-guerre': 'renaissance-folio',
      'kirk-o-field': 'renaissance-folio',
      'christopher-marlowe': 'renaissance-folio',
      'iron-mask': 'enlightenment-dossier',
    };

    const counts: Record<ChronicleCarrierId, number> = {
      'roman-papyrus': 0,
      'medieval-vellum': 0,
      'renaissance-folio': 0,
      'enlightenment-dossier': 0,
    };

    for (const c of PLAYABLE_CASE_LIST) {
      const carrier = resolveChronicleCarrier(c);
      expect(carrier, `${c.id} carrier mismatch`).toBe(expected[c.id]);
      counts[carrier] += 1;
      expect(CHRONICLE_CARRIERS[carrier].name).toBeTruthy();
    }

    expect(counts).toEqual({
      'roman-papyrus': 2,
      'medieval-vellum': 3,
      'renaissance-folio': 4,
      'enlightenment-dossier': 1,
    });
  });

  it('weaves valid, distinct, zero-CJK, zero-tech-word chronicles across all 10 cases x 5 verdict combinations (50 total)', () => {
    let totalChecked = 0;

    for (const caseDef of PLAYABLE_CASE_LIST) {
      const base = createInitialGameState(caseDef, { initialPhase: 'playing' });
      const allTruthIds = caseDef.facts.map((f) => f.versions.find((v) => v.isTruth)!.id);
      const provenState = {
        ...base,
        candles: 4,
        turn: 6,
        usedRuleIds: caseDef.contradictions.slice(0, 7).map((r) => r.id),
        unlockedVersionIds: [...new Set([...base.unlockedVersionIds, ...allTruthIds])],
      };

      const truthChoices = Object.fromEntries(
        caseDef.facts.map((f) => [f.id, f.versions.find((v) => v.isTruth)!.id])
      );
      const officialChoices = Object.fromEntries(
        caseDef.facts.map((f) => [f.id, f.versions.find((v) => v.isOfficial)!.id])
      );
      const scapegoatFact = caseDef.facts.find((f) => f.versions.some((v) => v.scapegoat))!;
      const scapegoatVersion = scapegoatFact.versions.find((v) => v.scapegoat)!;
      const scapegoatChoices = { ...officialChoices, [scapegoatFact.id]: scapegoatVersion.id };
      const doubtChoices = Object.fromEntries(caseDef.facts.map((f) => [f.id, DOUBT]));
      const mixedChoices = {
        [caseDef.facts[0].id]: caseDef.facts[0].versions.find((v) => v.isTruth)!.id,
        [caseDef.facts[1].id]: caseDef.facts[1].versions.find((v) => v.isOfficial)!.id,
        [caseDef.facts[2].id]: DOUBT,
        [caseDef.facts[3].id]: caseDef.facts[3].versions.find((v) => v.isTruth)!.id,
      };

      const combos = [
        { name: 'all-truth', src: provenState, choices: truthChoices, expectEnding: 'truth' },
        { name: 'all-official-curved', src: provenState, choices: officialChoices, expectEnding: 'curved' },
        { name: 'scapegoat', src: provenState, choices: scapegoatChoices, expectEnding: 'scapegoat' },
        { name: 'all-doubt-sealed', src: base, choices: doubtChoices, expectEnding: 'sealed' },
        { name: 'mixed-partial', src: provenState, choices: mixedChoices, expectEnding: 'partial' },
      ] as const;

      const signatures = new Set<string>();

      for (const combo of combos) {
        const ended = resolveVerdict(combo.src, combo.choices);
        expect(ended.ending?.id, `${caseDef.id}:${combo.name}`).toBe(combo.expectEnding);

        const doc = weaveChronicleEntry(ended);
        totalChecked += 1;

        expect(doc.folioLabel.trim().length).toBeGreaterThan(5);
        expect(doc.dateline.trim().length).toBeGreaterThan(8);
        expect(doc.officeTitle.trim().length).toBeGreaterThan(5);
        expect(doc.rubricMotto.trim().length).toBeGreaterThan(3);
        expect(doc.colophon.trim().length).toBeGreaterThan(20);
        expect(doc.sealTitle.trim().length).toBeGreaterThan(3);
        expect(doc.signatureLine.trim().length).toBeGreaterThan(10);
        expect(doc.articles).toHaveLength(4);

        const joined = [
          doc.folioLabel,
          doc.dateline,
          doc.officeTitle,
          doc.rubricMotto,
          doc.colophon,
          doc.sealTitle,
          doc.sealLegend,
          doc.signatureLine,
          ...doc.articles.flatMap((a) => [a.articleHeader, a.stanceBadge, a.prose, a.cardSnippet]),
        ].join(' ');

        expect(joined, `${caseDef.id}:${combo.name} must not leak undefined/null`).not.toMatch(
          /\b(undefined|null|NaN)\b/
        );
        expect(joined, `${caseDef.id}:${combo.name} must contain zero CJK`).not.toMatch(CJK_REGEX);
        expect(joined, `${caseDef.id}:${combo.name} must contain zero banned tech terms`).not.toMatch(
          BANNED_TECH_REGEX
        );

        for (const art of doc.articles) {
          expect(art.prose.trim().length).toBeGreaterThan(25);
          expect(art.cardSnippet.trim().length).toBeGreaterThan(15);
        }

        signatures.add(doc.articles.map((a) => a.prose).join('|'));
      }

      // All 5 verdict combinations must produce distinct woven chronicles
      expect(signatures.size, `${caseDef.id} should weave 5 distinct chronicles`).toBe(5);
    }

    expect(totalChecked).toBe(50);
  });

  it('renders EndingScreen with carrier-matched Personalized Chronicle Entry, CourtOfReddit, and PNG download CTA', () => {
    const mockInit: InitResponse = {
      dayId: '2026-12-06',
      nightNumber: 1,
      dailyCaseId: IDES_OF_MARCH_CASE.id,
      masterVariant: false,
      postId: 't3_demo',
      subredditName: 'DecameronDaily',
      mode: 'local-preview',
      profile: {
        username: 'senate_clerk',
        streak: 4,
        bestStreak: 4,
        lastSolvedDayId: '2026-12-06',
        casesSolved: 4,
        truthWins: 4,
        flair: 'Royal Inquisitor',
        solvedCaseIds: [IDES_OF_MARCH_CASE.id],
      },
      stats: {
        dayId: '2026-12-06',
        caseId: IDES_OF_MARCH_CASE.id,
        totalPlays: 120,
        endings: { truth: 48, curved: 24, scapegoat: 18, partial: 18, sealed: 12 },
        perfectCount: 24,
        avgCandlesLeft: 3.8,
      },
      leaderboard: [
        {
          rank: 1,
          username: 'senate_clerk',
          flair: 'Royal Inquisitor',
          gradeCode: 'S',
          endingId: 'truth',
          candlesLeft: 4,
          score: 7480,
        },
      ],
      savedSession: null,
      todaySubmission: null,
    };

    const sampleCases = [
      { caseDef: IDES_OF_MARCH_CASE, carrierClass: 'carrier-roman-papyrus' },
      { caseDef: JOAN_OF_ARC_CASE, carrierClass: 'carrier-medieval-vellum' },
      { caseDef: IRON_MASK_CASE, carrierClass: 'carrier-enlightenment-dossier' },
      { caseDef: ALEXANDER_CUP_CASE, carrierClass: 'carrier-roman-papyrus' },
    ];

    for (const { caseDef, carrierClass } of sampleCases) {
      const s0 = createInitialGameState(caseDef, { initialPhase: 'playing' });
      const truthChoices = Object.fromEntries(
        caseDef.facts.map((f) => [f.id, f.versions.find((v) => v.isTruth)!.id])
      );
      const ended = resolveVerdict(
        {
          ...s0,
          candles: 4,
          usedRuleIds: caseDef.contradictions.slice(0, 7).map((r) => r.id),
          unlockedVersionIds: [
            ...s0.unlockedVersionIds,
            ...Object.values(truthChoices),
          ],
        },
        truthChoices
      );

      const html = renderToStaticMarkup(
        React.createElement(EndingScreen, {
          state: ended,
          initData: mockInit,
          shareCardText: 'Decameron — Night 1\nRank S',
          commentPosted: false,
          postingComment: false,
          commentNotice: null,
          onPostComment: () => {},
          onReplay: () => {},
          onHome: () => {},
          onSources: () => {},
        })
      );

      expect(html).toContain('chronicle-entry');
      expect(html).toContain(carrierClass);
      expect(html).toContain('The Court of Reddit');
      expect(html).toContain('Post Verdict to Comments');
      expect(html).toContain('Preview &amp; Share Archival Poster');
      expect(html).toContain('Replay Verdict Narration');
      expect(html).not.toMatch(CJK_REGEX);
      expect(html).not.toMatch(BANNED_TECH_REGEX);
    }
  });

  it('wraps English lines cleanly and keeps new P1 modules 100% offline with zero CJK or banned tech words', () => {
    const monoMeasure = (t: string) => t.length * 10;
    const lines = wrapEnglishLines(
      monoMeasure,
      'Brutus intercepted the warning scroll beside the litter and forced it into Faberius satchel before dawn.',
      300,
      2
    );
    expect(lines).toHaveLength(2);
    expect(lines[1].endsWith('…')).toBe(true);
    for (const l of lines) {
      expect(monoMeasure(l)).toBeLessThanOrEqual(300);
    }

    for (const rel of [
      'src/shared/chronicleWeave.ts',
      'src/client/utils/verdictCardCanvas.ts',
      'src/shared/progression.ts',
    ]) {
      const src = readRepoFile(rel);
      expect(src, `${rel} must contain zero CJK`).not.toMatch(CJK_REGEX);
      expect(src, `${rel} must not contain external URLs`).not.toMatch(/https?:\/\//);
      expect(src, `${rel} must not invoke network fetch`).not.toContain('fetch(');
      const visible = src
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '')
        .replace(/import\s+.*$/gm, '');
      expect(visible, `${rel} must contain zero banned tech terms`).not.toMatch(BANNED_TECH_REGEX);
    }
  });
});

describe('P0 Polish: Parchment Theme, Slim Slips, Settings Modal, Tier 1->2->3 Recommendation, Favicon & Ex Libris Poster', () => {
  it('slims testimony slip cards to title + badges + voice and renders full English quotes in focus-statement-bar', () => {
    const appSource = readRepoFile('src/client/App.tsx');
    const slipFnStart = appSource.indexOf('const renderSlipCard =');
    const slipFnEnd = appSource.indexOf('const notesPanel =');
    expect(slipFnStart).toBeGreaterThan(-1);
    expect(slipFnEnd).toBeGreaterThan(slipFnStart);

    const slipFn = appSource.slice(slipFnStart, slipFnEnd);
    expect(slipFn).not.toContain('slip-snippet');
    expect(slipFn).not.toContain('slip.unlockHint');
    expect(slipFn).toContain('slip.summary');
    expect(slipFn).toContain('slip-voice-btn');
    expect(slipFn).toContain('Wax-Sealed');
    expect(slipFn).toContain('Amended');

    expect(appSource).toContain('focus-statement-bar');
    expect(appSource).toContain('entry.speakerIdentity');
    expect(appSource).toContain('entry.slip.currentText');
  });

  it('consolidates audio, Night 1 guide replay, restart, and shelf navigation into SettingsModal and declutters topbar', () => {
    const appSource = readRepoFile('src/client/App.tsx');
    const topbarStart = appSource.indexOf('className={`topbar');
    const topbarEnd = appSource.indexOf('</header>', topbarStart);
    expect(topbarStart).toBeGreaterThan(-1);
    const topbarMarkup = appSource.slice(topbarStart, topbarEnd);

    expect(topbarMarkup).toContain('settings-trigger-btn');
    expect(topbarMarkup).toContain('Sources');
    expect(topbarMarkup).toContain('Draft Verdict');
    expect(topbarMarkup).not.toContain('Voice On');
    expect(topbarMarkup).not.toContain('Music On');

    const playingHtml = renderToStaticMarkup(
      React.createElement(SettingsModal, {
        open: true,
        musicMuted: false,
        voiceEnabled: true,
        canReplayGuide: true,
        inGame: true,
        caseTitle: IDES_OF_MARCH_CASE.title,
        onToggleMusic: () => {},
        onToggleVoice: () => {},
        onReplayGuide: () => {},
        onRestartVigil: () => {},
        onReturnShelf: () => {},
        onClose: () => {},
      })
    );
    expect(playingHtml).toContain('Chamber Music &amp; SFX');
    expect(playingHtml).toContain('Witness &amp; Narrator Voices');
    expect(playingHtml).toContain('Replay Chronicler’s Guide');
    expect(playingHtml).toContain('Restart Current Vigil');
    expect(playingHtml).toContain('Return to Chronicle Shelf');
    expect(playingHtml).not.toMatch(CJK_REGEX);
    expect(playingHtml).not.toMatch(BANNED_TECH_REGEX);

    const nonNight1Html = renderToStaticMarkup(
      React.createElement(SettingsModal, {
        open: true,
        musicMuted: true,
        voiceEnabled: false,
        canReplayGuide: false,
        inGame: true,
        caseTitle: JOAN_OF_ARC_CASE.title,
        onToggleMusic: () => {},
        onToggleVoice: () => {},
        onReplayGuide: () => {},
        onRestartVigil: () => {},
        onReturnShelf: () => {},
        onClose: () => {},
      })
    );
    expect(nonNight1Html).not.toContain('Replay Chronicler’s Guide');
    expect(nonNight1Html).toContain('Restart Current Vigil');
  });

  it('calibrates EPOCH_UTC_ISO to 2026-12-08 and enforces Tier 1 -> Tier 2 -> Tier 3 recommendation across all 4 progression states', () => {
    expect(EPOCH_UTC_ISO).toBe('2026-12-08T00:00:00Z');
    const launchDay = resolveDailyTrial('2026-12-08');
    expect(launchDay.nightNumber).toBe(1);
    expect(launchDay.caseId).toBe('ides-of-march');
    expect(launchDay.masterVariant).toBe(false);

    const tier1Ids = SEASON_ONE_CATALOG.filter((c) => c.difficultyTier === 1).map((c) => c.id);
    const tier2Ids = SEASON_ONE_CATALOG.filter((c) => c.difficultyTier === 2).map((c) => c.id);
    const tier3Ids = SEASON_ONE_CATALOG.filter((c) => c.difficultyTier === 3).map((c) => c.id);
    expect(tier1Ids).toHaveLength(4);
    expect(tier2Ids).toHaveLength(4);
    expect(tier3Ids).toHaveLength(2);

    const tier3Daily = {
      dayId: '2026-12-17',
      nightNumber: 10,
      caseId: 'knights-templar',
      masterVariant: false,
    };

    // Scenario 1: Fresh newcomer with uncompleted Tier 1 must never skip ahead to Tier 2/3
    const rec1 = resolveRecommendedCase([], tier3Daily);
    expect(rec1.tier).toBe(1);
    expect(rec1.stage).toBe('tier1-onboarding');
    expect(rec1.caseId).toBe('ides-of-march');
    expect(rec1.isDailyMatch).toBe(false);

    // Partial Tier 1 done -> still recommends remaining Tier 1 (preferring daily if Tier 1)
    const tier1Day2 = {
      dayId: '2026-12-09',
      nightNumber: 2,
      caseId: 'christopher-marlowe',
      masterVariant: false,
    };
    const rec1b = resolveRecommendedCase(['ides-of-march'], tier1Day2);
    expect(rec1b.tier).toBe(1);
    expect(rec1b.caseId).toBe('christopher-marlowe');
    expect(rec1b.isDailyMatch).toBe(true);

    // Scenario 2: All Tier 1 completed -> recommends uncompleted Tier 2, never skipping to Tier 3
    const rec2 = resolveRecommendedCase(tier1Ids, tier3Daily);
    expect(rec2.tier).toBe(2);
    expect(rec2.stage).toBe('tier2-progression');
    expect(rec2.caseId).toBe('princes-in-the-tower');
    expect(rec2.isDailyMatch).toBe(false);

    // Scenario 3: All Tier 1 + Tier 2 completed -> recommends uncompleted Tier 3
    const rec3 = resolveRecommendedCase([...tier1Ids, ...tier2Ids], launchDay);
    expect(rec3.tier).toBe(3);
    expect(rec3.stage).toBe('tier3-mastery');
    expect(rec3.caseId).toBe('alexander-cup');
    expect(rec3.allCompleted).toBe(false);

    // Scenario 4: All 10 dossiers completed -> serves Today's Daily Trial / Master Rematch
    const allIds = [...tier1Ids, ...tier2Ids, ...tier3Ids];
    const rec4 = resolveRecommendedCase(allIds, tier3Daily);
    expect(rec4.stage).toBe('daily-rematch');
    expect(rec4.caseId).toBe('knights-templar');
    expect(rec4.allCompleted).toBe(true);
    expect(rec4.isDailyMatch).toBe(true);
    expect(rec4.completedCount).toBe(10);
  });

  it('ships heraldic WaxSealCrest, vector favicon.svg, Illuminated Parchment palette, and strictly offline Ex Libris poster guards', () => {
    const faviconPath = path.resolve(process.cwd(), 'public/favicon.svg');
    expect(fs.existsSync(faviconPath)).toBe(true);
    const faviconSvg = fs.readFileSync(faviconPath, 'utf8');
    expect(faviconSvg).toContain('<svg');
    expect(faviconSvg).toContain('#8E1F22');
    expect(faviconSvg).toContain('#1F3A5F');

    const indexHtml = readRepoFile('index.html');
    expect(indexHtml).toContain('href="/favicon.svg"');

    const crestHtml = renderToStaticMarkup(React.createElement(WaxSealCrest, { size: 48 }));
    expect(crestHtml).toContain('<polygon');
    expect(crestHtml).toContain('#1F3A5F');
    expect(crestHtml).not.toContain('>X</text>');

    const cssSource = readRepoFile('src/client/styles.css');
    expect(cssSource).toContain('#241a15');
    expect(cssSource).toContain('#f5ecd7');
    expect(cssSource).toContain('#231a14');
    expect(cssSource).toContain('#1f3a5f');
    expect(cssSource).toContain('#b88a38');
    expect(cssSource).toContain('#8e1f22');

    // Same-origin offline asset guard for Ex Libris 9:16 poster
    expect(isSameOriginLocalAsset('/art/ides-of-march/verdict_bg.webp')).toBe(true);
    expect(isSameOriginLocalAsset('//cdn.example.com/img.webp')).toBe(false);
    expect(isSameOriginLocalAsset('https://example.com/img.webp')).toBe(false);
    expect(isSameOriginLocalAsset('')).toBe(false);

    const s0 = createInitialGameState(IDES_OF_MARCH_CASE, { initialPhase: 'playing' });
    const ended = resolveVerdict(s0, {
      A: 'a_official',
      B: 'b_official',
      C: 'c_official',
      D: 'd_official',
    });
    const doc = weaveChronicleEntry(ended);
    expect(buildVerdictCardFilename(doc)).toBe('decameron-ides-of-march-sealed-rank-c.png');
  });
});
