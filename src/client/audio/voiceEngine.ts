/**
 * Decameron — Pre-recorded Theatrical Voice Manager
 *
 * Plays physically present static MP3 recordings across all 7 court nodes:
 *   1. Opening cinematic narration (<caseId>:opening:<0|1|2>)
 *   2. Testimony slips (<caseId>:rev:<ruleId> | <caseId>:bluff:<ruleId> | <caseId>:secret:<npcId> | <caseId>:slip:<slipId>)
 *   3. Sealed relics (<caseId>:ev:<evId>)
 *   4. Cross-examination cutscenes (<caseId>:rule:<ruleId> | <caseId>:bluff:<ruleId> | <caseId>:miss:<npcId> | <caseId>:locked:<npcId>)
 *   5. Witness confessions (<caseId>:confess:<npcId>, including chained counter-accusation confessions)
 *   6. Ending verdict narrations (<caseId>:ending:<endingId>)
 *   7. Coordinated BGM ducking via soundEngine without ever emitting 404 requests.
 */

import type {
  ClashCutscene,
  EmotionMood,
  EndingId,
  GameState,
  TestimonySlip,
} from '../../shared/types';
import { soundEngine } from './soundEngine';
import {
  STATIC_CUTSCENE_VOICE_MAP,
  STATIC_ID_VOICE_MAP,
  STATIC_VOICE_MAP,
} from './staticVoiceMap';

export type VoiceRole = 'narrator' | string;

export interface SpeakOptions {
  id: string;
  text?: string;
  npcId?: VoiceRole;
  /** Exact deterministic key in STATIC_ID_VOICE_MAP (preferred over text lookup) */
  idKey?: string;
  /** Optional cutscene alias key */
  cutsceneKey?: string;
  mood?: EmotionMood;
}

export interface VoiceStateSnapshot {
  enabled: boolean;
  speakingId: string | null;
  loading: boolean;
}

const STORAGE_KEY = 'decameron_voice_enabled_v1';
const VOICE_ASSET_VER = 'v1';

export function extractSpokenText(raw: string, keepFull = false): string {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return '';
  const quoted = keepFull ? null : trimmed.match(/["“]([^"”]+)["”]/);
  const base = quoted ? quoted[1] : trimmed;
  return base
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Resolve exact MP3 URL from deterministic ID key */
export function resolveVoiceUrlById(idKey?: string | null): string | null {
  if (!idKey) return null;
  return STATIC_ID_VOICE_MAP[idKey] ?? STATIC_CUTSCENE_VOICE_MAP[idKey] ?? null;
}

/** Build exact ID key for an opening shot */
export function resolveOpeningVoiceKey(caseId: string, shotIndex: number): string {
  return `${caseId}:opening:${shotIndex}`;
}

/** Build exact ID key for a sealed relic */
export function resolveEvidenceVoiceKey(caseId: string, evId: string): string {
  return `${caseId}:ev:${evId}`;
}

/** Build exact ID key for an ending verdict */
export function resolveEndingVoiceKey(caseId: string, endingId: EndingId): string {
  return `${caseId}:ending:${endingId}`;
}

/**
 * Determine the exact deterministic voice key for a testimony slip given current trial state:
 *   locked -> null
 *   bluffed -> <caseId>:bluff:<ruleId>
 *   revised by rule -> <caseId>:rev:<ruleId> (latest applied rule for this slip)
 *   unlocked secret -> <caseId>:secret:<npcId>
 *   initial slip -> <caseId>:slip:<slipId>
 */
export function resolveSlipVoiceKey(
  state: Pick<GameState, 'caseDef' | 'npcs' | 'usedRuleIds' | 'bluffedRuleIds'>,
  slip: TestimonySlip
): string | null {
  if (slip.locked) return null;
  const caseId = state.caseDef.id;

  if (slip.bluffed) {
    for (let i = state.bluffedRuleIds.length - 1; i >= 0; i--) {
      const rid = state.bluffedRuleIds[i];
      const rule = state.caseDef.contradictions.find(
        (r) => r.id === rid && r.revisedSlipId === slip.id && Boolean(r.bluff)
      );
      if (rule) return `${caseId}:bluff:${rule.id}`;
    }
    const textMatch = state.caseDef.contradictions.find(
      (r) => r.revisedSlipId === slip.id && r.bluff?.newText === slip.currentText
    );
    if (textMatch) return `${caseId}:bluff:${textMatch.id}`;
  }

  if (slip.version > 1) {
    for (let i = state.usedRuleIds.length - 1; i >= 0; i--) {
      const rid = state.usedRuleIds[i];
      const rule = state.caseDef.contradictions.find(
        (r) => r.id === rid && r.revisedSlipId === slip.id
      );
      if (rule) return `${caseId}:rev:${rule.id}`;
    }
    const npc = state.npcs.find((n) => n.id === slip.npcId);
    if (npc?.secretSlipId === slip.id) {
      return `${caseId}:secret:${slip.npcId}`;
    }
  }

  return `${caseId}:slip:${slip.id}`;
}

/**
 * Determine the ordered list of exact deterministic voice keys for a confrontation cutscene.
 * Guarantees confession audio (<caseId>:confess:<npcId>) always plays, whether triggered directly
 * on the active speaker or chained onto a counter-accused witness.
 */
export function resolveCutsceneVoiceKeys(caseId: string, cut: ClashCutscene): string[] {
  const keys: string[] = [];

  if (cut.confessedNpcId && cut.confessedNpcId === cut.speakerNpcId) {
    keys.push(`${caseId}:confess:${cut.confessedNpcId}`);
    return keys;
  }

  if (cut.outcome === 'bluff' && cut.ruleId) {
    keys.push(`${caseId}:bluff:${cut.ruleId}`);
  } else if (cut.outcome === 'bluff_hold' && cut.speakerNpcId) {
    keys.push(`${caseId}:miss:${cut.speakerNpcId}`);
  } else if (cut.outcome === 'hit' && cut.ruleId) {
    keys.push(`${caseId}:rule:${cut.ruleId}`);
  } else if (cut.outcome === 'locked' && cut.speakerNpcId) {
    keys.push(`${caseId}:locked:${cut.speakerNpcId}`);
  } else if (cut.outcome === 'miss' && cut.speakerNpcId) {
    keys.push(`${caseId}:miss:${cut.speakerNpcId}`);
  }

  if (cut.confessedNpcId && cut.confessedNpcId !== cut.speakerNpcId) {
    keys.push(`${caseId}:confess:${cut.confessedNpcId}`);
  }

  return keys;
}

function readStoredEnabled(): boolean {
  try {
    if (typeof localStorage === 'undefined') return true;
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === null ? true : stored === '1';
  } catch {
    return true;
  }
}

function writeStoredEnabled(v: boolean) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, v ? '1' : '0');
    }
  } catch {
    // Ignore storage quota / private mode restrictions
  }
}

class DecameronVoiceEngine {
  private enabled = readStoredEnabled();
  private speakingId: string | null = null;
  private loading = false;
  private playSeq = 0;
  private activeCtrls = new Set<AbortController>();
  private bufferCache = new Map<string, ArrayBuffer>();
  private listeners = new Set<(snap: VoiceStateSnapshot) => void>();

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getSnapshot(): VoiceStateSnapshot {
    return {
      enabled: this.enabled,
      speakingId: this.speakingId,
      loading: this.loading,
    };
  }

  public subscribe(fn: (snap: VoiceStateSnapshot) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public setEnabled(next: boolean) {
    this.enabled = next;
    writeStoredEnabled(next);
    if (!next) {
      this.playSeq += 1;
      this.clearActiveMedia();
      this.speakingId = null;
      this.loading = false;
      soundEngine.setVoiceDucking(false);
    }
    this.emit();
  }

  public unlock() {
    if (typeof window === 'undefined' || !this.enabled) return;
    soundEngine.unlock();
  }

  /** Resolve static MP3 URL using deterministic ID key first, falling back to legacy text map */
  public resolveStaticUrl(
    opts: Pick<SpeakOptions, 'idKey' | 'cutsceneKey' | 'npcId' | 'text'>
  ): string | null {
    const byId = resolveVoiceUrlById(opts.idKey ?? opts.cutsceneKey);
    if (byId) return byId;
    if (opts.npcId && opts.text) {
      const isNarrator = opts.npcId === 'narrator';
      const spoken = extractSpokenText(opts.text, isNarrator).slice(0, 220);
      if (spoken && STATIC_VOICE_MAP[`${opts.npcId}:${spoken}`]) {
        return STATIC_VOICE_MAP[`${opts.npcId}:${spoken}`];
      }
    }
    return null;
  }

  private clearActiveMedia() {
    this.activeCtrls.forEach((c) => c.abort());
    this.activeCtrls.clear();
    soundEngine.stopVoiceBuffer();
  }

  public stop() {
    this.playSeq += 1;
    this.clearActiveMedia();
    if (this.speakingId !== null || this.loading) {
      this.speakingId = null;
      this.loading = false;
      this.emit();
    }
    soundEngine.setVoiceDucking(false);
  }

  private finishPlayback(seq: number) {
    if (this.playSeq !== seq) return;
    this.speakingId = null;
    this.loading = false;
    this.emit();
    soundEngine.setVoiceDucking(false);
  }

  private cacheBuffer(key: string, buf: ArrayBuffer) {
    if (this.bufferCache.size >= 160) {
      const oldest = this.bufferCache.keys().next().value;
      if (oldest) this.bufferCache.delete(oldest);
    }
    this.bufferCache.set(key, buf);
  }

  private async fetchStaticMp3(url: string, seq: number): Promise<ArrayBuffer | null> {
    const cacheKey = `static:${url}:${VOICE_ASSET_VER}`;
    const hit = this.bufferCache.get(cacheKey);
    if (hit) return hit;
    if (typeof fetch === 'undefined') return null;

    const ctrl = new AbortController();
    this.activeCtrls.add(ctrl);
    try {
      const resp = await fetch(`${url}?v=${VOICE_ASSET_VER}`, { signal: ctrl.signal });
      if (this.playSeq !== seq || !resp.ok) return null;
      const buf = await resp.arrayBuffer();
      if (buf.byteLength < 256) return null;
      this.cacheBuffer(cacheKey, buf);
      return buf;
    } catch {
      return null;
    } finally {
      this.activeCtrls.delete(ctrl);
    }
  }

  private playBufferAsync(buf: ArrayBuffer, seq: number): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      if (this.playSeq !== seq || !this.enabled) {
        resolve(false);
        return;
      }
      if (this.loading) {
        this.loading = false;
        this.emit();
      }
      void soundEngine.playVoiceBuffer(buf, () => resolve(true)).then((started) => {
        if (!started) resolve(false);
      });
    });
  }

  public async speak(opts: SpeakOptions): Promise<void> {
    await this.speakSequence([opts]);
  }

  /** Play one or more pre-recorded clips back-to-back with unified BGM ducking */
  public async speakSequence(items: SpeakOptions[]): Promise<void> {
    if (typeof window === 'undefined' || !this.enabled) return;
    const resolved = items
      .map((item) => ({ item, url: this.resolveStaticUrl(item) }))
      .filter((x): x is { item: SpeakOptions; url: string } => Boolean(x.url));
    if (resolved.length === 0) return;

    const mySeq = ++this.playSeq;
    this.clearActiveMedia();
    soundEngine.setVoiceDucking(true);

    for (const { item, url } of resolved) {
      if (this.playSeq !== mySeq || !this.enabled) return;
      this.speakingId = item.id;
      this.loading = true;
      this.emit();

      const buf = await this.fetchStaticMp3(url, mySeq);
      if (this.playSeq !== mySeq || !this.enabled) return;
      if (buf) {
        await this.playBufferAsync(buf, mySeq);
      }
    }

    this.finishPlayback(mySeq);
  }
}

export const voiceEngine = new DecameronVoiceEngine();
