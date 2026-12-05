import { PLAYABLE_CASE_LIST, SEASON_ONE_CATALOG } from './cases';
import type { DifficultyTier } from './types';

/** Launch epoch in UTC for deterministic Daily Trial scheduling (Night 1 on Dec 8, 2026) */
export const EPOCH_UTC_ISO = '2026-12-08T00:00:00Z';

export function getUtcDayId(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getPreviousUtcDayId(dayId: string): string {
  const dt = new Date(`${dayId}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() - 1);
  return getUtcDayId(dt);
}

export interface DailyTrialAssignment {
  dayId: string;
  nightNumber: number;
  caseId: string;
  masterVariant: boolean;
}

/**
 * Deterministically maps a UTC dayId to a playable trial.
 * - While playable cases match the Season 1 calendar, assigns that Night directly.
 * - Once beyond currently published playable nights, cycles deterministically across
 *   published dossiers; once Season 1+ completes (>10 nights), enables Master Rematch Days
 *   (7 wax tapers, no hints) on rematch cycles.
 */
export function resolveDailyTrial(dayId: string): DailyTrialAssignment {
  const epochMs = Date.parse(EPOCH_UTC_ISO);
  const currentMs = Date.parse(`${dayId}T00:00:00Z`);
  const diffDays = Number.isFinite(currentMs)
    ? Math.max(0, Math.floor((currentMs - epochMs) / 86_400_000))
    : 0;

  const playable = PLAYABLE_CASE_LIST;
  if (playable.length === 0) {
    throw new Error('No playable cases registered');
  }

  // Phase 1 launches with Night 1; future nights automatically slot in as they become playable.
  const seasonSlot = diffDays < SEASON_ONE_CATALOG.length ? SEASON_ONE_CATALOG[diffDays] : null;
  if (seasonSlot && seasonSlot.playable) {
    return {
      dayId,
      nightNumber: seasonSlot.nightNumber,
      caseId: seasonSlot.id,
      masterVariant: false,
    };
  }

  // If today's scheduled night is not yet published, serve the active playable rotation
  const idx = diffDays % playable.length;
  const isRematchCycle = playable.length >= 10 && diffDays >= playable.length;
  return {
    dayId,
    nightNumber: isRematchCycle ? diffDays + 1 : idx + 1,
    caseId: playable[idx].id,
    masterVariant: isRematchCycle,
  };
}

export type RecommendationStage =
  | 'tier1-onboarding'
  | 'tier2-progression'
  | 'tier3-mastery'
  | 'daily-rematch';

export interface RecommendedCaseResult {
  caseId: string;
  nightNumber: number;
  tier: DifficultyTier;
  stage: RecommendationStage;
  isDailyMatch: boolean;
  allCompleted: boolean;
  completedCount: number;
  totalCount: number;
  reasonLabel: string;
}

/**
 * Progressive Tier 1 -> Tier 2 -> Tier 3 recommendation engine (never skips ahead):
 * - If any Tier 1 dossier (Nights 1-4) remains uncompleted, recommends an uncompleted Tier 1 dossier
 *   (preferring today's Daily Trial if it is among uncompleted Tier 1 dossiers, else lowest nightNumber).
 * - Once all Tier 1 dossiers are completed, recommends an uncompleted Tier 2 dossier (Nights 5-8),
 *   never skipping ahead to Tier 3.
 * - Once all Tier 1 and Tier 2 dossiers are completed, recommends an uncompleted Tier 3 dossier (Nights 9-10).
 * - Once all 10 dossiers are completed, recommends today's Daily Trial (or Master Rematch).
 */
export function resolveRecommendedCase(
  completedCaseIds: readonly string[],
  dailyAssignment: DailyTrialAssignment
): RecommendedCaseResult {
  const playableEntries = SEASON_ONE_CATALOG.filter((entry) => entry.playable).sort(
    (a, b) => a.nightNumber - b.nightNumber
  );
  if (playableEntries.length === 0) {
    throw new Error('No playable entries registered in SEASON_ONE_CATALOG');
  }

  const completedSet = new Set(completedCaseIds);
  const completedCount = playableEntries.filter((entry) => completedSet.has(entry.id)).length;
  const totalCount = playableEntries.length;

  const tier1Remaining = playableEntries.filter(
    (entry) => entry.difficultyTier === 1 && !completedSet.has(entry.id)
  );
  if (tier1Remaining.length > 0) {
    const pick =
      tier1Remaining.find((entry) => entry.id === dailyAssignment.caseId) ?? tier1Remaining[0];
    return {
      caseId: pick.id,
      nightNumber: pick.nightNumber,
      tier: pick.difficultyTier,
      stage: 'tier1-onboarding',
      isDailyMatch: pick.id === dailyAssignment.caseId,
      allCompleted: false,
      completedCount,
      totalCount,
      reasonLabel:
        pick.id === dailyAssignment.caseId
          ? "Today's Reddit Chronicle · Tier I Opening Vigil"
          : 'Tier I Recommended · Master the Opening Vigils First',
    };
  }

  const tier2Remaining = playableEntries.filter(
    (entry) => entry.difficultyTier === 2 && !completedSet.has(entry.id)
  );
  if (tier2Remaining.length > 0) {
    const pick =
      tier2Remaining.find((entry) => entry.id === dailyAssignment.caseId) ?? tier2Remaining[0];
    return {
      caseId: pick.id,
      nightNumber: pick.nightNumber,
      tier: pick.difficultyTier,
      stage: 'tier2-progression',
      isDailyMatch: pick.id === dailyAssignment.caseId,
      allCompleted: false,
      completedCount,
      totalCount,
      reasonLabel:
        pick.id === dailyAssignment.caseId
          ? "Today's Reddit Chronicle · Tier II Rising Tribunal"
          : 'Tier II Unlocked · Next Step on the Magistrate Ladder',
    };
  }

  const tier3Remaining = playableEntries.filter(
    (entry) => entry.difficultyTier >= 3 && !completedSet.has(entry.id)
  );
  if (tier3Remaining.length > 0) {
    const pick =
      tier3Remaining.find((entry) => entry.id === dailyAssignment.caseId) ?? tier3Remaining[0];
    return {
      caseId: pick.id,
      nightNumber: pick.nightNumber,
      tier: pick.difficultyTier,
      stage: 'tier3-mastery',
      isDailyMatch: pick.id === dailyAssignment.caseId,
      allCompleted: false,
      completedCount,
      totalCount,
      reasonLabel:
        pick.id === dailyAssignment.caseId
          ? "Today's Reddit Chronicle · Tier III High Tribunal"
          : 'Tier III Grand Trial · All Earlier Vigils Sealed',
    };
  }

  const dailyEntry =
    playableEntries.find((entry) => entry.id === dailyAssignment.caseId) ?? playableEntries[0];
  return {
    caseId: dailyEntry.id,
    nightNumber: dailyAssignment.nightNumber,
    tier: dailyEntry.difficultyTier,
    stage: 'daily-rematch',
    isDailyMatch: true,
    allCompleted: true,
    completedCount,
    totalCount,
    reasonLabel: dailyAssignment.masterVariant
      ? "Master Rematch · Today's Reddit Chronicle"
      : "Season Complete · Revisit Today's Reddit Chronicle",
  };
}
