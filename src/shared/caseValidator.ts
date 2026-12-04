import type {
  CaseCatalogEntry,
  CaseDefinition,
  ContradictionRule,
  GameState,
} from './types';
import {
  applyClash,
  buildDeterministicProposal,
  createInitialGameState,
  resolveVerdict,
} from './gameReducer';
import {
  CASE_CATEGORIES,
  MAX_TIER1_PER_CATEGORY,
  MAX_TIER2_PER_CATEGORY,
} from './progression';

export const BANNED_TECH_WORDS_REGEX = /\b(ai|llm|model|system|bot|prompt|player)\b/i;

export function countEnglishWords(text: string): number {
  const cleaned = text
    .replace(/[“”"()—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(' ').filter(Boolean).length;
}

export function findSameCardCascades(
  caseDef: CaseDefinition
): Array<{ r1: ContradictionRule; r2: ContradictionRule }> {
  const byId = new Map(caseDef.contradictions.map((r) => [r.id, r]));
  const slipById = new Map(caseDef.slips.map((s) => [s.id, s]));
  const pairs: Array<{ r1: ContradictionRule; r2: ContradictionRule }> = [];

  for (const r2 of caseDef.contradictions) {
    for (const reqId of r2.requiresRules ?? []) {
      const r1 = byId.get(reqId);
      if (!r1 || r1.id === r2.id) continue;
      const targetSlip = slipById.get(r1.revisedSlipId);
      if (
        targetSlip &&
        r2.pair.includes(r1.revisedSlipId) &&
        r1.newText !== targetSlip.originalText
      ) {
        pairs.push({ r1, r2 });
      }
    }
  }
  return pairs;
}

export interface CaseIntegrityReport {
  valid: boolean;
  errors: string[];
  metrics: {
    reachableRuleIds: string[];
    orphanSlipIds: string[];
    orphanEvidenceIds: string[];
    sameCardCascades: Array<{ r1Id: string; r2Id: string }>;
    bluffRuleCount: number;
    minSlipWords: number;
    maxSlipWords: number;
  };
}

/**
 * Programmatic 8-Gate Case Integrity Validator
 */
export function validateCaseIntegrity(caseDef: CaseDefinition): CaseIntegrityReport {
  const errors: string[] = [];

  // Structural counts
  if (caseDef.candles !== 10) {
    errors.push(`${caseDef.id}: candles must equal 10 (got ${caseDef.candles})`);
  }
  if (caseDef.npcs.length !== 3) {
    errors.push(`${caseDef.id}: expected 3 witnesses (got ${caseDef.npcs.length})`);
  }
  if (caseDef.timeSlots.length !== 4) {
    errors.push(`${caseDef.id}: expected 4 timeSlots (got ${caseDef.timeSlots.length})`);
  }
  if (caseDef.slips.length !== 12) {
    errors.push(`${caseDef.id}: expected 12 testimony slips (got ${caseDef.slips.length})`);
  }
  if (caseDef.evidences.length !== 3) {
    errors.push(`${caseDef.id}: expected 3 relics (got ${caseDef.evidences.length})`);
  }
  if (caseDef.contradictions.length !== 9) {
    errors.push(`${caseDef.id}: expected 9 contradiction rules (got ${caseDef.contradictions.length})`);
  }
  if (caseDef.facts.length !== 4) {
    errors.push(`${caseDef.id}: expected 4 core doubts (got ${caseDef.facts.length})`);
  }
  if (caseDef.historicalRecords.length < 4) {
    errors.push(`${caseDef.id}: expected >= 4 historical sources (got ${caseDef.historicalRecords.length})`);
  }

  // Gate 1: Reachability of all 9 contradiction rules (simulate Tier 1 unrestricted hits)
  const simCase: CaseDefinition = { ...caseDef, difficultyTier: 1 };
  let reachState: GameState = createInitialGameState(simCase, { initialPhase: 'playing' });
  reachState.candles = 50; // generous budget solely for graph reachability search
  let progressed = true;
  while (progressed) {
    progressed = false;
    const lockedSet = new Set(reachState.slips.filter((s) => s.locked).map((s) => s.id));
    for (const rule of simCase.contradictions) {
      if (reachState.usedRuleIds.includes(rule.id)) continue;
      if (lockedSet.has(rule.pair[0]) || lockedSet.has(rule.pair[1])) continue;
      if ((rule.requiresRules ?? []).some((req) => !reachState.usedRuleIds.includes(req))) {
        continue;
      }
      reachState = applyClash(
        reachState,
        rule.pair[0],
        rule.pair[1],
        buildDeterministicProposal(reachState, rule.pair[0], rule.pair[1])
      );
      if (reachState.usedRuleIds.includes(rule.id)) {
        progressed = true;
      }
    }
  }
  if (reachState.usedRuleIds.length !== caseDef.contradictions.length) {
    const missing = caseDef.contradictions
      .filter((r) => !reachState.usedRuleIds.includes(r.id))
      .map((r) => r.id);
    errors.push(`${caseDef.id}: unreachable rules detected: ${missing.join(', ')}`);
  }

  // Gate 3: Secret deposition must not gift free truth facts, and skipping any 1 witness cannot yield 4/4 truth
  for (const npc of caseDef.npcs) {
    if ((npc.secretUnlockFacts ?? []).length > 0) {
      errors.push(`${caseDef.id}: witness ${npc.id} secretUnlockFacts must be empty`);
    }
  }

  for (const skippedNpc of caseDef.npcs) {
    let sSkip: GameState = createInitialGameState(simCase, { initialPhase: 'playing' });
    sSkip.candles = 50;
    let moved = true;
    while (moved) {
      moved = false;
      const lockedSet = new Set(sSkip.slips.filter((s) => s.locked).map((s) => s.id));
      for (const rule of simCase.contradictions) {
        if (rule.speakerNpcId === skippedNpc.id) continue;
        if (sSkip.usedRuleIds.includes(rule.id)) continue;
        if (lockedSet.has(rule.pair[0]) || lockedSet.has(rule.pair[1])) continue;
        if ((rule.requiresRules ?? []).some((req) => !sSkip.usedRuleIds.includes(req))) {
          continue;
        }
        sSkip = applyClash(
          sSkip,
          rule.pair[0],
          rule.pair[1],
          buildDeterministicProposal(sSkip, rule.pair[0], rule.pair[1])
        );
        if (sSkip.usedRuleIds.includes(rule.id)) moved = true;
      }
    }
    const truthsProven = caseDef.facts.filter((f) => {
      const truth = f.versions.find((v) => v.isTruth);
      return truth ? sSkip.unlockedVersionIds.includes(truth.id) : false;
    }).length;
    if (truthsProven === caseDef.facts.length) {
      errors.push(
        `${caseDef.id}: skipping witness ${skippedNpc.id} still yields 4/4 truth`
      );
    }
  }

  // Gate 4: All 5 endings reachable (verify scapegoat unlocked + 0-clue official yields sealed)
  const scapegoatIds = caseDef.facts.flatMap((f) =>
    f.versions.filter((v) => v.scapegoat).map((v) => v.id)
  );
  const allUnlockable = new Set(caseDef.contradictions.flatMap((r) => r.unlockFacts));
  if (!scapegoatIds.some((id) => allUnlockable.has(id))) {
    errors.push(`${caseDef.id}: no contradiction rule unlocks a scapegoat version`);
  }
  const s0 = createInitialGameState(caseDef, { initialPhase: 'playing' });
  const allOfficial: Record<string, string> = {};
  for (const f of caseDef.facts) {
    const official = f.versions.find((v) => v.isOfficial);
    if (!official) {
      errors.push(`${caseDef.id}: fact ${f.id} missing official version`);
    } else {
      allOfficial[f.id] = official.id;
    }
  }
  if (Object.keys(allOfficial).length === caseDef.facts.length) {
    const sealedRes = resolveVerdict(s0, allOfficial);
    if (sealedRes.ending?.id !== 'sealed') {
      errors.push(`${caseDef.id}: 0-clue all-official verdict yielded ${sealedRes.ending?.id} instead of sealed`);
    }
  }

  // Gate 5: Orphan slips <= 2, orphan evidences === 0, exactly 1 locked secret slip used in >= 1 rule
  const usedCards = new Set(caseDef.contradictions.flatMap((r) => r.pair));
  const orphanSlipIds = caseDef.slips.filter((s) => !usedCards.has(s.id)).map((s) => s.id);
  const orphanEvidenceIds = caseDef.evidences
    .filter((e) => !usedCards.has(e.id))
    .map((e) => e.id);
  if (orphanSlipIds.length > 2) {
    errors.push(`${caseDef.id}: orphan slips ${orphanSlipIds.length} > 2 (${orphanSlipIds.join(', ')})`);
  }
  if (orphanEvidenceIds.length > 0) {
    errors.push(`${caseDef.id}: orphan relics found (${orphanEvidenceIds.join(', ')})`);
  }
  const lockedSlips = caseDef.slips.filter((s) => s.locked);
  if (lockedSlips.length !== 1) {
    errors.push(`${caseDef.id}: expected exactly 1 locked secret slip (got ${lockedSlips.length})`);
  } else if (!usedCards.has(lockedSlips[0].id)) {
    errors.push(`${caseDef.id}: locked secret slip ${lockedSlips[0].id} is unused in any rule`);
  }

  // Gate 6: Tier 3-5 mandatory same-card cascade
  const cascades = findSameCardCascades(caseDef);
  if (caseDef.difficultyTier >= 3 && cascades.length < 1) {
    errors.push(
      `${caseDef.id}: Tier ${caseDef.difficultyTier} case missing required same-card revision cascade (R1 -> S -> R2)`
    );
  }

  // Gate 8: Word count (16-26 words on slip originalText) & banned tech words scan
  let minSlipWords = Infinity;
  let maxSlipWords = 0;
  for (const slip of caseDef.slips) {
    const wc = countEnglishWords(slip.originalText);
    minSlipWords = Math.min(minSlipWords, wc);
    maxSlipWords = Math.max(maxSlipWords, wc);
    if (wc < 16 || wc > 26) {
      errors.push(`${caseDef.id}: slip ${slip.id} word count ${wc} outside 16-26 words`);
    }
  }

  const textCorpus: Array<[string, string]> = [
    ['title', caseDef.title],
    ['subtitle', caseDef.subtitle],
    ['mission', caseDef.mission],
    ['briefingSummary', caseDef.briefingSummary],
    ['verdictLead', caseDef.verdictLead],
    ['historicalIntro', caseDef.historicalIntro],
    ...caseDef.openingShots.map((s, i): [string, string] => [`openingShots[${i}]`, s.caption]),
    ...caseDef.slips.map((s): [string, string] => [`slip:${s.id}`, `${s.summary} ${s.originalText} ${s.unlockHint ?? ''}`]),
    ...caseDef.evidences.map((e): [string, string] => [`evidence:${e.id}`, `${e.title} ${e.shortLabel} ${e.detail}`]),
    ...caseDef.npcs.map((n): [string, string] => [`npc:${n.id}`, `${n.shortDesc} ${n.confessText} ${n.missLine} ${n.secretUnlockText ?? ''}`]),
    ...caseDef.contradictions.map((r): [string, string] => [
      `rule:${r.id}`,
      `${r.newSummary} ${r.newText} ${r.fallbackDialogue} ${r.note} ${r.bluff?.newText ?? ''} ${r.bluff?.fallbackDialogue ?? ''} ${r.bluff?.note ?? ''}`,
    ]),
    ...caseDef.facts.map((f): [string, string] => [
      `fact:${f.id}`,
      `${f.question} ${f.versions.map((v) => v.text).join(' ')}`,
    ]),
    ...Object.entries(caseDef.endings).map(([eid, e]): [string, string] => [
      `ending:${eid}`,
      `${e.title} ${e.body} ${e.aftermath} ${e.grade} ${e.stamp}`,
    ]),
  ];

  for (const [label, text] of textCorpus) {
    const match = text.match(BANNED_TECH_WORDS_REGEX);
    if (match) {
      errors.push(`${caseDef.id}: banned tech term "${match[0]}" in ${label}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    metrics: {
      reachableRuleIds: reachState.usedRuleIds,
      orphanSlipIds,
      orphanEvidenceIds,
      sameCardCascades: cascades.map(({ r1, r2 }) => ({ r1Id: r1.id, r2Id: r2.id })),
      bluffRuleCount: caseDef.contradictions.filter((r) => Boolean(r.bluff)).length,
      minSlipWords: Number.isFinite(minSlipWords) ? minSlipWords : 0,
      maxSlipWords,
    },
  };
}

/**
 * Gate 7: Four Books quota validator (<= 2 Tier 1 and <= 2 Tier 2 per category)
 */
export function validateCatalogQuotas(catalog: CaseCatalogEntry[]): string[] {
  const errors: string[] = [];
  for (const cat of CASE_CATEGORIES) {
    const inBook = catalog.filter((c) => c.category === cat.id);
    const tier1Count = inBook.filter((c) => c.difficultyTier === 1).length;
    const tier2Count = inBook.filter((c) => c.difficultyTier === 2).length;
    if (tier1Count > MAX_TIER1_PER_CATEGORY) {
      errors.push(`Book "${cat.id}" exceeds Tier 1 quota: ${tier1Count} > ${MAX_TIER1_PER_CATEGORY}`);
    }
    if (tier2Count > MAX_TIER2_PER_CATEGORY) {
      errors.push(`Book "${cat.id}" exceeds Tier 2 quota: ${tier2Count} > ${MAX_TIER2_PER_CATEGORY}`);
    }
  }
  return errors;
}
