import type {
  CaseCategory,
  ClashCutscene,
  DifficultyTier,
  FlairRank,
  GameState,
} from './types';

export const FIRST_CASE_ID = 'ides-of-march';

export function isOnboardingAvailable(caseId: string): boolean {
  return caseId === FIRST_CASE_ID;
}

export function shouldAutoOpenTour(caseId: string, tourDone: boolean): boolean {
  return isOnboardingAvailable(caseId) && !tourDone;
}

/**
 * Briefing rules panel (Cross-Examination / Wax Tapers / Cracks / Composure):
 * strictly restricted to Night 1 (ides-of-march); Nights 2-10 enter immersion directly.
 */
export function shouldShowBriefingRules(caseId: string): boolean {
  return isOnboardingAvailable(caseId);
}

export type CandleUrgencyLevel = 'calm' | 'tense' | 'critical';

export interface CandleUrgencyMeta {
  level: CandleUrgencyLevel;
  /** Immersive low-taper micro-badge shown only during critical state */
  alertBadge?: string;
}

/**
 * Three-tier taper urgency progression:
 * - calm: candles >= 6
 * - tense: 3 <= candles <= 5
 * - critical: candles <= 2
 */
export function getCandleUrgencyLevel(candles: number, maxCandles = 10): CandleUrgencyLevel {
  const c = Math.max(0, candles);
  if (maxCandles <= 0 || c <= 2) return 'critical';
  if (c >= 6) return 'calm';
  return 'tense';
}

export function getCandleUrgencyMeta(candles: number, maxCandles = 10): CandleUrgencyMeta {
  const c = Math.max(0, candles);
  const level = getCandleUrgencyLevel(c, maxCandles);
  if (level !== 'critical') {
    return { level };
  }
  if (c === 0) return { level, alertBadge: 'Daybreak' };
  if (c === 1) return { level, alertBadge: 'Last Taper' };
  return { level, alertBadge: 'Dawn Nears' };
}

export interface CandleBurnFxInput {
  beforeCandles: number;
  afterCandles: number;
  maxCandles: number;
  tier?: DifficultyTier;
  outcome?: ClashCutscene['outcome'];
  piercedBluff?: boolean;
}

export interface CandleBurnFxState {
  kind: 'burn' | 'miss' | 'free';
  cost: number;
  label: string;
  /** Zero-based indices of tapers extinguished by this confrontation */
  extinguishedIndices: number[];
  /** Missteps burning >= 2 tapers trigger heavier shock and crimson flash */
  heavyShock: boolean;
  milestone?: string;
  durationMs: number;
}

/** Pure builder for taper burn/extinguish feedback state (shared by UI and unit tests) */
export function buildCandleBurnFx(input: CandleBurnFxInput): CandleBurnFxState | null {
  const before = Math.max(0, input.beforeCandles);
  const after = Math.max(0, Math.min(before, input.afterCandles));
  const cost = before - after;
  const piercedBluff = Boolean(input.piercedBluff);

  if (cost === 0 && !piercedBluff) {
    return null;
  }

  const extinguishedIndices: number[] = [];
  for (let idx = after; idx < before; idx++) {
    extinguishedIndices.push(idx);
  }

  const isMiss = input.outcome === 'miss';
  const kind: CandleBurnFxState['kind'] =
    piercedBluff && cost === 0 ? 'free' : isMiss || cost >= 2 ? 'miss' : 'burn';
  const heavyShock = kind === 'miss' && cost >= 2;

  const label =
    kind === 'free'
      ? 'Excuse Pierced · 0 Tapers'
      : kind === 'miss'
        ? cost >= 2
          ? `Misstep · -${cost} Tapers`
          : `Misstep · -${cost} Taper`
        : cost >= 2
          ? `-${cost} Tapers`
          : `-${cost} Taper`;

  const beforeWatch = getWatchInfo(before, input.maxCandles, input.tier);
  const nextWatch = getWatchInfo(after, input.maxCandles, input.tier);
  const milestone =
    nextWatch.watchIndex > beforeWatch.watchIndex && nextWatch.milestoneBanner
      ? nextWatch.milestoneBanner
      : undefined;

  const durationMs = milestone ? 4400 : heavyShock ? 3000 : 2600;

  return {
    kind,
    cost,
    label,
    extinguishedIndices,
    heavyShock,
    milestone,
    durationMs,
  };
}

export interface WatchInfo {
  watchIndex: 1 | 2 | 3 | 4 | 5 | 6;
  label: string;
  phaseText: string;
  urgent: boolean;
  milestoneBanner?: string;
}

export function getWatchInfo(
  candles: number,
  maxCandles = 10,
  tier?: DifficultyTier
): WatchInfo {
  const c = Math.max(0, candles);
  if (c === 0) {
    return {
      watchIndex: 6,
      label: 'Daybreak',
      phaseText: 'Tapers Spent — Seal the Chronicle',
      urgent: true,
    };
  }
  const ratio = maxCandles > 0 ? c / maxCandles : 0;
  if (ratio > 0.8) {
    return { watchIndex: 1, label: 'First Watch', phaseText: 'Night Begins', urgent: false };
  }
  if (ratio > 0.6) {
    return { watchIndex: 2, label: 'Second Watch', phaseText: 'Deepening Shadows', urgent: false };
  }
  if (ratio > 0.4) {
    return {
      watchIndex: 3,
      label: 'Third Watch',
      phaseText: 'Midnight Vigil',
      urgent: false,
      milestoneBanner: 'Midnight Vigil · Half the wax tapers have burned low.',
    };
  }
  if (ratio > 0.2) {
    return { watchIndex: 4, label: 'Fourth Watch', phaseText: 'Cold Before Dawn', urgent: false };
  }
  return {
    watchIndex: 5,
    label: 'Fifth Watch',
    phaseText: 'Final Embers',
    urgent: true,
    milestoneBanner:
      (tier ?? 1) === 1
        ? 'Final Embers · Few tapers remain before daybreak.'
        : 'Final Embers · A false accusation now burns two tapers.',
  };
}

export interface DifficultyMeta {
  tier: DifficultyTier;
  shortLabel: string;
  title: string;
  desc: string;
}

export const DIFFICULTY_LADDER: Record<DifficultyTier, DifficultyMeta> = {
  1: {
    tier: 1,
    shortLabel: 'Tier I',
    title: 'Novice Scribe',
    desc: 'Clear testimonies and modest composure; margin notes from senior clerks remain at hand.',
  },
  2: {
    tier: 2,
    shortLabel: 'Tier II',
    title: 'Town Bailiff',
    desc: 'Witnesses deflect sharp probes behind steady poise; only light clerk annotations guide the bench.',
  },
  3: {
    tier: 3,
    shortLabel: 'Tier III',
    title: 'Royal Inquisitor',
    desc: 'Interlocking alibis crack only in sequence, with no margin notes to lean upon.',
  },
  4: {
    tier: 4,
    shortLabel: 'Tier IV',
    title: 'Grand Chronicler',
    desc: 'Layered court intrigues where every revised statement exposes fresh perjury elsewhere.',
  },
  5: {
    tier: 5,
    shortLabel: 'Tier V',
    title: 'Iron Quill',
    desc: 'Three sealed stories woven tight across the night; only seasoned magistrates pierce them.',
  },
};

export function getDifficultyMeta(tier?: DifficultyTier): DifficultyMeta {
  return DIFFICULTY_LADDER[tier ?? 1] ?? DIFFICULTY_LADDER[1];
}

export interface ChroniclerHint {
  level: 'two-step' | 'direction';
  text: string;
  directionText: string;
  exactText?: string;
  ruleId: string;
}

/**
 * Two-stage Chronicler's Hint:
 * - Tier 1: triggers after >= 2 misses OR candles <= 6 (direction + optional closer margin note)
 * - Tier 2: triggers after >= 3 misses OR candles <= 3 (direction only)
 * - Tiers 3-5: null (pure deduction)
 * - Master Rematch variant: always null
 */
export function getChroniclerHint(state: GameState): ChroniclerHint | null {
  if (state.masterVariant) return null;
  const tier = state.caseDef.difficultyTier ?? 1;
  if (tier > 2) return null;

  const provenAll = state.caseDef.facts.every((f) => {
    const truth = f.versions.find((v) => v.isTruth);
    return truth ? state.unlockedVersionIds.includes(truth.id) : true;
  });
  if (provenAll) return null;

  const missCount = state.log.filter((l) => l.outcome === 'miss').length;
  const shouldOffer =
    tier === 1
      ? missCount >= 2 || state.candles <= 6
      : missCount >= 3 || state.candles <= 3;
  if (!shouldOffer) return null;

  const lockedIds = new Set(state.slips.filter((s) => s.locked).map((s) => s.id));
  const candidates = state.caseDef.contradictions.filter((r) => {
    if (state.usedRuleIds.includes(r.id)) return false;
    if (lockedIds.has(r.pair[0]) || lockedIds.has(r.pair[1])) return false;
    if (r.requiresRules?.some((req) => !state.usedRuleIds.includes(req))) return false;
    return true;
  });
  if (candidates.length === 0) return null;

  const pick =
    candidates.find((r) =>
      r.unlockFacts.some((vid) => !state.unlockedVersionIds.includes(vid))
    ) ?? candidates[0];

  type PairPart =
    | { kind: 'slip'; npcId: string; npcName: string; slotLabel: string }
    | { kind: 'evidence'; title: string }
    | { kind: 'other'; title: string };

  const resolvePart = (id: string): PairPart => {
    const slip = state.slips.find((s) => s.id === id);
    if (slip) {
      const npc = state.npcs.find((n) => n.id === slip.npcId);
      const slot = state.caseDef.timeSlots[slip.timeIndex];
      return {
        kind: 'slip',
        npcId: slip.npcId,
        npcName: npc?.name ?? 'a witness',
        slotLabel: slot?.label ?? 'that watch',
      };
    }
    const ev = state.caseDef.evidences.find((e) => e.id === id);
    if (ev) return { kind: 'evidence', title: ev.title };
    return { kind: 'other', title: id };
  };

  const partA = resolvePart(pick.pair[0]);
  const partB = resolvePart(pick.pair[1]);

  let directionText: string;
  let exactText: string;

  if (
    (partA.kind === 'slip' && partB.kind === 'evidence') ||
    (partA.kind === 'evidence' && partB.kind === 'slip')
  ) {
    const slipPart = partA.kind === 'slip' ? partA : (partB as Extract<PairPart, { kind: 'slip' }>);
    const evPart = partA.kind === 'evidence' ? partA : (partB as Extract<PairPart, { kind: 'evidence' }>);
    directionText = `Margin Note: "${slipPart.npcName}'s deposition sits uneasily beside ${evPart.title}."`;
    exactText = `Clerk's Gloss: "Set ${slipPart.npcName}'s account from ${slipPart.slotLabel} directly against ${evPart.title}."`;
  } else if (partA.kind === 'slip' && partB.kind === 'slip') {
    if (partA.npcId === partB.npcId) {
      directionText = `Margin Note: "${partA.npcName} seems to contradict his own words across the night."`;
      exactText = `Clerk's Gloss: "Compare ${partA.npcName}'s statements from ${partA.slotLabel} and ${partB.slotLabel}."`;
    } else {
      directionText = `Margin Note: "${partA.npcName} and ${partB.npcName} cannot both be telling the truth."`;
      exactText = `Clerk's Gloss: "Weigh ${partA.npcName} (${partA.slotLabel}) against ${partB.npcName} (${partB.slotLabel})."`;
    }
  } else {
    const titleA = partA.kind === 'slip' ? partA.npcName : partA.title;
    const titleB = partB.kind === 'slip' ? partB.npcName : partB.title;
    directionText = `Margin Note: "Examine ${titleA} alongside ${titleB} more closely."`;
    exactText = `Clerk's Gloss: "Cross-check ${titleA} directly against ${titleB}."`;
  }

  if (tier === 1) {
    return {
      level: 'two-step',
      text: directionText,
      directionText,
      exactText,
      ruleId: pick.id,
    };
  }
  return {
    level: 'direction',
    text: directionText,
    directionText,
    ruleId: pick.id,
  };
}

export interface CaseCategoryMeta {
  id: CaseCategory;
  label: string;
  shortLabel: string;
  desc: string;
  emblem: string;
}

/** Four Books of the Decameron (unnumbered, equal standing) */
export const CASE_CATEGORIES: CaseCategoryMeta[] = [
  {
    id: 'crown',
    label: 'Crown & Dagger',
    shortLabel: 'Crown',
    desc: 'Regicide, usurpation, and hushed deaths behind palace doors.',
    emblem: 'I',
  },
  {
    id: 'state',
    label: 'Trials of State',
    shortLabel: 'State',
    desc: 'High treason, political conspiracies, and inquisitorial tribunals.',
    emblem: 'II',
  },
  {
    id: 'magistrate',
    label: "Magistrate's Docket",
    shortLabel: 'Docket',
    desc: 'Impostors, poisonings, and contested wills from court archives.',
    emblem: 'III',
  },
  {
    id: 'lore',
    label: 'Chronicles & Lore',
    shortLabel: 'Lore',
    desc: 'Enduring historical riddles caught between chronicle and legend.',
    emblem: 'IV',
  },
];

export const MAX_TIER1_PER_CATEGORY = 2;
export const MAX_TIER2_PER_CATEGORY = 2;

/**
 * Dynamic archive ordering (no hardcoded dossier numbers):
 * - Easier tier first (Tier 1 -> Tier 5)
 * - Within same tier, Caesar's Last Night always heads Crown & Dagger
 * - Otherwise ordered chronologically by eraYear ascending
 */
export function sortCategoryCases<
  T extends { id: string; difficultyTier?: DifficultyTier; eraYear: number },
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const ta = a.difficultyTier ?? 1;
    const tb = b.difficultyTier ?? 1;
    if (ta !== tb) return ta - tb;
    if (a.id === FIRST_CASE_ID) return -1;
    if (b.id === FIRST_CASE_ID) return 1;
    if (a.eraYear !== b.eraYear) return a.eraYear - b.eraYear;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Compute Reddit User Flair rank from total solved cases and streak.
 */
export function resolveFlairRank(casesSolved: number, truthWins: number, bestStreak: number): FlairRank {
  if (truthWins >= 7 || bestStreak >= 7) return 'Grand Chronicler';
  if (truthWins >= 4 || casesSolved >= 5) return 'Royal Inquisitor';
  if (truthWins >= 2 || casesSolved >= 2) return 'Town Bailiff';
  return 'Novice Scribe';
}
