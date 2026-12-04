#!/usr/bin/env node
/**
 * Decameron — Lyria European Classical Pure-Acoustic BGM Generator
 *
 * Generates the 4 category-specific European classical acoustic instrumental BGM loops
 * into public/audio/bgm/ using Google Lyria (`lyria-3-pro-preview`, fallback `lyria-3.5`),
 * mastered via ffmpeg to seamless 64kbps stereo MP3 (<= 700 KB, 60–72s, -18 LUFS).
 *
 * Usage:
 *   node scripts/gen_bgm_lyria.mjs [--force] [--only crown-chamber,state-tribunal] [--dry-run]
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

const keyPath = path.join(os.homedir(), '.config', 'gemini', 'api_key');
const API_KEY =
  process.env.GEMINI_API_KEY ||
  (fs.existsSync(keyPath) ? fs.readFileSync(keyPath, 'utf8').trim() : '');

if (!DRY_RUN && !API_KEY) {
  console.error('Missing ~/.config/gemini/api_key or GEMINI_API_KEY environment variable');
  process.exit(1);
}

const HARD_BANS =
  'STRICTLY NO electronic synthesizers, NO synth pads, NO modern pop drums, NO drum kit, NO pop rhythm section, NO rock electric guitar, NO sci-fi sub-bass, NO modern trailer hits, NO human vocals, NO singing, NO humming, NO choir. Pure acoustic European classical instruments ONLY.';

export const BGM_TRACKS = [
  {
    id: 'crown-chamber',
    book: 'Crown & Dagger',
    file: 'crown-chamber.mp3',
    prompt: `Pure European classical acoustic chamber music for a solemn candlelit royal palace conspiracy and dynastic court intrigue in D minor. Acoustic instruments ONLY: rich bowed classical cello carrying a stately sombre theme, deep acoustic double bass sustain and sparse pizzicato, delicate concert harp arpeggios, and very soft distant orchestral timpani murmurs. Regal, grave, suspenseful Renaissance and Baroque palace chamber tension at a steady unhurried 62 BPM with seamless loopable phrasing and no sudden beat drops or loud climaxes. ${HARD_BANS}`,
  },
  {
    id: 'state-tribunal',
    book: 'Trials of State',
    file: 'state-tribunal.mp3',
    prompt: `Pure European classical acoustic chamber music for an austere medieval and Renaissance state inquisition inside a stone cathedral tribunal in A minor. Acoustic instruments ONLY: deep low cathedral pipe organ pedal bed, a tense classical string quartet playing hushed contrapuntal lines, and crisp Baroque harpsichord harmonic punctuation. Grave, judicial, inquisitorial suspense at a steady measured 58 BPM with continuous seamless chamber phrasing and no tempo jumps. ${HARD_BANS}`,
  },
  {
    id: 'magistrate-court',
    book: "Magistrate's Docket",
    file: 'magistrate-court.mp3',
    prompt: `Pure European Renaissance acoustic chamber music for a cool, rational historical magistrate investigation in an archival courtroom in G Dorian. Acoustic instruments ONLY: clear plucked Renaissance lute counterpoint, warm bowed antique viola and viola da gamba, and gentle breathy wooden alto recorder phrases with generous silence and clarity. Analytical, poised, restrained legal inquiry by quill and taper light at a steady 66 BPM with seamless understated acoustic chamber texture. ${HARD_BANS}`,
  },
  {
    id: 'chronicle-hall',
    book: 'Chronicles & Lore',
    file: 'chronicle-hall.mp3',
    prompt: `Pure European early-music nocturnal acoustic chamber piece for a dark candlelit chronicle hall of historical mysteries in E minor. Acoustic instruments ONLY: quiet nocturnal plucked lute figures, faint eerie acoustic hurdy-gurdy and bowed viol drone, and a solitary lyrical classical cello weaving enigmatic low motifs. Shadowy, hushed, mysterious midnight storytelling tension at a steady unhurried 56 BPM with seamless intimate acoustic chamber flow. ${HARD_BANS}`,
  },
];

const MODELS = ['lyria-3-pro-preview', 'lyria-3.5'];
const MAX_BYTES = 700 * 1024;
const MIN_DURATION_SEC = 45;
const TARGET_MAX_DURATION_SEC = 70;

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

async function generateTrack(track) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outMp3 = path.join(OUT_DIR, track.file);

  if (!FORCE && fs.existsSync(outMp3) && fs.statSync(outMp3).size > 150000) {
    const info = probeAudio(outMp3);
    if (info.duration >= MIN_DURATION_SEC && fs.statSync(outMp3).size <= MAX_BYTES) {
      console.log(
        `SKIP ${track.file} (exists: ${info.duration.toFixed(1)}s, ${(fs.statSync(outMp3).size / 1024).toFixed(1)} KB)`
      );
      return;
    }
  }

  for (const model of MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
    console.log(`Generating ${track.file} (${track.book}) via ${model}...`);
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: track.prompt }] }],
            generationConfig: { responseModalities: ['AUDIO'] },
          }),
        });
        if (!resp.ok) {
          const errText = (await resp.text()).slice(0, 260);
          console.warn(`  ${model} attempt ${attempt} HTTP ${resp.status}: ${errText}`);
          if (resp.status === 429) await new Promise((r) => setTimeout(r, 15000 * attempt));
          continue;
        }
        const json = await resp.json();
        const parts = json?.candidates?.[0]?.content?.parts || [];
        const audioPart = parts.find((p) => p?.inlineData?.data)?.inlineData;
        if (!audioPart?.data) {
          console.warn(`  ${model} attempt ${attempt} returned no audio inlineData`);
          continue;
        }

        const buf = Buffer.from(audioPart.data, 'base64');
        const mime = audioPart.mimeType || 'audio/mpeg';
        const ext = mime.includes('wav')
          ? 'wav'
          : mime.includes('pcm') || mime.includes('L16')
            ? 'pcm'
            : 'mp3';
        const tmpRaw = path.join(os.tmpdir(), `decameron_lyria_${track.id}_${Date.now()}.${ext}`);
        const tmpOut = path.join(os.tmpdir(), `decameron_lyria_${track.id}_${Date.now()}_out.mp3`);
        fs.writeFileSync(tmpRaw, buf);

        const inputArgs =
          ext === 'pcm' ? ['-f', 's16le', '-ar', '48000', '-ac', '2', '-i', tmpRaw] : ['-i', tmpRaw];

        let rawDur = 68;
        if (ext !== 'pcm') {
          try {
            rawDur = probeAudio(tmpRaw).duration || 68;
          } catch {
            rawDur = 68;
          }
        } else {
          rawDur = buf.length / (48000 * 2 * 2);
        }

        if (rawDur < MIN_DURATION_SEC) {
          console.warn(
            `  ${model} attempt ${attempt} raw audio too short (${rawDur.toFixed(1)}s < ${MIN_DURATION_SEC}s), retrying...`
          );
          fs.unlinkSync(tmpRaw);
          continue;
        }

        const actualCut = Math.min(rawDur, TARGET_MAX_DURATION_SEC);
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
        if (finalInfo.duration < MIN_DURATION_SEC || finalStats.size > MAX_BYTES) {
          console.warn(
            `  ${model} attempt ${attempt} failed validation: dur=${finalInfo.duration.toFixed(1)}s, size=${(finalStats.size / 1024).toFixed(1)} KB`
          );
          fs.unlinkSync(tmpOut);
          continue;
        }

        fs.copyFileSync(tmpOut, outMp3);
        fs.unlinkSync(tmpOut);
        console.log(
          `OK ${track.file} via ${model} (raw=${rawDur.toFixed(1)}s -> loop=${finalInfo.duration.toFixed(1)}s, ${(finalStats.size / 1024).toFixed(1)} KB, ${(finalInfo.bitRate / 1000).toFixed(1)} kbps, ch=${finalInfo.channels})`
        );
        return;
      } catch (err) {
        console.warn(`  ${model} attempt ${attempt} error:`, err?.message || err);
      }
    }
  }

  throw new Error(`FAILED to generate ${track.file}`);
}

async function main() {
  const targets = BGM_TRACKS.filter((t) => (ONLY ? ONLY.has(t.id) : true));
  console.log(`=== Decameron Lyria Classical Acoustic BGM Pipeline (${targets.length} tracks) ===`);

  if (DRY_RUN) {
    for (const t of targets) {
      console.log(`- [${t.id}] (${t.book}) -> public/audio/bgm/${t.file}`);
    }
    return;
  }

  for (const track of targets) {
    await generateTrack(track);
  }
  console.log('All requested BGM tracks generated and verified.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
