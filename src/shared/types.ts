/**
 * Decameron — Core Domain Types
 * 100% deterministic historical mystery engine shared by Client and Server.
 */

export type ActionType =
  | 'REVISE_ALIBI'
  | 'COUNTER_ACCUSE'
  | 'DEFLECT_LIE'
  | 'LOCK_EVIDENCE'
  | 'CRACK_CONFESS'
  | 'EVADE_SOFT';

export type EmotionMood = 'calm' | 'guarded' | 'sweating' | 'broken';

export type BgmTheme =
  | 'crown-chamber'
  | 'state-tribunal'
  | 'magistrate-court'
  | 'chronicle-hall';

export type WeatherTheme =
  | 'snow'
  | 'blizzard'
  | 'sleet'
  | 'rain'
  | 'autumn-rain'
  | 'heat-dust'
  | 'dawn-mist';

export type DifficultyTier = 1 | 2 | 3 | 4 | 5;

/** Four Books of the Decameron (unnumbered, equal standing) */
export type CaseCategory = 'crown' | 'state' | 'magistrate' | 'lore';

export type EndingId = 'truth' | 'curved' | 'scapegoat' | 'sealed' | 'partial';

export type ClashOutcome = 'hit' | 'bluff' | 'bluff_hold' | 'repeat' | 'miss' | 'locked';

export type FlairRank =
  | 'Novice Scribe'
  | 'Town Bailiff'
  | 'Royal Inquisitor'
  | 'Grand Chronicler';

export interface FactVersion {
  id: string;
  text: string;
  isTruth: boolean;
  isOfficial?: boolean;
  scapegoat?: boolean;
}

export interface HistoryStance {
  book: string;
  versionId: string | null;
  note: string;
}

export interface KeyFact {
  id: string;
  question: string;
  initialVersionIds: string[];
  versions: FactVersion[];
  history: HistoryStance[];
}

export interface GlossaryItem {
  term: string;
  meaning: string;
}

export interface HistoricalRecord {
  id: string;
  bookTitle: string;
  authorEra: string;
  stanceLabel: string;
  excerpt: string;
  modernNote: string;
}

export interface RelatedFigure {
  id: string;
  name: string;
  title: string;
  relationTag: string;
  portraitKey: string;
  bio: string;
}

export interface WitnessProfile {
  id: string;
  name: string;
  title: string;
  shortDesc: string;
  historical: boolean;
  portraitKey: string;
  initialCrack: number;
  initialGuard: number;
  secretMotive: string;
  secretSlipId?: string;
  secretUnlockSummary?: string;
  secretUnlockText?: string;
  secretUnlockFacts?: string[];
  confessText: string;
  confessFacts: string[];
  missLine: string;
}

export interface WitnessState extends Omit<WitnessProfile, 'initialCrack' | 'initialGuard'> {
  crack: number;
  guard: number;
  secretUnlocked: boolean;
  confessed: boolean;
  reviseCount: number;
  memory: string[];
  mood: EmotionMood;
}

export interface TestimonySlip {
  id: string;
  npcId: string;
  timeIndex: number;
  version: number;
  summary: string;
  history: string[];
  originalText: string;
  currentText: string;
  location: string;
  present: string[];
  lastReply?: string;
  bluffed?: boolean;
  locked?: boolean;
  unlockHint?: string;
}

export interface EvidenceCard {
  id: string;
  title: string;
  shortLabel: string;
  artKey: string;
  detail: string;
}

export interface ContradictionBluffBranch {
  breakGuardMax?: number;
  breakCrackMin?: number;
  newSummary: string;
  newText: string;
  fallbackDialogue: string;
  crackDelta?: number;
  guardDrop?: number;
  note: string;
}

export interface ContradictionRule {
  id: string;
  pair: [string, string];
  requiresRules?: string[];
  speakerNpcId: string;
  revisedSlipId: string;
  action: 'REVISE_ALIBI' | 'COUNTER_ACCUSE';
  accuseNpcId?: string;
  newSummary: string;
  newText: string;
  fallbackDialogue: string;
  crackDelta: number;
  unlockFacts: string[];
  note: string;
  bluff?: ContradictionBluffBranch;
}

export interface VerdictEnding {
  id: EndingId;
  stamp: string;
  grade: string;
  gradeCode: 'S' | 'A' | 'B' | 'C';
  title: string;
  body: string;
  aftermath: string;
  artKey: string;
}

export interface OnboardingStep {
  title: string;
  body: string;
  highlight?: string;
}

export interface CaseDefinition {
  id: string;
  title: string;
  subtitle: string;
  eraLine: string;
  locationLine: string;
  chroniclerRole: string;
  mission: string;
  briefingSummary: string;
  starterPair?: [string, string];
  starterHint?: string;
  onboardingSteps?: OnboardingStep[];
  verdictLead: string;
  chronicleTitle: string;
  backdropKey: string;
  openingShots: { artKey: string; caption: string }[];
  bgmTheme: BgmTheme;
  weatherTheme: WeatherTheme;
  difficultyTier: DifficultyTier;
  category: CaseCategory;
  /** Negative for BC, positive for AD */
  eraYear: number;
  historicalIntro: string;
  historicalRecords: HistoricalRecord[];
  glossary: GlossaryItem[];
  candles: number;
  timeSlots: { label: string; clock: string; caption: string; artKey: string }[];
  npcs: WitnessProfile[];
  relatedFigures?: RelatedFigure[];
  slips: Omit<TestimonySlip, 'history' | 'currentText' | 'version' | 'lastReply'>[];
  evidences: EvidenceCard[];
  contradictions: ContradictionRule[];
  facts: KeyFact[];
  endings: Record<EndingId, Omit<VerdictEnding, 'id'>>;
}

export interface CaseCatalogEntry {
  id: string;
  title: string;
  eraTag: string;
  location: string;
  eraYear: number;
  category: CaseCategory;
  difficultyTier: DifficultyTier;
  playable: boolean;
  nightNumber: number;
  weatherTheme: WeatherTheme;
  bgmTheme: BgmTheme;
}

export interface ActionProposal {
  speakerNpcId: string;
  proposedAction: ActionType;
  dialogue: string;
  revisedText?: string;
  revisedSummary?: string;
}

export interface RuleValidationResult {
  approved: boolean;
  finalAction: ActionType;
  rejectedReason?: string;
}

export interface ClashLog {
  turn: number;
  pairLabels: [string, string];
  speakerNpcId: string;
  outcome: ClashOutcome;
  dialogue: string;
  proposedAction: ActionType;
  finalAction: ActionType;
  approved: boolean;
  rejectedReason?: string;
}

export interface ClashCutscene {
  speakerNpcId: string;
  outcome: ClashOutcome;
  ruleId?: string;
  headline: string;
  dialogue: string;
  newFacts: string[];
  unlockedSecretNpcId?: string;
  confessedNpcId?: string;
  accusedNpcId?: string;
  piercedBluff?: boolean;
  bluffHint?: string;
}

export interface ResolvedEnding extends VerdictEnding {
  truthCount: number;
  rulesCleared: number;
  totalRules: number;
  coveragePct: number;
}

export interface GameState {
  caseDef: CaseDefinition;
  phase: 'splash' | 'opening' | 'briefing' | 'playing' | 'verdict' | 'ended';
  candles: number;
  maxCandles: number;
  masterVariant?: boolean;
  turn: number;
  npcs: WitnessState[];
  slips: TestimonySlip[];
  selectedIds: string[];
  focusedCardId: string | null;
  usedRuleIds: string[];
  bluffedRuleIds: string[];
  unlockedVersionIds: string[];
  notes: string[];
  log: ClashLog[];
  cutscene: ClashCutscene | null;
  verdictChoices: Record<string, string>;
  ending: ResolvedEnding | null;
}

export interface SavedSessionSnapshot {
  caseId: string;
  dayId: string;
  phase: GameState['phase'];
  candles: number;
  maxCandles: number;
  masterVariant?: boolean;
  turn: number;
  npcs: Pick<WitnessState, 'id' | 'crack' | 'guard' | 'secretUnlocked' | 'confessed' | 'reviseCount' | 'memory' | 'mood'>[];
  slips: Pick<TestimonySlip, 'id' | 'version' | 'summary' | 'history' | 'currentText' | 'lastReply' | 'bluffed' | 'locked'>[];
  usedRuleIds: string[];
  bluffedRuleIds: string[];
  unlockedVersionIds: string[];
  notes: string[];
  log: ClashLog[];
  verdictChoices: Record<string, string>;
  ending: ResolvedEnding | null;
  updatedAt: string;
}
