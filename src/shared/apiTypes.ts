import type { EndingId, FlairRank, SavedSessionSnapshot } from './types';

export interface UserProfile {
  username: string;
  streak: number;
  bestStreak: number;
  lastSolvedDayId: string | null;
  casesSolved: number;
  truthWins: number;
  flair: FlairRank;
  solvedCaseIds: string[];
}

export interface DailyEndingStats {
  dayId: string;
  caseId: string;
  totalPlays: number;
  perfectCount: number;
  avgCandlesLeft: number;
  endings: Record<EndingId, number>;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  score: number;
  endingId: EndingId;
  gradeCode: 'S' | 'A' | 'B' | 'C';
  candlesLeft: number;
  flair: FlairRank;
}

export interface DailySubmissionRecord {
  dayId: string;
  caseId: string;
  endingId: EndingId;
  gradeCode: 'S' | 'A' | 'B' | 'C';
  truthCount: number;
  rulesCleared: number;
  totalRules: number;
  candlesLeft: number;
  turns: number;
  score: number;
  submittedAt: string;
  commentPosted?: boolean;
  verdictChoices: Record<string, string>;
}

export interface InitResponse {
  dayId: string;
  nightNumber: number;
  dailyCaseId: string;
  masterVariant: boolean;
  postId: string | null;
  subredditName: string;
  profile: UserProfile;
  savedSession: SavedSessionSnapshot | null;
  todaySubmission: DailySubmissionRecord | null;
  stats: DailyEndingStats;
  leaderboard: LeaderboardEntry[];
  mode: 'devvit' | 'local-preview';
}

export interface SaveStateRequest {
  dayId: string;
  snapshot: SavedSessionSnapshot;
}

export interface SubmitVerdictRequest {
  dayId: string;
  caseId: string;
  endingId: EndingId;
  gradeCode: 'S' | 'A' | 'B' | 'C';
  truthCount: number;
  rulesCleared: number;
  totalRules: number;
  candlesLeft: number;
  turns: number;
  score: number;
  verdictChoices: Record<string, string>;
}

export interface SubmitVerdictResponse {
  alreadySubmitted: boolean;
  submission: DailySubmissionRecord;
  profile: UserProfile;
  stats: DailyEndingStats;
  leaderboard: LeaderboardEntry[];
  flairUpdated: boolean;
}

export interface PostCommentRequest {
  dayId: string;
  caseId: string;
  commentText: string;
}

export interface PostCommentResponse {
  ok: boolean;
  commentId?: string;
  permalink?: string;
  message: string;
}
