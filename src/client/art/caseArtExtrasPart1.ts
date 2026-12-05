/**
 * Verified static WebP oil-painting extras manifest for Nights 1–5 (45 files):
 * - 20 Key Historical Figure portraits: /art/<caseId>/fig_<figId>.webp (<= 512px, <= 60 KB)
 * - 25 Ending scene oil paintings:     /art/<caseId>/ending_<endingId>.webp (<= 960px, <= 85 KB)
 *
 * Every URL listed here is physically generated under public/art/<caseId>/.
 */
export type EndingArtId = 'truth' | 'curved' | 'scapegoat' | 'sealed' | 'partial';

export interface CaseArtExtrasEntry {
  figures: Record<string, string>;
  endings: Record<string, string>;
}

const ENDING_IDS: readonly EndingArtId[] = [
  'truth',
  'curved',
  'scapegoat',
  'sealed',
  'partial',
];

function buildCaseExtras(
  caseId: string,
  figureIds: readonly string[]
): CaseArtExtrasEntry {
  const figures: Record<string, string> = {};
  for (const figId of figureIds) {
    figures[figId] = `/art/${caseId}/fig_${figId}.webp`;
  }
  const endings: Record<string, string> = {};
  for (const endingId of ENDING_IDS) {
    endings[endingId] = `/art/${caseId}/ending_${endingId}.webp`;
  }
  return { figures, endings };
}

export const CASE_ART_EXTRAS_PART1: Record<
  string,
  { figures: Record<string, string>; endings: Record<string, string> }
> = {
  'ides-of-march': buildCaseExtras('ides-of-march', [
    'caesar',
    'calpurnia',
    'artemidorus',
    'trebonius',
  ]),
  'christopher-marlowe': buildCaseExtras('christopher-marlowe', [
    'marlowe',
    'eleanor_bull',
    'walsingham',
    'danby',
  ]),
  'martin-guerre': buildCaseExtras('martin-guerre', [
    'real_martin',
    'jean_coras',
    'cobbler',
    'barber',
  ]),
  'pazzi-conspiracy': buildCaseExtras('pazzi-conspiracy', [
    'lorenzo_medici',
    'giuliano_medici',
    'salviati',
    'poliziano',
  ]),
  'princes-in-the-tower': buildCaseExtras('princes-in-the-tower', [
    'edwardv',
    'richard-york',
    'richardiii',
    'dighton',
  ]),
};
