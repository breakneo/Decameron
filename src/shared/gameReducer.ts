import type {
  ActionProposal,
  CaseDefinition,
  ClashCutscene,
  ClashLog,
  ClashOutcome,
  ContradictionRule,
  DifficultyTier,
  EmotionMood,
  EndingId,
  GameState,
  SavedSessionSnapshot,
  WitnessState,
} from './types';
import { validateActionProposal } from './ruleValidator';

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));

export interface TierRules {
  hitGuardDrop: number;
  accuseGuardDrop: number;
  accuseCrackGain: number;
  missGuardGain: number;
  repeatGuardGain: number;
  confessAt: number;
  lockAt: number;
  secretUnlockAt: number;
  missCandleCost: number;
  allowBluff: boolean;
  bluffBreakGuardMax: number;
  bluffBreakCrackMin: number;
  bluffCrackGain: number;
  bluffGuardDrop: number;
}

/** Standard rules for Tiers 2-5 */
export const RULES: TierRules = {
  hitGuardDrop: 8,
  accuseGuardDrop: 30,
  accuseCrackGain: 12,
  missGuardGain: 12,
  repeatGuardGain: 4,
  confessAt: 75,
  lockAt: 80,
  secretUnlockAt: 40,
  missCandleCost: 2,
  allowBluff: true,
  bluffBreakGuardMax: 45,
  bluffBreakCrackMin: 40,
  bluffCrackGain: 15,
  bluffGuardDrop: 10,
};

/**
 * Tier-aware rule parameters:
 * - Tier 1 (Novice): bluff gating bypassed, miss -1 taper / +6 composure, confess >= 65, sealed deposition <= 45
 * - Tiers 2-5: bluff gating active, miss -2 tapers / +12 composure, confess >= 75, sealed deposition <= 40
 */
export function getRulesForTier(tier?: DifficultyTier): TierRules {
  if ((tier ?? 1) === 1) {
    return {
      ...RULES,
      allowBluff: false,
      missCandleCost: 1,
      missGuardGain: 6,
      confessAt: 65,
      secretUnlockAt: 45,
    };
  }
  return { ...RULES };
}

export function deriveMood(
  n: Pick<WitnessState, 'crack' | 'guard' | 'confessed'>,
  confessAt = RULES.confessAt
): EmotionMood {
  if (n.confessed || n.crack >= confessAt) return 'broken';
  if (n.crack >= 45) return 'sweating';
  if (n.guard >= 70) return 'guarded';
  return 'calm';
}

export function createInitialGameState(
  caseDef: CaseDefinition,
  options?: { masterVariant?: boolean; initialPhase?: GameState['phase'] }
): GameState {
  const tierRules = getRulesForTier(caseDef.difficultyTier);
  const maxCandles = options?.masterVariant ? 7 : caseDef.candles;
  const npcs: WitnessState[] = caseDef.npcs.map(({ initialCrack, initialGuard, ...profile }) => ({
    ...profile,
    crack: initialCrack,
    guard: initialGuard,
    secretUnlocked: false,
    confessed: false,
    reviseCount: 0,
    memory: [],
    mood: deriveMood(
      { crack: initialCrack, guard: initialGuard, confessed: false },
      tierRules.confessAt
    ),
  }));

  return {
    caseDef,
    phase: options?.initialPhase ?? 'splash',
    candles: maxCandles,
    maxCandles,
    masterVariant: options?.masterVariant ?? false,
    turn: 0,
    npcs,
    slips: caseDef.slips.map((s) => ({
      ...s,
      version: 1,
      history: [],
      currentText: s.originalText,
    })),
    selectedIds: [],
    focusedCardId: null,
    usedRuleIds: [],
    bluffedRuleIds: [],
    unlockedVersionIds: caseDef.facts.flatMap((f) => f.initialVersionIds),
    notes: [],
    log: [],
    cutscene: null,
    verdictChoices: {},
    ending: null,
  };
}

export function serializeSessionSnapshot(
  state: GameState,
  dayId: string
): SavedSessionSnapshot {
  return {
    caseId: state.caseDef.id,
    dayId,
    phase: state.phase,
    candles: state.candles,
    maxCandles: state.maxCandles,
    masterVariant: state.masterVariant,
    turn: state.turn,
    npcs: state.npcs.map((n) => ({
      id: n.id,
      crack: n.crack,
      guard: n.guard,
      secretUnlocked: n.secretUnlocked,
      confessed: n.confessed,
      reviseCount: n.reviseCount,
      memory: n.memory,
      mood: n.mood,
    })),
    slips: state.slips.map((s) => ({
      id: s.id,
      version: s.version,
      summary: s.summary,
      history: s.history,
      currentText: s.currentText,
      lastReply: s.lastReply,
      bluffed: s.bluffed,
      locked: s.locked,
    })),
    usedRuleIds: state.usedRuleIds,
    bluffedRuleIds: state.bluffedRuleIds,
    unlockedVersionIds: state.unlockedVersionIds,
    notes: state.notes,
    log: state.log,
    verdictChoices: state.verdictChoices,
    ending: state.ending,
    updatedAt: new Date().toISOString(),
  };
}

export function hydrateGameState(
  caseDef: CaseDefinition,
  snapshot: SavedSessionSnapshot
): GameState {
  const base = createInitialGameState(caseDef, {
    masterVariant: snapshot.masterVariant,
    initialPhase: snapshot.phase,
  });
  const npcMap = new Map(snapshot.npcs.map((n) => [n.id, n]));
  const slipMap = new Map(snapshot.slips.map((s) => [s.id, s]));

  return {
    ...base,
    phase: snapshot.phase,
    candles: snapshot.candles,
    maxCandles: snapshot.maxCandles || base.maxCandles,
    turn: snapshot.turn,
    npcs: base.npcs.map((n) => {
      const saved = npcMap.get(n.id);
      return saved ? { ...n, ...saved } : n;
    }),
    slips: base.slips.map((s) => {
      const saved = slipMap.get(s.id);
      return saved ? { ...s, ...saved } : s;
    }),
    usedRuleIds: [...snapshot.usedRuleIds],
    bluffedRuleIds: [...snapshot.bluffedRuleIds],
    unlockedVersionIds: [...snapshot.unlockedVersionIds],
    notes: [...snapshot.notes],
    log: [...snapshot.log],
    verdictChoices: { ...snapshot.verdictChoices },
    ending: snapshot.ending,
  };
}

export function findRule(
  state: GameState,
  a: string,
  b: string
): ContradictionRule | undefined {
  return state.caseDef.contradictions.find(
    (c) =>
      ((c.pair[0] === a && c.pair[1] === b) || (c.pair[0] === b && c.pair[1] === a)) &&
      (c.requiresRules ?? []).every((req) => state.usedRuleIds.includes(req))
  );
}

export function getCardLabel(state: GameState, id: string): string {
  const slip = state.slips.find((s) => s.id === id);
  if (slip) {
    const npc = state.npcs.find((n) => n.id === slip.npcId);
    return `${npc?.name ?? 'Witness'} · ${state.caseDef.timeSlots[slip.timeIndex]?.label ?? 'Watch'}`;
  }
  const ev = state.caseDef.evidences.find((e) => e.id === id);
  return ev ? `Relic · ${ev.title}` : id;
}

export function isBluffBlocked(
  rule: ContradictionRule,
  speaker: Pick<WitnessState, 'guard' | 'crack'>,
  tier?: DifficultyTier
): boolean {
  const tierRules = getRulesForTier(tier);
  if (!tierRules.allowBluff) return false;
  if (!rule.bluff) return false;
  const breakGuardMax = rule.bluff.breakGuardMax ?? tierRules.bluffBreakGuardMax;
  const breakCrackMin = rule.bluff.breakCrackMin ?? tierRules.bluffBreakCrackMin;
  return speaker.guard > breakGuardMax && speaker.crack < breakCrackMin;
}

export function previewClash(state: GameState, a: string, b: string) {
  const tier = state.caseDef.difficultyTier;
  const tierRules = getRulesForTier(tier);
  const rule = findRule(state, a, b);
  const slips = [a, b]
    .map((id) => state.slips.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const speakerId = rule?.speakerNpcId ?? slips[0]?.npcId ?? null;
  const speaker = state.npcs.find((n) => n.id === speakerId) ?? null;

  let outcome: ClashOutcome;
  if (rule && state.usedRuleIds.includes(rule.id)) {
    outcome = 'repeat';
  } else if (rule && speaker && isBluffBlocked(rule, speaker, tier)) {
    outcome = state.bluffedRuleIds.includes(rule.id) ? 'bluff_hold' : 'bluff';
  } else if (rule) {
    outcome = 'hit';
  } else if (speaker && speaker.guard >= tierRules.lockAt) {
    outcome = 'locked';
  } else {
    outcome = 'miss';
  }

  return { rule, speaker, outcome };
}

export function buildDeterministicProposal(
  state: GameState,
  a: string,
  b: string
): ActionProposal {
  const tierRules = getRulesForTier(state.caseDef.difficultyTier);
  const { rule, speaker, outcome } = previewClash(state, a, b);

  if (!speaker) {
    return {
      speakerNpcId: '',
      proposedAction: 'EVADE_SOFT',
      dialogue:
        'Two relics alone cannot contradict each other; set an exhibit against a sworn deposition.',
    };
  }

  if (outcome === 'bluff' && rule?.bluff) {
    return {
      speakerNpcId: speaker.id,
      proposedAction: 'DEFLECT_LIE',
      dialogue: rule.bluff.fallbackDialogue,
    };
  }

  if (outcome === 'bluff_hold' && rule?.bluff) {
    return {
      speakerNpcId: speaker.id,
      proposedAction: 'DEFLECT_LIE',
      dialogue: `${speaker.name} folds his arms calmly. "I have already answered that point, Chronicler. Bring fresher proof before you waste another taper."`,
    };
  }

  if (outcome === 'hit' && rule) {
    const willConfess = speaker.crack + rule.crackDelta >= tierRules.confessAt;
    const profile = state.caseDef.npcs.find((p) => p.id === speaker.id)!;
    return {
      speakerNpcId: speaker.id,
      proposedAction: willConfess ? 'CRACK_CONFESS' : rule.action,
      dialogue: willConfess ? profile.confessText : rule.fallbackDialogue,
    };
  }

  if (outcome === 'repeat') {
    const lines = [
      `${speaker.name} frowns. "That matter is already entered in the record, Chronicler."`,
      `${speaker.name} sighs dryly. "We have weighed those very words once tonight."`,
      `${speaker.name} shakes his head. "Ask of something new before the wax burns down."`,
    ];
    return {
      speakerNpcId: speaker.id,
      proposedAction: 'EVADE_SOFT',
      dialogue: lines[state.turn % lines.length],
    };
  }

  if (outcome === 'locked') {
    const lines = [
      `${speaker.name} lowers his gaze and offers no answer while his composure stands unbroken.`,
      `${speaker.name} keeps silent behind folded sleeves, waiting for sharper testimony to press him.`,
      `${speaker.name} offers only a cold stare; he will not speak until another witness shakes his footing.`,
    ];
    return {
      speakerNpcId: speaker.id,
      proposedAction: 'LOCK_EVIDENCE',
      dialogue: lines[state.turn % lines.length],
    };
  }

  return {
    speakerNpcId: speaker.id,
    proposedAction: 'EVADE_SOFT',
    dialogue: speaker.missLine,
  };
}

export function applyClash(
  state: GameState,
  a: string,
  b: string,
  proposal?: ActionProposal
): GameState {
  const effectiveProposal = proposal ?? buildDeterministicProposal(state, a, b);
  const tierRules = getRulesForTier(state.caseDef.difficultyTier);
  const { rule, speaker, outcome } = previewClash(state, a, b);
  const pairLabels: [string, string] = [getCardLabel(state, a), getCardLabel(state, b)];
  const turn = state.turn + 1;
  let npcs = state.npcs.map((n) => ({ ...n }));
  const slips = state.slips.map((s) => ({ ...s }));
  const notes = [...state.notes];
  const unlocked = new Set(state.unlockedVersionIds);
  const newFacts: string[] = [];

  const cut: ClashCutscene = {
    speakerNpcId: speaker?.id ?? '',
    outcome,
    ruleId: rule?.id,
    headline: '',
    dialogue: effectiveProposal.dialogue,
    newFacts,
  };

  const unlockFact = (id: string) => {
    if (!unlocked.has(id)) {
      unlocked.add(id);
      newFacts.push(id);
    }
  };

  const getNpc = (id: string) => npcs.find((n) => n.id === id)!;

  let candleCost = 1;
  let nextBluffedRuleIds = state.bluffedRuleIds;

  if (speaker) {
    const sp = getNpc(speaker.id);

    if (outcome === 'hit' && rule) {
      const wasBluffed = state.bluffedRuleIds.includes(rule.id);
      if (wasBluffed) {
        candleCost = 0; // Piercing a prior evasive excuse costs 0 tapers
        cut.piercedBluff = true;
        nextBluffedRuleIds = state.bluffedRuleIds.filter((id) => id !== rule.id);
      }

      sp.crack = clamp(sp.crack + rule.crackDelta);
      sp.guard = clamp(sp.guard - tierRules.hitGuardDrop);
      sp.reviseCount += 1;

      const slip = slips.find((s) => s.id === rule.revisedSlipId)!;
      slip.history = [...slip.history, slip.summary];
      slip.summary = rule.newSummary;
      slip.currentText = rule.newText;
      slip.version += 1;
      slip.bluffed = false;
      slip.lastReply = effectiveProposal.dialogue;

      rule.unlockFacts.forEach(unlockFact);
      notes.push(rule.note);

      cut.headline = wasBluffed
        ? `${sp.name}'s Excuse Shatters${rule.action === 'COUNTER_ACCUSE' ? ' — Turns on an Ally' : ''}`
        : rule.action === 'COUNTER_ACCUSE'
          ? `${sp.name} Revises & Counter-Accuses`
          : `${sp.name} Forced to Revise Testimony`;

      if (rule.accuseNpcId) {
        const accused = getNpc(rule.accuseNpcId);
        accused.guard = clamp(accused.guard - tierRules.accuseGuardDrop);
        accused.crack = clamp(accused.crack + tierRules.accuseCrackGain);
        cut.accusedNpcId = accused.id;
      }
    } else if (outcome === 'bluff' && rule?.bluff) {
      const crackGain = rule.bluff.crackDelta ?? tierRules.bluffCrackGain;
      const guardDrop = rule.bluff.guardDrop ?? tierRules.bluffGuardDrop;
      sp.crack = clamp(sp.crack + crackGain);
      sp.guard = clamp(sp.guard - guardDrop);
      sp.reviseCount += 1;

      const slip = slips.find((s) => s.id === rule.revisedSlipId)!;
      slip.history = [...slip.history, slip.summary];
      slip.summary = rule.bluff.newSummary;
      slip.currentText = rule.bluff.newText;
      slip.version += 1;
      slip.bluffed = true;
      slip.lastReply = effectiveProposal.dialogue;

      notes.push(rule.bluff.note);
      nextBluffedRuleIds = [...state.bluffedRuleIds, rule.id];
      // Subtle cue only: never print "Lying" or "Guard too high"
      cut.headline = `${sp.name} Offers a Guarded Revision`;
    } else if (outcome === 'bluff_hold' && rule?.bluff) {
      cut.headline = `${sp.name} Holds Composure`;
      cut.bluffHint = 'His composure remains unbroken; press another lead before returning here.';
    } else if (outcome === 'repeat') {
      sp.guard = clamp(sp.guard + tierRules.repeatGuardGain);
      cut.headline = 'Already Examined in Record';
    } else if (outcome === 'locked') {
      cut.headline = `${sp.name} Refuses to Answer`;
    } else {
      sp.guard = clamp(sp.guard + tierRules.missGuardGain);
      candleCost = tierRules.missCandleCost;
      cut.headline = 'No Contradiction Found';
    }

    if (outcome !== 'hit' && outcome !== 'bluff') {
      [a, b].forEach((id) => {
        const s = slips.find((x) => x.id === id && x.npcId === sp.id);
        if (s) s.lastReply = effectiveProposal.dialogue;
      });
    }

    sp.memory = [...sp.memory.slice(-5), `Turn ${turn}: ${pairLabels.join(' × ')}`];
  } else {
    candleCost = tierRules.missCandleCost;
    cut.headline = 'Relics Require a Sworn Deposition';
  }

  // Unlock sealed deposition when witness composure drops to threshold
  npcs.forEach((n) => {
    if (!n.secretUnlocked && n.secretSlipId && n.guard <= tierRules.secretUnlockAt) {
      n.secretUnlocked = true;
      const secretSlip = slips.find((x) => x.id === n.secretSlipId)!;
      secretSlip.locked = false;
      secretSlip.history = [...secretSlip.history, secretSlip.summary];
      secretSlip.summary = n.secretUnlockSummary ?? secretSlip.summary;
      secretSlip.currentText = n.secretUnlockText ?? secretSlip.currentText;
      secretSlip.version += 1;
      (n.secretUnlockFacts ?? []).forEach(unlockFact);
      notes.push(`${n.name} yields a sealed deposition to protect himself.`);
      cut.unlockedSecretNpcId = n.id;
    }
  });

  // Trigger full confession when cracks reach threshold
  npcs.forEach((n) => {
    if (!n.confessed && n.crack >= tierRules.confessAt) {
      n.confessed = true;
      n.confessFacts.forEach(unlockFact);
      notes.push(`${n.name}'s composure collapses in full confession.`);
      cut.confessedNpcId = n.id;
      if (speaker && n.id === speaker.id) {
        cut.headline = `${n.name} Breaks Into Confession`;
      }
    }
  });

  npcs = npcs.map((n) => ({ ...n, mood: deriveMood(n, tierRules.confessAt) }));

  const spAfter = speaker ? npcs.find((n) => n.id === speaker.id)! : null;
  const validation = validateActionProposal(effectiveProposal.proposedAction, {
    outcome,
    ruleAction: rule?.action,
    crackAfter: spAfter?.crack ?? 0,
    guardAfter: spAfter?.guard ?? 0,
    confessAt: tierRules.confessAt,
  });

  if (!validation.approved && outcome === 'bluff' && rule?.bluff) {
    cut.dialogue = rule.bluff.fallbackDialogue;
  } else if (
    !validation.approved &&
    effectiveProposal.proposedAction === 'CRACK_CONFESS' &&
    rule
  ) {
    cut.dialogue = rule.fallbackDialogue;
  }

  const entry: ClashLog = {
    turn,
    pairLabels,
    speakerNpcId: speaker?.id ?? '',
    outcome,
    dialogue: cut.dialogue,
    proposedAction: effectiveProposal.proposedAction,
    finalAction: validation.finalAction,
    approved: validation.approved,
    rejectedReason: validation.rejectedReason,
  };

  return {
    ...state,
    turn,
    candles: Math.max(0, state.candles - candleCost),
    npcs,
    slips,
    notes,
    unlockedVersionIds: [...unlocked],
    usedRuleIds:
      rule && outcome === 'hit' ? [...state.usedRuleIds, rule.id] : state.usedRuleIds,
    bluffedRuleIds: nextBluffedRuleIds,
    selectedIds: [],
    log: [...state.log, entry],
    cutscene: cut,
  };
}

export function factStatus(state: GameState, factId: string): 'open' | 'claims' | 'proven' {
  const f = state.caseDef.facts.find((x) => x.id === factId)!;
  const truth = f.versions.find((v) => v.isTruth)!;
  if (state.unlockedVersionIds.includes(truth.id)) return 'proven';
  return f.versions.filter((v) => state.unlockedVersionIds.includes(v.id)).length > 1
    ? 'claims'
    : 'open';
}

export const DOUBT = 'doubt';

export function resolveVerdict(
  state: GameState,
  choices: Record<string, string>
): GameState {
  const { facts, endings, contradictions } = state.caseDef;
  let truthCount = 0;
  let doubt = 0;
  let curvedKnown = 0;
  let scapegoat = false;

  facts.forEach((f) => {
    const pick = choices[f.id] ?? DOUBT;
    const v = f.versions.find((x) => x.id === pick);
    const truth = f.versions.find((x) => x.isTruth)!;
    if (!v) {
      doubt += 1;
    } else if (v.isTruth) {
      truthCount += 1;
    } else {
      if (v.scapegoat) scapegoat = true;
      if (v.isOfficial && state.unlockedVersionIds.includes(truth.id)) curvedKnown += 1;
    }
  });

  const totalRules = contradictions.length;
  const rulesCleared = state.usedRuleIds.length;
  const coveragePct = totalRules > 0 ? Math.round((rulesCleared / totalRules) * 100) : 0;

  let id: EndingId;
  if (truthCount === facts.length) id = 'truth';
  else if (scapegoat) id = 'scapegoat';
  else if (curvedKnown >= 2) id = 'curved';
  else if (truthCount === 0 || (doubt >= 2 && truthCount <= 1)) id = 'sealed';
  else id = 'partial';

  const baseEnding = endings[id];
  let grade = baseEnding.grade;
  let gradeCode = baseEnding.gradeCode;

  // Doubt coverage grading (S / A / B)
  if (id === 'truth') {
    if (rulesCleared >= totalRules || (rulesCleared >= 6 && state.candles >= 2)) {
      grade =
        rulesCleared >= totalRules
          ? 'Rank S · Complete Chronicle'
          : 'Rank S · Iron Quill';
      gradeCode = 'S';
    } else if (rulesCleared >= 5) {
      grade = 'Rank A · Faithful Scribe';
      gradeCode = 'A';
    } else {
      grade = 'Rank B · Swift Judgment';
      gradeCode = 'B';
    }
  }

  return {
    ...state,
    phase: 'ended',
    verdictChoices: choices,
    ending: {
      id,
      ...baseEnding,
      grade,
      gradeCode,
      truthCount,
      rulesCleared,
      totalRules,
      coveragePct,
    },
  };
}

export function computeTrialScore(state: GameState): number {
  const ending = state.ending;
  if (!ending) return 0;
  const endingWeight: Record<EndingId, number> = {
    truth: 5000,
    curved: 3000,
    scapegoat: 2500,
    partial: 2000,
    sealed: 1000,
  };
  return (
    endingWeight[ending.id] +
    ending.truthCount * 350 +
    ending.rulesCleared * 140 +
    state.candles * 120 +
    (ending.gradeCode === 'S' ? 400 : ending.gradeCode === 'A' ? 200 : 0)
  );
}
