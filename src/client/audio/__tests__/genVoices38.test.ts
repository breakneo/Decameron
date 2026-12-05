import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it, vi } from 'vitest';

interface VoiceJob {
  caseId: string;
  caseTitle: string;
  difficultyTier: number;
  track: 'character' | 'narrator';
  model: string;
  voice: string;
  direction: string;
  mood: string;
  npcId: string;
  relUrl: string;
  outPath: string;
  spoken: string;
  textHash: string;
  fallbackLite?: boolean;
  tag: string;
}

interface ModelState {
  model: string;
  lastCallAt: number;
  minIntervalMs: number;
  recentCallTimestamps: number[];
  exhausted: boolean;
  exhaustedReason: string | null;
  recorded: number;
  failed: number;
  successStreak: number;
  daily429Recoveries: number;
}

interface GenVoices38Module {
  CHARACTER_MODEL: string;
  NARRATOR_MODEL: string;
  SLIDING_WINDOW_MS: number;
  SLIDING_WINDOW_MAX_CALLS: number;
  DAILY_429_COOLDOWNS_MS: number[];
  PACIFIC_DAILY_QUOTA: number;
  parseCliArgs: (argv?: string[]) => {
    dryRun: boolean;
    syncOnly: boolean;
    force: boolean;
    maxClipsThisRun: number;
    onlyCases: Set<string> | null;
    fallbackLiteCases: Set<string>;
  };
  computeVoiceTextHash: (model: string, voice: string, mood: string, spoken: string) => string;
  createModelState: (modelName: string) => ModelState;
  pruneRecentCallTimestamps: (timestamps: number[], now: number, windowMs?: number) => number[];
  waitForRateLimitSlot: (
    modelState: ModelState,
    opts?: {
      getGlobalSpendCooldownUntil?: () => number;
      nowFn?: () => number;
      sleepFn?: (ms: number) => Promise<void>;
      windowMs?: number;
      maxCallsPerWindow?: number;
      shouldAbort?: () => boolean;
    }
  ) => Promise<number>;
  isVoiceJobCompleted: (
    job: VoiceJob,
    progress: { completed?: Record<string, { textHash?: string }> },
    opts?: {
      force?: boolean;
      allowFallbackHash?: boolean;
      isFileValid?: (filePath: string) => boolean;
    }
  ) => boolean;
  applyFallbackLiteToPendingJobs: (
    pendingJobs: VoiceJob[],
    fallbackLiteCases: Set<string>
  ) => VoiceJob[];
  getPacificDayWindow: (nowMs?: number) => {
    startMs: number;
    endMs: number;
    startIso: string;
    endIso: string;
  };
  summarizePacificDayRecorded: (
    progress: { completed?: Record<string, { model?: string; recordedAt?: string }> },
    opts?: { nowMs?: number; remainingCount?: number; dailyQuota?: number }
  ) => {
    window: { startMs: number; endMs: number; startIso: string; endIso: string };
    windowLabel: string;
    countsByModel: Record<string, number>;
    flashCount: number;
    liteCount: number;
    dailyQuota: number;
    remainingCount: number;
    underQuotaAndIncomplete: boolean;
  };
  executeModelWorker: (opts: {
    modelName: string;
    jobs: VoiceJob[];
    state: ModelState;
    callTts: (
      job: VoiceJob,
      state: ModelState
    ) => Promise<{
      ok: boolean;
      status?: number;
      isDaily?: boolean;
      isSpendLimit?: boolean;
      retryDelayMs?: number | null;
      err?: string;
      raw?: Buffer;
    }>;
    encodeMp3: (raw: Buffer, job: VoiceJob) => { dur: number; size: number };
    flushState: () => void;
    onJobSaved?: (job: VoiceJob, meta: { dur: number; size: number }) => void;
    sleepFn: (ms: number) => Promise<void>;
    isShuttingDown?: () => boolean;
    reserveSlot?: () => { allowed: boolean; slotNum: number; targetTotal: number };
    releaseSlot?: () => void;
    dailyCooldownsMs?: number[];
    nowFn?: () => number;
    logger?: Pick<Console, 'log' | 'warn' | 'error'>;
  }) => Promise<void>;
}

const scriptUrl = pathToFileURL(path.resolve(process.cwd(), 'scripts/gen_voices_38.mjs')).href;
const mod = (await import(scriptUrl)) as GenVoices38Module;

function makeJob(overrides: Partial<VoiceJob> = {}): VoiceJob {
  const model = overrides.model ?? mod.CHARACTER_MODEL;
  const voice = overrides.voice ?? 'Sadaltager';
  const mood = overrides.mood ?? 'card';
  const spoken = overrides.spoken ?? 'I saw the seal broken before midnight.';
  return {
    caseId: 'joan-of-arc',
    caseTitle: 'The Relapse of Joan of Arc',
    difficultyTier: 2,
    track: 'character',
    model,
    voice,
    direction: 'stern witness',
    mood,
    npcId: 'cauchon',
    relUrl: '/audio/voice/joan_of_arc_slip_1.mp3',
    outPath: '/tmp/joan_of_arc_slip_1.mp3',
    spoken,
    textHash: mod.computeVoiceTextHash(model, voice, mood, spoken),
    fallbackLite: false,
    tag: 'slip:1',
    ...overrides,
  };
}

const silentLogger = {
  log: () => {},
  warn: () => {},
  error: () => {},
};

describe('gen_voices_38.mjs anti-early-stop hardening', () => {
  it('enforces a strict 61s sliding window (<= 9 calls per 61000ms) and waits until oldest timestamp expires', async () => {
    const state = mod.createModelState(mod.CHARACTER_MODEL);
    let now = 100_000;
    const sleeps: number[] = [];
    const callTimes: number[] = [];

    const nowFn = () => now;
    const sleepFn = async (ms: number) => {
      sleeps.push(ms);
      now += ms;
    };

    // Perform 12 sequential requests; minIntervalMs is 6500ms, so 9 calls span 52000ms
    // and the 10th call would land at +58500ms without the 61s sliding window guard.
    for (let i = 0; i < 12; i += 1) {
      const ts = await mod.waitForRateLimitSlot(state, {
        getGlobalSpendCooldownUntil: () => 0,
        nowFn,
        sleepFn,
      });
      callTimes.push(ts);
    }

    // 10th call (index 9) must wait until callTimes[0] + 61000ms = 161000ms
    expect(callTimes[0]).toBe(100_000);
    expect(callTimes[8]).toBe(152_000);
    expect(callTimes[9]).toBe(161_000);
    expect(sleeps[8]).toBe(9000); // 6500ms minInterval + 2500ms sliding-window delta = 9000ms from 152000

    // Verify invariant: in EVERY 61000ms window, strictly <= 9 calls occur
    for (let i = 0; i < callTimes.length; i += 1) {
      const windowEnd = callTimes[i];
      const inWindow = callTimes.filter((t) => t <= windowEnd && windowEnd - t < mod.SLIDING_WINDOW_MS);
      expect(inWindow.length).toBeLessThanOrEqual(mod.SLIDING_WINDOW_MAX_CALLS);
    }
    expect(state.recentCallTimestamps.length).toBeLessThanOrEqual(mod.SLIDING_WINDOW_MAX_CALLS);
  });

  it('prunes timestamps older than 61000ms before sending and handles burst minIntervalMs=0 safely', async () => {
    const state = mod.createModelState(mod.CHARACTER_MODEL);
    state.minIntervalMs = 0;
    let now = 10_000;
    const sleeps: number[] = [];

    for (let i = 0; i < 9; i += 1) {
      await mod.waitForRateLimitSlot(state, {
        getGlobalSpendCooldownUntil: () => 0,
        nowFn: () => now,
        sleepFn: async (ms) => {
          sleeps.push(ms);
          now += ms;
        },
      });
    }
    expect(sleeps).toEqual([]);
    expect(state.recentCallTimestamps).toHaveLength(9);

    // 10th call at exact same timestamp must wait full 61000ms
    await mod.waitForRateLimitSlot(state, {
      getGlobalSpendCooldownUntil: () => 0,
      nowFn: () => now,
      sleepFn: async (ms) => {
        sleeps.push(ms);
        now += ms;
      },
    });
    expect(sleeps).toEqual([61000]);
    expect(now).toBe(71_000);
    expect(state.recentCallTimestamps).toEqual([71_000]);
  });

  it('does NOT stop on initial per_day 429; runs [65s, 120s, 180s] cross-shard cooldowns with flushState and recovers on success', async () => {
    const state = mod.createModelState(mod.CHARACTER_MODEL);
    const jobs = [
      makeJob({ tag: 'slip:1', relUrl: '/audio/voice/j1.mp3' }),
      makeJob({ tag: 'slip:2', relUrl: '/audio/voice/j2.mp3' }),
    ];

    const sleepCalls: number[] = [];
    const flushEvents: string[] = [];
    const savedTags: string[] = [];
    let job1Calls = 0;
    let job2Calls = 0;

    await mod.executeModelWorker({
      modelName: mod.CHARACTER_MODEL,
      jobs,
      state,
      callTts: async (job) => {
        if (job.tag === 'slip:1') {
          job1Calls += 1;
          // Initial hit + 2 failed cross-shard re-checks, then 3rd re-check succeeds!
          if (job1Calls <= 3) {
            return { ok: false, status: 429, isDaily: true, err: 'GenerateRequestsPerDay exceeded' };
          }
          return { ok: true, raw: Buffer.from('ok-1') };
        }
        job2Calls += 1;
        // Job 2 hits 1 transient per_day 429 and recovers immediately on first 65s re-check
        // (proving daily429Count was reset to 0 after job 1 recovered).
        if (job2Calls === 1) {
          return { ok: false, status: 429, isDaily: true, err: 'GenerateRequestsPerDay exceeded' };
        }
        return { ok: true, raw: Buffer.from('ok-2') };
      },
      encodeMp3: () => ({ dur: 4.5, size: 12000 }),
      flushState: () => {
        flushEvents.push(`flush@${sleepCalls.length}`);
      },
      onJobSaved: (job) => {
        savedTags.push(job.tag);
      },
      sleepFn: async (ms) => {
        sleepCalls.push(ms);
      },
      logger: silentLogger,
    });

    expect(state.exhausted).toBe(false);
    expect(state.recorded).toBe(2);
    expect(state.failed).toBe(0);
    expect(state.daily429Recoveries).toBe(2);
    expect(savedTags).toEqual(['slip:1', 'slip:2']);
    expect(sleepCalls).toEqual([65000, 120000, 180000, 65000]);
    // Every cooldown must flush state BEFORE sleeping
    expect(flushEvents).toEqual(['flush@0', 'flush@1', 'flush@2', 'flush@3']);
  });

  it('marks model exhausted only after 4 consecutive per_day 429s (initial + 3 cross-shard cooldowns)', async () => {
    const state = mod.createModelState(mod.CHARACTER_MODEL);
    const jobs = [
      makeJob({ tag: 'slip:1', relUrl: '/audio/voice/j1.mp3' }),
      makeJob({ tag: 'slip:2', relUrl: '/audio/voice/j2.mp3' }),
    ];

    const sleepCalls: number[] = [];
    const flushMock = vi.fn();
    let callCount = 0;

    await mod.executeModelWorker({
      modelName: mod.CHARACTER_MODEL,
      jobs,
      state,
      callTts: async () => {
        callCount += 1;
        return { ok: false, status: 429, isDaily: true, err: 'quota_per_day_exhausted' };
      },
      encodeMp3: () => ({ dur: 4.5, size: 12000 }),
      flushState: flushMock,
      sleepFn: async (ms) => {
        sleepCalls.push(ms);
      },
      logger: silentLogger,
    });

    expect(callCount).toBe(4); // 1 initial + 3 cross-shard verification retries
    expect(sleepCalls).toEqual([65000, 120000, 180000]);
    expect(flushMock).toHaveBeenCalledTimes(4); // 3 pre-cooldown flushes + 1 final stop flush
    expect(state.exhausted).toBe(true);
    expect(state.exhaustedReason).toBe('quota_per_day_exhausted');
    expect(state.recorded).toBe(0);
    expect(state.failed).toBe(0);
  });

  it('computes Pacific-day window (UTC+8 16:00 -> next 16:00) and warns when flash < 100 and incomplete', () => {
    // 2026-12-05 15:30+08:00 == 2026-12-05T07:30:00Z -> still inside [2026-12-04 16:00+08, 2026-12-05 16:00+08)
    const beforeBoundaryMs = Date.parse('2026-12-05T07:30:00.000Z');
    const winBefore = mod.getPacificDayWindow(beforeBoundaryMs);
    expect(winBefore.startIso).toBe('2026-12-04T08:00:00.000Z');
    expect(winBefore.endIso).toBe('2026-12-05T08:00:00.000Z');

    // 2026-12-05 16:00+08:00 == 2026-12-05T08:00:00Z -> rolls over to [2026-12-05 16:00+08, 2026-12-06 16:00+08)
    const atBoundaryMs = Date.parse('2026-12-05T08:00:00.000Z');
    const winAt = mod.getPacificDayWindow(atBoundaryMs);
    expect(winAt.startIso).toBe('2026-12-05T08:00:00.000Z');
    expect(winAt.endIso).toBe('2026-12-06T08:00:00.000Z');

    const progress = {
      completed: {
        // Previous Pacific day (must be excluded from new window)
        '/audio/voice/old.mp3': {
          model: mod.CHARACTER_MODEL,
          recordedAt: '2026-12-05T07:59:59.000Z',
        },
        // Current Pacific day: 2 flash + 1 lite
        '/audio/voice/new_flash_1.mp3': {
          model: mod.CHARACTER_MODEL,
          recordedAt: '2026-12-05T08:02:00.000Z',
        },
        '/audio/voice/new_flash_2.mp3': {
          model: mod.CHARACTER_MODEL,
          recordedAt: '2026-12-05T09:15:00.000Z',
        },
        '/audio/voice/new_lite_1.mp3': {
          model: mod.NARRATOR_MODEL,
          recordedAt: '2026-12-05T08:05:00.000Z',
        },
      },
    };

    const incompleteSummary = mod.summarizePacificDayRecorded(progress, {
      nowMs: Date.parse('2026-12-05T10:00:00.000Z'),
      remainingCount: 15,
    });
    expect(incompleteSummary.flashCount).toBe(2);
    expect(incompleteSummary.liteCount).toBe(1);
    expect(incompleteSummary.underQuotaAndIncomplete).toBe(true);

    // When all clips are complete (remainingCount === 0), < 100 must NOT warn
    const completeSummary = mod.summarizePacificDayRecorded(progress, {
      nowMs: Date.parse('2026-12-05T10:00:00.000Z'),
      remainingCount: 0,
    });
    expect(completeSummary.underQuotaAndIncomplete).toBe(false);
  });

  it('locks models strictly by default and only routes pending character clips of --fallback-lite-cases to lite', () => {
    // Default CLI: fallback disabled
    const defaultCli = mod.parseCliArgs(['--dry-run']);
    expect(defaultCli.fallbackLiteCases.size).toBe(0);

    // Explicit CLI: supports space-separated and '=' forms, ignores stray flag tokens
    expect([...mod.parseCliArgs(['--fallback-lite-cases', 'alexander-cup, knights-templar']).fallbackLiteCases]).toEqual([
      'alexander-cup',
      'knights-templar',
    ]);
    expect([...mod.parseCliArgs(['--fallback-lite-cases=knights-templar']).fallbackLiteCases]).toEqual([
      'knights-templar',
    ]);
    expect(mod.parseCliArgs(['--fallback-lite-cases', '--dry-run']).fallbackLiteCases.size).toBe(0);

    // Build mixed jobs: 1 already recorded with flash in target case, 1 pending character in target case,
    // 1 pending narrator in target case, 1 pending character in another case.
    const alreadyDoneFlash = makeJob({
      caseId: 'knights-templar',
      relUrl: '/audio/voice/kt_done.mp3',
      tag: 'slip:done',
    });
    const pendingTargetChar = makeJob({
      caseId: 'knights-templar',
      relUrl: '/audio/voice/kt_pending.mp3',
      tag: 'slip:pending',
    });
    const pendingTargetNar = makeJob({
      caseId: 'knights-templar',
      track: 'narrator',
      model: mod.NARRATOR_MODEL,
      npcId: 'narrator',
      voice: 'Algenib',
      mood: 'narrator',
      relUrl: '/audio/voice/kt_nar.mp3',
      tag: 'opening:0',
    });
    const pendingOtherChar = makeJob({
      caseId: 'alexander-cup',
      relUrl: '/audio/voice/ac_pending.mp3',
      tag: 'slip:ac',
    });

    const progress = {
      completed: {
        [alreadyDoneFlash.relUrl]: {
          model: mod.CHARACTER_MODEL,
          textHash: alreadyDoneFlash.textHash,
        },
      },
    };
    const allJobs = [alreadyDoneFlash, pendingTargetChar, pendingTargetNar, pendingOtherChar];

    // 1) Default empty fallback set -> untouched
    const defaultPending = mod.applyFallbackLiteToPendingJobs(
      allJobs.filter(
        (j) => !mod.isVoiceJobCompleted(j, progress, { isFileValid: () => true })
      ),
      new Set()
    );
    expect(defaultPending.find((j) => j.relUrl === pendingTargetChar.relUrl)?.model).toBe(
      mod.CHARACTER_MODEL
    );
    expect(defaultPending.find((j) => j.relUrl === pendingOtherChar.relUrl)?.model).toBe(
      mod.CHARACTER_MODEL
    );

    // 2) With --fallback-lite-cases knights-templar:
    // - alreadyDoneFlash stays completed (never re-recorded with lite)
    // - pendingTargetChar switches to NARRATOR_MODEL with lite textHash
    // - pendingOtherChar remains strictly locked to CHARACTER_MODEL
    const fallbackSet = new Set(['knights-templar']);
    const pendingWithFallback = mod.applyFallbackLiteToPendingJobs(
      allJobs.filter(
        (j) =>
          !mod.isVoiceJobCompleted(j, progress, {
            allowFallbackHash: fallbackSet.has(j.caseId),
            isFileValid: () => true,
          })
      ),
      fallbackSet
    );

    expect(pendingWithFallback.map((j) => j.relUrl)).not.toContain(alreadyDoneFlash.relUrl);
    const routedTarget = pendingWithFallback.find((j) => j.relUrl === pendingTargetChar.relUrl)!;
    expect(routedTarget.model).toBe(mod.NARRATOR_MODEL);
    expect(routedTarget.fallbackLite).toBe(true);
    expect(routedTarget.textHash).toBe(
      mod.computeVoiceTextHash(
        mod.NARRATOR_MODEL,
        pendingTargetChar.voice,
        pendingTargetChar.mood,
        pendingTargetChar.spoken
      )
    );

    const untouchedOther = pendingWithFallback.find((j) => j.relUrl === pendingOtherChar.relUrl)!;
    expect(untouchedOther.model).toBe(mod.CHARACTER_MODEL);
    expect(untouchedOther.fallbackLite).toBe(false);
  });
});
