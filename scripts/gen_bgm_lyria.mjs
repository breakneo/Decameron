#!/usr/bin/env node
/**
 * Decameron — Lyria European Classical Pure-Acoustic BGM Generator
 *
 * Generates category-level and case-specific European classical / antique pure-acoustic
 * instrumental BGM loops into public/audio/bgm/ using Google Lyria (`lyria-3-pro-preview`,
 * fallback `lyria-3.5`), mastered via ffmpeg to seamless 64kbps stereo 44100Hz MP3
 * (60–75s, <= 700 KB per track, -18 LUFS).
 *
 * Usage:
 *   node scripts/gen_bgm_lyria.mjs [--cases-only] [--force] [--only ides-of-march,iron-mask] [--concurrency 2] [--dry-run]
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'audio', 'bgm');

const DRY_RUN = process.argv.includes('--dry-run');
const FORCE = process.argv.includes('--force');
const CASES_ONLY = process.argv.includes('--cases-only');

const onlyIdx = process.argv.indexOf('--only');
const ONLY =
  onlyIdx !== -1 && process.argv[onlyIdx + 1]
    ? new Set(
        process.argv[onlyIdx + 1]
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    : null;

const concIdx = process.argv.indexOf('--concurrency');
const CONCURRENCY = Math.max(
  1,
  Math.min(4, concIdx !== -1 && process.argv[concIdx + 1] ? Number(process.argv[concIdx + 1]) || 1 : 2)
);

const keyPath = path.join(os.homedir(), '.config', 'gemini', 'api_key');
const API_KEY =
  process.env.GEMINI_API_KEY ||
  (fs.existsSync(keyPath) ? fs.readFileSync(keyPath, 'utf8').trim() : '');

if (!DRY_RUN && !API_KEY) {
  console.error('Missing ~/.config/gemini/api_key or GEMINI_API_KEY environment variable');
  process.exit(1);
}

const HARD_BANS =
  'STRICTLY NO electronic synthesizers, NO synth pads, NO modern pop drums, NO drum kit, NO pop rhythm section, NO rock electric guitar, NO sci-fi sub-bass, NO modern trailer hits, NO human vocals, NO singing, NO humming, NO chanting, NO choir. Pure acoustic historical classical instrumental music ONLY.';

export const CATEGORY_BGM_TRACKS = [
  {
    id: 'crown-chamber',
    scope: 'category',
    book: 'Crown & Dagger',
    file: 'crown-chamber.mp3',
    targetSec: 70,
    prompt: `Pure European classical acoustic chamber music for a solemn candlelit royal palace conspiracy and dynastic court intrigue in D minor. Acoustic instruments ONLY: rich bowed classical cello carrying a stately sombre theme, deep acoustic double bass sustain and sparse pizzicato, delicate concert harp arpeggios, and very soft distant orchestral timpani murmurs. Regal, grave, suspenseful Renaissance and Baroque palace chamber tension at a steady unhurried 62 BPM with seamless loopable phrasing and no sudden beat drops or loud climaxes. ${HARD_BANS}`,
  },
  {
    id: 'state-tribunal',
    scope: 'category',
    book: 'Trials of State',
    file: 'state-tribunal.mp3',
    targetSec: 70,
    prompt: `Pure European classical acoustic chamber music for an austere medieval and Renaissance state inquisition inside a stone cathedral tribunal in A minor. Acoustic instruments ONLY: deep low cathedral pipe organ pedal bed, a tense classical string quartet playing hushed contrapuntal lines, and crisp Baroque harpsichord harmonic punctuation. Grave, judicial, inquisitorial suspense at a steady measured 58 BPM with continuous seamless chamber phrasing and no tempo jumps. ${HARD_BANS}`,
  },
  {
    id: 'magistrate-court',
    scope: 'category',
    book: "Magistrate's Docket",
    file: 'magistrate-court.mp3',
    targetSec: 70,
    prompt: `Pure European Renaissance acoustic chamber music for a cool, rational historical magistrate investigation in an archival courtroom in G Dorian. Acoustic instruments ONLY: clear plucked Renaissance lute counterpoint, warm bowed antique viola and viola da gamba, and gentle breathy wooden alto recorder phrases with generous silence and clarity. Analytical, poised, restrained legal inquiry by quill and taper light at a steady 66 BPM with seamless understated acoustic chamber texture. ${HARD_BANS}`,
  },
  {
    id: 'chronicle-hall',
    scope: 'category',
    book: 'Chronicles & Lore',
    file: 'chronicle-hall.mp3',
    targetSec: 70,
    prompt: `Pure European early-music nocturnal acoustic chamber piece for a dark candlelit chronicle hall of historical mysteries in E minor. Acoustic instruments ONLY: quiet nocturnal plucked lute figures, faint eerie acoustic hurdy-gurdy and bowed viol drone, and a solitary lyrical classical cello weaving enigmatic low motifs. Shadowy, hushed, mysterious midnight storytelling tension at a steady unhurried 56 BPM with seamless intimate acoustic chamber flow. ${HARD_BANS}`,
  },
];

export const CASE_BGM_TRACKS = [
  {
    id: 'ides-of-march',
    scope: 'case',
    book: '44 BC Rome — The Ides of March',
    file: 'ides-of-march.mp3',
    targetSec: 70,
    prompt: `Pure acoustic antique Roman and classical chamber instrumental music in D minor and D Phrygian for a rain-swept midnight Roman Senate chamber in 44 BC. Acoustic instruments ONLY: plucked ancient Roman kithara and lyre weaving stately ominous motifs, deep resonant low bronze cornu horn swells played softly in the distance, and a solemn dark low classical cello and double bass pedal bed. Grave imperial gravitas, hushed political conspiracy undercurrent, steady unhurried 60 BPM with seamless loopable chamber phrasing and no loud sudden climaxes. ${HARD_BANS}`,
  },
  {
    id: 'christopher-marlowe',
    scope: 'case',
    book: '1593 Deptford, London — The Death of Christopher Marlowe',
    file: 'christopher-marlowe.mp3',
    targetSec: 68,
    prompt: `Pure Elizabethan English Renaissance acoustic chamber instrumental music in G minor for a rainy riverside private chamber in 1593 Deptford, London. Acoustic instruments ONLY: crisp plucked Elizabethan lute counterpoint, rich bowed viola da gamba carrying dark low harmonies, and a light breathy antique wooden transverse flute weaving sly nocturnal lines. Shadowy Tudor espionage intrigue, candlelit secret reckoning, steady poised 66 BPM with seamless understated loopable chamber phrasing. ${HARD_BANS}`,
  },
  {
    id: 'martin-guerre',
    scope: 'case',
    book: '1560 Toulouse, France — The Return of Martin Guerre',
    file: 'martin-guerre.mp3',
    targetSec: 72,
    prompt: `Pure French Renaissance acoustic chamber instrumental music in A Dorian for a dawn-mist Parlement courtroom in 1560 Toulouse, France. Acoustic instruments ONLY: delicate plucked French Renaissance lute, clear antique gut-strung harp arpeggios, and a warm expressive solo classical viola carrying contemplative questioning motifs. Rational judicial inquiry intertwined with bittersweet rural secrets, quiet clarity and elegance, steady measured 64 BPM with seamless loopable phrasing. ${HARD_BANS}`,
  },
  {
    id: 'pazzi-conspiracy',
    scope: 'case',
    book: '1478 Florence — The Pazzi Conspiracy',
    file: 'pazzi-conspiracy.mp3',
    targetSec: 70,
    prompt: `Pure Italian Renaissance sacred-chamber acoustic instrumental music in C minor for Florence Cathedral in 1478. Acoustic instruments ONLY: deep solemn Italian cathedral pipe organ low pedal chords, taut bowed antique cello ostinato, crisp plucked Italian harpsichord harmonic figures, and sparse distant muted bronze church bell resonances. High Renaissance cathedral grandeur charged with covert political tension and fatal court suspense, steady unhurried 62 BPM with seamless loopable phrasing. ${HARD_BANS}`,
  },
  {
    id: 'princes-in-the-tower',
    scope: 'case',
    book: '1483 London — The Princes in the Tower',
    file: 'princes-in-the-tower.mp3',
    targetSec: 69,
    prompt: `Pure late-medieval Tudor English acoustic chamber instrumental music in F-sharp minor for sleet-lashed stone chambers inside the Tower of London in 1483. Acoustic instruments ONLY: icy crystalline antique gut-strung harp arpeggios, a solitary mournful bowed classical cello melody, sparse low antique bronze bell chimes, and hushed dark bowed chamber strings. Haunting dynastic palace suspense, melancholic stone-corridor mystery, steady measured 58 BPM with seamless loopable flow. ${HARD_BANS}`,
  },
  {
    id: 'kirk-o-field',
    scope: 'case',
    book: "1567 Edinburgh, Scotland — The Murder at Kirk o' Field",
    file: 'kirk-o-field.mp3',
    targetSec: 71,
    prompt: `Pure Scottish early-music and classical acoustic chamber instrumental piece in E Dorian for snow-covered stone ruins in 1567 Edinburgh, Scotland. Acoustic instruments ONLY: resonant wire-strung Scottish Celtic clarsach harp, deep sombre bowed acoustic double bass and cello sustain, and an austere antique baroque violin playing sparse frosty lament phrases. Stark forensic investigation, cold Highland winter night intrigue, steady measured 60 BPM with seamless loopable chamber phrasing. ${HARD_BANS}`,
  },
  {
    id: 'joan-of-arc',
    scope: 'case',
    book: '1431 Rouen — The Relapse of Joan of Arc',
    file: 'joan-of-arc.mp3',
    targetSec: 72,
    prompt: `Pure medieval French early-music acoustic instrumental piece in B minor for an autumn-rain ecclesiastical tribunal in 1431 Rouen during the Hundred Years War. Acoustic instruments ONLY: austere stone-cathedral low pipe organ pedal chords, a solemn consort of bowed antique viols playing slow contrapuntal lines, and a solitary grieving classical cello carrying quiet tragic dignity. Heavy inquisitorial courtroom pressure, sombre historical gravitas, steady unhurried 56 BPM with seamless loopable flow. ${HARD_BANS}`,
  },
  {
    id: 'iron-mask',
    scope: 'case',
    book: '1703 Paris — The Man in the Iron Mask',
    file: 'iron-mask.mp3',
    targetSec: 68,
    prompt: `Pure French Baroque acoustic chamber instrumental music in D minor from the era of Louis XIV for a sleet-swept Bastille fortress chamber in 1703 Paris. Acoustic instruments ONLY: intricate plucked French Baroque harpsichord clavecin counterpoint, expressive antique Baroque cello continuo, and hushed muted con sordino Baroque chamber strings. Aristocratic elegance veiled in clandestine royal mystery and locked-room suspense, steady refined 65 BPM with seamless loopable chamber phrasing. ${HARD_BANS}`,
  },
  {
    id: 'alexander-cup',
    scope: 'case',
    book: '323 BC Babylon — The Poisoned Cup of Alexander',
    file: 'alexander-cup.mp3',
    targetSec: 71,
    prompt: `Pure ancient Greek and Near Eastern acoustic chamber instrumental music in E Phrygian mode for a warm dust-hazed royal palace at dusk in 323 BC Babylon. Acoustic instruments ONLY: plucked antique Greek lyre and arched ancient harp, deep resonant wooden acoustic oud weaving nocturnal Mesopotamian modal phrases, very soft gentle antique hand-played frame drum pulse, and hushed low bowed classical strings. Sultry imperial twilight, fading dynasty court suspense, steady unhurried 62 BPM with seamless loopable flow. ${HARD_BANS}`,
  },
  {
    id: 'knights-templar',
    scope: 'case',
    book: '1307 Paris — The Fall of the Knights Templar',
    file: 'knights-templar.mp3',
    targetSec: 70,
    prompt: `Pure medieval Gothic acoustic instrumental chamber music in G minor for a blizzard-swept Temple fortress tribunal in 1307 Paris. Acoustic instruments ONLY: brooding low Gothic cathedral pipe organ pedal sustain, deep bowed low classical strings cellos and double basses, and an eerie medieval acoustic hurdy-gurdy and bowed vielle drone carrying dark modal motifs. Monumental medieval trial gravity, epic dark subterranean intrigue, steady unhurried 58 BPM with seamless loopable phrasing. ${HARD_BANS}`,
  },
];

export const BGM_TRACKS = [...CATEGORY_BGM_TRACKS, ...CASE_BGM_TRACKS];

const MODELS = ['lyria-3-pro-preview', 'lyria-3.5'];
const MAX_BYTES = 700 * 1024;
const MIN_DURATION_SEC = 58;
const FALLBACK_MIN_DURATION_SEC = 50;
const DEFAULT_TARGET_SEC = 70;

function probeAudio(filePath) {
  const out = execFileSync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration,bit_rate:stream=codec_name,channels,sample_rate',
    '-of',
    'json',
    filePath,
  ]).toString();
  const parsed = JSON.parse(out);
  return {
    duration: Number(parsed?.format?.duration || 0),
    bitRate: Number(parsed?.format?.bit_rate || 0),
    channels: Number(parsed?.streams?.[0]?.channels || 0),
    sampleRate: Number(parsed?.streams?.[0]?.sample_rate || 0),
  };
}

function isValidExistingTrack(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const size = fs.statSync(filePath).size;
  if (size <= 150000 || size > MAX_BYTES) return null;
  try {
    const info = probeAudio(filePath);
    if (
      info.duration >= FALLBACK_MIN_DURATION_SEC &&
      info.channels === 2 &&
      info.sampleRate === 44100
    ) {
      return { size, info };
    }
  } catch {
    return null;
  }
  return null;
}

async function generateTrack(track) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outMp3 = path.join(OUT_DIR, track.file);

  if (!FORCE) {
    const existing = isValidExistingTrack(outMp3);
    if (existing) {
      console.log(
        `SKIP ${track.file} (exists: ${existing.info.duration.toFixed(1)}s, ${(existing.size / 1024).toFixed(1)} KB)`
      );
      return;
    }
  }

  const targetMaxSec = track.targetSec || DEFAULT_TARGET_SEC;

  for (const model of MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
    console.log(`Generating ${track.file} (${track.book}) via ${model}...`);
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 180_000);
        let resp;
        try {
          resp = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ parts: [{ text: track.prompt }] }],
              generationConfig: { responseModalities: ['AUDIO'] },
            }),
          });
        } finally {
          clearTimeout(timeout);
        }

        if (!resp.ok) {
          const errText = (await resp.text()).slice(0, 600);
          const retryAfter = resp.headers.get('retry-after');
          console.warn(
            `  [${track.id}] ${model} attempt ${attempt} HTTP ${resp.status}${retryAfter ? ` (retry-after=${retryAfter})` : ''}: ${errText}`
          );
          if (resp.status === 429 || resp.status >= 500) {
            const waitMs = retryAfter ? Number(retryAfter) * 1000 || 15_000 * attempt : 15_000 * attempt;
            await new Promise((r) => setTimeout(r, Math.min(waitMs, 60_000)));
          }
          continue;
        }
        const json = await resp.json();
        const parts = json?.candidates?.[0]?.content?.parts || [];
        const audioPart = parts.find((p) => p?.inlineData?.data)?.inlineData;
        if (!audioPart?.data) {
          const finishReason = json?.candidates?.[0]?.finishReason || 'unknown';
          console.warn(
            `  [${track.id}] ${model} attempt ${attempt} returned no audio inlineData (finishReason=${finishReason})`
          );
          await new Promise((r) => setTimeout(r, 3_000 * attempt));
          continue;
        }

        const buf = Buffer.from(audioPart.data, 'base64');
        const mime = audioPart.mimeType || 'audio/mpeg';
        const ext = mime.includes('wav')
          ? 'wav'
          : mime.includes('pcm') || mime.includes('L16')
            ? 'pcm'
            : 'mp3';
        const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const tmpRaw = path.join(os.tmpdir(), `decameron_lyria_${track.id}_${stamp}.${ext}`);
        const tmpOut = path.join(os.tmpdir(), `decameron_lyria_${track.id}_${stamp}_out.mp3`);
        fs.writeFileSync(tmpRaw, buf);

        const inputArgs =
          ext === 'pcm' ? ['-f', 's16le', '-ar', '48000', '-ac', '2', '-i', tmpRaw] : ['-i', tmpRaw];

        let rawDur = targetMaxSec;
        if (ext !== 'pcm') {
          try {
            rawDur = probeAudio(tmpRaw).duration || targetMaxSec;
          } catch {
            rawDur = targetMaxSec;
          }
        } else {
          rawDur = buf.length / (48000 * 2 * 2);
        }

        const minAcceptDur = attempt === 3 ? FALLBACK_MIN_DURATION_SEC : MIN_DURATION_SEC;
        if (rawDur < minAcceptDur) {
          console.warn(
            `  [${track.id}] ${model} attempt ${attempt} raw audio too short (${rawDur.toFixed(1)}s < ${minAcceptDur}s), retrying...`
          );
          fs.unlinkSync(tmpRaw);
          continue;
        }

        const actualCut = Math.min(rawDur, targetMaxSec);
        const fadeOutStart = Math.max(2, actualCut - 2.4);

        execFileSync('ffmpeg', [
          '-y',
          '-loglevel',
          'error',
          ...inputArgs,
          '-t',
          actualCut.toFixed(2),
          '-af',
          `loudnorm=I=-18:TP=-2:LRA=11,afade=t=in:st=0:d=1.4,afade=t=out:st=${fadeOutStart.toFixed(2)}:d=2.4`,
          '-ar',
          '44100',
          '-ac',
          '2',
          '-b:a',
          '64k',
          tmpOut,
        ]);
        fs.unlinkSync(tmpRaw);

        const finalStats = fs.statSync(tmpOut);
        const finalInfo = probeAudio(tmpOut);
        if (
          finalInfo.duration < FALLBACK_MIN_DURATION_SEC ||
          finalStats.size > MAX_BYTES ||
          finalInfo.channels !== 2 ||
          finalInfo.sampleRate !== 44100
        ) {
          console.warn(
            `  [${track.id}] ${model} attempt ${attempt} failed validation: dur=${finalInfo.duration.toFixed(1)}s, size=${(finalStats.size / 1024).toFixed(1)} KB, ch=${finalInfo.channels}, sr=${finalInfo.sampleRate}`
          );
          fs.unlinkSync(tmpOut);
          continue;
        }

        fs.copyFileSync(tmpOut, outMp3);
        fs.unlinkSync(tmpOut);
        console.log(
          `OK ${track.file} via ${model} (raw=${rawDur.toFixed(1)}s -> loop=${finalInfo.duration.toFixed(1)}s, ${(finalStats.size / 1024).toFixed(1)} KB, ${(finalInfo.bitRate / 1000).toFixed(1)} kbps, ch=${finalInfo.channels}, sr=${finalInfo.sampleRate})`
        );
        return;
      } catch (err) {
        console.warn(`  [${track.id}] ${model} attempt ${attempt} error:`, err?.message || err);
        await new Promise((r) => setTimeout(r, 4_000 * attempt));
      }
    }
  }

  throw new Error(`FAILED to generate ${track.file}`);
}

async function runPool(items, workerFn, limit) {
  let cursor = 0;
  const failures = [];
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      const item = items[idx];
      try {
        await workerFn(item);
      } catch (err) {
        failures.push({ id: item.id, err });
      }
    }
  });
  await Promise.all(workers);
  if (failures.length > 0) {
    const summary = failures.map((f) => `${f.id}: ${f.err?.message || f.err}`).join('; ');
    throw new Error(`Failed tracks (${failures.length}): ${summary}`);
  }
}

async function main() {
  const pool = CASES_ONLY ? CASE_BGM_TRACKS : BGM_TRACKS;
  const targets = pool.filter((t) => (ONLY ? ONLY.has(t.id) : true));
  console.log(
    `=== Decameron Lyria Classical Acoustic BGM Pipeline (${targets.length} tracks, concurrency=${CONCURRENCY}) ===`
  );

  if (DRY_RUN) {
    for (const t of targets) {
      console.log(`- [${t.scope}] [${t.id}] (${t.book}) target=${t.targetSec}s -> public/audio/bgm/${t.file}`);
    }
    return;
  }

  await runPool(targets, generateTrack, CONCURRENCY);
  console.log('All requested BGM tracks generated and verified.');
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
