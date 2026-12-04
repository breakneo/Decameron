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
 *   node scripts/gen_voices_38.mjs [--dry-run] [--cases ides-of-march] [--limit N] [--force]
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

const DRY_RUN = process.argv.includes('--dry-run');
const FORCE = process.argv.includes('--force');
const limitIdx = process.argv.indexOf('--limit');
const MAX_CLIPS_THIS_RUN =
  limitIdx !== -1 ? Number(process.argv[limitIdx + 1]) || Infinity : Infinity;
const casesIdx = process.argv.indexOf('--cases');
const ONLY_CASES =
  casesIdx !== -1 && process.argv[casesIdx + 1]
    ? new Set(
        process.argv[casesIdx + 1]
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    : null;
const IS_MAIN =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

const keyPath = path.join(os.homedir(), '.config', 'gemini', 'api_key');
const API_KEY =
  process.env.GEMINI_API_KEY ||
  (fs.existsSync(keyPath) ? fs.readFileSync(keyPath, 'utf8').trim() : '');

if (IS_MAIN && !DRY_RUN && !API_KEY) {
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

export function orderCasesForQueue(cases) {
  return [...cases].sort((a, b) => {
    const ta = a.difficultyTier ?? 1;
    const tb = b.difficultyTier ?? 1;
    if (ta !== tb) return ta - tb;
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
        export { PLAYABLE_CASE_LIST } from './src/shared/cases/index.ts';
        export { STATIC_VOICE_MAP, STATIC_CUTSCENE_VOICE_MAP, AVAILABLE_BGM_URLS } from './src/client/audio/staticVoiceMap.ts';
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

export function buildVoiceJobsForCase(caseDef, existingVoiceMap, existingCutMap) {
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
      textHash: crypto
        .createHash('sha1')
        .update(`${model}|${role.voice}|${mood}|${spoken}`)
        .digest('hex')
        .slice(0, 12),
      tag,
      voiceKeys: mapTargets.voiceKeys || [],
      cutsceneKeys: mapTargets.cutsceneKeys || [],
    });
  };

  // === NARRATOR CLIPS (11 per case · gemini-3.8-flash-lite-tts) ===
  // 1) 3 opening shots
  caseDef.openingShots.forEach((shot, i) => {
    const key = `${caseDef.id}:opening:${i}`;
    const url = existingCutMap[key] || `/audio/voice/${prefix}_nar_open_${i}.mp3`;
    pushJob(url, 'narrator', 'narrator', shot.caption, key, { cutsceneKeys: [key] });
  });

  // 2) 3 relic narrations
  for (const ev of caseDef.evidences) {
    const text = `${ev.title}. ${ev.detail}`;
    const k = `narrator:${extractSpokenText(text, { keepFull: true }).slice(0, 220)}`;
    const url = existingVoiceMap[k] || `/audio/voice/${prefix}_nar_ev_${safeSlug(ev.id)}.mp3`;
    pushJob(url, 'narrator', 'narrator', text, `ev:${ev.id}`, { voiceKeys: [k] });
  }

  // 3) 5 ending verdicts
  for (const endId of ['truth', 'curved', 'scapegoat', 'sealed', 'partial']) {
    const end = caseDef.endings[endId];
    const key = `${caseDef.id}:ending:${endId}`;
    const url = existingCutMap[key] || `/audio/voice/${prefix}_nar_end_${endId}.mp3`;
    pushJob(url, 'narrator', 'narrator', `${end.title}. ${end.body}`, key, {
      cutsceneKeys: [key],
    });
  }

  // === CHARACTER CLIPS (36 for Tier 1, 39 for Tier 2-5 · gemini-3.8-flash-tts) ===
  // 4) 11 initial testimony slips
  for (const slip of caseDef.slips.filter((s) => !s.locked)) {
    const k = `${slip.npcId}:${extractSpokenText(slip.originalText).slice(0, 220)}`;
    const url = existingVoiceMap[k] || `/audio/voice/${prefix}_slip_${safeSlug(slip.id)}.mp3`;
    pushJob(url, slip.npcId, 'card', slip.originalText, `slip:${slip.id}`, { voiceKeys: [k] });
  }

  // 5) 1 locked secret slip unlock testimony
  for (const npc of caseDef.npcs) {
    if (!npc.secretUnlockText) continue;
    const k = `${npc.id}:${extractSpokenText(npc.secretUnlockText).slice(0, 220)}`;
    const url = existingVoiceMap[k] || `/audio/voice/${prefix}_secret_${safeSlug(npc.id)}.mp3`;
    pushJob(url, npc.id, 'hit', npc.secretUnlockText, `secret:${npc.id}`, { voiceKeys: [k] });
  }

  // 6) 9 revised testimonies
  for (const rule of caseDef.contradictions) {
    const slip = caseDef.slips.find((s) => s.id === rule.revisedSlipId);
    const k = `${slip.npcId}:${extractSpokenText(rule.newText).slice(0, 220)}`;
    const url = existingVoiceMap[k] || `/audio/voice/${prefix}_rev_${safeSlug(rule.id)}.mp3`;
    pushJob(url, slip.npcId, 'hit', rule.newText, `rev:${rule.id}`, { voiceKeys: [k] });
  }

  // 7) 9 hit cutscenes
  for (const rule of caseDef.contradictions) {
    const key = `${caseDef.id}:rule:${rule.id}`;
    const url = existingCutMap[key] || `/audio/voice/${prefix}_cut_${safeSlug(rule.id)}.mp3`;
    pushJob(url, rule.speakerNpcId, 'hit', rule.fallbackDialogue, key, { cutsceneKeys: [key] });
  }

  // 8) 3 confession cutscenes
  for (const npc of caseDef.npcs) {
    const key = `${caseDef.id}:confess:${npc.id}`;
    const url = existingCutMap[key] || `/audio/voice/${prefix}_cut_confess_${safeSlug(npc.id)}.mp3`;
    pushJob(url, npc.id, 'confess', npc.confessText, key, { cutsceneKeys: [key] });
  }

  // 9) 3 miss cutscenes (locked reuses miss MP3)
  for (const npc of caseDef.npcs) {
    const key = `${caseDef.id}:miss:${npc.id}`;
    const lockedKey = `${caseDef.id}:locked:${npc.id}`;
    const url = existingCutMap[key] || `/audio/voice/${prefix}_cut_miss_${safeSlug(npc.id)}.mp3`;
    pushJob(url, npc.id, 'miss', npc.missLine, key, { cutsceneKeys: [key, lockedKey] });
  }

  // 10) Tier 2-5 only: 3 bluff clips (1 clip shared by card & cutscene; Tier 1 never triggers bluff)
  if (!isTier1) {
    for (const rule of caseDef.contradictions) {
      if (!rule.bluff) continue;
      const key = `${caseDef.id}:bluff:${rule.id}`;
      const cardKey = `${rule.speakerNpcId}:${extractSpokenText(rule.bluff.newText).slice(0, 220)}`;
      const url = existingCutMap[key] || `/audio/voice/${prefix}_bluff_${safeSlug(rule.id)}.mp3`;
      pushJob(url, rule.speakerNpcId, 'bluff', rule.bluff.newText, key, {
        voiceKeys: [cardKey],
        cutsceneKeys: [key],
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

function syncStaticVoiceMap(existingVoiceMap, existingCutMap, existingBgmMap, allJobs) {
  const nextVoice = { ...existingVoiceMap };
  const nextCut = { ...existingCutMap };
  let added = 0;

  for (const job of allJobs) {
    if (!fs.existsSync(job.outPath) || fs.statSync(job.outPath).size < 1000) continue;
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
  }
  if (added === 0) return 0;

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
    `export const AVAILABLE_BGM_URLS: Record<string, string> = ${JSON.stringify(existingBgmMap ?? {}, null, 2)};`,
    '',
  ].join('\n');

  fs.writeFileSync(STATIC_MAP_PATH, content);
  return added;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let lastCallAt = 0;

async function callGemini38Tts(job) {
  const waitMs = Math.max(0, 6200 - (Date.now() - lastCallAt));
  if (waitMs > 0) await sleep(waitMs);
  lastCallAt = Date.now();

  const reqPrompt = [
    `Voice acting direction: Speak as ${job.direction}, ${MOOD_DIRECTION[job.mood] || MOOD_DIRECTION.card}.`,
    'Speak ONLY the exact English line below with no extra commentary:',
    job.spoken,
  ].join('\n');

  let resp;
  let bodyText;
  try {
    resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${job.model}:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: reqPrompt }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: job.voice } } },
          },
        }),
      }
    );
    bodyText = await resp.text();
  } catch (netErr) {
    return { ok: false, status: 0, isDaily: false, err: String(netErr) };
  }

  if (!resp.ok) {
    const isDaily =
      resp.status === 429 &&
      /PerDay|per_day|GenerateRequestsPerDay/i.test(bodyText) &&
      !/PerMinute|per_minute/i.test(bodyText);
    return { ok: false, status: resp.status, isDaily, err: bodyText.slice(0, 500) };
  }

  const data = JSON.parse(bodyText);
  const cand = data?.candidates?.[0];
  const part = cand?.content?.parts?.find((p) => p?.inlineData?.data)?.inlineData;
  if (!part?.data) {
    return {
      ok: false,
      status: 200,
      isDaily: false,
      err: `empty audio (${cand?.finishReason || 'unknown'})`,
    };
  }
  return { ok: true, raw: Buffer.from(part.data, 'base64') };
}

let tmpDir = null;
function encodeAndValidateMp3(rawBuf, job) {
  if (!tmpDir) tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'decameron-38tts-'));
  const safeId = job.tag.replace(/[^a-zA-Z0-9_-]/g, '_');
  const isWav = rawBuf.length >= 4 && rawBuf.subarray(0, 4).toString('ascii') === 'RIFF';
  const rawPath = path.join(tmpDir, `${safeId}.${isWav ? 'wav' : 'pcm'}`);
  const normWav = path.join(tmpDir, `${safeId}_norm.wav`);
  const tmpMp3 = path.join(tmpDir, `${safeId}.mp3`);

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
  const minExpectedDur = Math.max(1.1, wordCount * 0.22);
  if (!Number.isFinite(dur) || dur < minExpectedDur || size < 3000) {
    fs.unlinkSync(tmpMp3);
    throw new Error(
      `Truncated MP3 for ${job.tag}: dur=${dur}s (<${minExpectedDur.toFixed(1)}s for ${wordCount} words), size=${size}`
    );
  }

  fs.mkdirSync(path.dirname(job.outPath), { recursive: true });
  fs.copyFileSync(tmpMp3, job.outPath);
  fs.unlinkSync(tmpMp3);
  return { dur, size };
}

async function main() {
  const { PLAYABLE_CASE_LIST, STATIC_VOICE_MAP, STATIC_CUTSCENE_VOICE_MAP, AVAILABLE_BGM_URLS } =
    await loadProjectData();

  const orderedCases = orderCasesForQueue(PLAYABLE_CASE_LIST).filter((c) =>
    ONLY_CASES ? ONLY_CASES.has(c.id) : true
  );

  const allJobs = orderedCases.flatMap((c) =>
    buildVoiceJobsForCase(c, STATIC_VOICE_MAP, STATIC_CUTSCENE_VOICE_MAP)
  );
  const progress = loadProgress();
  const pending = allJobs.filter((job) => {
    if (FORCE) return true;
    const done = progress.completed[job.relUrl];
    return !(
      done &&
      done.textHash === job.textHash &&
      fs.existsSync(job.outPath) &&
      fs.statSync(job.outPath).size >= 3000
    );
  });

  const charTotal = allJobs.filter((j) => j.track === 'character').length;
  const narTotal = allJobs.filter((j) => j.track === 'narrator').length;

  console.log(`=== Decameron Dual 3.8 TTS Pipeline ===`);
  console.log(`Character model : ${CHARACTER_MODEL} (${charTotal} clips)`);
  console.log(`Narrator model  : ${NARRATOR_MODEL} (${narTotal} clips)`);
  console.log(
    `Cases queued    : ${orderedCases.map((c) => `${c.id} [Tier ${c.difficultyTier}]`).join(', ')}`
  );
  console.log(`Total clips     : ${allJobs.length} | Pending: ${pending.length}`);

  if (DRY_RUN) {
    console.log('\n--- Dry-Run Manifest ---');
    for (const c of orderedCases) {
      const cJobs = allJobs.filter((j) => j.caseId === c.id);
      const cChar = cJobs.filter((j) => j.track === 'character');
      const cNar = cJobs.filter((j) => j.track === 'narrator');
      console.log(
        `\n[${c.id}] ${c.title} (Tier ${c.difficultyTier}) -> ${cChar.length} character (${CHARACTER_MODEL}) + ${cNar.length} narrator (${NARRATOR_MODEL}) = ${cJobs.length} clips`
      );
      cJobs.forEach((j, idx) => {
        console.log(
          `  ${String(idx + 1).padStart(2, '0')}. [${j.track}/${j.model}] ${j.voice} (${j.mood}) -> ${j.relUrl} | ${j.tag}`
        );
      });
    }
    return;
  }

  let processed = 0;
  let consecutive429 = 0;

  for (const job of pending) {
    if (processed >= MAX_CLIPS_THIS_RUN) break;
    console.log(`[${processed + 1}/${Math.min(pending.length, MAX_CLIPS_THIS_RUN)}] ${job.model} | ${job.voice} | ${job.tag}`);

    const res = await callGemini38Tts(job);
    if (!res.ok) {
      if (res.status === 429) {
        consecutive429 += 1;
        if (res.isDaily || consecutive429 >= 3) {
          saveProgress(progress);
          syncStaticVoiceMap(STATIC_VOICE_MAP, STATIC_CUTSCENE_VOICE_MAP, AVAILABLE_BGM_URLS, allJobs);
          console.error(`Daily RPD quota reached (${res.err}). Progress saved; exiting with code 2.`);
          process.exit(2);
        }
        await sleep(15000);
      } else {
        console.error(`Failed ${job.tag}: ${res.err}`);
      }
      continue;
    }

    consecutive429 = 0;
    const { dur, size } = encodeAndValidateMp3(res.raw, job);
    progress.completed[job.relUrl] = {
      model: job.model,
      voice: job.voice,
      textHash: job.textHash,
      dur: Number(dur.toFixed(2)),
      size,
      recordedAt: new Date().toISOString(),
    };
    processed += 1;
    saveProgress(progress);
    console.log(`  -> Saved ${job.relUrl} (${dur.toFixed(2)}s, ${(size / 1024).toFixed(1)} KB)`);
  }

  const synced = syncStaticVoiceMap(
    STATIC_VOICE_MAP,
    STATIC_CUTSCENE_VOICE_MAP,
    AVAILABLE_BGM_URLS,
    allJobs
  );
  console.log(`Done. Recorded ${processed} clips; synced ${synced} entries into staticVoiceMap.ts.`);
}

if (IS_MAIN) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
