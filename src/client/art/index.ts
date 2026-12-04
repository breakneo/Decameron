import type { EmotionMood } from '../../shared/types';
import { CASE_ART_PART1, type ArtMood, type CaseArtEntry } from './caseArtPart1';
import { CASE_ART_PART2 } from './caseArtPart2';

export type { ArtMood, CaseArtEntry };
export type PortraitMoodInput = EmotionMood | ArtMood;

type FlexibleCaseArt = CaseArtEntry & Record<string, unknown>;

const MERGED_CASE_ART: Record<string, FlexibleCaseArt> = {
  ...(CASE_ART_PART1 as Record<string, FlexibleCaseArt>),
  ...(CASE_ART_PART2 as Record<string, FlexibleCaseArt>),
};

export function normalizeArtMood(mood: PortraitMoodInput): ArtMood {
  if (mood === 'guarded' || mood === 'defensive') return 'defensive';
  if (mood === 'sweating' || mood === 'nervous') return 'nervous';
  if (mood === 'broken') return 'broken';
  return 'calm';
}

export function getCaseCoverArt(caseId: string): string | undefined {
  const entry = MERGED_CASE_ART[caseId];
  if (!entry) return undefined;
  return typeof entry.cover === 'string' ? entry.cover : undefined;
}

export function getOpeningArt(caseId: string, idx: number): string | undefined {
  const entry = MERGED_CASE_ART[caseId];
  if (!entry) return undefined;
  if (Array.isArray(entry.openings) && typeof entry.openings[idx] === 'string') {
    return entry.openings[idx];
  }
  const flatKey = `open_${idx}`;
  return typeof entry[flatKey] === 'string' ? (entry[flatKey] as string) : undefined;
}

export function getWitnessPortrait(
  caseId: string,
  witnessId: string,
  mood: PortraitMoodInput
): string | undefined {
  const entry = MERGED_CASE_ART[caseId];
  if (!entry) return undefined;
  const artMood = normalizeArtMood(mood);

  const witnessEntry = entry.witnesses?.[witnessId];
  if (witnessEntry) {
    return witnessEntry[artMood] ?? witnessEntry.calm;
  }

  const flatExact = entry[`${witnessId}_${artMood}`];
  if (typeof flatExact === 'string') return flatExact;
  const flatCalm = entry[`${witnessId}_calm`];
  return typeof flatCalm === 'string' ? flatCalm : undefined;
}

export function getEvidenceArt(caseId: string, evId: string): string | undefined {
  const entry = MERGED_CASE_ART[caseId];
  if (!entry) return undefined;
  if (entry.evidences && typeof entry.evidences[evId] === 'string') {
    return entry.evidences[evId];
  }
  return typeof entry[evId] === 'string' ? (entry[evId] as string) : undefined;
}

export function getVerdictArt(caseId: string): string | undefined {
  const entry = MERGED_CASE_ART[caseId];
  if (!entry) return undefined;
  if (typeof entry.verdictBg === 'string') return entry.verdictBg;
  return typeof entry.verdict_bg === 'string' ? (entry.verdict_bg as string) : undefined;
}
