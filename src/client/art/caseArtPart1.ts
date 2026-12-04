/**
 * Verified static WebP oil-painting asset manifest for Nights 1-5 (100 files).
 * Every URL listed here is physically generated under public/art/<caseId>/.
 */
export type ArtMood = 'calm' | 'nervous' | 'defensive' | 'broken';

export interface CaseArtEntry {
  cover?: string;
  openings?: readonly [string, string, string] | readonly string[];
  witnesses?: Record<string, Partial<Record<ArtMood, string>>>;
  evidences?: Record<string, string>;
  verdictBg?: string;
}

function buildWitnessArt(caseId: string, witnessIds: readonly string[]) {
  const out: Record<string, Record<ArtMood, string>> = {};
  for (const wid of witnessIds) {
    out[wid] = {
      calm: `/art/${caseId}/${wid}_calm.webp`,
      nervous: `/art/${caseId}/${wid}_nervous.webp`,
      defensive: `/art/${caseId}/${wid}_defensive.webp`,
      broken: `/art/${caseId}/${wid}_broken.webp`,
    };
  }
  return out;
}

function buildEvidenceArt(caseId: string, evidenceIds: readonly string[]) {
  const out: Record<string, string> = {};
  for (const eid of evidenceIds) {
    out[eid] = `/art/${caseId}/${eid}.webp`;
  }
  return out;
}

function buildCaseArt(
  caseId: string,
  witnessIds: readonly string[],
  evidenceIds: readonly string[]
): CaseArtEntry {
  return {
    cover: `/art/${caseId}/cover.webp`,
    openings: [
      `/art/${caseId}/open_0.webp`,
      `/art/${caseId}/open_1.webp`,
      `/art/${caseId}/open_2.webp`,
    ],
    witnesses: buildWitnessArt(caseId, witnessIds),
    evidences: buildEvidenceArt(caseId, evidenceIds),
    verdictBg: `/art/${caseId}/verdict_bg.webp`,
  };
}

export const CASE_ART_PART1: Record<string, CaseArtEntry> = {
  'ides-of-march': buildCaseArt(
    'ides-of-march',
    ['brutus', 'antony', 'faberius'],
    ['ev-scroll', 'ev-will', 'ev-clasp']
  ),
  'christopher-marlowe': buildCaseArt(
    'christopher-marlowe',
    ['frizer', 'poley', 'skeres'],
    ['ev-inquest', 'ev-reckoning', 'ev-summons']
  ),
  'martin-guerre': buildCaseArt(
    'martin-guerre',
    ['arnaud', 'pierre', 'bertrande'],
    ['ev-last', 'ev-deed', 'ev-scar']
  ),
  'pazzi-conspiracy': buildCaseArt(
    'pazzi-conspiracy',
    ['bagnone', 'montesecco', 'deacon'],
    ['ev-confession', 'ev-bell', 'ev-letter']
  ),
  'princes-in-the-tower': buildCaseArt(
    'princes-in-the-tower',
    ['tyrrell', 'brackenbury', 'argentine'],
    ['ev-key', 'ev-warrant', 'ev-psalter']
  ),
};
