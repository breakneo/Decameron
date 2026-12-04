import React, { useEffect, useRef, useState } from 'react';
import type { EmotionMood } from '../../shared/types';
import { getWitnessPortrait } from '../art';

const MOODS: EmotionMood[] = ['calm', 'guarded', 'sweating', 'broken'];

export interface PortraitProps {
  caseId: string;
  witnessId: string;
  mood: EmotionMood;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  reacting?: boolean;
}

/**
 * Chiaroscuro oil-painting half-portrait with live 4-mood crossfade,
 * breathing motion, nervous quick-breath, broken tremble, and clash impact pulse.
 */
export const Portrait: React.FC<PortraitProps> = ({
  caseId,
  witnessId,
  mood,
  name,
  size = 'md',
  reacting,
}) => {
  const [pulse, setPulse] = useState(false);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const prev = useRef(mood);

  useEffect(() => {
    if (prev.current !== mood || reacting) {
      setPulse(true);
      const t = setTimeout(() => setPulse(false), 650);
      prev.current = mood;
      return () => clearTimeout(t);
    }
  }, [mood, reacting]);

  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const activeUrl = getWitnessPortrait(caseId, witnessId, mood);
  const hasAnyValid = Boolean(activeUrl && !failedUrls[activeUrl]);

  return (
    <div
      className={`portrait portrait-${size} mood-${mood} ${pulse ? 'portrait-hit' : ''}`}
      aria-label={name}
    >
      <div className="portrait-inner">
        {hasAnyValid ? (
          MOODS.map((m) => {
            const url = getWitnessPortrait(caseId, witnessId, m);
            if (!url || failedUrls[url]) return null;
            return (
              <img
                key={m}
                src={url}
                alt=""
                draggable={false}
                className={m === mood ? 'on' : ''}
                loading={m === 'calm' ? 'eager' : 'lazy'}
                decoding="async"
                onError={() =>
                  setFailedUrls((prevMap) =>
                    prevMap[url] ? prevMap : { ...prevMap, [url]: true }
                  )
                }
              />
            );
          })
        ) : (
          <div className="portrait-fallback">
            <span>{initials}</span>
          </div>
        )}
      </div>
      <i className="portrait-vignette" aria-hidden="true" />
    </div>
  );
};
