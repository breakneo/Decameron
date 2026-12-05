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
} from '../../shared/cases';
import {
  CHRONICLE_CARRIERS,
  resolveChronicleCarrier,
  weaveChronicleEntry,
  type ChronicleCarrierId,
} from '../../shared/chronicleWeave';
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
import { EndingScreen } from '../components/EndingScreen';
import { WaxTapersBar } from '../components/WaxTapersBar';
import { wrapEnglishLines } from '../utils/verdictCardCanvas';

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
      expect(html).toContain('Download Parchment Verdict Card (PNG)');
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
