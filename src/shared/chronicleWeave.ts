import { DOUBT } from './gameReducer';
import type { CaseDefinition, EndingId, FactVersion, GameState } from './types';

export type ChronicleCarrierId =
  | 'roman-papyrus'
  | 'medieval-vellum'
  | 'renaissance-folio'
  | 'enlightenment-dossier';

export interface ChronicleCarrierMeta {
  id: ChronicleCarrierId;
  name: string;
  eraTag: string;
  substrateNote: string;
  className: string;
}

export const CHRONICLE_CARRIERS: Record<ChronicleCarrierId, ChronicleCarrierMeta> = {
  'roman-papyrus': {
    id: 'roman-papyrus',
    name: 'Classical Papyrus Scroll',
    eraTag: 'Antiquity · Reed & Ochre Ink',
    substrateNote: 'Senatorial & Royal Court Roll',
    className: 'carrier-roman-papyrus',
  },
  'medieval-vellum': {
    id: 'medieval-vellum',
    name: 'Illuminated Vellum Codex',
    eraTag: 'Medieval · Calfskin & Rubric',
    substrateNote: 'Chancery & Ecclesiastical Register',
    className: 'carrier-medieval-vellum',
  },
  'renaissance-folio': {
    id: 'renaissance-folio',
    name: 'Renaissance Letterpress Folio',
    eraTag: 'Early Modern · Laid Rag Paper',
    substrateNote: 'Printed Chancery & Parlement Quarto',
    className: 'carrier-renaissance-folio',
  },
  'enlightenment-dossier': {
    id: 'enlightenment-dossier',
    name: 'Bastille Secret Dossier',
    eraTag: 'Grand Siècle · Royal Ledger Stock',
    substrateNote: 'Sealed State Archive Dispatch',
    className: 'carrier-enlightenment-dossier',
  },
};

const CASE_CARRIER_MAP: Record<string, ChronicleCarrierId> = {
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

export interface CaseRubricProfile {
  folioLabel: string;
  dateline: string;
  archivalCode: string;
  rubricMotto: string;
  courtChamber: string;
  doubtClauses: Record<string, string>;
}

const CASE_RUBRIC_PROFILES: Record<string, CaseRubricProfile> = {
  'ides-of-march': {
    folioLabel: 'LIBER I · ACTA CURIAE',
    dateline: 'Acta Curiae · Rome, Idus Martiae, 44 BC',
    archivalCode: 'ROTULUS SENAT. XLIV',
    rubricMotto: 'Veritas Temporis Filia',
    courtChamber: 'Curia of Pompey',
    doubtClauses: {
      A: 'whether the blades in Pompey’s Curia sprang from sudden fury or midnight rehearsal',
      B: 'whose hand stayed Artemidorus’s warning scroll before Caesar’s litter',
      C: 'why Consul Mark Antony lingered beyond the bronze portico doors',
      D: 'by whose warrant Caesar’s signet ledger and testament left the Temple of Vesta',
    },
  },
  'alexander-cup': {
    folioLabel: 'ROTULUS IX · EPHEMERIDES REGIAE',
    dateline: 'Ephemerides Regiae · Babylon, Month of Daesius, 323 BC',
    archivalCode: 'PAPYRUS BABYL. CCCXXIII',
    rubricMotto: 'In Vino Ac Silentio',
    courtChamber: 'Palace of Nebuchadnezzar',
    doubtClauses: {
      A: 'whether marsh fever or chilled Nonacris venom felled the King after the Cup of Heracles',
      B: 'by what secret passage the mule-hoof phial reached the banquet cistern',
      C: 'how Chiliarch Perdiccas came into possession of the royal signet ring',
      D: 'why the hourly lines of the Royal Ephemerides were scraped before dawn',
    },
  },
  'knights-templar': {
    folioLabel: 'CODEX X · ACTA COMMISSIONIS',
    dateline: 'Acta Commissionis · Paris, Friday, 13 October 1307',
    archivalCode: 'COD. PAR. MCCCVII',
    rubricMotto: 'Sub Sigillo Inquisitoris',
    courtChamber: 'Paris Temple Keep',
    doubtClauses: {
      A: 'whether the Grand Master’s heresy admissions were freely uttered or torn loose in the cellar',
      B: 'what became of the Paris Temple’s silver wagons before the Friday raid',
      C: 'whether the nationwide arrest writs answered fresh heresy or a month-old treasury design',
      D: 'what promise moved Esquieu de Floyran to surrender the Temple’s key charts',
    },
  },
  'joan-of-arc': {
    folioLabel: 'CODEX VII · PROCESSUS NULLITATIS',
    dateline: 'Processus Nullitatis · Rothomagi, May 1431',
    archivalCode: 'COD. ROTH. MCCCCXXXI',
    rubricMotto: 'Ex Actis Apostolicis',
    courtChamber: 'Château de Bouvreuil',
    doubtClauses: {
      A: 'which abjuration text Joan truly marked beside the Saint-Ouen scaffold',
      B: 'why the Maid resumed soldier’s attire inside her tower cell on Trinity Sunday',
      C: 'how the forty-line Latin confession entered the bound Rouen register',
      D: 'why canonical custody and Joan’s appeal for a women’s church prison vanished from the record',
    },
  },
  'princes-in-the-tower': {
    folioLabel: 'CODEX V · INQUISITIO TURRIS',
    dateline: 'Inquisitio Turris · London, Autumn of 1483',
    archivalCode: 'COD. LOND. MCCCCLXXXIII',
    rubricMotto: 'Silentium Intra Muros',
    courtChamber: 'The Garden Tower',
    doubtClauses: {
      A: 'which royal emissary ascended the Garden Tower stair under midnight warrant',
      B: 'what befell Edward V and his brother inside the hushed bedchamber',
      C: 'how the greased iron key passed out of Constable Brackenbury’s keeping',
      D: 'what passed during Dr. John Argentine’s final visits beside the young king’s psalter',
    },
  },
  'pazzi-conspiracy': {
    folioLabel: 'FOLIO IV · ATTI DELLA SIGNORIA',
    dateline: 'Atti della Signoria · Florence, 26 April 1478',
    archivalCode: 'FOL. FLOR. MCCCCLXXVIII',
    rubricMotto: 'Pro Republica Et Veritate',
    courtChamber: 'Palazzo Vecchio',
    doubtClauses: {
      A: 'why two clerics rather than a condottiere captain drew steel beside the high altar',
      B: 'by what inked signal the conspirators timed their strike to the Elevation bell',
      C: 'whether the assault was a private banking vendetta or backed by Roman lances',
      D: 'why the heavy north bronze door of the New Sacristy stood unlatched at High Mass',
    },
  },
  'martin-guerre': {
    folioLabel: 'FOLIO III · ARREST MEMORABLE',
    dateline: 'Parlement de Toulouse · Languedoc, September 1560',
    archivalCode: 'FOL. TOL. MDLX',
    rubricMotto: 'Nomen Et Cicatrix',
    courtChamber: 'Parlement of Toulouse',
    doubtClauses: {
      A: 'whether the eloquent claimant of Artigat was lawful Martin Guerre or Arnaud du Tilh',
      B: 'how the newcomer mastered Martin’s boyhood memories and wedding-night secrets',
      C: 'why Uncle Pierre waited nearly three harvests before raising the cry of imposture',
      D: 'whether Bertrande de Rols was wholly deceived or kept prudent silence for her hearth',
    },
  },
  'kirk-o-field': {
    folioLabel: 'FOLIO VI · ACTA CONSILII',
    dateline: 'Acta Consilii · Edinburgh, 10 February 1567',
    archivalCode: 'FOL. EDIN. MDLXVII',
    rubricMotto: 'Ex Cinere Veritas',
    courtChamber: 'Scottish Privy Council',
    doubtClauses: {
      A: 'how iron-hooped Dunbar powder casks entered the vaulted cellar beneath Kirk o’ Field',
      B: 'whether gunpowder blast or orchard stranglers claimed Lord Darnley’s breath',
      C: 'whose hand stripped the black velvet hangings and passed the postern key before dusk',
      D: 'whether the Queen’s departure for Holyroodhouse was whim or foreknown signal',
    },
  },
  'christopher-marlowe': {
    folioLabel: 'FOLIO II · INQUISITIO POST MORTEM',
    dateline: 'Coroner’s Inquest · Deptford Strand, 30 May 1593',
    archivalCode: 'FOL. DEPT. MDXCIII',
    rubricMotto: 'Quod Scripsi Scripsi',
    courtChamber: 'Queen’s Household Inquest',
    doubtClauses: {
      A: 'whether a drunken reckoning dispute truly sparked the fatal supper at Deptford Strand',
      B: 'how Ingram Frizer’s twelve-penny blade struck two inches above Marlowe’s right eye',
      C: 'under what authority Robert Poley sat inside Eleanor Bull’s parlor that afternoon',
      D: 'whither Christopher Marlowe’s notebooks and heresy papers vanished after dusk',
    },
  },
  'iron-mask': {
    folioLabel: 'DOSSIER VIII · REGISTRE DE LA BASTILLE',
    dateline: 'Registre de la Bastille · Paris, 19 November 1703',
    archivalCode: 'ARCH. BAST. MDCCIII',
    rubricMotto: 'Sub Sigillo Regis',
    courtChamber: 'Chancery of the Bastille',
    doubtClauses: {
      A: 'who the masked captive of the Bertaudière truly was beneath the black velvet',
      B: 'whence came the Saint-Paul burial entry naming “Marchioly, aged forty-five”',
      C: 'why the stone plaster was scraped bare and every linen burned at dawn',
      D: 'whether Father Giraut was suffered to hear a free, unguarded final confession',
    },
  },
};

export type VerdictChoiceKind = 'truth' | 'official' | 'scapegoat' | 'doubt';

export interface WovenArticle {
  factId: string;
  romanIndex: string;
  articleHeader: string;
  kind: VerdictChoiceKind;
  stanceBadge: string;
  truthProven: boolean;
  prose: string;
  cardSnippet: string;
}

export interface WovenChronicle {
  caseId: string;
  caseTitle: string;
  eraLine: string;
  locationLine: string;
  carrier: ChronicleCarrierMeta;
  folioLabel: string;
  dateline: string;
  archivalCode: string;
  officeTitle: string;
  rubricMotto: string;
  courtChamber: string;
  endingId: EndingId;
  endingTitle: string;
  grade: string;
  gradeCode: 'S' | 'A' | 'B' | 'C';
  sealTitle: string;
  sealLegend: string;
  articles: WovenArticle[];
  colophon: string;
  signatureLine: string;
  truthCount: number;
  totalFacts: number;
  rulesCleared: number;
  totalRules: number;
  coveragePct: number;
  candlesLeft: number;
  maxCandles: number;
  turns: number;
}

const ROMAN_ARTICLES = ['I', 'II', 'III', 'IV', 'V', 'VI'] as const;

/** Deterministic carrier resolution covering all 10 Season 1 cases and any future case */
export function resolveChronicleCarrier(
  caseDef: Pick<CaseDefinition, 'id' | 'eraYear'>
): ChronicleCarrierId {
  const mapped = CASE_CARRIER_MAP[caseDef.id];
  if (mapped) return mapped;
  if (caseDef.eraYear < 500) return 'roman-papyrus';
  if (caseDef.eraYear <= 1485) return 'medieval-vellum';
  if (caseDef.eraYear <= 1650) return 'renaissance-folio';
  return 'enlightenment-dossier';
}

function normalizeClauseText(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!trimmed) return 'the matter stands noted in the margin.';
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function lowerInitialIfSafe(sentence: string): string {
  const trimmed = sentence.trim();
  if (!trimmed) return trimmed;
  // Preserve proper nouns and titles at start of clauses (e.g., Brutus, Caesar, Joan, Sir, Dr., Lord, Governor, Bishop)
  if (
    /^(Brutus|Caesar|Antony|Faberius|Trebonius|Mistress|Frizer|Nicholas|Skeres|Poley|Marlowe|Arnaud|Bertrande|Pierre|Captain|Bagnone|Archbishop|Deacon|Sir|Edward|Constable|Dr\.|French|Lord|Lady|Darnley|Joan|English|Chief|Bishop|Saint-Mars|Parish|Father|Lieutenant|Iollas|Cassander|Perdiccas|Philip|Grand|Defector|Royal|De|Keeper|Floyran|The Vestal|The Queen)\b/.test(
      trimmed
    )
  ) {
    return trimmed;
  }
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

function fallbackDoubtClause(question: string): string {
  const cleaned = question.trim().replace(/\?+$/, '').trim();
  if (!cleaned) return 'how the night’s events truly unfolded';
  return `the unresolved question of ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}`;
}

function classifyChoice(version: FactVersion | undefined): VerdictChoiceKind {
  if (!version) return 'doubt';
  if (version.isTruth) return 'truth';
  if (version.scapegoat) return 'scapegoat';
  return 'official';
}

const TRUTH_LEADS = [
  'First, the bench stripped away every rehearsed excuse and entered the unvarnished fact into the permanent roll:',
  'Second, cross-examination broke the sworn pretext and fixed the deed beyond dispute:',
  'Third, the candlelit inquiry pierced the quiet collusion surrounding the chamber:',
  'Fourth, the final seal was lifted so posterity might read what powerful hands sought to bury:',
] as const;

const OFFICIAL_PROVEN_LEADS = [
  'First, although midnight depositions exposed a darker design, statecraft stayed the quill, and the register entered the smooth official line:',
  'Second, despite sworn proofs laid bare upon the desk, diplomatic prudence prevailed in the fair copy:',
  'Third, choosing quiet over upheaval, the scribe set aside the harsher testimony and inscribed the court’s preferred account:',
  'Fourth, with the candle burning low, the archive bowed to expedience and sealed the authorized version:',
] as const;

const OFFICIAL_UNPROVEN_LEADS = [
  'First, with no decisive breach forced in the opening depositions, the register carried forward the official account:',
  'Second, finding the witness’s front unbroken before dawn, the clerk entered the received version of record:',
  'Third, lacking sworn contradiction to overturn the chancery papers, the roll preserved the standing narrative:',
  'Fourth, the final article passed unchallenged into the archive under its customary wording:',
] as const;

const SCAPEGOAT_LEADS = [
  'First, to shield loftier patrons from ruin, the writ fastened full blame upon a lesser figure:',
  'Second, rather than implicate the chamber’s true architects, the bench closed the matter upon a convenient scapegoat:',
  'Third, the sentence turned sharply downward, laying the night’s scandal on an expendable servant:',
  'Fourth, expedience demanded a single name to bear the court’s wrath, and the clerk recorded it:',
] as const;

const DOUBT_LEADS = [
  'First, the quill halted non liquet; sworn voices clashed without yielding certainty on',
  'Second, this article remains suspended in open ink, posterity left to judge',
  'Third, the tapers waned before contradiction could settle the matter of',
  'Fourth, the chronicler refused to feign certainty and left an unsealed margin regarding',
] as const;

const STANCE_BADGES: Record<VerdictChoiceKind, string> = {
  truth: 'Inscribed in Truth',
  official: 'Curial Veiling',
  scapegoat: 'Sentence of Expediency',
  doubt: 'Left Non Liquet',
};

const SEAL_META: Record<
  EndingId,
  { title: (gradeCode: string) => string; legend: string }
> = {
  truth: {
    title: (g) => `VERITAS · ${g}`,
    legend: 'SIGILLUM VERITATIS · IRON QUILL',
  },
  curved: {
    title: (g) => `CURIA · ${g}`,
    legend: 'SUB SILENTIO · DIPLOMATIC SEAL',
  },
  scapegoat: {
    title: (g) => `EXPEDIENS · ${g}`,
    legend: 'CULPA TRANSFUSA · WRIT OF BLAME',
  },
  partial: {
    title: (g) => `INCOMPLETA · ${g}`,
    legend: 'EX PARTE · HALF CHRONICLE',
  },
  sealed: {
    title: (g) => `SIGILLATA · ${g}`,
    legend: 'NON LIQUET · ARCHIVE SEALED',
  },
};

function buildColophon(params: {
  endingId: EndingId;
  gradeCode: 'S' | 'A' | 'B' | 'C';
  truthCount: number;
  totalFacts: number;
  rulesCleared: number;
  totalRules: number;
  candlesLeft: number;
  courtChamber: string;
}): string {
  const {
    endingId,
    gradeCode,
    truthCount,
    totalFacts,
    rulesCleared,
    totalRules,
    candlesLeft,
    courtChamber,
  } = params;
  const taperPhrase =
    candlesLeft === 0
      ? 'as the final taper drowned in wax at daybreak'
      : candlesLeft === 1
        ? 'with a single trembling taper left before dawn'
        : `with ${candlesLeft} wax tapers still burning before daybreak`;

  if (endingId === 'truth') {
    if (gradeCode === 'S' && rulesCleared >= totalRules) {
      return `Closed at ${courtChamber} ${taperPhrase}. Every contradiction across the night was broken (${rulesCleared}/${totalRules}), leaving an unblemished chronicle that neither crown nor faction can erase.`;
    }
    if (gradeCode === 'S') {
      return `Closed at ${courtChamber} ${taperPhrase}. All ${totalFacts} core truths stand etched in iron gall ink (${rulesCleared}/${totalRules} contradictions exposed), earning the Iron Quill for the archives.`;
    }
    return `Closed at ${courtChamber} ${taperPhrase}. All ${totalFacts} core truths were restored to the record, though ${Math.max(0, totalRules - rulesCleared)} quieter contradictions lingered in the shadows of the hall.`;
  }

  if (endingId === 'curved') {
    return `Closed at ${courtChamber} ${taperPhrase}. Though the chronicler uncovered truth behind the sworn masks, the fair copy bent to the court’s calm—preserving peace at the price of candor.`;
  }

  if (endingId === 'scapegoat') {
    return `Closed at ${courtChamber} ${taperPhrase}. A lesser name absorbed the ink of condemnation while the higher conspirators walked free into morning light.`;
  }

  if (endingId === 'partial') {
    return `Closed at ${courtChamber} ${taperPhrase}. Only ${truthCount} of ${totalFacts} core doubts reached the daylight of proof; half the chronicle stands sharp, while the rest awaits a bolder hand.`;
  }

  return `Closed at ${courtChamber} ${taperPhrase}. The official parchment endured intact and the deeper design went unproved; the wax seal closes over silence until another vigil breaks it.`;
}

/**
 * Weaves a complete, deterministic Western historical chronicle entry from the exact
 * four verdict rulings, ending classification, rank, and remaining wax tapers.
 */
export function weaveChronicleEntry(state: GameState): WovenChronicle {
  const { caseDef } = state;
  const ending = state.ending ?? {
    id: 'sealed' as EndingId,
    ...caseDef.endings.sealed,
    truthCount: 0,
    rulesCleared: state.usedRuleIds.length,
    totalRules: caseDef.contradictions.length,
    coveragePct:
      caseDef.contradictions.length > 0
        ? Math.round((state.usedRuleIds.length / caseDef.contradictions.length) * 100)
        : 0,
  };

  const carrierId = resolveChronicleCarrier(caseDef);
  const carrier = CHRONICLE_CARRIERS[carrierId];
  const rubric = CASE_RUBRIC_PROFILES[caseDef.id] ?? {
    folioLabel: `CHRONICON · ${caseDef.chronicleTitle.toUpperCase()}`,
    dateline: `${caseDef.chronicleTitle} · ${caseDef.eraLine}`,
    archivalCode: `ARCH. ${Math.abs(caseDef.eraYear)}`,
    rubricMotto: 'Veritas Temporis Filia',
    courtChamber: caseDef.locationLine,
    doubtClauses: {},
  };

  const articles: WovenArticle[] = caseDef.facts.map((fact, idx) => {
    const pickId = state.verdictChoices[fact.id] ?? DOUBT;
    const pickedVersion = fact.versions.find((v) => v.id === pickId);
    const truthVersion = fact.versions.find((v) => v.isTruth);
    const truthProven = Boolean(
      truthVersion && state.unlockedVersionIds.includes(truthVersion.id)
    );
    const kind = classifyChoice(pickedVersion);
    const romanIndex = ROMAN_ARTICLES[idx] ?? String(idx + 1);
    const articleHeader = `Articulus ${romanIndex}`;
    const leadSlot = idx % 4;

    let prose: string;
    let cardSnippet: string;

    if (kind === 'truth' && pickedVersion) {
      const clause = normalizeClauseText(pickedVersion.text);
      prose = `${TRUTH_LEADS[leadSlot]} ${clause}`;
      cardSnippet = clause;
    } else if (kind === 'scapegoat' && pickedVersion) {
      const clause = normalizeClauseText(pickedVersion.text);
      prose = `${SCAPEGOAT_LEADS[leadSlot]} ${clause}`;
      cardSnippet = `Writ of blame: ${lowerInitialIfSafe(clause)}`;
    } else if (kind === 'official' && pickedVersion) {
      const clause = normalizeClauseText(pickedVersion.text);
      const lead = truthProven
        ? OFFICIAL_PROVEN_LEADS[leadSlot]
        : OFFICIAL_UNPROVEN_LEADS[leadSlot];
      prose = `${lead} ${clause}`;
      cardSnippet = truthProven
        ? `Veiled by prudence: ${lowerInitialIfSafe(clause)}`
        : `Entered as official record: ${lowerInitialIfSafe(clause)}`;
    } else {
      const doubtClause =
        rubric.doubtClauses[fact.id] ?? fallbackDoubtClause(fact.question);
      prose = `${DOUBT_LEADS[leadSlot]} ${doubtClause}.`;
      cardSnippet = `Non liquet — unresolved: ${doubtClause}.`;
    }

    const stanceBadge =
      kind === 'official' && !truthProven
        ? 'Received Record'
        : STANCE_BADGES[kind];

    return {
      factId: fact.id,
      romanIndex,
      articleHeader,
      kind,
      stanceBadge,
      truthProven,
      prose,
      cardSnippet,
    };
  });

  const sealMeta = SEAL_META[ending.id];
  const colophon = buildColophon({
    endingId: ending.id,
    gradeCode: ending.gradeCode,
    truthCount: ending.truthCount,
    totalFacts: caseDef.facts.length,
    rulesCleared: ending.rulesCleared,
    totalRules: ending.totalRules,
    candlesLeft: state.candles,
    courtChamber: rubric.courtChamber,
  });

  const taperWord = state.candles === 1 ? 'Wax Taper' : 'Wax Tapers';
  const signatureLine = `Subscribed by ${caseDef.chroniclerRole} · ${state.candles}/${state.maxCandles} ${taperWord} Remaining · Contradictions ${ending.rulesCleared}/${ending.totalRules}`;

  return {
    caseId: caseDef.id,
    caseTitle: caseDef.title,
    eraLine: caseDef.eraLine,
    locationLine: caseDef.locationLine,
    carrier,
    folioLabel: rubric.folioLabel,
    dateline: rubric.dateline,
    archivalCode: rubric.archivalCode,
    officeTitle: caseDef.chroniclerRole,
    rubricMotto: rubric.rubricMotto,
    courtChamber: rubric.courtChamber,
    endingId: ending.id,
    endingTitle: ending.title,
    grade: ending.grade,
    gradeCode: ending.gradeCode,
    sealTitle: sealMeta.title(ending.gradeCode),
    sealLegend: sealMeta.legend,
    articles,
    colophon,
    signatureLine,
    truthCount: ending.truthCount,
    totalFacts: caseDef.facts.length,
    rulesCleared: ending.rulesCleared,
    totalRules: ending.totalRules,
    coveragePct: ending.coveragePct,
    candlesLeft: state.candles,
    maxCandles: state.maxCandles,
    turns: state.turn,
  };
}
