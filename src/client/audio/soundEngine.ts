import type { BgmTheme } from '../../shared/types';
import { AVAILABLE_BGM_URLS } from './staticVoiceMap';
import { CASE_BGM_URLS } from './caseBgmMap';

export type BgmCue = 'opening' | 'play' | 'ending';

/** Classical European D-Dorian / A-Aeolian acoustic frequencies (Lute, Cello, Harpsichord) */
const NOTE = {
  D2: 73.42,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
};

type Step = {
  lute?: number[];
  cello?: number;
  flute?: number;
} | null;

const THEME_SCORES: Record<BgmTheme, Record<BgmCue, { beatMs: number; steps: Step[] }>> = {
  'crown-chamber': {
    opening: {
      beatMs: 840,
      steps: [
        { cello: NOTE.D2, lute: [NOTE.D3, NOTE.A3] },
        null,
        { lute: [NOTE.F4] },
        null,
        { flute: NOTE.A4 },
        null,
        { lute: [NOTE.G4] },
        null,
        { cello: NOTE.A2, lute: [NOTE.E3, NOTE.C4] },
        null,
        { lute: [NOTE.E4] },
        null,
        { cello: NOTE.D2, lute: [NOTE.D4] },
        null,
        null,
        null,
      ],
    },
    play: {
      beatMs: 580,
      steps: [
        { cello: NOTE.D2, lute: [NOTE.D4] },
        null,
        { lute: [NOTE.F4] },
        { lute: [NOTE.A4] },
        null,
        { lute: [NOTE.G4] },
        { lute: [NOTE.F4] },
        null,
        { cello: NOTE.C3, lute: [NOTE.E4] },
        null,
        { lute: [NOTE.G4] },
        null,
        { flute: NOTE.A4 },
        { lute: [NOTE.E4] },
        null,
        null,
        { cello: NOTE.G2, lute: [NOTE.D4] },
        null,
        { lute: [NOTE.F4] },
        { lute: [NOTE.E4] },
        null,
        { cello: NOTE.A2, lute: [NOTE.C4] },
        { lute: [NOTE.D4] },
        null,
      ],
    },
    ending: {
      beatMs: 960,
      steps: [
        { cello: NOTE.D2, lute: [NOTE.D3, NOTE.A3, NOTE.D4] },
        null,
        { flute: NOTE.F4 },
        null,
        { cello: NOTE.G2, lute: [NOTE.G3, NOTE.D4] },
        null,
        { lute: [NOTE.E4] },
        null,
      ],
    },
  },
  'state-tribunal': {
    opening: {
      beatMs: 880,
      steps: [
        { cello: NOTE.A2, lute: [NOTE.A3, NOTE.E4] },
        null,
        { lute: [NOTE.C4] },
        null,
        { flute: NOTE.E4 },
        null,
        { lute: [NOTE.D4] },
        null,
      ],
    },
    play: {
      beatMs: 600,
      steps: [
        { cello: NOTE.A2, lute: [NOTE.A4] },
        null,
        { lute: [NOTE.G4] },
        { lute: [NOTE.E4] },
        null,
        { cello: NOTE.F2, lute: [NOTE.F4] },
        { flute: NOTE.A4 },
        null,
      ],
    },
    ending: {
      beatMs: 960,
      steps: [
        { cello: NOTE.A2, lute: [NOTE.A3, NOTE.E4] },
        null,
        { flute: NOTE.G4 },
        null,
        { lute: [NOTE.E4] },
        null,
        null,
        null,
      ],
    },
  },
  'magistrate-court': {
    opening: {
      beatMs: 780,
      steps: [
        { cello: NOTE.E2, lute: [NOTE.E4, NOTE.B3] },
        null,
        { lute: [NOTE.G4] },
        null,
        { flute: NOTE.B4 },
        null,
        { lute: [NOTE.E4] },
        null,
      ],
    },
    play: {
      beatMs: 540,
      steps: [
        { cello: NOTE.E2, lute: [NOTE.E4] },
        { lute: [NOTE.G4] },
        { lute: [NOTE.B4] },
        null,
        { cello: NOTE.D2, lute: [NOTE.A4] },
        { lute: [NOTE.G4] },
        { lute: [NOTE.E4] },
        null,
      ],
    },
    ending: {
      beatMs: 920,
      steps: [
        { cello: NOTE.E2, lute: [NOTE.E3, NOTE.B3] },
        null,
        { flute: NOTE.G4 },
        null,
        { lute: [NOTE.E4] },
        null,
        null,
        null,
      ],
    },
  },
  'chronicle-hall': {
    opening: {
      beatMs: 860,
      steps: [
        { cello: NOTE.G2, lute: [NOTE.G3, NOTE.D4] },
        null,
        { lute: [NOTE.B4] },
        null,
        { flute: NOTE.D5 },
        null,
        { lute: [NOTE.A4] },
        null,
      ],
    },
    play: {
      beatMs: 560,
      steps: [
        { cello: NOTE.G2, lute: [NOTE.G4] },
        null,
        { lute: [NOTE.A4] },
        { lute: [NOTE.B4] },
        null,
        { cello: NOTE.D2, lute: [NOTE.A4] },
        { lute: [NOTE.G4] },
        null,
      ],
    },
    ending: {
      beatMs: 940,
      steps: [
        { cello: NOTE.G2, lute: [NOTE.G3, NOTE.D4] },
        null,
        { flute: NOTE.B4 },
        null,
        { lute: [NOTE.G4] },
        null,
        null,
        null,
      ],
    },
  },
};

function safeDisconnect(nodes: (AudioNode | null | undefined)[]) {
  for (const n of nodes) {
    if (!n) continue;
    try {
      n.disconnect();
    } catch {
      // Ignore already disconnected nodes
    }
  }
}

export class DecameronSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private voiceBus: GainNode | null = null;
  private spaceBus: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private pluckCache = new Map<string, AudioBuffer>();
  private bgmCache = new Map<string, AudioBuffer>();
  private bgmInFlight = new Map<string, Promise<AudioBuffer | null>>();
  private bgmSrc: AudioBufferSourceNode | null = null;
  private activeVoiceSrc: AudioBufferSourceNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private nextNoteTime = 0;
  private cue: BgmCue | null = null;
  private theme: BgmTheme | null = null;
  private ducked = false;
  private lastSfxAt = 0;
  private bgmSeq = 0;
  private visibilityHooked = false;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      const ctx = new Ctx();
      this.ctx = ctx;

      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(ctx.destination);

      // Warm stone-chamber stereo delay reverb
      this.spaceBus = ctx.createGain();
      this.spaceBus.gain.value = 1;
      const wet = ctx.createGain();
      wet.gain.value = 0.24;
      wet.connect(this.master);
      const merger = ctx.createChannelMerger(2);
      merger.connect(wet);

      const addTap = (delaySec: number, filterHz: number, fbGain: number, ch: 0 | 1) => {
        const delay = ctx.createDelay(0.5);
        delay.delayTime.value = delaySec;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = filterHz;
        const fb = ctx.createGain();
        fb.gain.value = fbGain;
        this.spaceBus!.connect(delay);
        delay.connect(lp);
        lp.connect(fb);
        fb.connect(delay);
        lp.connect(merger, 0, ch);
      };
      addTap(0.15, 1750, 0.24, 0);
      addTap(0.23, 1550, 0.22, 1);

      // Shared 1s white noise buffer for parchment/quill/candle Foley
      const nLen = Math.max(1, Math.floor(ctx.sampleRate));
      const nb = ctx.createBuffer(1, nLen, ctx.sampleRate);
      const nd = nb.getChannelData(0);
      for (let i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1;
      this.noiseBuf = nb;

      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = 0;
      this.musicBus.connect(this.master);
      this.musicBus.connect(this.spaceBus);

      this.voiceBus = ctx.createGain();
      this.voiceBus.gain.value = 1.1;
      this.voiceBus.connect(ctx.destination);

      this.hookVisibility();
    }
    if (this.ctx.state === 'suspended' && typeof document !== 'undefined' && !document.hidden) {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private hookVisibility() {
    if (this.visibilityHooked || typeof document === 'undefined') return;
    this.visibilityHooked = true;
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        if (this.ctx.state === 'running') void this.ctx.suspend();
      } else if (this.cue && !this.muted) {
        this.nextNoteTime = this.ctx.currentTime + 0.1;
        if (this.ctx.state === 'suspended') void this.ctx.resume();
      }
    });
  }

  public unlock() {
    this.ensure();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.08);
    }
  }

  /** Smoothly duck BGM when spoken voice clips play */
  public setVoiceDucking(active: boolean) {
    this.ducked = active;
    if (this.ctx && this.musicBus && this.cue !== null) {
      this.musicBus.gain.setTargetAtTime(active ? 0.14 : 0.48, this.ctx.currentTime, 0.12);
    }
  }

  public stopVoice() {
    this.stopVoiceBuffer();
    this.setVoiceDucking(false);
  }

  public stopVoiceBuffer() {
    if (!this.activeVoiceSrc) return;
    const src = this.activeVoiceSrc;
    this.activeVoiceSrc = null;
    try {
      src.onended = null;
      src.stop();
    } catch {
      // Ignore already stopped source
    }
    safeDisconnect([src]);
  }

  /** Plays a pre-fetched voice ArrayBuffer on the dedicated voice bus (independent of music mute) */
  public async playVoiceBuffer(
    buf: ArrayBuffer,
    onEnded?: () => void
  ): Promise<boolean> {
    const ctx = this.ensure();
    if (!ctx || !this.voiceBus) return false;
    try {
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          // Ignore resume rejection outside user gesture
        }
      }
      const decoded = await ctx.decodeAudioData(buf.slice(0));
      this.stopVoiceBuffer();
      const src = ctx.createBufferSource();
      src.buffer = decoded;
      src.connect(this.voiceBus);
      this.activeVoiceSrc = src;
      src.onended = () => {
        safeDisconnect([src]);
        if (this.activeVoiceSrc === src) {
          this.activeVoiceSrc = null;
        }
        onEnded?.();
      };
      src.start(0);
      return true;
    } catch {
      return false;
    }
  }

  /** Plays a pre-recorded voice URL with automatic BGM ducking; silently no-ops if missing */
  public async playStaticVoice(url?: string): Promise<boolean> {
    if (!url || typeof fetch === 'undefined') return false;
    const ctx = this.ensure();
    if (!ctx || !this.voiceBus) return false;
    try {
      const resp = await fetch(url);
      if (!resp.ok) return false;
      const bytes = await resp.arrayBuffer();
      this.setVoiceDucking(true);
      const started = await this.playVoiceBuffer(bytes, () => {
        this.setVoiceDucking(false);
      });
      if (!started) this.setVoiceDucking(false);
      return started;
    } catch {
      this.setVoiceDucking(false);
      return false;
    }
  }

  private pluck(freq: number, seconds = 1.4): AudioBuffer {
    const key = `${freq.toFixed(2)}-${seconds}`;
    const cached = this.pluckCache.get(key);
    if (cached) return cached;
    const ctx = this.ctx!;
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);
    const period = Math.max(2, Math.round(sr / freq));
    const ring = new Float32Array(period);
    let prev = 0;
    for (let i = 0; i < period; i++) {
      const n = Math.random() * 2 - 1;
      prev = prev * 0.5 + n * 0.5;
      ring[i] = prev;
    }
    const damping = freq < 160 ? 0.998 : 0.9955;
    let idx = 0;
    for (let i = 0; i < len; i++) {
      const next = (idx + 1) % period;
      const v = ring[idx];
      ring[idx] = damping * 0.5 * (v + ring[next]);
      out[i] = v;
      idx = next;
    }
    const fadeIn = Math.min(48, len);
    for (let i = 0; i < fadeIn; i++) out[i] *= i / fadeIn;
    const fadeOut = Math.min(Math.floor(sr * 0.2), len);
    for (let i = 0; i < fadeOut; i++) out[len - 1 - i] *= i / fadeOut;
    this.pluckCache.set(key, buf);
    return buf;
  }

  private playLute(freq: number, at: number, vol: number, dest: AudioNode) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.pluck(freq, 1.35);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = Math.min(3600, freq * 7);
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(lp).connect(g).connect(dest);
    src.onended = () => safeDisconnect([src, lp, g]);
    src.start(at);
  }

  private playCello(freq: number, at: number, dur: number, vol: number, dest: AudioNode) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = freq * 3.2;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(vol, at + 0.18);
    env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(lp).connect(env).connect(dest);
    osc.onended = () => safeDisconnect([osc, lp, env]);
    osc.start(at);
    osc.stop(at + dur + 0.04);
  }

  private playFlute(freq: number, at: number, dur: number, vol: number, dest: AudioNode) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(vol, at + dur * 0.3);
    env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(env).connect(dest);
    osc.onended = () => safeDisconnect([osc, env]);
    osc.start(at);
    osc.stop(at + dur + 0.04);
  }

  private stopBgmFile() {
    if (!this.bgmSrc) return;
    const src = this.bgmSrc;
    this.bgmSrc = null;
    try {
      src.onended = null;
      src.stop();
    } catch {
      // Ignore
    }
    safeDisconnect([src]);
  }

  private currentBgmKey: string | null = null;

  public playCue(cue: BgmCue, theme: BgmTheme = 'crown-chamber', caseId?: string) {
    const ctx = this.ensure();
    if (!ctx || !this.musicBus) return;
    const staticUrl = (caseId ? CASE_BGM_URLS[caseId] : undefined) ?? AVAILABLE_BGM_URLS[theme];
    const bgmKey = staticUrl ?? `${theme}:${cue}`;

    // When a case shares a single static BGM track across opening -> play -> ending,
    // keep the active playback or in-flight load seamless without stopping or re-fetching.
    if (
      staticUrl &&
      this.currentBgmKey === staticUrl &&
      (this.bgmSrc !== null || this.bgmInFlight.has(staticUrl))
    ) {
      this.cue = cue;
      this.theme = theme;
      return;
    }

    if (
      this.cue === cue &&
      this.theme === theme &&
      this.currentBgmKey === bgmKey &&
      (this.timer !== null || this.bgmSrc !== null)
    ) {
      return;
    }
    this.cue = cue;
    this.theme = theme;
    this.currentBgmKey = bgmKey;
    this.step = 0;

    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.stopBgmFile();

    const seq = ++this.bgmSeq;
    if (staticUrl && typeof fetch !== 'undefined') {
      void this.tryStartStaticBgm(staticUrl, seq).then((ok) => {
        if (!ok && this.bgmSeq === seq && this.cue !== null) {
          this.startProceduralBgm(this.cue, this.theme ?? theme);
        }
      });
      return;
    }
    this.startProceduralBgm(cue, theme);
  }

  private loadStaticBgmBuffer(url: string): Promise<AudioBuffer | null> {
    const cached = this.bgmCache.get(url);
    if (cached) return Promise.resolve(cached);

    const existing = this.bgmInFlight.get(url);
    if (existing) return existing;

    if (!this.ctx || typeof fetch === 'undefined') return Promise.resolve(null);

    const pending = (async (): Promise<AudioBuffer | null> => {
      try {
        const resp = await fetch(url);
        if (!resp.ok) return null;
        const arr = await resp.arrayBuffer();
        if (!this.ctx) return null;
        const decoded = await this.ctx.decodeAudioData(arr.slice(0));
        this.bgmCache.set(url, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.bgmInFlight.delete(url);
      }
    })();

    this.bgmInFlight.set(url, pending);
    return pending;
  }

  private async tryStartStaticBgm(url: string, seq: number): Promise<boolean> {
    if (!this.ctx || !this.musicBus) return false;
    try {
      const buf = await this.loadStaticBgmBuffer(url);
      if (!buf || this.bgmSeq !== seq || !this.ctx || !this.musicBus) return false;
      this.stopBgmFile();
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(this.musicBus);
      src.start(0);
      this.bgmSrc = src;
      this.musicBus.gain.setTargetAtTime(this.ducked ? 0.14 : 0.48, this.ctx.currentTime, 0.6);
      return true;
    } catch {
      return false;
    }
  }

  private startProceduralBgm(cue: BgmCue, theme: BgmTheme) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(this.ducked ? 0.14 : 0.44, now, 0.7);
    this.nextNoteTime = now + 0.12;

    const score = (THEME_SCORES[theme] ?? THEME_SCORES['crown-chamber'])[cue];
    const beatSec = score.beatMs / 1000;

    const tick = () => {
      if (!this.ctx || !this.musicBus || this.cue !== cue || this.theme !== theme) return;
      if (this.ctx.state !== 'running') return;
      const cur = this.ctx.currentTime;
      if (this.nextNoteTime < cur - 0.35) this.nextNoteTime = cur + 0.08;
      while (this.nextNoteTime < cur + 0.25) {
        const s = score.steps[this.step % score.steps.length];
        const at = this.nextNoteTime;
        if (s) {
          if (s.cello) this.playCello(s.cello, at, beatSec * 3.2, 0.11, this.musicBus);
          s.lute?.forEach((f, idx) =>
            this.playLute(f, at + idx * 0.04, 0.28, this.musicBus!)
          );
          if (s.flute) this.playFlute(s.flute, at, beatSec * 2.4, 0.09, this.musicBus);
        }
        this.nextNoteTime += beatSec;
        this.step += 1;
      }
    };

    tick();
    this.timer = window.setInterval(tick, 100);
  }

  public stopBgm() {
    this.bgmSeq += 1;
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    this.cue = null;
    this.theme = null;
    this.currentBgmKey = null;
    this.stopBgmFile();
    if (this.ctx && this.musicBus) {
      this.musicBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
    }
  }

  private sfxReady(gapMs: number): AudioContext | null {
    if (this.muted) return null;
    const now = performance.now();
    if (now - this.lastSfxAt < gapMs) return null;
    this.lastSfxAt = now;
    return this.ensure();
  }

  private burst(at: number, dur: number, freq: number, q: number, vol: number, toSpace = false) {
    if (!this.ctx || !this.noiseBuf || !this.master) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(bp).connect(g).connect(this.master);
    if (toSpace && this.spaceBus) g.connect(this.spaceBus);
    src.onended = () => safeDisconnect([src, bp, g]);
    src.start(at);
    src.stop(at + dur + 0.02);
  }

  private thump(at: number, from: number, to: number, dur: number, vol: number) {
    if (!this.ctx || !this.master) return;
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(this.master);
    if (this.spaceBus) g.connect(this.spaceBus);
    o.onended = () => safeDisconnect([o, g]);
    o.start(at);
    o.stop(at + dur + 0.02);
  }

  /** Parchment page turn rustle */
  public playPageTurn() {
    const ctx = this.sfxReady(45);
    if (!ctx) return;
    this.burst(ctx.currentTime, 0.085, 2900, 0.9, 0.18);
  }

  /** Feather quill scratch across parchment */
  public playQuill() {
    const ctx = this.sfxReady(55);
    if (!ctx) return;
    const t = ctx.currentTime;
    this.burst(t, 0.06, 4200, 2.2, 0.14);
    this.burst(t + 0.07, 0.08, 3600, 2.6, 0.12);
  }

  /** Magistrate gavel strike */
  public playGavel(isHit: boolean) {
    const ctx = this.sfxReady(80);
    if (!ctx) return;
    const t = ctx.currentTime;
    this.burst(t, 0.11, 1650, 5.5, isHit ? 1.15 : 0.7, true);
    this.thump(t, isHit ? 148 : 108, 42, 0.3, isHit ? 0.65 : 0.35);
  }

  /** Wax seal press and break */
  public playWaxSeal() {
    const ctx = this.sfxReady(80);
    if (!ctx) return;
    const t = ctx.currentTime;
    this.thump(t, 118, 36, 0.42, 0.85);
    this.burst(t, 0.075, 680, 1.3, 0.52, true);
  }

  /** Cathedral bell chime when unlocking a sealed deposition */
  public playUnlock() {
    const ctx = this.ensure();
    if (!ctx || this.muted || !this.master) return;
    const t = ctx.currentTime;
    [523.25, 1046.5, 1567.98].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14 / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8 - i * 0.35);
      o.connect(g).connect(this.master!);
      if (this.spaceBus) g.connect(this.spaceBus);
      o.onended = () => safeDisconnect([o, g]);
      o.start(t);
      o.stop(t + 1.9);
    });
  }

  /** Wax taper extinguish sound */
  public playCandleBurn(cost: number, remaining: number, piercedBluff = false) {
    const ctx = this.ensure();
    if (!ctx || this.muted || !this.master) return;
    const t = ctx.currentTime;

    if (cost <= 0 && piercedBluff) {
      [659.25, 987.77].forEach((freq, idx) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = freq;
        const g = ctx.createGain();
        const at = t + idx * 0.08;
        g.gain.setValueAtTime(0.11, at);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
        o.connect(g).connect(this.master!);
        o.onended = () => safeDisconnect([o, g]);
        o.start(at);
        o.stop(at + 0.55);
      });
      return;
    }

    if (cost >= 1) {
      this.burst(t, 0.13, 2400, 1.8, 0.22, true);
      if (cost >= 2) {
        this.burst(t + 0.14, 0.15, 2000, 1.6, 0.26, true);
        this.thump(t + 0.04, 102, 40, 0.32, 0.5);
      }
    }

    if (remaining > 0 && remaining <= 2) {
      const drumAt = t + 0.25;
      this.thump(drumAt, 86, 36, 0.26, 0.44);
      this.thump(drumAt + 0.22, 80, 34, 0.32, 0.54);
    }
  }

  /** Witness interjection cue */
  public playInterject(tone: 'angry' | 'panic' | 'scoff') {
    const ctx = this.ensure();
    if (!ctx || this.muted || !this.master) return;
    const t = ctx.currentTime;
    if (tone === 'angry') {
      this.burst(t, 0.075, 1450, 4.2, 0.45, true);
      this.thump(t, 130, 50, 0.15, 0.36);
    } else if (tone === 'panic') {
      this.playLute(587.33, t, 0.22, this.master);
      this.playLute(659.25, t + 0.09, 0.18, this.master);
    } else {
      this.burst(t, 0.06, 2600, 5.2, 0.2);
    }
  }
}

export const soundEngine = new DecameronSoundEngine();
