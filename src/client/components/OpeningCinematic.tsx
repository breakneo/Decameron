import React, { useCallback, useEffect, useState } from 'react';
import type { CaseDefinition } from '../../shared/types';
import { getOpeningArt } from '../art';
import { resolveOpeningVoiceKey, voiceEngine } from '../audio/voiceEngine';
import { WeatherOverlay } from './WeatherOverlay';

/**
 * Full-screen cinematic opening:
 * - Three Ken Burns oil-painting plates (open_0, open_1, open_2) with crossfade
 * - Atmospheric letterbox vignette + case weather overlay
 * - Auto-plays narrator voice clip on every shot with animated speaking state & replay button
 */
export const OpeningCinematic: React.FC<{
  caseDef: CaseDefinition;
  onDone: () => void;
}> = ({ caseDef, onDone }) => {
  const [shot, setShot] = useState(0);
  const [voiceSnap, setVoiceSnap] = useState(() => voiceEngine.getSnapshot());
  const total = caseDef.openingShots.length;

  useEffect(() => voiceEngine.subscribe(setVoiceSnap), []);

  const finish = useCallback(() => {
    voiceEngine.stop();
    onDone();
  }, [onDone]);

  const advance = useCallback(() => {
    voiceEngine.unlock();
    if (shot + 1 >= total) {
      finish();
    } else {
      setShot((s) => s + 1);
    }
  }, [shot, total, finish]);

  const idx = Math.min(shot, Math.max(0, total - 1));
  const currentShot = caseDef.openingShots[idx];
  const openingIdKey = resolveOpeningVoiceKey(caseDef.id, idx);
  const openingSpeechId = `opening-${caseDef.id}-${idx}`;
  const hasVoice = Boolean(
    voiceEngine.resolveStaticUrl({
      idKey: openingIdKey,
      npcId: 'narrator',
      text: currentShot?.caption ?? '',
    })
  );
  const isSpeaking = voiceSnap.speakingId === openingSpeechId;

  const speakCurrentShot = useCallback(() => {
    if (!currentShot?.caption) return;
    voiceEngine.unlock();
    void voiceEngine.speak({
      id: openingSpeechId,
      idKey: openingIdKey,
      npcId: 'narrator',
      text: currentShot.caption,
    });
  }, [currentShot?.caption, openingSpeechId, openingIdKey]);

  useEffect(() => {
    if (!currentShot?.caption) return;
    void voiceEngine.speak({
      id: openingSpeechId,
      idKey: openingIdKey,
      npcId: 'narrator',
      text: currentShot.caption,
    });
  }, [openingSpeechId, openingIdKey, currentShot?.caption]);

  useEffect(() => () => voiceEngine.stop(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        advance();
      } else if (e.key === 'Escape') {
        finish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advance, finish]);

  const isLast = idx >= total - 1;

  return (
    <section
      className="cine"
      onClick={advance}
      role="button"
      tabIndex={0}
      aria-label={isLast ? 'Click to enter case briefing' : 'Click to turn to next scene'}
    >
      {caseDef.openingShots.map((s, i) => {
        const imgUrl = getOpeningArt(caseDef.id, i);
        return (
          <div
            key={`${s.artKey}-${i}`}
            className={`cine-shot kb-${i % 3} ${i === idx ? 'on' : ''} ${i < idx ? 'past' : ''}`}
          >
            {imgUrl && <img src={imgUrl} alt="" draggable={false} />}
          </div>
        );
      })}
      <div className="cine-bars" aria-hidden="true" />
      <div className="cine-scrim" aria-hidden="true" />
      <WeatherOverlay theme={caseDef.weatherTheme ?? 'rain'} dense />

      <div className="cine-caption" key={idx}>
        <div className="cine-caption-top">
          {idx === 0 ? (
            <div className="cine-era">
              {caseDef.eraLine} · {caseDef.locationLine}
            </div>
          ) : (
            <div className="cine-era">
              {caseDef.chronicleTitle} · Scene {idx + 1} of {total}
            </div>
          )}
          {voiceSnap.enabled && hasVoice && (
            <button
              type="button"
              className={`voice-btn sm ${isSpeaking ? 'on' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                if (isSpeaking) voiceEngine.stop();
                else speakCurrentShot();
              }}
              aria-label={isSpeaking ? 'Stop narration' : 'Replay narration'}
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
                    : 'Narrating'
                  : 'Replay'}
              </span>
            </button>
          )}
        </div>
        {isLast && <div className="cine-title">{caseDef.title}</div>}
        <p>{currentShot?.caption}</p>
        <div className="cine-tap-hint">
          {isLast ? 'Click anywhere to open the dossier' : 'Click anywhere to continue'}
        </div>
      </div>

      <button
        type="button"
        className="cine-skip"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
      >
        Skip
      </button>

      <div className="cine-progress" aria-hidden="true">
        {caseDef.openingShots.map((_, i) => (
          <i key={i} className={i <= idx ? 'on' : ''} />
        ))}
      </div>
    </section>
  );
};
