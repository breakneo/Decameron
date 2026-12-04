import type {
  DailyEndingStats,
  DailySubmissionRecord,
  InitResponse,
  LeaderboardEntry,
  PostCommentRequest,
  PostCommentResponse,
  SaveStateRequest,
  SubmitVerdictRequest,
  SubmitVerdictResponse,
  UserProfile,
} from '../../shared/apiTypes';
import { getPreviousUtcDayId, getUtcDayId, resolveDailyTrial } from '../../shared/dailySchedule';
import { resolveFlairRank } from '../../shared/progression';
import type { SavedSessionSnapshot } from '../../shared/types';

const LOCAL_STORAGE_KEY = 'decameron_local_preview_v1';

interface LocalStoreData {
  profile: UserProfile;
  sessions: Record<string, SavedSessionSnapshot>;
  submissions: Record<string, DailySubmissionRecord>;
  statsByDay: Record<string, DailyEndingStats>;
  leaderboardByDay: Record<string, LeaderboardEntry[]>;
  postedComments: Record<string, string>;
}

function createSeedStats(dayId: string, caseId: string): DailyEndingStats {
  return {
    dayId,
    caseId,
    totalPlays: 142,
    perfectCount: 38,
    avgCandlesLeft: 3.4,
    endings: {
      truth: 54,
      curved: 29,
      scapegoat: 24,
      partial: 21,
      sealed: 14,
    },
  };
}

function createSeedLeaderboard(): LeaderboardEntry[] {
  return [
    {
      rank: 1,
      username: 'CiceroOfRome',
      score: 8680,
      endingId: 'truth',
      gradeCode: 'S',
      candlesLeft: 5,
      flair: 'Grand Chronicler',
    },
    {
      rank: 2,
      username: 'FlorentineQuill',
      score: 8420,
      endingId: 'truth',
      gradeCode: 'S',
      candlesLeft: 4,
      flair: 'Royal Inquisitor',
    },
    {
      rank: 3,
      username: 'TudorArchivist',
      score: 8140,
      endingId: 'truth',
      gradeCode: 'S',
      candlesLeft: 3,
      flair: 'Royal Inquisitor',
    },
    {
      rank: 4,
      username: 'VenetianScribe',
      score: 7660,
      endingId: 'truth',
      gradeCode: 'A',
      candlesLeft: 3,
      flair: 'Town Bailiff',
    },
    {
      rank: 5,
      username: 'BoccaccioClerk',
      score: 5280,
      endingId: 'curved',
      gradeCode: 'A',
      candlesLeft: 4,
      flair: 'Town Bailiff',
    },
    {
      rank: 6,
      username: 'SenateArchivist',
      score: 4320,
      endingId: 'scapegoat',
      gradeCode: 'B',
      candlesLeft: 3,
      flair: 'Novice Scribe',
    },
  ];
}

function readLocalStore(dayId: string, caseId: string): LocalStoreData {
  const defaultStore: LocalStoreData = {
    profile: {
      username: 'VisitingChronicler',
      streak: 0,
      bestStreak: 0,
      lastSolvedDayId: null,
      casesSolved: 0,
      truthWins: 0,
      flair: 'Novice Scribe',
      solvedCaseIds: [],
    },
    sessions: {},
    submissions: {},
    statsByDay: { [dayId]: createSeedStats(dayId, caseId) },
    leaderboardByDay: { [dayId]: createSeedLeaderboard() },
    postedComments: {},
  };

  if (typeof window === 'undefined' || !window.localStorage) return defaultStore;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return defaultStore;
    const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
    const statsByDay = { ...defaultStore.statsByDay, ...(parsed.statsByDay ?? {}) };
    if (!statsByDay[dayId]) statsByDay[dayId] = createSeedStats(dayId, caseId);
    const leaderboardByDay = {
      ...defaultStore.leaderboardByDay,
      ...(parsed.leaderboardByDay ?? {}),
    };
    if (!leaderboardByDay[dayId]) leaderboardByDay[dayId] = createSeedLeaderboard();
    return {
      profile: { ...defaultStore.profile, ...(parsed.profile ?? {}) },
      sessions: parsed.sessions ?? {},
      submissions: parsed.submissions ?? {},
      statsByDay,
      leaderboardByDay,
      postedComments: parsed.postedComments ?? {},
    };
  } catch {
    return defaultStore;
  }
}

function writeLocalStore(data: LocalStoreData): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore private-mode storage quota failures
  }
}

let activeMode: 'devvit' | 'local-preview' = 'local-preview';

export function getCommunityMode(): 'devvit' | 'local-preview' {
  return activeMode;
}

async function tryApiJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  if (typeof fetch === 'undefined') return null;
  try {
    const resp = await fetch(url, init);
    if (!resp.ok) return null;
    const ct = resp.headers.get('content-type') ?? '';
    if (!ct.includes('application/json')) return null;
    return (await resp.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchInitData(): Promise<InitResponse> {
  const remote = await tryApiJson<InitResponse>('/api/init');
  if (remote && remote.dayId) {
    activeMode = 'devvit';
    return remote;
  }

  activeMode = 'local-preview';
  const dayId = getUtcDayId();
  const assignment = resolveDailyTrial(dayId);
  const store = readLocalStore(dayId, assignment.caseId);
  writeLocalStore(store);

  return {
    dayId,
    nightNumber: assignment.nightNumber,
    dailyCaseId: assignment.caseId,
    masterVariant: assignment.masterVariant,
    postId: null,
    subredditName: 'DecameronDaily',
    profile: store.profile,
    savedSession: store.sessions[dayId] ?? null,
    todaySubmission: store.submissions[dayId] ?? null,
    stats: store.statsByDay[dayId],
    leaderboard: store.leaderboardByDay[dayId],
    mode: 'local-preview',
  };
}

export async function persistSessionState(payload: SaveStateRequest): Promise<void> {
  if (activeMode === 'devvit') {
    await tryApiJson('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return;
  }

  const store = readLocalStore(payload.dayId, payload.snapshot.caseId);
  store.sessions[payload.dayId] = payload.snapshot;
  writeLocalStore(store);
}

export async function submitDailyVerdict(
  payload: SubmitVerdictRequest
): Promise<SubmitVerdictResponse> {
  if (activeMode === 'devvit') {
    const remote = await tryApiJson<SubmitVerdictResponse>('/api/submit-verdict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (remote) return remote;
  }

  const store = readLocalStore(payload.dayId, payload.caseId);
  const existing = store.submissions[payload.dayId];
  if (existing) {
    return {
      alreadySubmitted: true,
      submission: existing,
      profile: store.profile,
      stats: store.statsByDay[payload.dayId],
      leaderboard: store.leaderboardByDay[payload.dayId],
      flairUpdated: false,
    };
  }

  const submission: DailySubmissionRecord = {
    ...payload,
    submittedAt: new Date().toISOString(),
  };

  const stats = store.statsByDay[payload.dayId];
  const prevTotalCandles = stats.avgCandlesLeft * stats.totalPlays;
  stats.totalPlays += 1;
  stats.endings[payload.endingId] += 1;
  if (payload.endingId === 'truth' && payload.gradeCode === 'S') {
    stats.perfectCount += 1;
  }
  stats.avgCandlesLeft =
    Math.round(((prevTotalCandles + payload.candlesLeft) / stats.totalPlays) * 10) / 10;

  const prevDay = getPreviousUtcDayId(payload.dayId);
  const nextStreak =
    store.profile.lastSolvedDayId === payload.dayId
      ? store.profile.streak
      : store.profile.lastSolvedDayId === prevDay
        ? store.profile.streak + 1
        : 1;
  const nextBestStreak = Math.max(store.profile.bestStreak, nextStreak);
  const solved = new Set(store.profile.solvedCaseIds);
  solved.add(payload.caseId);
  const nextSolved = store.profile.casesSolved + 1;
  const nextTruths =
    store.profile.truthWins + (payload.endingId === 'truth' ? 1 : 0);
  const nextFlair = resolveFlairRank(nextSolved, nextTruths, nextBestStreak);
  const flairUpdated = nextFlair !== store.profile.flair;

  store.profile = {
    ...store.profile,
    streak: nextStreak,
    bestStreak: nextBestStreak,
    lastSolvedDayId: payload.dayId,
    casesSolved: nextSolved,
    truthWins: nextTruths,
    flair: nextFlair,
    solvedCaseIds: [...solved],
  };

  const board = store.leaderboardByDay[payload.dayId].filter(
    (e) => e.username !== store.profile.username
  );
  board.push({
    rank: 0,
    username: store.profile.username,
    score: payload.score,
    endingId: payload.endingId,
    gradeCode: payload.gradeCode,
    candlesLeft: payload.candlesLeft,
    flair: store.profile.flair,
  });
  board.sort((a, b) => b.score - a.score);
  store.leaderboardByDay[payload.dayId] = board.slice(0, 20).map((e, i) => ({
    ...e,
    rank: i + 1,
  }));
  store.submissions[payload.dayId] = submission;
  writeLocalStore(store);

  return {
    alreadySubmitted: false,
    submission,
    profile: store.profile,
    stats,
    leaderboard: store.leaderboardByDay[payload.dayId],
    flairUpdated,
  };
}

export async function postVerdictComment(
  payload: PostCommentRequest
): Promise<PostCommentResponse> {
  if (activeMode === 'devvit') {
    const remote = await tryApiJson<PostCommentResponse>('/api/post-comment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (remote) return remote;
  }

  const store = readLocalStore(payload.dayId, payload.caseId);
  if (store.postedComments[payload.dayId]) {
    return {
      ok: true,
      message: 'Your spoiler-free chronicle report is already sealed in the local preview ledger.',
    };
  }
  store.postedComments[payload.dayId] = payload.commentText;
  if (store.submissions[payload.dayId]) {
    store.submissions[payload.dayId].commentPosted = true;
  }
  writeLocalStore(store);

  return {
    ok: true,
    commentId: 'local_preview_comment',
    message: 'Verdict report recorded! (In Reddit r/DecameronDaily, this posts directly to the thread comments.)',
  };
}

export async function tryRequestExpandedMode(nativeEvent?: MouseEvent): Promise<boolean> {
  if (activeMode !== 'devvit' || !nativeEvent) return false;
  try {
    const mod = (await import('@devvit/web/client')) as unknown as {
      getWebViewMode?: () => string;
      requestExpandedMode?: (event: MouseEvent, entry: string) => void;
    };
    if (
      typeof mod.getWebViewMode === 'function' &&
      typeof mod.requestExpandedMode === 'function' &&
      mod.getWebViewMode() === 'inline'
    ) {
      mod.requestExpandedMode(nativeEvent, 'game');
      return true;
    }
  } catch {
    // Running outside Reddit Devvit host — stay in current viewport seamlessly
  }
  return false;
}
