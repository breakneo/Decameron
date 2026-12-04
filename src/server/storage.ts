import type {
  DailyEndingStats,
  DailySubmissionRecord,
  LeaderboardEntry,
  UserProfile,
} from '../shared/apiTypes';
import type { EndingId, FlairRank, SavedSessionSnapshot } from '../shared/types';
import { getPreviousUtcDayId } from '../shared/dailySchedule';
import { resolveFlairRank } from '../shared/progression';

export interface RedisLike {
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string): Promise<unknown>;
  hGetAll(key: string): Promise<Record<string, string>>;
  hSet(key: string, fieldValues: Record<string, string>): Promise<unknown>;
  hIncrBy(key: string, field: string, value: number): Promise<number>;
  zAdd(key: string, ...members: Array<{ member: string; score: number }>): Promise<number>;
  zRange(
    key: string,
    start: number,
    stop: number,
    options?: { by?: 'rank'; reverse?: boolean }
  ): Promise<Array<{ member: string; score: number }>>;
}

export const REDIS_KEYS = {
  dayStats: (dayId: string) => `decameron:day:${dayId}:stats`,
  dayLeaderboard: (dayId: string) => `decameron:day:${dayId}:leaderboard`,
  dayLeaderboardMeta: (dayId: string) => `decameron:day:${dayId}:lbmeta`,
  dayPost: (dayId: string) => `decameron:day:${dayId}:post`,
  userProfile: (username: string) => `decameron:user:${username}:profile`,
  userDay: (username: string, dayId: string) => `decameron:user:${username}:day:${dayId}`,
};

export interface StoredUserDay {
  savedSession: SavedSessionSnapshot | null;
  submission: DailySubmissionRecord | null;
}

const ENDING_IDS: EndingId[] = ['truth', 'curved', 'scapegoat', 'sealed', 'partial'];

export function createDefaultProfile(username: string): UserProfile {
  return {
    username,
    streak: 0,
    bestStreak: 0,
    lastSolvedDayId: null,
    casesSolved: 0,
    truthWins: 0,
    flair: 'Novice Scribe',
    solvedCaseIds: [],
  };
}

export async function loadUserProfile(
  redis: RedisLike,
  username: string
): Promise<UserProfile> {
  const raw = await redis.get(REDIS_KEYS.userProfile(username));
  if (!raw) return createDefaultProfile(username);
  try {
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return {
      ...createDefaultProfile(username),
      ...parsed,
      username,
      solvedCaseIds: Array.isArray(parsed.solvedCaseIds) ? parsed.solvedCaseIds : [],
    };
  } catch {
    return createDefaultProfile(username);
  }
}

export async function saveUserProfile(
  redis: RedisLike,
  profile: UserProfile
): Promise<void> {
  await redis.set(REDIS_KEYS.userProfile(profile.username), JSON.stringify(profile));
}

export async function loadUserDay(
  redis: RedisLike,
  username: string,
  dayId: string
): Promise<StoredUserDay> {
  const raw = await redis.get(REDIS_KEYS.userDay(username, dayId));
  if (!raw) return { savedSession: null, submission: null };
  try {
    const parsed = JSON.parse(raw) as Partial<StoredUserDay>;
    return {
      savedSession: parsed.savedSession ?? null,
      submission: parsed.submission ?? null,
    };
  } catch {
    return { savedSession: null, submission: null };
  }
}

export async function saveUserDay(
  redis: RedisLike,
  username: string,
  dayId: string,
  record: StoredUserDay
): Promise<void> {
  await redis.set(REDIS_KEYS.userDay(username, dayId), JSON.stringify(record));
}

export async function loadDailyStats(
  redis: RedisLike,
  dayId: string,
  caseId: string
): Promise<DailyEndingStats> {
  const hash = await redis.hGetAll(REDIS_KEYS.dayStats(dayId));
  const num = (k: string) => {
    const v = Number(hash[k] ?? 0);
    return Number.isFinite(v) ? v : 0;
  };
  const totalPlays = num('totalPlays');
  const perfectCount = num('perfectCount');
  const totalCandlesLeft = num('totalCandlesLeft');
  const endings: Record<EndingId, number> = {
    truth: num('end_truth'),
    curved: num('end_curved'),
    scapegoat: num('end_scapegoat'),
    sealed: num('end_sealed'),
    partial: num('end_partial'),
  };

  return {
    dayId,
    caseId,
    totalPlays,
    perfectCount,
    avgCandlesLeft:
      totalPlays > 0 ? Math.round((totalCandlesLeft / totalPlays) * 10) / 10 : 0,
    endings,
  };
}

export async function loadDailyLeaderboard(
  redis: RedisLike,
  dayId: string,
  limit = 20
): Promise<LeaderboardEntry[]> {
  const rows = await redis.zRange(REDIS_KEYS.dayLeaderboard(dayId), 0, limit - 1, {
    by: 'rank',
    reverse: true,
  });
  if (rows.length === 0) return [];
  const metaHash = await redis.hGetAll(REDIS_KEYS.dayLeaderboardMeta(dayId));

  return rows.map((row, idx) => {
    let meta: Partial<LeaderboardEntry> = {};
    if (metaHash[row.member]) {
      try {
        meta = JSON.parse(metaHash[row.member]) as Partial<LeaderboardEntry>;
      } catch {
        meta = {};
      }
    }
    return {
      rank: idx + 1,
      username: row.member,
      score: row.score,
      endingId: (meta.endingId && ENDING_IDS.includes(meta.endingId)
        ? meta.endingId
        : 'partial') as EndingId,
      gradeCode: meta.gradeCode ?? 'B',
      candlesLeft: meta.candlesLeft ?? 0,
      flair: (meta.flair ?? 'Novice Scribe') as FlairRank,
    };
  });
}

export async function recordVerdictAtomic(
  redis: RedisLike,
  username: string,
  submission: DailySubmissionRecord
): Promise<{
  alreadySubmitted: boolean;
  submission: DailySubmissionRecord;
  profile: UserProfile;
  flairChanged: boolean;
}> {
  const existingDay = await loadUserDay(redis, username, submission.dayId);
  const currentProfile = await loadUserProfile(redis, username);

  if (existingDay.submission) {
    return {
      alreadySubmitted: true,
      submission: existingDay.submission,
      profile: currentProfile,
      flairChanged: false,
    };
  }

  // Update daily aggregate stats atomically with hIncrBy
  const statsKey = REDIS_KEYS.dayStats(submission.dayId);
  await Promise.all([
    redis.hIncrBy(statsKey, 'totalPlays', 1),
    redis.hIncrBy(statsKey, `end_${submission.endingId}`, 1),
    redis.hIncrBy(statsKey, 'totalCandlesLeft', Math.max(0, Math.round(submission.candlesLeft))),
    ...(submission.endingId === 'truth' && submission.gradeCode === 'S'
      ? [redis.hIncrBy(statsKey, 'perfectCount', 1)]
      : []),
  ]);

  // Compute updated streak and flair rank
  const prevDay = getPreviousUtcDayId(submission.dayId);
  const nextStreak =
    currentProfile.lastSolvedDayId === submission.dayId
      ? currentProfile.streak
      : currentProfile.lastSolvedDayId === prevDay
        ? currentProfile.streak + 1
        : 1;
  const nextBestStreak = Math.max(currentProfile.bestStreak, nextStreak);
  const solvedSet = new Set(currentProfile.solvedCaseIds);
  solvedSet.add(submission.caseId);
  const nextCasesSolved = currentProfile.casesSolved + 1;
  const nextTruthWins =
    currentProfile.truthWins + (submission.endingId === 'truth' ? 1 : 0);
  const nextFlair = resolveFlairRank(nextCasesSolved, nextTruthWins, nextBestStreak);
  const flairChanged = nextFlair !== currentProfile.flair;

  const updatedProfile: UserProfile = {
    username,
    streak: nextStreak,
    bestStreak: nextBestStreak,
    lastSolvedDayId: submission.dayId,
    casesSolved: nextCasesSolved,
    truthWins: nextTruthWins,
    flair: nextFlair,
    solvedCaseIds: [...solvedSet],
  };

  // Update leaderboard Sorted Set + metadata hash
  await Promise.all([
    redis.zAdd(REDIS_KEYS.dayLeaderboard(submission.dayId), {
      member: username,
      score: submission.score,
    }),
    redis.hSet(REDIS_KEYS.dayLeaderboardMeta(submission.dayId), {
      [username]: JSON.stringify({
        endingId: submission.endingId,
        gradeCode: submission.gradeCode,
        candlesLeft: submission.candlesLeft,
        flair: updatedProfile.flair,
      }),
    }),
    saveUserProfile(redis, updatedProfile),
    saveUserDay(redis, username, submission.dayId, {
      savedSession: existingDay.savedSession,
      submission,
    }),
  ]);

  return {
    alreadySubmitted: false,
    submission,
    profile: updatedProfile,
    flairChanged,
  };
}
