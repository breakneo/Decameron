import { PLAYABLE_CASE_LIST, SEASON_ONE_CATALOG } from './cases';

/** Launch epoch in UTC for deterministic Daily Trial scheduling */
export const EPOCH_UTC_ISO = '2026-12-01T00:00:00Z';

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
