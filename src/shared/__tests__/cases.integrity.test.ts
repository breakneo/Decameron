import { describe, it, expect } from 'vitest';
import {
  ALEXANDER_CUP_CASE,
  IDES_OF_MARCH_CASE,
  IRON_MASK_CASE,
  JOAN_OF_ARC_CASE,
  KIRK_O_FIELD_CASE,
  KNIGHTS_TEMPLAR_CASE,
  PLAYABLE_CASE_LIST,
  PRINCES_IN_THE_TOWER_CASE,
  SEASON_ONE_CATALOG,
} from '../cases';
import { AVAILABLE_BGM_URLS } from '../../client/audio/staticVoiceMap';
import {
  BANNED_TECH_WORDS_REGEX,
  countEnglishWords,
  findSameCardCascades,
  validateCaseIntegrity,
  validateCatalogQuotas,
} from '../caseValidator';
import {
  applyClash,
  buildDeterministicProposal,
  createInitialGameState,
  DOUBT,
  factStatus,
  getRulesForTier,
  hydrateGameState,
  isBluffBlocked,
  previewClash,
  resolveVerdict,
  serializeSessionSnapshot,
} from '../gameReducer';
import { ALL_CROSSTALK_POOLS, buildCrosstalk } from '../crosstalk';
import {
  CASE_CATEGORIES,
  DIFFICULTY_LADDER,
  FIRST_CASE_ID,
  getChroniclerHint,
  isOnboardingAvailable,
  resolveFlairRank,
  shouldAutoOpenTour,
  sortCategoryCases,
} from '../progression';
import { buildVerdictShareCard } from '../shareCard';
import type { CaseDefinition, DifficultyTier, GameState } from '../types';

const clash = (s: GameState, a: string, b: string): GameState =>
  applyClash(s, a, b, buildDeterministicProposal(s, a, b));

describe('Decameron 8-Gate Mathematical Integrity Suite', () => {
  it('Gate 1 & Full Report: every registered playable case passes all structural and reachability gates', () => {
    expect(PLAYABLE_CASE_LIST.length).toBeGreaterThanOrEqual(1);
    for (const caseDef of PLAYABLE_CASE_LIST) {
      const report = validateCaseIntegrity(caseDef);
      expect(report.errors, `${caseDef.id} errors: ${report.errors.join('; ')}`).toEqual([]);
      expect(report.valid).toBe(true);
      expect(report.metrics.reachableRuleIds).toHaveLength(9);
      expect(report.metrics.orphanEvidenceIds).toHaveLength(0);
      expect(report.metrics.orphanSlipIds.length).toBeLessThanOrEqual(2);
    }
  });

  it('Gate 2: Night 1 (Ides of March) bypasses bluff on Tier 1, and triggers all 3 (2+1) bluffs on Tier 2+ while finishing 4/4 truth with >= 3 wax tapers remaining', () => {
    const bluffRules = IDES_OF_MARCH_CASE.contradictions.filter((r) => Boolean(r.bluff));
    expect(bluffRules).toHaveLength(3);

    // 2+1 cross-character distribution (2 Brutus + 1 Antony)
    const speakerCounts = bluffRules.reduce<Record<string, number>>((acc, r) => {
      acc[r.speakerNpcId] = (acc[r.speakerNpcId] ?? 0) + 1;
      return acc;
    }, {});
    expect(Object.values(speakerCounts).sort()).toEqual([1, 2]);

    // Tier 1 runtime bypasses bluff -> immediate hit
    const sT1 = createInitialGameState(IDES_OF_MARCH_CASE, { initialPhase: 'playing' });
    for (const rule of bluffRules) {
      expect(isBluffBlocked(rule, sT1.npcs.find((n) => n.id === rule.speakerNpcId)!, 1)).toBe(false);
      expect(previewClash(sT1, rule.pair[0], rule.pair[1]).outcome).toBe('hit');
    }

    // Tier 2+ simulation: trigger ALL 3 bluffs in a single run, pierce for 0 candles, collect 4/4 truth with >= 3 candles left
    const tier2Case: CaseDefinition = { ...IDES_OF_MARCH_CASE, difficultyTier: 2 };
    let s = createInitialGameState(tier2Case, { initialPhase: 'playing' });

    // 1) Bluff #1: Antony a3 x ev-clasp
    s = clash(s, 'a3', 'ev-clasp');
    expect(s.cutscene?.outcome).toBe('bluff');
    expect(s.candles).toBe(9);

    // Repeating same bluff before breaking composure -> bluff_hold (anti-farming)
    expect(previewClash(s, 'a3', 'ev-clasp').outcome).toBe('bluff_hold');

    // 2) Bluff #2: Brutus b2 x ev-clasp (guard 60->50, crack 15->30)
    s = clash(s, 'b2', 'ev-clasp');
    expect(s.cutscene?.outcome).toBe('bluff');
    expect(s.candles).toBe(8);

    // 3) Bluff #3: Brutus b4 x ev-will (guard 50->40 <= 45, crack 30->45 >= 40)
    s = clash(s, 'b4', 'ev-will');
    expect(s.cutscene?.outcome).toBe('bluff');
    expect(s.bluffedRuleIds).toHaveLength(3);
    expect(s.candles).toBe(7);

    // 4) Pierce Brutus b2 x ev-clasp for 0 wax tapers -> unlocks a_truth
    s = clash(s, 'b2', 'ev-clasp');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(s.cutscene?.piercedBluff).toBe(true);
    expect(s.candles).toBe(7);
    expect(factStatus(s, 'A')).toBe('proven');

    // 5) Hit Brutus b3 x ev-scroll -> counter-accuses Antony (guard 50->20 <= 40 unlocks a4)
    s = clash(s, 'b3', 'ev-scroll');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(s.npcs.find((n) => n.id === 'antony')!.secretUnlocked).toBe(true);
    expect(s.candles).toBe(6);

    // 6) Pierce Antony a3 x ev-clasp for 0 wax tapers -> unlocks c_truth
    s = clash(s, 'a3', 'ev-clasp');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(s.cutscene?.piercedBluff).toBe(true);
    expect(s.candles).toBe(6);
    expect(factStatus(s, 'C')).toBe('proven');

    // 7) Hit Faberius f3 x b3 -> unlocks b_truth
    s = clash(s, 'f3', 'b3');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(factStatus(s, 'B')).toBe('proven');
    expect(s.candles).toBe(5);

    // 8) Hit Faberius f4 x ev-will -> unlocks d_truth
    s = clash(s, 'f4', 'ev-will');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(factStatus(s, 'D')).toBe('proven');
    expect(s.candles).toBe(4);
    expect(s.candles).toBeGreaterThanOrEqual(3);

    const end = resolveVerdict(s, {
      A: 'a_truth',
      B: 'b_truth',
      C: 'c_truth',
      D: 'd_truth',
    });
    expect(end.ending?.id).toBe('truth');
    expect(end.ending?.truthCount).toBe(4);
  });

  it('Gate 3: skipping ANY single witness makes 4/4 truth mathematically impossible', () => {
    for (const skippedNpc of IDES_OF_MARCH_CASE.npcs) {
      let s = createInitialGameState(IDES_OF_MARCH_CASE, { initialPhase: 'playing' });
      s.candles = 30;
      let moved = true;
      while (moved) {
        moved = false;
        const lockedIds = new Set(s.slips.filter((x) => x.locked).map((x) => x.id));
        for (const r of IDES_OF_MARCH_CASE.contradictions) {
          if (r.speakerNpcId === skippedNpc.id) continue;
          if (s.usedRuleIds.includes(r.id)) continue;
          if (lockedIds.has(r.pair[0]) || lockedIds.has(r.pair[1])) continue;
          if ((r.requiresRules ?? []).some((req) => !s.usedRuleIds.includes(req))) continue;
          s = clash(s, r.pair[0], r.pair[1]);
          if (s.usedRuleIds.includes(r.id)) moved = true;
        }
      }
      const provenCount = IDES_OF_MARCH_CASE.facts.filter(
        (f) => factStatus(s, f.id) === 'proven'
      ).length;
      expect(
        provenCount,
        `Skipping ${skippedNpc.id} must not allow 4/4 truth`
      ).toBeLessThan(4);
    }
  });

  it('Gate 4: all 5 endings (truth, scapegoat, curved, sealed, partial) are reachable in real play', () => {
    const base = createInitialGameState(IDES_OF_MARCH_CASE, { initialPhase: 'playing' });

    // 1. sealed (0 clashes, all official)
    const sealed = resolveVerdict(base, {
      A: 'a_official',
      B: 'b_official',
      C: 'c_official',
      D: 'd_official',
    });
    expect(sealed.ending?.id).toBe('sealed');

    // 2. scapegoat (r1 unlocks b_scapegoat)
    const sScape = clash(base, 'b3', 'ev-scroll');
    expect(sScape.unlockedVersionIds).toContain('b_scapegoat');
    const scapegoat = resolveVerdict(sScape, {
      A: 'a_official',
      B: 'b_scapegoat',
      C: 'c_official',
      D: 'd_official',
    });
    expect(scapegoat.ending?.id).toBe('scapegoat');

    // 3. curved (prove >= 2 truths, still sign official versions)
    let sCurved = clash(base, 'b2', 'ev-clasp'); // a_truth
    sCurved = clash(sCurved, 'f4', 'ev-will'); // d_truth
    const curved = resolveVerdict(sCurved, {
      A: 'a_official',
      B: 'b_official',
      C: 'c_official',
      D: 'd_official',
    });
    expect(curved.ending?.id).toBe('curved');

    // 4. partial (prove 2 truths, pick 2 truths + 2 doubts)
    const partial = resolveVerdict(sCurved, {
      A: 'a_truth',
      B: DOUBT,
      C: DOUBT,
      D: 'd_truth',
    });
    expect(partial.ending?.id).toBe('partial');

    // 5. truth + S-rank when >= 6 rules cleared with >= 2 candles
    let sTruth = clash(base, 'b3', 'ev-scroll'); // r1
    sTruth = clash(sTruth, 'f3', 'b3'); // r2 -> b_truth
    sTruth = clash(sTruth, 'b2', 'ev-clasp'); // r3 -> a_truth
    sTruth = clash(sTruth, 'b2', 'f2'); // r4
    sTruth = clash(sTruth, 'a2', 'a4'); // r7 -> c_truth (secret unlocked by r1!)
    sTruth = clash(sTruth, 'f4', 'ev-will'); // r8 -> d_truth
    expect(sTruth.usedRuleIds).toHaveLength(6);
    expect(sTruth.candles).toBe(4);
    const truth = resolveVerdict(sTruth, {
      A: 'a_truth',
      B: 'b_truth',
      C: 'c_truth',
      D: 'd_truth',
    });
    expect(truth.ending?.id).toBe('truth');
    expect(truth.ending?.gradeCode).toBe('S');
    expect(truth.ending?.coveragePct).toBe(67);
  });

  it('Gate 5: orphan slips <= 2, orphan evidences === 0, locked secret slip used in >= 1 rule', () => {
    for (const c of PLAYABLE_CASE_LIST) {
      const used = new Set(c.contradictions.flatMap((r) => r.pair));
      const orphanSlips = c.slips.filter((s) => !used.has(s.id));
      const orphanEvs = c.evidences.filter((e) => !used.has(e.id));
      const locked = c.slips.filter((s) => s.locked);

      expect(orphanSlips.length).toBeLessThanOrEqual(2);
      expect(orphanEvs.length).toBe(0);
      expect(locked.length).toBe(1);
      expect(used.has(locked[0].id)).toBe(true);
    }
  });

  it('Gate 6: Tier 3-5 mandatory same-card cascade validator blocks missing cascades and accepts valid cascades', () => {
    // Night 1 actually has a same-card cascade (r1 revises b3, r2 pairs [f3, b3] requiring r1)
    expect(findSameCardCascades(IDES_OF_MARCH_CASE).length).toBeGreaterThanOrEqual(1);

    // Strip requiresRules and promote to Tier 3 -> validator MUST fail
    const brokenTier3: CaseDefinition = structuredClone(IDES_OF_MARCH_CASE);
    brokenTier3.difficultyTier = 3;
    for (const r of brokenTier3.contradictions) {
      delete r.requiresRules;
    }
    const brokenRes = validateCaseIntegrity(brokenTier3);
    expect(brokenRes.valid).toBe(false);
    expect(
      brokenRes.errors.some((e) => e.includes('same-card revision cascade'))
    ).toBe(true);

    // Keep requiresRules at Tier 3 -> validator MUST pass
    const validTier3: CaseDefinition = structuredClone(IDES_OF_MARCH_CASE);
    validTier3.difficultyTier = 3;
    const validRes = validateCaseIntegrity(validTier3);
    expect(validRes.valid, validRes.errors.join('; ')).toBe(true);
  });

  it('Gate 7: Four Books quota (<=2 Tier 1 and <=2 Tier 2 per book) and dynamic unnumbered sorting', () => {
    expect(CASE_CATEGORIES.map((c) => c.id)).toEqual(['crown', 'state', 'magistrate', 'lore']);
    expect(validateCatalogQuotas(SEASON_ONE_CATALOG)).toEqual([]);

    const crownCases = sortCategoryCases(
      SEASON_ONE_CATALOG.filter((c) => c.category === 'crown')
    );
    expect(crownCases[0].id).toBe(FIRST_CASE_ID);
    expect(crownCases.map((c) => c.difficultyTier)).toEqual([1, 2, 3]);

    // Even if another Tier 1 Crown case has an earlier eraYear, Caesar's Last Night stays first
    const synthetic = sortCategoryCases([
      { id: 'ancient-trial', difficultyTier: 1 as DifficultyTier, eraYear: -399 },
      { id: FIRST_CASE_ID, difficultyTier: 1 as DifficultyTier, eraYear: -44 },
      { id: 'later-t2', difficultyTier: 2 as DifficultyTier, eraYear: 1483 },
    ]);
    expect(synthetic[0].id).toBe(FIRST_CASE_ID);
    expect(synthetic[1].id).toBe('ancient-trial');
    expect(synthetic[2].id).toBe('later-t2');
  });

  it('Gate 8: every testimony slip is strictly 16-26 words, crosstalk <= 8 words, and zero banned tech terms', () => {
    for (const c of PLAYABLE_CASE_LIST) {
      for (const slip of c.slips) {
        const wc = countEnglishWords(slip.originalText);
        expect(
          wc,
          `${c.id}:${slip.id} has ${wc} words (must be 16-26): ${slip.originalText}`
        ).toBeGreaterThanOrEqual(16);
        expect(
          wc,
          `${c.id}:${slip.id} has ${wc} words (must be 16-26): ${slip.originalText}`
        ).toBeLessThanOrEqual(26);
      }
    }

    for (const line of ALL_CROSSTALK_POOLS) {
      const wc = countEnglishWords(line);
      expect(wc, `Crosstalk too long (${wc} words): ${line}`).toBeLessThanOrEqual(8);
      expect(line).not.toMatch(BANNED_TECH_WORDS_REGEX);
    }

    for (const tier of [1, 2, 3, 4, 5] as DifficultyTier[]) {
      const meta = DIFFICULTY_LADDER[tier];
      expect(`${meta.title} ${meta.desc}`).not.toMatch(BANNED_TECH_WORDS_REGEX);
    }
  });

  it('UI Immersion Guard: all client UI files contain zero Chinese characters and zero banned tech words in user-facing copy', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const uiFiles = [
      'src/client/App.tsx',
      'src/client/audio/voiceEngine.ts',
      'src/client/components/HomeCover.tsx',
      'src/client/components/OpeningCinematic.tsx',
      'src/client/components/Cutscene.tsx',
      'src/client/components/VerdictDesk.tsx',
      'src/client/components/EndingScreen.tsx',
      'src/client/components/OnboardingTour.tsx',
      'src/client/components/Portrait.tsx',
      'src/client/components/GlossText.tsx',
      'src/client/components/CourtOfReddit.tsx',
      'src/client/components/WaxTapersBar.tsx',
      'src/client/components/ChronicleSourcesModal.tsx',
      'src/client/components/OnboardingModal.tsx',
      'src/client/components/ClassicalEmblem.tsx',
      'src/client/components/SettingsModal.tsx',
    ];
    for (const rel of uiFiles) {
      const content = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
      expect(content, `${rel} must not contain Chinese characters`).not.toMatch(/[\u4e00-\u9fff]/);
      // Extract JSX string literals / visible strings (excluding import paths & identifiers like AudioContext)
      const visibleText = content
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '')
        .replace(/import\s+.*$/gm, '');
      expect(
        visibleText,
        `${rel} contains banned tech term`
      ).not.toMatch(/\b(AI|LLM|Model|System|Bot|Prompt|Player)\b/);
    }
  });
});

describe('Engine Mechanics: Tier Rules, Two-Stage Hints, Crosstalk, Persistence & Share Card', () => {
  it('distinguishes Tier 1 and Tier 2-5 numeric rules accurately', () => {
    const t1 = getRulesForTier(1);
    expect(t1.allowBluff).toBe(false);
    expect(t1.missCandleCost).toBe(1);
    expect(t1.missGuardGain).toBe(6);
    expect(t1.confessAt).toBe(65);
    expect(t1.secretUnlockAt).toBe(45);

    const t2 = getRulesForTier(2);
    expect(t2.allowBluff).toBe(true);
    expect(t2.missCandleCost).toBe(2);
    expect(t2.missGuardGain).toBe(12);
    expect(t2.confessAt).toBe(75);
    expect(t2.secretUnlockAt).toBe(40);
  });

  it('provides two-step Chronicler Hint on Tier 1, single-step on Tier 2, and none on Tier 3-5', () => {
    const s1 = createInitialGameState(IDES_OF_MARCH_CASE, { initialPhase: 'playing' });
    expect(getChroniclerHint(s1)).toBeNull();
    const hint1 = getChroniclerHint({ ...s1, candles: 6 });
    expect(hint1?.level).toBe('two-step');
    expect(hint1?.directionText).toBeTruthy();
    expect(hint1?.exactText).toBeTruthy();

    const s2 = createInitialGameState({ ...IDES_OF_MARCH_CASE, difficultyTier: 2 }, { initialPhase: 'playing' });
    expect(getChroniclerHint({ ...s2, candles: 4 })).toBeNull();
    const hint2 = getChroniclerHint({ ...s2, candles: 3 });
    expect(hint2?.level).toBe('direction');
    expect(hint2?.exactText).toBeUndefined();

    const s3 = createInitialGameState({ ...IDES_OF_MARCH_CASE, difficultyTier: 3 }, { initialPhase: 'playing' });
    expect(getChroniclerHint({ ...s3, candles: 1 })).toBeNull();

    // Master variant disables hints even on Tier 1
    const sMaster = createInitialGameState(IDES_OF_MARCH_CASE, {
      initialPhase: 'playing',
      masterVariant: true,
    });
    expect(sMaster.candles).toBe(7);
    expect(getChroniclerHint({ ...sMaster, candles: 2 })).toBeNull();
  });

  it('generates angry crosstalk on counter-accusation and spoiler-free verdict share card', () => {
    const s0 = createInitialGameState(IDES_OF_MARCH_CASE, { initialPhase: 'playing' });
    const s1 = clash(s0, 'b3', 'ev-scroll');
    const talk = buildCrosstalk(s1, s1.cutscene);
    expect(talk).not.toBeNull();
    expect(talk?.npcId).toBe('antony');
    expect(talk?.tone).toBe('angry');
    expect(countEnglishWords(talk!.line)).toBeLessThanOrEqual(8);

    // Serialize & hydrate round-trip
    const snap = serializeSessionSnapshot(s1, '2026-12-04');
    const restored = hydrateGameState(IDES_OF_MARCH_CASE, snap);
    expect(restored.candles).toBe(s1.candles);
    expect(restored.usedRuleIds).toEqual(s1.usedRuleIds);
    expect(restored.npcs.find((n) => n.id === 'antony')!.secretUnlocked).toBe(true);

    // Share card must be spoiler-free (no witness names)
    const ended = resolveVerdict(s1, {
      A: 'a_official',
      B: 'b_scapegoat',
      C: 'c_official',
      D: 'd_official',
    });
    const card = buildVerdictShareCard(ended, { nightNumber: 1, streak: 3 });
    expect(card).toContain('Decameron — Night 1');
    expect(card).toContain('3-Day Streak');
    expect(card).not.toMatch(/Brutus|Antony|Faberius/i);
    expect(card).not.toMatch(BANNED_TECH_WORDS_REGEX);
  });

  it('gates onboarding exclusively to Night 1 and advances Reddit Flair ranks accurately', () => {
    expect(isOnboardingAvailable('ides-of-march')).toBe(true);
    expect(shouldAutoOpenTour('ides-of-march', false)).toBe(true);
    expect(shouldAutoOpenTour('ides-of-march', true)).toBe(false);
    expect(isOnboardingAvailable('christopher-marlowe')).toBe(false);

    expect(resolveFlairRank(0, 0, 0)).toBe('Novice Scribe');
    expect(resolveFlairRank(2, 1, 1)).toBe('Town Bailiff');
    expect(resolveFlairRank(5, 3, 2)).toBe('Royal Inquisitor');
    expect(resolveFlairRank(7, 7, 4)).toBe('Grand Chronicler');
  });
});

describe('Tier 3 Hardcore Dossiers (Nights 9-10) & Lyria BGM Assets', () => {
  it('Night 9 (alexander-cup): passes 2 same-card cascades, 2+1 worst-case 3-bluff run (>= 3 tapers left), and all 5 endings', () => {
    const cascades = findSameCardCascades(ALEXANDER_CUP_CASE);
    expect(cascades.map((c) => `${c.r1.id}->${c.r2.id}`)).toEqual([
      'r1-iollas-cup->r2-philip-tonic',
      'r6-perdiccas-secret->r8-philip-bedside',
    ]);

    const bluffRules = ALEXANDER_CUP_CASE.contradictions.filter((r) => Boolean(r.bluff));
    expect(bluffRules).toHaveLength(3);
    const speakerCounts = bluffRules.reduce<Record<string, number>>((acc, r) => {
      acc[r.speakerNpcId] = (acc[r.speakerNpcId] ?? 0) + 1;
      return acc;
    }, {});
    expect(Object.values(speakerCounts).sort()).toEqual([1, 2]);

    // Cascade rules must NOT trigger before their prerequisite revises the card
    let s = createInitialGameState(ALEXANDER_CUP_CASE, { initialPhase: 'playing' });
    expect(previewClash(s, 'f1', 'i1').outcome).toBe('miss');
    expect(previewClash(s, 'f4', 'p3').outcome).toBe('miss');

    // Trigger all 3 bluffs in a single native Tier 3 run
    s = clash(s, 'p2', 'ev-diary'); // Bluff #3 (Perdiccas) -> 9 tapers
    expect(s.cutscene?.outcome).toBe('bluff');
    s = clash(s, 'i2', 'ev-phial'); // Bluff #1 (Iollas) -> 8 tapers
    expect(s.cutscene?.outcome).toBe('bluff');
    s = clash(s, 'i3', 'ev-cup'); // Bluff #2 (Iollas) -> 7 tapers, guard 40 / crack 45
    expect(s.cutscene?.outcome).toBe('bluff');
    expect(s.bluffedRuleIds).toHaveLength(3);
    expect(s.candles).toBe(7);

    // Pierce Iollas bluffs for 0 tapers -> b_truth + a_truth
    s = clash(s, 'i2', 'ev-phial');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(s.cutscene?.piercedBluff).toBe(true);
    expect(s.candles).toBe(7);
    expect(factStatus(s, 'B')).toBe('proven');

    // Hit r1 (i1 x ev-cup) -> unlocks a_scapegoat & drops Perdiccas guard to 20 (unlocks p4!) -> 6 tapers
    s = clash(s, 'i1', 'ev-cup');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(s.unlockedVersionIds).toContain('a_scapegoat');
    expect(s.npcs.find((n) => n.id === 'perdiccas')!.secretUnlocked).toBe(true);
    expect(s.candles).toBe(6);

    // Cascade #1 now fires on revised i1 -> f1 x i1 -> a_truth -> 5 tapers
    s = clash(s, 'f1', 'i1');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(factStatus(s, 'A')).toBe('proven');
    expect(s.candles).toBe(5);

    // Pierce Perdiccas bluff for 0 tapers -> c_truth -> 5 tapers
    s = clash(s, 'p2', 'ev-diary');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(s.cutscene?.piercedBluff).toBe(true);
    expect(factStatus(s, 'C')).toBe('proven');
    expect(s.candles).toBe(5);

    // Hit r6 (p3 x p4) -> 4 tapers, then Cascade #2 (f4 x p3) -> d_truth -> 3 tapers left!
    s = clash(s, 'p3', 'p4');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(s.candles).toBe(4);
    s = clash(s, 'f4', 'p3');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(factStatus(s, 'D')).toBe('proven');
    expect(s.candles).toBe(3);
    expect(s.candles).toBeGreaterThanOrEqual(3);

    // All 5 endings verified
    const base = createInitialGameState(ALEXANDER_CUP_CASE, { initialPhase: 'playing' });
    expect(
      resolveVerdict(base, { A: 'a_official', B: 'b_official', C: 'c_official', D: 'd_official' }).ending?.id
    ).toBe('sealed');
    expect(
      resolveVerdict(s, { A: 'a_scapegoat', B: 'b_official', C: 'c_official', D: 'd_official' }).ending?.id
    ).toBe('scapegoat');
    expect(
      resolveVerdict(s, { A: 'a_official', B: 'b_official', C: 'c_official', D: 'd_official' }).ending?.id
    ).toBe('curved');
    expect(
      resolveVerdict(s, { A: 'a_truth', B: 'b_truth', C: DOUBT, D: DOUBT }).ending?.id
    ).toBe('partial');
    const truthRes = resolveVerdict(s, { A: 'a_truth', B: 'b_truth', C: 'c_truth', D: 'd_truth' });
    expect(truthRes.ending?.id).toBe('truth');
    expect(truthRes.ending?.gradeCode).toBe('S');
  });

  it('Night 10 (knights-templar): passes 2 same-card cascades, 2+1 worst-case 3-bluff run (>= 3 tapers left), and all 5 endings', () => {
    const cascades = findSameCardCascades(KNIGHTS_TEMPLAR_CASE);
    expect(cascades.map((c) => `${c.r1.id}->${c.r2.id}`)).toEqual([
      'r1-molay-chinon->r2-floyran-cellar',
      'r6-nogaret-secret->r8-floyran-september',
    ]);

    const bluffRules = KNIGHTS_TEMPLAR_CASE.contradictions.filter((r) => Boolean(r.bluff));
    expect(bluffRules).toHaveLength(3);
    const speakerCounts = bluffRules.reduce<Record<string, number>>((acc, r) => {
      acc[r.speakerNpcId] = (acc[r.speakerNpcId] ?? 0) + 1;
      return acc;
    }, {});
    expect(Object.values(speakerCounts).sort()).toEqual([1, 2]);

    // Cascade rules must NOT trigger before prerequisite revises the card
    let s = createInitialGameState(KNIGHTS_TEMPLAR_CASE, { initialPhase: 'playing' });
    expect(previewClash(s, 'e4', 'm4').outcome).toBe('miss');
    expect(previewClash(s, 'e1', 'n3').outcome).toBe('miss');

    // Trigger all 3 bluffs in a single native Tier 3 run
    s = clash(s, 'n2', 'ev-orders'); // Bluff #3 (Nogaret) -> 9 tapers
    expect(s.cutscene?.outcome).toBe('bluff');
    s = clash(s, 'm2', 'ev-manifest'); // Bluff #1 (Molay) -> 8 tapers
    expect(s.cutscene?.outcome).toBe('bluff');
    s = clash(s, 'm3', 'ev-chinon'); // Bluff #2 (Molay) -> 7 tapers, guard 40 / crack 45
    expect(s.cutscene?.outcome).toBe('bluff');
    expect(s.bluffedRuleIds).toHaveLength(3);
    expect(s.candles).toBe(7);

    // Pierce both Molay bluffs for 0 tapers -> b_truth + a_truth
    s = clash(s, 'm2', 'ev-manifest');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(s.cutscene?.piercedBluff).toBe(true);
    expect(factStatus(s, 'B')).toBe('proven');
    s = clash(s, 'm3', 'ev-chinon');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(s.cutscene?.piercedBluff).toBe(true);
    expect(factStatus(s, 'A')).toBe('proven');
    expect(s.candles).toBe(7);

    // Hit r1 (m4 x ev-chinon) -> unlocks a_scapegoat & drops Nogaret guard to 20 (unlocks n4!) -> 6 tapers
    s = clash(s, 'm4', 'ev-chinon');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(s.unlockedVersionIds).toContain('a_scapegoat');
    expect(s.npcs.find((n) => n.id === 'nogaret')!.secretUnlocked).toBe(true);
    expect(s.candles).toBe(6);

    // Cascade #1 now fires on revised m4 -> e4 x m4 -> d_truth -> 5 tapers
    s = clash(s, 'e4', 'm4');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(factStatus(s, 'D')).toBe('proven');
    expect(s.candles).toBe(5);

    // Pierce Nogaret bluff for 0 tapers -> c_truth -> 5 tapers
    s = clash(s, 'n2', 'ev-orders');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(s.cutscene?.piercedBluff).toBe(true);
    expect(factStatus(s, 'C')).toBe('proven');
    expect(s.candles).toBe(5);

    // Also verify Cascade #2 (r6 -> n3 -> r8) -> 3 tapers remaining!
    s = clash(s, 'n3', 'n4');
    expect(s.cutscene?.outcome).toBe('hit');
    s = clash(s, 'e1', 'n3');
    expect(s.cutscene?.outcome).toBe('hit');
    expect(s.candles).toBe(3);
    expect(s.candles).toBeGreaterThanOrEqual(3);

    // All 5 endings verified
    const base = createInitialGameState(KNIGHTS_TEMPLAR_CASE, { initialPhase: 'playing' });
    expect(
      resolveVerdict(base, { A: 'a_official', B: 'b_official', C: 'c_official', D: 'd_official' }).ending?.id
    ).toBe('sealed');
    expect(
      resolveVerdict(s, { A: 'a_scapegoat', B: 'b_official', C: 'c_official', D: 'd_official' }).ending?.id
    ).toBe('scapegoat');
    expect(
      resolveVerdict(s, { A: 'a_official', B: 'b_official', C: 'c_official', D: 'd_official' }).ending?.id
    ).toBe('curved');
    expect(
      resolveVerdict(s, { A: 'a_truth', B: 'b_truth', C: DOUBT, D: DOUBT }).ending?.id
    ).toBe('partial');
    const truthRes = resolveVerdict(s, { A: 'a_truth', B: 'b_truth', C: 'c_truth', D: 'd_truth' });
    expect(truthRes.ending?.id).toBe('truth');
    expect(truthRes.ending?.gradeCode).toBe('S');
  });

  it('registers all 4 physically present Lyria classical acoustic BGM tracks in AVAILABLE_BGM_URLS', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const expectedKeys = ['crown-chamber', 'state-tribunal', 'magistrate-court', 'chronicle-hall'];

    for (const key of expectedKeys) {
      const url = AVAILABLE_BGM_URLS[key];
      expect(url, `Missing AVAILABLE_BGM_URLS['${key}']`).toBe(`/audio/bgm/${key}.mp3`);
      const fullPath = path.resolve(process.cwd(), 'public', url.replace(/^\//, ''));
      expect(fs.existsSync(fullPath), `Missing BGM file: ${fullPath}`).toBe(true);
      const bytes = fs.statSync(fullPath).size;
      expect(bytes).toBeGreaterThan(150_000);
      expect(bytes).toBeLessThanOrEqual(800 * 1024);
    }

    // Ensure zero Chinese characters in Tier 3 case files
    for (const rel of ['src/shared/cases/alexanderCup.ts', 'src/shared/cases/knightsTemplar.ts']) {
      const content = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
      expect(content, `${rel} must contain zero Chinese characters`).not.toMatch(/[\u4e00-\u9fff]/);
    }
  });
});

describe('Phase 2B Tier 2 Dossiers (Nights 5-8): Full 8-Gate, 2+1 Bluff, 5-Ending & Voice Verification', () => {
  interface Tier2Playbook {
    caseDef: CaseDefinition;
    bluff1Solo: [string, string]; // W2 single bluff (stays blocked until counter-accused)
    bluff2Lead: [string, string]; // W1 first bluff
    bluff3Lead: [string, string]; // W1 second bluff (breaks W1 poise)
    counterAccuseToW2: [string, string]; // r1: unlocks b_scapegoat & breaks W2 secret + bluff
    secretOwnerId: string;
    followUpBTruth: [string, string]; // r2: unlocks b_truth
    dTruthPair: [string, string]; // r8: unlocks d_truth
    secretRulePair: [string, string]; // r7: uses locked secret slip
    extraRulePair: [string, string]; // r4: extra rule for S-rank coverage
    sourceFile: string;
  }

  const TIER2_PLAYBOOKS: Tier2Playbook[] = [
    {
      caseDef: PRINCES_IN_THE_TOWER_CASE,
      bluff1Solo: ['k3', 'ev-key'],
      bluff2Lead: ['t2', 'ev-key'],
      bluff3Lead: ['t4', 'ev-psalter'],
      counterAccuseToW2: ['t3', 'ev-warrant'],
      secretOwnerId: 'brackenbury',
      followUpBTruth: ['j3', 't3'],
      dTruthPair: ['j4', 'ev-psalter'],
      secretRulePair: ['k2', 'k4'],
      extraRulePair: ['t2', 'j2'],
      sourceFile: 'src/shared/cases/princesInTheTower.ts',
    },
    {
      caseDef: KIRK_O_FIELD_CASE,
      bluff1Solo: ['s3', 'ev-ledger'],
      bluff2Lead: ['p2', 'ev-ledger'],
      bluff3Lead: ['p4', 'ev-letter'],
      counterAccuseToW2: ['p3', 'ev-cord'],
      secretOwnerId: 'steward',
      followUpBTruth: ['n3', 'p3'],
      dTruthPair: ['n4', 'ev-letter'],
      secretRulePair: ['s2', 's4'],
      extraRulePair: ['p2', 'n2'],
      sourceFile: 'src/shared/cases/kirkOField.ts',
    },
    {
      caseDef: JOAN_OF_ARC_CASE,
      bluff1Solo: ['m3', 'ev-abjuration'],
      bluff2Lead: ['c2', 'ev-abjuration'],
      bluff3Lead: ['c4', 'ev-boltnote'],
      counterAccuseToW2: ['c3', 'ev-gownlog'],
      secretOwnerId: 'manchon',
      followUpBTruth: ['e3', 'c3'],
      dTruthPair: ['e4', 'ev-boltnote'],
      secretRulePair: ['m2', 'm4'],
      extraRulePair: ['c2', 'e2'],
      sourceFile: 'src/shared/cases/joanOfArc.ts',
    },
    {
      caseDef: IRON_MASK_CASE,
      bluff1Solo: ['d3', 'ev-journal'],
      bluff2Lead: ['sm2', 'ev-dispatch'],
      bluff3Lead: ['sm4', 'ev-journal'],
      counterAccuseToW2: ['sm3', 'ev-register'],
      secretOwnerId: 'dujunca',
      followUpBTruth: ['g3', 'sm3'],
      dTruthPair: ['g4', 'ev-dispatch'],
      secretRulePair: ['d2', 'd4'],
      extraRulePair: ['sm2', 'g2'],
      sourceFile: 'src/shared/cases/ironMask.ts',
    },
  ];

  it('registers all 4 Tier 2 cases in PLAYABLE_CASE_LIST and aligns SEASON_ONE_CATALOG metadata', () => {
    const playableIds = new Set(PLAYABLE_CASE_LIST.map((c) => c.id));
    for (const { caseDef } of TIER2_PLAYBOOKS) {
      expect(playableIds.has(caseDef.id)).toBe(true);
      const entry = SEASON_ONE_CATALOG.find((e) => e.id === caseDef.id);
      expect(entry, `${caseDef.id} missing from SEASON_ONE_CATALOG`).toBeDefined();
      expect(entry?.playable).toBe(true);
      expect(entry?.difficultyTier).toBe(2);
      expect(entry?.eraYear).toBe(caseDef.eraYear);
      expect(entry?.category).toBe(caseDef.category);
      expect(entry?.weatherTheme).toBe(caseDef.weatherTheme);
      expect(entry?.bgmTheme).toBe(caseDef.bgmTheme);
      expect(caseDef.historicalRecords.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('triggers all 3 (2+1) bluffs in a single run, pierces at 0 tapers, and finishes 4/4 truth with >= 3 tapers left for every Night 5-8 case', () => {
    const BLUNT_BLUFF_REGEX = /\b(lying|bluffing|bluff|guard too high)\b/i;

    for (const pb of TIER2_PLAYBOOKS) {
      const { caseDef } = pb;
      const bluffRules = caseDef.contradictions.filter((r) => Boolean(r.bluff));
      expect(bluffRules, `${caseDef.id} must have 3 bluff rules`).toHaveLength(3);

      const speakerCounts = bluffRules.reduce<Record<string, number>>((acc, r) => {
        acc[r.speakerNpcId] = (acc[r.speakerNpcId] ?? 0) + 1;
        return acc;
      }, {});
      expect(Object.values(speakerCounts).sort(), `${caseDef.id} must be 2+1 cross-witness bluff`).toEqual([1, 2]);

      for (const r of bluffRules) {
        const bluffCopy = `${r.bluff!.newSummary} ${r.bluff!.newText} ${r.bluff!.fallbackDialogue} ${r.bluff!.note}`;
        expect(bluffCopy, `${caseDef.id}:${r.id} bluff copy uses blunt term`).not.toMatch(BLUNT_BLUFF_REGEX);
      }

      let s = createInitialGameState(caseDef, { initialPhase: 'playing' });

      // 1) Trigger solo witness bluff -> stays guarded on immediate retry (bluff_hold)
      s = clash(s, pb.bluff1Solo[0], pb.bluff1Solo[1]);
      expect(s.cutscene?.outcome, `${caseDef.id} bluff #1`).toBe('bluff');
      expect(s.candles).toBe(9);
      expect(previewClash(s, pb.bluff1Solo[0], pb.bluff1Solo[1]).outcome).toBe('bluff_hold');

      // 2) Trigger lead witness bluff #2
      s = clash(s, pb.bluff2Lead[0], pb.bluff2Lead[1]);
      expect(s.cutscene?.outcome, `${caseDef.id} bluff #2`).toBe('bluff');
      expect(s.candles).toBe(8);

      // 3) Trigger lead witness bluff #3 (breaks lead witness poise)
      s = clash(s, pb.bluff3Lead[0], pb.bluff3Lead[1]);
      expect(s.cutscene?.outcome, `${caseDef.id} bluff #3`).toBe('bluff');
      expect(s.bluffedRuleIds).toHaveLength(3);
      expect(s.candles).toBe(7);

      // 4) Pierce lead witness bluff #2 for 0 tapers -> proves A
      s = clash(s, pb.bluff2Lead[0], pb.bluff2Lead[1]);
      expect(s.cutscene?.outcome).toBe('hit');
      expect(s.cutscene?.piercedBluff).toBe(true);
      expect(s.candles).toBe(7);
      expect(factStatus(s, 'A')).toBe('proven');

      // 5) Counter-accuse W2 -> unlocks locked secret slip & shatters W2 bluff guard
      s = clash(s, pb.counterAccuseToW2[0], pb.counterAccuseToW2[1]);
      expect(s.cutscene?.outcome).toBe('hit');
      expect(s.npcs.find((n) => n.id === pb.secretOwnerId)!.secretUnlocked).toBe(true);
      expect(s.candles).toBe(6);

      // 6) Pierce W2 bluff #1 for 0 tapers -> proves C
      s = clash(s, pb.bluff1Solo[0], pb.bluff1Solo[1]);
      expect(s.cutscene?.outcome).toBe('hit');
      expect(s.cutscene?.piercedBluff).toBe(true);
      expect(s.candles).toBe(6);
      expect(factStatus(s, 'C')).toBe('proven');

      // 7) Follow-up counter-accusation -> proves B
      s = clash(s, pb.followUpBTruth[0], pb.followUpBTruth[1]);
      expect(s.cutscene?.outcome).toBe('hit');
      expect(factStatus(s, 'B')).toBe('proven');
      expect(s.candles).toBe(5);

      // 8) Third witness relic contradiction -> proves D
      s = clash(s, pb.dTruthPair[0], pb.dTruthPair[1]);
      expect(s.cutscene?.outcome).toBe('hit');
      expect(factStatus(s, 'D')).toBe('proven');
      expect(s.candles).toBe(4);
      expect(s.candles).toBeGreaterThanOrEqual(3);

      const end = resolveVerdict(s, {
        A: 'a_truth',
        B: 'b_truth',
        C: 'c_truth',
        D: 'd_truth',
      });
      expect(end.ending?.id).toBe('truth');
      expect(end.ending?.truthCount).toBe(4);
    }
  });

  it('proves all 5 endings are genuinely reachable and skipping any single witness blocks 4/4 truth across Nights 5-8', () => {
    for (const pb of TIER2_PLAYBOOKS) {
      const { caseDef } = pb;
      const base = createInitialGameState(caseDef, { initialPhase: 'playing' });

      // 1. sealed
      const sealed = resolveVerdict(base, {
        A: 'a_official',
        B: 'b_official',
        C: 'c_official',
        D: 'd_official',
      });
      expect(sealed.ending?.id, `${caseDef.id} sealed`).toBe('sealed');

      // 2. scapegoat
      const sScape = clash(base, pb.counterAccuseToW2[0], pb.counterAccuseToW2[1]);
      expect(sScape.unlockedVersionIds).toContain('b_scapegoat');
      const scapegoat = resolveVerdict(sScape, {
        A: 'a_official',
        B: 'b_scapegoat',
        C: 'c_official',
        D: 'd_official',
      });
      expect(scapegoat.ending?.id, `${caseDef.id} scapegoat`).toBe('scapegoat');

      // 3. curved (prove >= 2 truths via non-bluff rules, sign all official)
      let sCurved = clash(base, pb.extraRulePair[0], pb.extraRulePair[1]); // a_truth
      sCurved = clash(sCurved, pb.dTruthPair[0], pb.dTruthPair[1]); // d_truth
      expect(factStatus(sCurved, 'A')).toBe('proven');
      expect(factStatus(sCurved, 'D')).toBe('proven');
      const curved = resolveVerdict(sCurved, {
        A: 'a_official',
        B: 'b_official',
        C: 'c_official',
        D: 'd_official',
      });
      expect(curved.ending?.id, `${caseDef.id} curved`).toBe('curved');

      // 4. partial
      const partial = resolveVerdict(sCurved, {
        A: 'a_truth',
        B: DOUBT,
        C: DOUBT,
        D: 'd_truth',
      });
      expect(partial.ending?.id, `${caseDef.id} partial`).toBe('partial');

      // 5. truth (Rank S with >= 6 rules & >= 2 candles)
      let sTruth = clash(base, pb.counterAccuseToW2[0], pb.counterAccuseToW2[1]); // r1 (unlocks W2 secret)
      sTruth = clash(sTruth, pb.followUpBTruth[0], pb.followUpBTruth[1]); // r2 -> b_truth
      sTruth = clash(sTruth, pb.extraRulePair[0], pb.extraRulePair[1]); // r4 -> a_truth
      sTruth = clash(sTruth, pb.secretRulePair[0], pb.secretRulePair[1]); // r7 -> c_truth
      sTruth = clash(sTruth, pb.dTruthPair[0], pb.dTruthPair[1]); // r8 -> d_truth
      sTruth = clash(sTruth, pb.bluff1Solo[0], pb.bluff1Solo[1]); // r6 -> already broken guard, hits directly
      expect(sTruth.usedRuleIds.length).toBeGreaterThanOrEqual(6);
      expect(sTruth.candles).toBeGreaterThanOrEqual(2);
      const truth = resolveVerdict(sTruth, {
        A: 'a_truth',
        B: 'b_truth',
        C: 'c_truth',
        D: 'd_truth',
      });
      expect(truth.ending?.id, `${caseDef.id} truth`).toBe('truth');
      expect(truth.ending?.gradeCode, `${caseDef.id} S rank`).toBe('S');

      // Gate 3 under actual Tier 2 rules as well
      for (const skippedNpc of caseDef.npcs) {
        let sSkip = createInitialGameState(caseDef, { initialPhase: 'playing' });
        sSkip.candles = 30;
        let moved = true;
        while (moved) {
          moved = false;
          const lockedIds = new Set(sSkip.slips.filter((x) => x.locked).map((x) => x.id));
          for (const r of caseDef.contradictions) {
            if (r.speakerNpcId === skippedNpc.id) continue;
            if (sSkip.usedRuleIds.includes(r.id)) continue;
            if (lockedIds.has(r.pair[0]) || lockedIds.has(r.pair[1])) continue;
            if ((r.requiresRules ?? []).some((req) => !sSkip.usedRuleIds.includes(req))) continue;
            const prev = previewClash(sSkip, r.pair[0], r.pair[1]).outcome;
            if (prev === 'bluff_hold') continue;
            sSkip = clash(sSkip, r.pair[0], r.pair[1]);
            moved = true;
          }
        }
        const provenCount = caseDef.facts.filter((f) => factStatus(sSkip, f.id) === 'proven').length;
        expect(
          provenCount,
          `${caseDef.id}: skipping ${skippedNpc.id} must not allow 4/4 truth`
        ).toBeLessThan(4);
      }
    }
  });

  it('keeps all 4 Tier 2 source files free of Chinese characters and registers distinct 3.8 TTS voices for all 12 witnesses', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const { pathToFileURL } = await import('node:url');
    const voiceUrl = pathToFileURL(path.resolve(process.cwd(), 'scripts/gen_voices_38.mjs')).href;
    const voiceMod = (await import(/* @vite-ignore */ voiceUrl)) as {
      ROLE_ACTING: Record<string, { voice: string; direction: string }>;
      buildVoiceJobsForCase: (
        c: CaseDefinition,
        v: Record<string, string>,
        cut: Record<string, string>
      ) => Array<{ track: string; voice: string; spoken: string }>;
    };

    const allTier2Voices = new Set<string>();
    for (const pb of TIER2_PLAYBOOKS) {
      const content = fs.readFileSync(path.resolve(process.cwd(), pb.sourceFile), 'utf8');
      expect(content, `${pb.sourceFile} must contain zero Chinese characters`).not.toMatch(/[\u4e00-\u9fff]/);

      const caseVoices = new Set<string>();
      for (const npc of pb.caseDef.npcs) {
        const acting = voiceMod.ROLE_ACTING[npc.id];
        expect(acting, `Missing ROLE_ACTING entry for ${npc.id}`).toBeDefined();
        expect(acting.direction.length).toBeGreaterThan(20);
        caseVoices.add(acting.voice);
        allTier2Voices.add(acting.voice);
      }
      expect(caseVoices.size, `${pb.caseDef.id} witnesses must have 3 distinct voices`).toBe(3);

      const jobs = voiceMod.buildVoiceJobsForCase(pb.caseDef, {}, {});
      expect(jobs.filter((j) => j.track === 'character')).toHaveLength(39);
      expect(jobs.filter((j) => j.track === 'narrator')).toHaveLength(11);
      for (const j of jobs) {
        expect(j.spoken.split(/\s+/).length).toBeGreaterThanOrEqual(5);
      }
    }
    expect(allTier2Voices.size).toBe(12);
  });
});
