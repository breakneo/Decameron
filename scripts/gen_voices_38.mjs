#!/usr/bin/env node
/**
 * Decameron — Dual Gemini 3.8 TTS Resumable Recording Pipeline
 *
 * Hard Constraints (decameron-case-author v1.0):
 * 1. Character voices strictly locked to `gemini-3.8-flash-tts`:
 *    - Tier 1: 36 clips/case (11 initial + 1 secret + 9 revised + 9 hit cutscene + 3 confess + 3 miss)
 *    - Tier 2-5: 39 clips/case (above 36 + 3 bluff clips shared by card & cutscene)
 * 2. Narrator voices strictly locked to `gemini-3.8-flash-lite-tts`:
 *    - Every case: 11 clips/case (3 opening + 3 relic narrations + 5 endings)
 * 3. Audio master spec: 24kHz mono 48kbps MP3 with ffmpeg loudnorm I=-16 + duration guard.
 * 4. Resumable ledger: scripts/.voice_38_progress.json; never writes phantom URLs to staticVoiceMap.ts.
 *
 * Usage:
 *   node scripts/gen_voices_38.mjs [--dry-run] [--cases ides-of-march] [--limit N] [--force] [--fallback-lite-cases case1,case2]
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const PROGRESS_PATH = path.join(ROOT, 'scripts', '.voice_38_progress.json');
const STATIC_MAP_PATH = path.join(ROOT, 'src', 'client', 'audio', 'staticVoiceMap.ts');

export const CHARACTER_MODEL = 'gemini-3.8-flash-tts';
export const NARRATOR_MODEL = 'gemini-3.8-flash-lite-tts';
export const SLIDING_WINDOW_MS = 61000;
export const SLIDING_WINDOW_MAX_CALLS = 9;
export const DAILY_429_COOLDOWNS_MS = [65000, 120000, 180000];
export const PACIFIC_DAILY_QUOTA = 100;

export function parseCliArgs(argv = process.argv.slice(2)) {
  const dryRun = argv.includes('--dry-run');
  const syncOnly = argv.includes('--sync-only');
  const force = argv.includes('--force');

  const readFlagValue = (flagName) => {
    for (let i = 0; i < argv.length; i += 1) {
      const arg = argv[i];
      if (arg === flagName) {
        const next = argv[i + 1];
        return next && !next.startsWith('--') ? next : null;
      }
      if (arg.startsWith(`${flagName}=`)) {
        return arg.slice(flagName.length + 1) || null;
      }
    }
    return null;
  };

  const rawLimit = readFlagValue('--limit');
  const maxClipsThisRun = rawLimit !== null ? Number(rawLimit) || Infinity : Infinity;

  const parseCaseSet = (raw) => {
    if (!raw) return null;
    const ids = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return ids.length > 0 ? new Set(ids) : null;
  };

  const onlyCases = parseCaseSet(readFlagValue('--cases'));
  const fallbackLiteCases = parseCaseSet(readFlagValue('--fallback-lite-cases')) ?? new Set();

  return {
    dryRun,
    syncOnly,
    force,
    maxClipsThisRun,
    onlyCases,
    fallbackLiteCases,
  };
}

const CLI = parseCliArgs(process.argv.slice(2));
const DRY_RUN = CLI.dryRun;
const SYNC_ONLY = CLI.syncOnly;
const FORCE = CLI.force;
const MAX_CLIPS_THIS_RUN = CLI.maxClipsThisRun;
const ONLY_CASES = CLI.onlyCases;
const FALLBACK_LITE_CASES = CLI.fallbackLiteCases;
const IS_MAIN =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

const keyPath = path.join(os.homedir(), '.config', 'gemini', 'api_key');
const API_KEY =
  process.env.GEMINI_API_KEY ||
  (fs.existsSync(keyPath) ? fs.readFileSync(keyPath, 'utf8').trim() : '');

if (IS_MAIN && !DRY_RUN && !SYNC_ONLY && !API_KEY) {
  console.error('Missing ~/.config/gemini/api_key or GEMINI_API_KEY environment variable');
  process.exit(1);
}

/** Distinct classical British-theatre character voices + resonant narrator */
export const ROLE_ACTING = {
  narrator: {
    voice: 'Algenib',
    direction:
      'a deep, resonant, seasoned classical British historian narrator speaking measured literary English with solemn courtroom gravitas',
  },
  // Night 1: The Ides of March
  brutus: {
    voice: 'Sadaltager',
    direction:
      'a refined, articulate, stoic 41-year-old Roman praetor speaking crisp aristocratic British-theatre English with taut moral conviction',
  },
  antony: {
    voice: 'Fenrir',
    direction:
      'a bold, commanding, sharp-tongued 39-year-old Roman consul and soldier speaking resonant charismatic English with confident swagger',
  },
  faberius: {
    voice: 'Puck',
    direction:
      'a cautious, quick-witted, high-strung 35-year-old Roman chief secretary speaking lighter mid-high nervous English with subtle fear',
  },
  // Night 2: The Death of Christopher Marlowe
  frizer: {
    voice: 'Orus',
    direction:
      'a sharp-edged, taut, calculating 34-year-old Elizabethan estate agent speaking firm British-theatre English with guarded defensive grit',
  },
  poley: {
    voice: 'Charon',
    direction:
      'a deep, velvet-smooth, chillingly composed 44-year-old Elizabethan royal spymaster speaking cultured aristocratic English with quiet menace',
  },
  skeres: {
    voice: 'Enceladus',
    direction:
      'a sly, low-voiced, restless 32-year-old London intelligence broker speaking raspy, hurried British stage English edged with street-level unease',
  },
  // Night 3: The Return of Martin Guerre
  arnaud: {
    voice: 'Algieba',
    direction:
      'a charming, silver-tongued, theatrical 34-year-old Gascon rogue speaking warm, fluent classical stage English with effortless roguish poise',
  },
  pierre: {
    voice: 'Alnilam',
    direction:
      'a gruff, stern, booming 55-year-old Basque-Languedoc patriarch speaking weathered, forceful British-theatre English with simmering pride',
  },
  bertrande: {
    voice: 'Kore',
    direction:
      'a poised, proud, deeply guarded 32-year-old French matron speaking clear, resonant dramatic British-theatre English carrying restrained sorrow',
  },
  // Night 4: The Pazzi Conspiracy
  bagnone: {
    voice: 'Rasalgethi',
    direction:
      'a clipped, tight-lipped, high-strung 35-year-old Florentine priest and chancery scribe speaking precise scholarly English with brittle fervor',
  },
  montesecco: {
    voice: 'Iapetus',
    direction:
      'a gravelly, disciplined, soldierly 42-year-old papal condottiero captain speaking steady, blunt classical stage English with austere honor',
  },
  deacon: {
    voice: 'Schedar',
    direction:
      'an earnest, clear-voiced, shaken 28-year-old Florentine cathedral sacristy deacon speaking devout, measured English trembling with quiet dread',
  },
  // Night 5: The Princes in the Tower (1483 · London)
  tyrrell: {
    voice: 'Charon',
    direction:
      'a cool, calculating, velvet-voiced 38-year-old Tudor courtier and Master of the Horse speaking crisp, dark aristocratic English with icy restraint',
  },
  brackenbury: {
    voice: 'Alnilam',
    direction:
      'a disciplined, deep-chested, battle-tested 48-year-old Constable of the Tower speaking firm, resonant military British English heavy with conflicted honor',
  },
  argentine: {
    voice: 'Enceladus',
    direction:
      'a gentle, scholarly, haunted 42-year-old Cambridge-trained royal physician speaking articulate, slightly hushed English tinged with moral dread',
  },
  // Night 6: The Murder at Kirk o' Field (1567 · Edinburgh)
  paris: {
    voice: 'Achird',
    direction:
      'a nimble, slick-tongued 30-year-old French valet in Scottish court service speaking quick, lighter-pitched English with subtle French cadence and darting evasiveness',
  },
  steward: {
    voice: 'Orus',
    direction:
      'a severe, methodical, tightly buttoned 52-year-old Scottish noble household steward speaking clipped, austere low-mid British-Scottish English with frosty formality',
  },
  nelson: {
    voice: 'Iapetus',
    direction:
      'a bruised, earnest, plainspoken 34-year-old surviving bedchamber servant speaking weathered, slightly breathless northern British English marked by lingering shock',
  },
  // Night 7: The Relapse of Joan of Arc (1431 · Rouen)
  cauchon: {
    voice: 'Zubenelgenubi',
    direction:
      'an imperious, sonorous, politically ruthless 60-year-old Bishop of Beauvais speaking commanding, oratorical classical English with weighty ecclesiastical authority',
  },
  manchon: {
    voice: 'Schedar',
    direction:
      'a precise, guarded, ink-stained 40-year-old tribunal chief notary speaking measured, dry clerical English masking quiet fear beneath legal precision',
  },
  massieu: {
    voice: 'Sadachbia',
    direction:
      'a younger, conscience-stricken 29-year-old court bailiff priest speaking clear, higher-register dramatic English strained by guilt and sudden courage',
  },
  // Night 8: The Man in the Iron Mask (1703 · Paris)
  saintmars: {
    voice: 'Gacrux',
    direction:
      'a weathered, gravelly, flint-hard 77-year-old Bastille Governor and veteran musketeer speaking terse, gravelly low-register English with unyielding iron discipline',
  },
  dujunca: {
    voice: 'Umbriel',
    direction:
      'an orderly, upright, quietly burdened 47-year-old King’s Lieutenant of the Bastille speaking steady, formal mid-register military English with clipped bureaucratic poise',
  },
  giraut: {
    voice: 'Rasalgethi',
    direction:
      'a solemn, soft-spoken, aged 64-year-old Bastille chaplain speaking grave, compassionate, low-toned English carrying the hush of the confessional',
  },
  // Night 9: The Poisoned Cup of Alexander
  iollas: {
    voice: 'Achird',
    direction:
      'a poised, sharp-tongued, brittle 26-year-old Macedonian royal cupbearer speaking refined aristocratic British-theatre English with concealed dread',
  },
  perdiccas: {
    voice: 'Orus',
    direction:
      'a stern, commanding, iron-willed 42-year-old Macedonian guard commander and Chiliarch speaking resonant martial British-theatre English with cool authority',
  },
  philip: {
    voice: 'Iapetus',
    direction:
      'a weary, thoughtful, scholarly 54-year-old Greek campaign physician speaking measured classical British-theatre English shadowed by guilt',
  },
  // Night 10: The Fall of the Knights Templar
  molay: {
    voice: 'Zubenelgenubi',
    direction:
      'a weathered, deep-voiced, dignified 63-year-old Templar Grand Master speaking solemn battle-scarred British-theatre English with resolute gravitas',
  },
  nogaret: {
    voice: 'Sadaltager',
    direction:
      'an icy, razor-sharp, calculating 47-year-old French Keeper of the Royal Seal speaking crisp legalistic aristocratic English with chilling composure',
  },
  floyran: {
    voice: 'Puck',
    direction:
      'a nervous, agile, sharp-eyed 38-year-old defector Templar bursar speaking lighter mid-high furtive English tinged with self-preservation',
  },
};

const FALLBACK_ACTING_POOL = [
  {
    voice: 'Iapetus',
    direction:
      'a clear, guarded historical witness speaking natural British classical stage English',
  },
  {
    voice: 'Orus',
    direction:
      'a stern, calculating historical magistrate speaking crisp aristocratic English',
  },
  {
    voice: 'Leda',
    direction:
      'an earnest, composed historical witness speaking clear dramatic English',
  },
];

const MOOD_DIRECTION = {
  card: 'delivering sworn courtroom testimony in steady, natural dramatic English',
  narrator: 'narrating calmly at an unhurried, gripping historical documentary pace',
  hit: 'visibly shaken and defensive, snapping back or scrambling to revise an alibi',
  bluff: 'cool, smooth, and evasive, deflecting suspicion with polished composure',
  confess: 'emotionally broken and trembling, confessing the hidden truth with heavy weight',
  miss: 'composed and mildly dismissive, brushing aside a baseless accusation',
};

export function resolveRoleActing(npcId, npcIndex = 0) {
  if (ROLE_ACTING[npcId]) return ROLE_ACTING[npcId];
  return FALLBACK_ACTING_POOL[Math.abs(npcIndex) % FALLBACK_ACTING_POOL.length];
}

export function extractSpokenText(raw, { keepFull = false } = {}) {
  const s = String(raw ?? '').trim();
  const quoted = keepFull ? null : s.match(/["“]([^"”]+)["”]/);
  const base = quoted ? quoted[1] : s;
  return base
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function orderCasesForQueue(cases, catalog = []) {
  const nightMap = new Map(
    (catalog || []).map((entry, idx) => [entry.id, entry.nightNumber ?? idx + 1])
  );
  return [...cases].sort((a, b) => {
    const ta = a.difficultyTier ?? 1;
    const tb = b.difficultyTier ?? 1;
    if (ta !== tb) return ta - tb;
    const na = nightMap.get(a.id);
    const nb = nightMap.get(b.id);
    if (typeof na === 'number' && typeof nb === 'number' && na !== nb) return na - nb;
    const ya = typeof a.eraYear === 'number' ? a.eraYear : 0;
    const yb = typeof b.eraYear === 'number' ? b.eraYear : 0;
    if (ya !== yb) return ya - yb;
    return String(a.id).localeCompare(String(b.id));
  });
}

async function loadProjectData() {
  const tmpBundle = path.join(os.tmpdir(), `decameron_tts_bundle_${process.pid}.mjs`);
  esbuild.buildSync({
    stdin: {
      contents: `
        export { PLAYABLE_CASE_LIST, SEASON_ONE_CATALOG } from './src/shared/cases/index.ts';
        export * as voiceMapModule from './src/client/audio/staticVoiceMap.ts';
      `,
      resolveDir: ROOT,
      loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: tmpBundle,
  });
  try {
    return await import(pathToFileURL(tmpBundle).href);
  } finally {
    try {
      fs.unlinkSync(tmpBundle);
    } catch {
      // Ignore cleanup errors
    }
  }
}

export function computeVoiceTextHash(model, voice, mood, spoken) {
  return crypto
    .createHash('sha1')
    .update(`v2-interactions|${model}|${voice}|${mood}|${spoken}`)
    .digest('hex')
    .slice(0, 12);
}

export function buildVoiceJobsForCase(caseDef, existingVoiceMap, existingCutMap, existingIdMap = {}) {
  const jobs = [];
  const seenUrls = new Set();
  const safeSlug = (s) => String(s || '').replace(/[^a-zA-Z0-9_]/g, '_');
  const prefix = safeSlug(caseDef.id).slice(0, 14);
  const npcIndexMap = new Map((caseDef.npcs || []).map((n, idx) => [n.id, idx]));
  const isTier1 = (caseDef.difficultyTier ?? 1) === 1;

  const pushJob = (relUrl, npcId, mood, rawText, tag, mapTargets = {}) => {
    if (seenUrls.has(relUrl)) return;
    seenUrls.add(relUrl);
    const isNarrator = npcId === 'narrator';
    const spoken = extractSpokenText(rawText, { keepFull: isNarrator });
    if (!spoken) throw new Error(`Empty spoken text for ${caseDef.id} / ${tag}`);
    const model = isNarrator ? NARRATOR_MODEL : CHARACTER_MODEL;
    const role = resolveRoleActing(npcId, npcIndexMap.get(npcId) ?? 0);

    jobs.push({
      caseId: caseDef.id,
      caseTitle: caseDef.title,
      difficultyTier: caseDef.difficultyTier ?? 1,
      track: isNarrator ? 'narrator' : 'character',
      model,
      voice: role.voice,
      direction: role.direction,
      mood,
      npcId,
      relUrl,
      outPath: path.join(PUBLIC_DIR, relUrl.replace(/^\//, '')),
      spoken,
      textHash: computeVoiceTextHash(model, role.voice, mood, spoken),
      fallbackLite: false,
      tag,
      voiceKeys: mapTargets.voiceKeys || [],
      cutsceneKeys: mapTargets.cutsceneKeys || [],
      idKeys: mapTargets.idKeys || [],
    });
  };

  // === NARRATOR CLIPS (11 per case · gemini-3.8-flash-lite-tts) ===
  // 1) 3 opening shots
  caseDef.openingShots.forEach((shot, i) => {
    const key = `${caseDef.id}:opening:${i}`;
    const url = existingIdMap[key] || existingCutMap[key] || `/audio/voice/${prefix}_nar_open_${i}.mp3`;
    pushJob(url, 'narrator', 'narrator', shot.caption, key, {
      cutsceneKeys: [key],
      idKeys: [key],
    });
  });

  // 2) 3 relic narrations
  for (const ev of caseDef.evidences) {
    const text = `${ev.title}. ${ev.detail}`;
    const k = `narrator:${extractSpokenText(text, { keepFull: true }).slice(0, 220)}`;
    const idKey = `${caseDef.id}:ev:${ev.id}`;
    const url = existingIdMap[idKey] || existingVoiceMap[k] || `/audio/voice/${prefix}_nar_ev_${safeSlug(ev.id)}.mp3`;
    pushJob(url, 'narrator', 'narrator', text, `ev:${ev.id}`, {
      voiceKeys: [k],
      idKeys: [idKey],
    });
  }

  // 3) 5 ending verdicts
  for (const endId of ['truth', 'curved', 'scapegoat', 'sealed', 'partial']) {
    const end = caseDef.endings[endId];
    const key = `${caseDef.id}:ending:${endId}`;
    const url = existingIdMap[key] || existingCutMap[key] || `/audio/voice/${prefix}_nar_end_${endId}.mp3`;
    pushJob(url, 'narrator', 'narrator', `${end.title}. ${end.body}`, key, {
      cutsceneKeys: [key],
      idKeys: [key],
    });
  }

  // === CHARACTER CLIPS (36 for Tier 1, 39 for Tier 2-5 · gemini-3.8-flash-tts) ===
  // 4) 11 initial testimony slips
  for (const slip of caseDef.slips.filter((s) => !s.locked)) {
    const k = `${slip.npcId}:${extractSpokenText(slip.originalText).slice(0, 220)}`;
    const idKey = `${caseDef.id}:slip:${slip.id}`;
    const url = existingIdMap[idKey] || existingVoiceMap[k] || `/audio/voice/${prefix}_slip_${safeSlug(slip.id)}.mp3`;
    pushJob(url, slip.npcId, 'card', slip.originalText, `slip:${slip.id}`, {
      voiceKeys: [k],
      idKeys: [idKey],
    });
  }

  // 5) 1 locked secret slip unlock testimony
  for (const npc of caseDef.npcs) {
    if (!npc.secretUnlockText) continue;
    const k = `${npc.id}:${extractSpokenText(npc.secretUnlockText).slice(0, 220)}`;
    const idKey = `${caseDef.id}:secret:${npc.id}`;
    const url = existingIdMap[idKey] || existingVoiceMap[k] || `/audio/voice/${prefix}_secret_${safeSlug(npc.id)}.mp3`;
    pushJob(url, npc.id, 'hit', npc.secretUnlockText, `secret:${npc.id}`, {
      voiceKeys: [k],
      idKeys: [idKey],
    });
  }

  // 6) 9 revised testimonies
  for (const rule of caseDef.contradictions) {
    const slip = caseDef.slips.find((s) => s.id === rule.revisedSlipId);
    const k = `${slip.npcId}:${extractSpokenText(rule.newText).slice(0, 220)}`;
    const idKey = `${caseDef.id}:rev:${rule.id}`;
    const url = existingIdMap[idKey] || existingVoiceMap[k] || `/audio/voice/${prefix}_rev_${safeSlug(rule.id)}.mp3`;
    pushJob(url, slip.npcId, 'hit', rule.newText, `rev:${rule.id}`, {
      voiceKeys: [k],
      idKeys: [idKey],
    });
  }

  // 7) 9 hit cutscenes
  for (const rule of caseDef.contradictions) {
    const key = `${caseDef.id}:rule:${rule.id}`;
    const url = existingIdMap[key] || existingCutMap[key] || `/audio/voice/${prefix}_cut_${safeSlug(rule.id)}.mp3`;
    pushJob(url, rule.speakerNpcId, 'hit', rule.fallbackDialogue, key, {
      cutsceneKeys: [key],
      idKeys: [key],
    });
  }

  // 8) 3 confession cutscenes
  for (const npc of caseDef.npcs) {
    const key = `${caseDef.id}:confess:${npc.id}`;
    const url = existingIdMap[key] || existingCutMap[key] || `/audio/voice/${prefix}_cut_confess_${safeSlug(npc.id)}.mp3`;
    pushJob(url, npc.id, 'confess', npc.confessText, key, {
      cutsceneKeys: [key],
      idKeys: [key],
    });
  }

  // 9) 3 miss cutscenes (locked reuses miss MP3)
  for (const npc of caseDef.npcs) {
    const key = `${caseDef.id}:miss:${npc.id}`;
    const lockedKey = `${caseDef.id}:locked:${npc.id}`;
    const url = existingIdMap[key] || existingCutMap[key] || `/audio/voice/${prefix}_cut_miss_${safeSlug(npc.id)}.mp3`;
    pushJob(url, npc.id, 'miss', npc.missLine, key, {
      cutsceneKeys: [key, lockedKey],
      idKeys: [key, lockedKey],
    });
  }

  // 10) Tier 2-5 only: 3 bluff clips (1 clip shared by card & cutscene; Tier 1 never triggers bluff)
  if (!isTier1) {
    for (const rule of caseDef.contradictions) {
      if (!rule.bluff) continue;
      const key = `${caseDef.id}:bluff:${rule.id}`;
      const cardKey = `${rule.speakerNpcId}:${extractSpokenText(rule.bluff.newText).slice(0, 220)}`;
      const url = existingIdMap[key] || existingCutMap[key] || `/audio/voice/${prefix}_bluff_${safeSlug(rule.id)}.mp3`;
      pushJob(url, rule.speakerNpcId, 'bluff', rule.bluff.newText, key, {
        voiceKeys: [cardKey],
        cutsceneKeys: [key],
        idKeys: [key],
      });
    }
  }

  const charCount = jobs.filter((j) => j.track === 'character').length;
  const narCount = jobs.filter((j) => j.track === 'narrator').length;
  const expectedChar = isTier1 ? 36 : 36 + caseDef.contradictions.filter((r) => Boolean(r.bluff)).length;
  if (narCount !== 11 || charCount !== expectedChar) {
    throw new Error(
      `Voice job count mismatch for ${caseDef.id}: got ${charCount} character (expected ${expectedChar}) + ${narCount} narrator (expected 11)`
    );
  }
  return jobs;
}

function loadProgress() {
  if (fs.existsSync(PROGRESS_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(PROGRESS_PATH, 'utf8'));
    } catch {
      // Ignore corrupt file
    }
  }
  return {
    characterModel: CHARACTER_MODEL,
    narratorModel: NARRATOR_MODEL,
    updatedAt: null,
    completed: {},
  };
}

function saveProgress(progress) {
  progress.updatedAt = new Date().toISOString();
  fs.writeFileSync(PROGRESS_PATH, JSON.stringify(progress, null, 2));
}

const MIN_VALID_MP3_BYTES = 3000;

function isValidExistingAudioRelUrl(relUrl) {
  if (!relUrl || typeof relUrl !== 'string') return false;
  const fullPath = path.join(PUBLIC_DIR, relUrl.replace(/^\//, ''));
  try {
    return fs.existsSync(fullPath) && fs.statSync(fullPath).size >= MIN_VALID_MP3_BYTES;
  } catch {
    return false;
  }
}

function syncStaticVoiceMap(
  existingVoiceMap,
  existingCutMap,
  existingIdMap,
  existingBgmMap,
  allJobs,
  { forceWrite = false } = {}
) {
  const nextVoice = {};
  const nextCut = {};
  const nextId = {};

  for (const [k, v] of Object.entries(existingVoiceMap || {})) {
    if (isValidExistingAudioRelUrl(v)) nextVoice[k] = v;
  }
  for (const [k, v] of Object.entries(existingCutMap || {})) {
    if (isValidExistingAudioRelUrl(v)) nextCut[k] = v;
  }
  for (const [k, v] of Object.entries(existingIdMap || {})) {
    if (isValidExistingAudioRelUrl(v)) nextId[k] = v;
  }

  let added = 0;
  for (const job of allJobs) {
    if (!fs.existsSync(job.outPath) || fs.statSync(job.outPath).size < MIN_VALID_MP3_BYTES) continue;
    for (const vk of job.voiceKeys || []) {
      if (nextVoice[vk] !== job.relUrl) {
        nextVoice[vk] = job.relUrl;
        added++;
      }
    }
    for (const ck of job.cutsceneKeys || []) {
      if (nextCut[ck] !== job.relUrl) {
        nextCut[ck] = job.relUrl;
        added++;
      }
    }
    for (const ik of job.idKeys || []) {
      if (nextId[ik] !== job.relUrl) {
        nextId[ik] = job.relUrl;
        added++;
      }
    }
  }

  const prevVoiceKeys = Object.keys(existingVoiceMap || {}).length;
  const prevCutKeys = Object.keys(existingCutMap || {}).length;
  const prevIdKeys = Object.keys(existingIdMap || {}).length;
  const changed =
    forceWrite ||
    added > 0 ||
    Object.keys(nextVoice).length !== prevVoiceKeys ||
    Object.keys(nextCut).length !== prevCutKeys ||
    Object.keys(nextId).length !== prevIdKeys;
  if (!changed) return 0;

  const content = [
    '/**',
    ' * Static pre-recorded voice audio map.',
    ' * Maintained automatically by scripts/gen_voices_38.mjs — ONLY physically present MP3 files',
    ' * may be registered here so the client never emits 404 requests.',
    ' */',
    '',
    `export const STATIC_VOICE_MAP: Record<string, string> = ${JSON.stringify(nextVoice, null, 2)};`,
    '',
    `export const STATIC_CUTSCENE_VOICE_MAP: Record<string, string> = ${JSON.stringify(nextCut, null, 2)};`,
    '',
    '/**',
    ' * Exact deterministic ID voice map (zero truncation risk across all 7 playback nodes).',
    ' * Key formats:',
    ' *   - <caseId>:opening:<0|1|2>',
    ' *   - <caseId>:ev:<evId>',
    ' *   - <caseId>:slip:<slipId>',
    ' *   - <caseId>:secret:<npcId>',
    ' *   - <caseId>:rev:<ruleId>',
    ' *   - <caseId>:bluff:<ruleId>',
    ' *   - <caseId>:rule:<ruleId>',
    ' *   - <caseId>:confess:<npcId>',
    ' *   - <caseId>:miss:<npcId> / <caseId>:locked:<npcId>',
    ' *   - <caseId>:ending:<endingId>',
    ' */',
    `export const STATIC_ID_VOICE_MAP: Record<string, string> = ${JSON.stringify(nextId, null, 2)};`,
    '',
    '/**',
    ' * Available Lyria European classical acoustic BGM tracks.',
    ' * Populated only when static MP3 files exist under public/audio/bgm/.',
    ' */',
    `export const AVAILABLE_BGM_URLS: Record<string, string> = ${JSON.stringify(existingBgmMap ?? {}, null, 2)};`,
    '',
  ].join('\n');

  fs.writeFileSync(STATIC_MAP_PATH, content);
  return added;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function sleepWithSignal(ms, signal) {
  if (!signal) return sleep(ms);
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

export function createModelState(modelName) {
  return {
    model: modelName,
    lastCallAt: 0,
    minIntervalMs: 6500,
    recentCallTimestamps: [],
    exhausted: false,
    exhaustedReason: null,
    recorded: 0,
    failed: 0,
    successStreak: 0,
    daily429Recoveries: 0,
  };
}

export function pruneRecentCallTimestamps(timestamps, now, windowMs = SLIDING_WINDOW_MS) {
  let dropCount = 0;
  while (dropCount < timestamps.length && now - timestamps[dropCount] >= windowMs) {
    dropCount += 1;
  }
  if (dropCount > 0) {
    timestamps.splice(0, dropCount);
  }
  return timestamps;
}

export async function waitForRateLimitSlot(
  modelState,
  {
    getGlobalSpendCooldownUntil = () => globalSpendCooldownUntil,
    nowFn = () => Date.now(),
    sleepFn = sleep,
    windowMs = SLIDING_WINDOW_MS,
    maxCallsPerWindow = SLIDING_WINDOW_MAX_CALLS,
    shouldAbort = () => false,
  } = {}
) {
  if (!Array.isArray(modelState.recentCallTimestamps)) {
    modelState.recentCallTimestamps = [];
  }

  while (!shouldAbort()) {
    const now = nowFn();
    pruneRecentCallTimestamps(modelState.recentCallTimestamps, now, windowMs);

    const modelWait = Math.max(0, modelState.minIntervalMs - (now - modelState.lastCallAt));
    const spendWait = Math.max(0, getGlobalSpendCooldownUntil() - now);
    const windowWait =
      modelState.recentCallTimestamps.length >= maxCallsPerWindow
        ? Math.max(0, modelState.recentCallTimestamps[0] + windowMs - now)
        : 0;
    const waitMs = Math.max(modelWait, spendWait, windowWait);

    if (waitMs <= 0) {
      modelState.recentCallTimestamps.push(now);
      modelState.lastCallAt = now;
      return now;
    }

    await sleepFn(waitMs);
  }

  return nowFn();
}

export function isVoiceJobCompleted(
  job,
  progress,
  {
    force = false,
    allowFallbackHash = false,
    isFileValid = (filePath) => {
      try {
        return fs.existsSync(filePath) && fs.statSync(filePath).size >= MIN_VALID_MP3_BYTES;
      } catch {
        return false;
      }
    },
  } = {}
) {
  if (force) return false;
  const done = progress?.completed?.[job.relUrl];
  if (!done || !isFileValid(job.outPath)) return false;
  if (done.textHash === job.textHash) return true;
  if (allowFallbackHash && job.track === 'character') {
    const liteHash = computeVoiceTextHash(NARRATOR_MODEL, job.voice, job.mood, job.spoken);
    if (done.textHash === liteHash) return true;
  }
  return false;
}

export function applyFallbackLiteToPendingJobs(pendingJobs, fallbackLiteCases) {
  if (!fallbackLiteCases || fallbackLiteCases.size === 0) {
    return pendingJobs;
  }
  return pendingJobs.map((job) => {
    if (job.track !== 'character' || !fallbackLiteCases.has(job.caseId)) {
      return job;
    }
    return {
      ...job,
      model: NARRATOR_MODEL,
      textHash: computeVoiceTextHash(NARRATOR_MODEL, job.voice, job.mood, job.spoken),
      fallbackLite: true,
    };
  });
}

const UTC8_OFFSET_MS = 8 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function getPacificDayWindow(nowMs = Date.now()) {
  // Pacific 00:00 (PST, UTC-8) corresponds to UTC+8 16:00 (UTC 08:00).
  const utc8Date = new Date(nowMs + UTC8_OFFSET_MS);
  const boundaryTodayMs = Date.UTC(
    utc8Date.getUTCFullYear(),
    utc8Date.getUTCMonth(),
    utc8Date.getUTCDate(),
    8,
    0,
    0,
    0
  );
  const startMs = nowMs >= boundaryTodayMs ? boundaryTodayMs : boundaryTodayMs - DAY_MS;
  const endMs = startMs + DAY_MS;
  return {
    startMs,
    endMs,
    startIso: new Date(startMs).toISOString(),
    endIso: new Date(endMs).toISOString(),
  };
}

function formatUtc8Timestamp(ms) {
  const d = new Date(ms + UTC8_OFFSET_MS);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}+08:00`;
}

export function summarizePacificDayRecorded(
  progress,
  { nowMs = Date.now(), remainingCount = 0, dailyQuota = PACIFIC_DAILY_QUOTA } = {}
) {
  const window = getPacificDayWindow(nowMs);
  const countsByModel = {
    [CHARACTER_MODEL]: 0,
    [NARRATOR_MODEL]: 0,
  };

  for (const entry of Object.values(progress?.completed || {})) {
    if (!entry || typeof entry.recordedAt !== 'string') continue;
    const ts = Date.parse(entry.recordedAt);
    if (!Number.isFinite(ts) || ts < window.startMs || ts >= window.endMs) continue;
    const model = entry.model || 'unknown';
    countsByModel[model] = (countsByModel[model] || 0) + 1;
  }

  const flashCount = countsByModel[CHARACTER_MODEL] || 0;
  const liteCount = countsByModel[NARRATOR_MODEL] || 0;
  const underQuotaAndIncomplete = flashCount < dailyQuota && remainingCount > 0;

  return {
    window,
    windowLabel: `${formatUtc8Timestamp(window.startMs)} -> ${formatUtc8Timestamp(window.endMs)}`,
    countsByModel,
    flashCount,
    liteCount,
    dailyQuota,
    remainingCount,
    underQuotaAndIncomplete,
  };
}

function extractRetryDelayMs(bodyText) {
  const m = String(bodyText || '').match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i);
  if (!m) return null;
  const sec = Number(m[1]);
  return Number.isFinite(sec) && sec > 0 ? Math.ceil(sec * 1000) + 2000 : null;
}

function extractAudioFromInteraction(data) {
  if (data?.output_audio?.data) return data.output_audio;
  if (Array.isArray(data?.outputs)) {
    const found = data.outputs.find((o) => (o?.type === 'audio' || o?.mime_type?.startsWith('audio/')) && o?.data);
    if (found) return found;
  }
  if (Array.isArray(data?.steps)) {
    for (const step of data.steps) {
      if (!Array.isArray(step?.content)) continue;
      for (const item of step.content) {
        if ((item?.type === 'audio' || item?.mime_type?.startsWith('audio/')) && item?.data) {
          return item;
        }
      }
    }
  }
  return null;
}

let globalSpendCooldownUntil = 0;

async function callGemini38Tts(job, modelState, { sleepFn = sleep, signal = null } = {}) {
  await waitForRateLimitSlot(modelState, {
    sleepFn,
    shouldAbort: () => Boolean(signal?.aborted),
  });
  if (signal?.aborted) {
    return { ok: false, status: 0, isDaily: false, retryDelayMs: null, err: 'aborted' };
  }

  const style = `${job.direction}, ${MOOD_DIRECTION[job.mood] || MOOD_DIRECTION.card}`;
  const payload = {
    model: job.model,
    input: [
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text: job.spoken,
            annotations: [
              {
                type: 'speech_metadata',
                style,
              },
            ],
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [{ voice: job.voice }],
    },
  };

  let resp;
  let bodyText;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  try {
    resp = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': API_KEY,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    bodyText = await resp.text();
  } catch (netErr) {
    return { ok: false, status: 0, isDaily: false, retryDelayMs: null, err: String(netErr) };
  } finally {
    clearTimeout(timeout);
  }

  if (!resp.ok) {
    const isSpendLimit =
      resp.status === 429 && /spend-based rate limit|spending rate/i.test(bodyText);
    const isDaily =
      resp.status === 429 &&
      !isSpendLimit &&
      /PerDay|per_day|per\s+day|GenerateRequestsPerDay|daily/i.test(bodyText) &&
      !/PerMinute|per_minute|per\s+minute/i.test(bodyText);
    return {
      ok: false,
      status: resp.status,
      isDaily,
      isSpendLimit,
      retryDelayMs: extractRetryDelayMs(bodyText),
      err: bodyText.slice(0, 500),
    };
  }

  let data;
  try {
    data = JSON.parse(bodyText);
  } catch (parseErr) {
    return {
      ok: false,
      status: 200,
      isDaily: false,
      retryDelayMs: null,
      err: `JSON parse failed: ${String(parseErr)}`,
    };
  }

  const audioItem = extractAudioFromInteraction(data);
  if (!audioItem?.data) {
    return {
      ok: false,
      status: 200,
      isDaily: false,
      retryDelayMs: null,
      err: `empty audio (status=${data?.status || 'unknown'})`,
    };
  }
  return { ok: true, raw: Buffer.from(audioItem.data, 'base64'), mimeType: audioItem.mime_type || '' };
}

let tmpDir = null;
let tmpSeq = 0;
function encodeAndValidateMp3(rawBuf, job) {
  if (!tmpDir) tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'decameron-38tts-'));
  tmpSeq += 1;
  const safeId = `${job.tag.replace(/[^a-zA-Z0-9_-]/g, '_')}_${tmpSeq}`;
  const isWav = rawBuf.length >= 4 && rawBuf.subarray(0, 4).toString('ascii') === 'RIFF';
  const rawPath = path.join(tmpDir, `${safeId}.${isWav ? 'wav' : 'pcm'}`);
  const normWav = path.join(tmpDir, `${safeId}_norm.wav`);
  const tmpMp3 = path.join(tmpDir, `${safeId}.mp3`);

  try {
    fs.writeFileSync(rawPath, rawBuf);
    const inputArgs = isWav
      ? ['-i', rawPath]
      : ['-f', 's16le', '-ar', '24000', '-ac', '1', '-i', rawPath];
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputArgs, '-ar', '24000', '-ac', '1', normWav]);
    fs.unlinkSync(rawPath);

    const afChain =
      'silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,loudnorm=I=-16:TP=-1.5:LRA=9';
    execFileSync('ffmpeg', [
      '-y',
      '-loglevel',
      'error',
      '-i',
      normWav,
      '-af',
      afChain,
      '-ar',
      '24000',
      '-ac',
      '1',
      '-b:a',
      '48k',
      tmpMp3,
    ]);
    fs.unlinkSync(normWav);

    const dur = Number(
      execFileSync('ffprobe', [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'default=noprint_wrappers=1:nokey=1',
        tmpMp3,
      ])
        .toString()
        .trim()
    );
    const size = fs.statSync(tmpMp3).size;
    const wordCount = job.spoken.split(/\s+/).filter(Boolean).length;
    const minExpectedDur = Math.max(1.2, wordCount * 0.2);
    const maxExpectedDur = Math.max(45, wordCount * 1.5);
    if (!Number.isFinite(dur) || dur < minExpectedDur || dur > maxExpectedDur || size < MIN_VALID_MP3_BYTES) {
      throw new Error(
        `Invalid MP3 duration/size for ${job.tag}: dur=${dur}s (expected ${minExpectedDur.toFixed(1)}s..${maxExpectedDur.toFixed(1)}s for ${wordCount} words), size=${size}`
      );
    }

    fs.mkdirSync(path.dirname(job.outPath), { recursive: true });
    fs.copyFileSync(tmpMp3, job.outPath);
    fs.unlinkSync(tmpMp3);
    return { dur, size };
  } finally {
    for (const p of [rawPath, normWav, tmpMp3]) {
      try {
        if (fs.existsSync(p)) fs.unlinkSync(p);
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}

function cleanupTmpDir() {
  if (!tmpDir) return;
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch {
    // Ignore cleanup errors
  }
  tmpDir = null;
}

export async function executeModelWorker({
  modelName,
  jobs,
  state,
  callTts = callGemini38Tts,
  encodeMp3 = encodeAndValidateMp3,
  flushState = () => {},
  onJobSaved = () => {},
  sleepFn = sleep,
  isShuttingDown = () => false,
  reserveSlot = () => ({ allowed: true, slotNum: 0, targetTotal: jobs.length }),
  releaseSlot = () => {},
  setGlobalSpendCooldown = (untilMs) => {
    globalSpendCooldownUntil = Math.max(globalSpendCooldownUntil, untilMs);
  },
  dailyCooldownsMs = DAILY_429_COOLDOWNS_MS,
  nowFn = () => Date.now(),
  logger = console,
}) {
  for (const job of jobs) {
    if (isShuttingDown() || state.exhausted) break;
    const reservation = reserveSlot();
    if (!reservation.allowed) break;
    const { slotNum, targetTotal } = reservation;

    let jobSucceeded = false;
    let consecutive429 = 0;
    let daily429Count = 0;
    let spendLimitRetries = 0;
    let generalAttempts = 0;
    const maxGeneralAttempts = 5;
    const maxSpendLimitRetries = 8;

    while (!isShuttingDown() && !state.exhausted) {
      const totalTries =
        generalAttempts + spendLimitRetries + consecutive429 + daily429Count + 1;
      const attemptTag = totalTries > 1 ? ` (retry #${totalTries})` : '';
      logger.log(
        `[${slotNum}/${targetTotal}] ${job.model} | ${job.caseId} | ${job.voice} | ${job.tag}${attemptTag}`
      );

      const res = await callTts(job, state);
      if (!res.ok) {
        if (isShuttingDown()) break;
        if (res.status === 429) {
          state.successStreak = 0;
          if (res.isDaily) {
            daily429Count += 1;
            const totalAllowedHits = dailyCooldownsMs.length + 1;
            if (daily429Count <= dailyCooldownsMs.length) {
              const cooldownMs = dailyCooldownsMs[daily429Count - 1];
              logger.warn(
                `[${modelName}] Suspected daily RPD 429 (${daily429Count}/${totalAllowedHits}) on ${job.tag}; flushing state & cooling down ${(cooldownMs / 1000).toFixed(0)}s for cross-shard verification (${daily429Count}/${dailyCooldownsMs.length})...`
              );
              flushState();
              await sleepFn(cooldownMs);
              continue;
            }
            state.exhausted = true;
            state.exhaustedReason = res.err;
            logger.error(
              `[${modelName}] Confirmed daily RPD quota exhausted after ${daily429Count} consecutive per_day 429s (initial + ${dailyCooldownsMs.length} cross-shard cooldowns) on ${job.tag} (${res.err}). Stopping ${modelName} worker gracefully; other model continues if available.`
            );
            flushState();
            break;
          }

          daily429Count = 0;
          if (res.isSpendLimit) {
            spendLimitRetries += 1;
            if (spendLimitRetries > maxSpendLimitRetries) {
              state.exhausted = true;
              state.exhaustedReason = res.err;
              logger.error(
                `[${modelName}] Persistent spend-based 429 after ${maxSpendLimitRetries} rolling-window waits. Stopping ${modelName} worker cleanly.`
              );
              flushState();
              break;
            }
            state.minIntervalMs = Math.min(12000, state.minIntervalMs + 1500);
            const backoffMs = Math.min(150000, 45000 + (spendLimitRetries - 1) * 20000);
            setGlobalSpendCooldown(nowFn() + backoffMs);
            logger.warn(
              `[${modelName}] Rolling spend-based 429 (${spendLimitRetries}/${maxSpendLimitRetries}) on ${job.tag}; cooling down ${(backoffMs / 1000).toFixed(0)}s (pacing=${state.minIntervalMs}ms)...`
            );
            flushState();
            await sleepFn(backoffMs);
            continue;
          }

          consecutive429 += 1;
          if (consecutive429 >= 5) {
            state.exhausted = true;
            state.exhaustedReason = res.err;
            logger.error(
              `[${modelName}] Repeated 429 quota reached (${res.err}). Stopping ${modelName} worker; other model continues if available.`
            );
            flushState();
            break;
          }
          state.minIntervalMs = Math.min(12000, state.minIntervalMs + 2000);
          const backoffMs = res.retryDelayMs ?? Math.min(60000, 15000 * consecutive429);
          logger.warn(
            `[${modelName}] RPM 429 on ${job.tag}; backing off ${(backoffMs / 1000).toFixed(0)}s and pacing to ${state.minIntervalMs}ms...`
          );
          await sleepFn(backoffMs);
          continue;
        }

        daily429Count = 0;
        generalAttempts += 1;
        logger.error(`[${modelName}] API error (${res.status}) on ${job.tag}: ${res.err}`);
        if (res.status === 400 || res.status === 401 || res.status === 403 || res.status === 404) {
          break;
        }
        if (generalAttempts < maxGeneralAttempts) {
          await sleepFn(5000 * generalAttempts);
          continue;
        }
        break;
      }

      if (daily429Count > 0) {
        state.daily429Recoveries = (state.daily429Recoveries || 0) + 1;
        logger.log(
          `[${modelName}] Cross-shard re-check succeeded on ${job.tag} after ${daily429Count} suspected per_day 429(s); resetting daily429Count=0 and continuing.`
        );
      }
      daily429Count = 0;
      consecutive429 = 0;
      spendLimitRetries = 0;
      try {
        const { dur, size } = encodeMp3(res.raw, job);
        state.recorded += 1;
        state.successStreak += 1;
        if (state.successStreak >= 5 && state.minIntervalMs > 6500) {
          state.minIntervalMs = Math.max(6500, state.minIntervalMs - 1000);
          state.successStreak = 0;
        }
        onJobSaved(job, { dur, size });
        logger.log(
          `  -> Saved ${job.relUrl} (${dur.toFixed(2)}s, ${(size / 1024).toFixed(1)} KB)`
        );
        jobSucceeded = true;
        break;
      } catch (encErr) {
        generalAttempts += 1;
        logger.error(`[${modelName}] Encode/validate error on ${job.tag}: ${encErr.message}`);
        if (generalAttempts < 3) {
          await sleepFn(3000 * generalAttempts);
          continue;
        }
        break;
      }
    }

    if (!jobSucceeded) {
      if (state.exhausted || isShuttingDown()) {
        releaseSlot();
        break;
      }
      state.failed += 1;
    }
  }
}

async function main() {
  const { PLAYABLE_CASE_LIST, SEASON_ONE_CATALOG, voiceMapModule } = await loadProjectData();
  const STATIC_VOICE_MAP = voiceMapModule.STATIC_VOICE_MAP ?? {};
  const STATIC_CUTSCENE_VOICE_MAP = voiceMapModule.STATIC_CUTSCENE_VOICE_MAP ?? {};
  const STATIC_ID_VOICE_MAP = voiceMapModule.STATIC_ID_VOICE_MAP ?? {};
  const AVAILABLE_BGM_URLS = voiceMapModule.AVAILABLE_BGM_URLS ?? {};

  const orderedCases = orderCasesForQueue(PLAYABLE_CASE_LIST, SEASON_ONE_CATALOG).filter((c) =>
    ONLY_CASES ? ONLY_CASES.has(c.id) : true
  );
  const queuedCaseIds = new Set(orderedCases.map((c) => c.id));
  for (const fallbackId of FALLBACK_LITE_CASES) {
    if (!queuedCaseIds.has(fallbackId)) {
      console.warn(
        `[WARN] --fallback-lite-cases includes "${fallbackId}", which is not in the queued case list.`
      );
    }
  }

  const allJobs = orderedCases.flatMap((c) =>
    buildVoiceJobsForCase(c, STATIC_VOICE_MAP, STATIC_CUTSCENE_VOICE_MAP, STATIC_ID_VOICE_MAP)
  );
  if (SYNC_ONLY) {
    const added = syncStaticVoiceMap(
      STATIC_VOICE_MAP,
      STATIC_CUTSCENE_VOICE_MAP,
      STATIC_ID_VOICE_MAP,
      AVAILABLE_BGM_URLS,
      allJobs,
      { forceWrite: true }
    );
    const presentJobs = allJobs.filter(
      (j) => fs.existsSync(j.outPath) && fs.statSync(j.outPath).size >= MIN_VALID_MP3_BYTES
    );
    console.log(
      `[sync-only] Synced ${presentJobs.length} existing MP3 files (+${added} new map keys) into src/client/audio/staticVoiceMap.ts`
    );
    return;
  }
  const progress = loadProgress();
  const isJobCompleted = (job) =>
    isVoiceJobCompleted(job, progress, {
      force: FORCE,
      allowFallbackHash: FALLBACK_LITE_CASES.has(job.caseId),
    });
  const rawPending = allJobs.filter((job) => !isJobCompleted(job));
  const pending = applyFallbackLiteToPendingJobs(rawPending, FALLBACK_LITE_CASES);
  const pendingByUrl = new Map(pending.map((j) => [j.relUrl, j]));
  const effectiveAllJobs = allJobs.map((j) => pendingByUrl.get(j.relUrl) ?? j);

  const charTotal = allJobs.filter((j) => j.track === 'character').length;
  const narTotal = allJobs.filter((j) => j.track === 'narrator').length;
  const pendingChar = pending.filter((j) => j.model === CHARACTER_MODEL);
  const pendingNar = pending.filter((j) => j.model === NARRATOR_MODEL);
  const fallbackRoutedCount = pending.filter((j) => j.fallbackLite).length;

  console.log(`=== Decameron Dual 3.8 TTS Pipeline (Interactions API) ===`);
  console.log(`Character model : ${CHARACTER_MODEL} (${charTotal} total | ${pendingChar.length} pending)`);
  console.log(`Narrator model  : ${NARRATOR_MODEL} (${narTotal} total | ${pendingNar.length} pending)`);
  if (FALLBACK_LITE_CASES.size > 0) {
    console.log(
      `Fallback lite   : ENABLED (owner-authorized) for [${[...FALLBACK_LITE_CASES].join(', ')}] -> ${fallbackRoutedCount} pending character clip(s) routed to ${NARRATOR_MODEL}`
    );
  }
  console.log(
    `Cases queued    : ${orderedCases.map((c) => `${c.id} [Tier ${c.difficultyTier}]`).join(', ')}`
  );
  console.log(`Total clips     : ${allJobs.length} | Pending: ${pending.length}`);

  if (DRY_RUN) {
    console.log('\n--- Dry-Run Manifest ---');
    for (const c of orderedCases) {
      const cJobs = effectiveAllJobs.filter((j) => j.caseId === c.id);
      const cChar = cJobs.filter((j) => j.track === 'character');
      const cNar = cJobs.filter((j) => j.track === 'narrator');
      const cFallback = cChar.filter((j) => j.fallbackLite).length;
      const charModelSummary =
        cFallback > 0
          ? `${CHARACTER_MODEL}, ${cFallback} pending -> ${NARRATOR_MODEL}`
          : CHARACTER_MODEL;
      console.log(
        `\n[${c.id}] ${c.title} (Tier ${c.difficultyTier}) -> ${cChar.length} character (${charModelSummary}) + ${cNar.length} narrator (${NARRATOR_MODEL}) = ${cJobs.length} clips`
      );
      cJobs.forEach((j, idx) => {
        const fbTag = j.fallbackLite ? ' (fallback-lite)' : '';
        console.log(
          `  ${String(idx + 1).padStart(2, '0')}. [${j.track}/${j.model}${fbTag}] ${j.voice} (${j.mood}) -> ${j.relUrl} | ${j.tag}`
        );
      });
    }
    return;
  }

  let shuttingDown = false;
  const shutdownController = new AbortController();
  let reserved = 0;
  let totalProcessed = 0;
  const targetTotal = Math.min(pending.length, MAX_CLIPS_THIS_RUN);

  const modelStates = {
    [CHARACTER_MODEL]: createModelState(CHARACTER_MODEL),
    [NARRATOR_MODEL]: createModelState(NARRATOR_MODEL),
  };

  const flushState = () => {
    saveProgress(progress);
    syncStaticVoiceMap(
      STATIC_VOICE_MAP,
      STATIC_CUTSCENE_VOICE_MAP,
      STATIC_ID_VOICE_MAP,
      AVAILABLE_BGM_URLS,
      allJobs
    );
  };

  const onSignal = (sig) => {
    if (shuttingDown) return;
    shuttingDown = true;
    shutdownController.abort();
    console.warn(`\nReceived ${sig}; saving progress and stopping gracefully...`);
    flushState();
  };
  process.on('SIGINT', onSignal);
  process.on('SIGTERM', onSignal);

  const workerSleep = (ms) => sleepWithSignal(ms, shutdownController.signal);
  const runModelWorker = (modelName, jobs) =>
    executeModelWorker({
      modelName,
      jobs,
      state: modelStates[modelName],
      callTts: (job, state) =>
        callGemini38Tts(job, state, {
          sleepFn: workerSleep,
          signal: shutdownController.signal,
        }),
      encodeMp3: encodeAndValidateMp3,
      flushState,
      sleepFn: workerSleep,
      isShuttingDown: () => shuttingDown,
      reserveSlot: () => {
        if (reserved >= MAX_CLIPS_THIS_RUN) {
          return { allowed: false, slotNum: reserved, targetTotal };
        }
        reserved += 1;
        return { allowed: true, slotNum: reserved, targetTotal };
      },
      releaseSlot: () => {
        reserved -= 1;
      },
      onJobSaved: (job, { dur, size }) => {
        progress.completed[job.relUrl] = {
          model: job.model,
          voice: job.voice,
          textHash: job.textHash,
          dur: Number(dur.toFixed(2)),
          size,
          recordedAt: new Date().toISOString(),
        };
        totalProcessed += 1;
        saveProgress(progress);
        if (totalProcessed % 5 === 0) {
          syncStaticVoiceMap(
            STATIC_VOICE_MAP,
            STATIC_CUTSCENE_VOICE_MAP,
            STATIC_ID_VOICE_MAP,
            AVAILABLE_BGM_URLS,
            allJobs
          );
        }
      },
    });

  try {
    await Promise.all([
      runModelWorker(NARRATOR_MODEL, pendingNar),
      runModelWorker(CHARACTER_MODEL, pendingChar),
    ]);
  } finally {
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
    cleanupTmpDir();
  }

  saveProgress(progress);
  const synced = syncStaticVoiceMap(
    STATIC_VOICE_MAP,
    STATIC_CUTSCENE_VOICE_MAP,
    STATIC_ID_VOICE_MAP,
    AVAILABLE_BGM_URLS,
    allJobs
  );

  // Summary report
  const isJobCompletedAfter = (job) =>
    isVoiceJobCompleted(job, progress, {
      force: false,
      allowFallbackHash: FALLBACK_LITE_CASES.has(job.caseId),
    });
  const remainingAfter = effectiveAllJobs.filter((j) => !isJobCompletedAfter(j));
  const remChar = remainingAfter.filter((j) => j.model === CHARACTER_MODEL).length;
  const remNar = remainingAfter.filter((j) => j.model === NARRATOR_MODEL).length;
  const pacificSummary = summarizePacificDayRecorded(progress, {
    remainingCount: remainingAfter.length,
    dailyQuota: PACIFIC_DAILY_QUOTA,
  });
  const extraPacificModels = Object.entries(pacificSummary.countsByModel)
    .filter(([m]) => m !== CHARACTER_MODEL && m !== NARRATOR_MODEL)
    .map(([m, c]) => `${m} = ${c}/${PACIFIC_DAILY_QUOTA}`);
  const pacificSummaryParts = [
    `${CHARACTER_MODEL} = ${pacificSummary.flashCount}/${PACIFIC_DAILY_QUOTA}`,
    `${NARRATOR_MODEL} = ${pacificSummary.liteCount}/${PACIFIC_DAILY_QUOTA}`,
    ...extraPacificModels,
  ];

  console.log('\n=== Window Summary ===');
  console.log(
    `Recorded this run : total=${totalProcessed} | ${CHARACTER_MODEL}=${modelStates[CHARACTER_MODEL].recorded} (failed=${modelStates[CHARACTER_MODEL].failed}, rpd429=${modelStates[CHARACTER_MODEL].exhausted}, daily429Recovered=${modelStates[CHARACTER_MODEL].daily429Recoveries}) | ${NARRATOR_MODEL}=${modelStates[NARRATOR_MODEL].recorded} (failed=${modelStates[NARRATOR_MODEL].failed}, rpd429=${modelStates[NARRATOR_MODEL].exhausted}, daily429Recovered=${modelStates[NARRATOR_MODEL].daily429Recoveries})`
  );
  console.log(`Synced map keys   : +${synced} entries in src/client/audio/staticVoiceMap.ts`);
  console.log(
    `Remaining pending : total=${remainingAfter.length} (${CHARACTER_MODEL}=${remChar}, ${NARRATOR_MODEL}=${remNar})`
  );
  console.log(`Pacific-day window  : ${pacificSummary.windowLabel}`);
  console.log(`Pacific-day recorded: ${pacificSummaryParts.join(' | ')}`);
  if (pacificSummary.underQuotaAndIncomplete) {
    console.warn(
      `[WARN] Pacific-day recorded for ${CHARACTER_MODEL} is ${pacificSummary.flashCount}/${PACIFIC_DAILY_QUOTA} (< ${PACIFIC_DAILY_QUOTA}) while ${remainingAfter.length} clip(s) remain pending (${CHARACTER_MODEL}=${remChar}, ${NARRATOR_MODEL}=${remNar}). Possible early stop or incomplete window.`
    );
  }
  console.log('Per-case voice coverage:');
  for (const c of orderedCases) {
    const cJobs = effectiveAllJobs.filter((j) => j.caseId === c.id);
    const cDone = cJobs.filter((j) => isJobCompletedAfter(j)).length;
    const pct = ((cDone / cJobs.length) * 100).toFixed(1);
    console.log(`  - ${c.id} [Tier ${c.difficultyTier}]: ${cDone}/${cJobs.length} (${pct}%)`);
  }

  if (modelStates[CHARACTER_MODEL].exhausted || modelStates[NARRATOR_MODEL].exhausted) {
    console.log('Exiting with code 2 (at least one model hit daily RPD 429; progress saved cleanly).');
    process.exit(2);
  }
}

if (IS_MAIN) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
