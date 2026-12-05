import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { CrosstalkEvent } from '../../shared/crosstalk';
import type { ClashCutscene, GameState } from '../../shared/types';
import {
  resolveCutsceneVoiceKeys,
  voiceEngine,
  type SpeakOptions,
} from '../audio/voiceEngine';
import { Portrait } from './Portrait';

/** Progressive typewriter reveal for courtroom dialogue */
export function useTypewriter(text: string, speed = 14) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    const t = setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), speed);
    return () => clearInterval(t);
  }, [text, speed]);
  return {
    shown: text.slice(0, n),
    done: n >= text.length,
    finish: () => setN(text.length),
  };
}

/**
 * Theatrical confrontation overlay:
 * - Close-up witness oil portrait with reactive mood & impact shake
 * - Typewriter dialogue + automatic voice playback (rule / bluff / miss / locked / confess)
 * - Chained confession voice playback whenever another witness cracks into confession
 * - Three-way interjection bubble + unlocked facts & secret deposition callouts
 */
export const Cutscene: React.FC<{
  state: GameState;
  cut: ClashCutscene;
  crosstalk?: CrosstalkEvent | null;
  onClose: () => void;
}> = ({ state, cut, crosstalk, onClose }) => {
  const npc = state.npcs.find((n) => n.id === cut.speakerNpcId);
  const { shown, done, finish } = useTypewriter(cut.dialogue);
  const [voiceSnap, setVoiceSnap] = useState(() => voiceEngine.getSnapshot());
  const caseId = state.caseDef.id;

  const voiceKeys = useMemo(
    () => resolveCutsceneVoiceKeys(caseId, cut),
    [caseId, cut]
  );

  const speechItems = useMemo<SpeakOptions[]>(() => {
    return voiceKeys.map((key, idx) => ({
      id: `cut-${caseId}-${key}-${idx}`,
      idKey: key,
      cutsceneKey: key,
      npcId: key.includes(':confess:')
        ? key.split(':confess:')[1]
        : cut.speakerNpcId || 'narrator',
      text: cut.dialogue,
      mood: npc?.mood,
    }));
  }, [voiceKeys, caseId, cut.speakerNpcId, cut.dialogue, npc?.mood]);

  const playableItems = useMemo(
    () => speechItems.filter((item) => Boolean(voiceEngine.resolveStaticUrl(item))),
    [speechItems]
  );

  const hasVoiceClip = playableItems.length > 0;
  const activeSpeechIds = useMemo(
    () => new Set(playableItems.map((i) => i.id)),
    [playableItems]
  );
  const isSpeaking = Boolean(voiceSnap.speakingId && activeSpeechIds.has(voiceSnap.speakingId));

  const playCutsceneVoices = useCallback(() => {
    if (playableItems.length === 0) return;
    voiceEngine.unlock();
    void voiceEngine.speakSequence(playableItems);
  }, [playableItems]);

  useEffect(() => voiceEngine.subscribe(setVoiceSnap), []);

  useEffect(() => {
    if (!hasVoiceClip) return;
    void voiceEngine.speakSequence(playableItems);
    return () => voiceEngine.stop();
  }, [hasVoiceClip, playableItems]);

  const facts = state.caseDef.facts;
  const newFactLabels = cut.newFacts
    .map((vid) => {
      const f = facts.find((x) => x.versions.some((v) => v.id === vid));
      const v = f?.versions.find((x) => x.id === vid);
      return f && v ? { q: f.question, t: v.text, truth: v.isTruth } : null;
    })
    .filter(Boolean) as { q: string; t: string; truth: boolean }[];

  const accused = state.npcs.find((n) => n.id === cut.accusedNpcId);
  const unlocked = state.npcs.find((n) => n.id === cut.unlockedSecretNpcId);
  const confessedNpc = state.npcs.find((n) => n.id === cut.confessedNpcId);
  const chainedConfessionNpc =
    confessedNpc && confessedNpc.id !== cut.speakerNpcId ? confessedNpc : null;

  const handleClose = useCallback(() => {
    voiceEngine.stop();
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (done) handleClose();
        else finish();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [done, finish, handleClose]);

  return (
    <div
      className={`cut cut-${cut.outcome}`}
      role="dialog"
      aria-modal="true"
      aria-label="Cross-Examination Result"
      onClick={() => (done ? handleClose() : finish())}
    >
      <div className="cut-flash" aria-hidden="true" />
      <div className="cut-stage">
        {npc && (
          <div className="cut-portrait">
            <Portrait
              caseId={caseId}
              witnessId={npc.id}
              mood={npc.mood}
              name={npc.name}
              size="lg"
              reacting
            />
            <div className="cut-name">
              <strong>{npc.name}</strong>
              <span>{npc.title}</span>
            </div>
          </div>
        )}

        <div className="cut-text">
          <div className="cut-head-row">
            <div className="cut-headline">{cut.headline}</div>
            {voiceSnap.enabled && hasVoiceClip && (
              <button
                type="button"
                className={`voice-btn ${isSpeaking ? 'on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isSpeaking) voiceEngine.stop();
                  else playCutsceneVoices();
                }}
                aria-label={isSpeaking ? 'Stop voice' : 'Replay testimony'}
              >
                <span className="voice-wave" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>
                  {isSpeaking
                    ? voiceSnap.loading
                      ? 'Preparing...'
                      : 'Speaking'
                    : 'Replay'}
                </span>
              </button>
            )}
          </div>

          <p className="cut-dialogue">
            {shown}
            {!done && <span className="caret" />}
          </p>

          {done && chainedConfessionNpc && (
            <div className="cut-chain-confess">
              <div className="cut-chain-head">
                <span>Full Confession · {chainedConfessionNpc.name}</span>
              </div>
              <p>{chainedConfessionNpc.confessText}</p>
            </div>
          )}

          {done && crosstalk && (
            <div className={`cut-crosstalk tone-${crosstalk.tone}`}>
              <Portrait
                caseId={caseId}
                witnessId={crosstalk.npcId}
                mood={crosstalk.mood}
                name={crosstalk.npcName}
                size="sm"
              />
              <div className="cut-crosstalk-body">
                <span>{crosstalk.npcName} · Interjects</span>
                <strong>“{crosstalk.line}”</strong>
              </div>
            </div>
          )}

          {done && (
            <div className="cut-results">
              {cut.piercedBluff && (
                <div className="cut-chip truth">
                  <span>Excuse Pierced</span>Prior evasion shattered — 0 wax tapers spent
                </div>
              )}
              {cut.bluffHint && (
                <div className="cut-chip bluff">
                  <span>Margin Note</span>
                  {cut.bluffHint}
                </div>
              )}
              {accused && (
                <div className="cut-chip warn">
                  <span>Counter-Accused</span>
                  {accused.name} is named to his face — composure drops sharply
                </div>
              )}
              {unlocked && (
                <div className="cut-chip gold">
                  <span>Seal Broken</span>
                  {unlocked.name} yields a sealed deposition to save himself
                </div>
              )}
              {confessedNpc && (
                <div className="cut-chip warn">
                  <span>Confession</span>
                  {confessedNpc.name}’s composure collapses in full confession
                </div>
              )}
              {newFactLabels.map((f) => (
                <div key={f.t} className={`cut-chip ${f.truth ? 'truth' : ''}`}>
                  <span>{f.truth ? 'Verified' : 'New Account'}</span>
                  {f.q}: {f.t}
                </div>
              ))}
            </div>
          )}

          <div className="cut-hint">
            <button
              type="button"
              className="cut-hint-btn"
              onClick={(e) => {
                e.stopPropagation();
                if (done) handleClose();
                else finish();
              }}
            >
              {done ? 'Continue Vigil' : 'Show Full Text'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
