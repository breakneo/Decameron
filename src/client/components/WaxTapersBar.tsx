import React from 'react';
import { getWatchInfo } from '../../shared/progression';
import type { DifficultyTier } from '../../shared/types';

interface Props {
  candles: number;
  maxCandles: number;
  tier: DifficultyTier;
  masterVariant?: boolean;
}

export const WaxTapersBar: React.FC<Props> = ({
  candles,
  maxCandles,
  tier,
  masterVariant = false,
}) => {
  const watch = getWatchInfo(candles, maxCandles, tier);

  return (
    <div className={`dec-tapers-bar ${watch.urgent ? 'is-urgent' : ''}`}>
      <div className="dec-tapers-meta">
        <span className="dec-watch-label">
          {watch.label} · {watch.phaseText}
        </span>
        <span className="dec-taper-count">
          {candles}/{maxCandles} Wax Tapers
          {masterVariant ? ' · Master Trial' : ''}
        </span>
      </div>
      <div className="dec-tapers-row" role="img" aria-label={`${candles} of ${maxCandles} wax tapers burning`}>
        {Array.from({ length: maxCandles }, (_, idx) => {
          const lit = idx < candles;
          return (
            <span
              key={idx}
              className={`dec-taper ${lit ? 'is-lit' : 'is-spent'}`}
              title={lit ? 'Burning Wax Taper' : 'Extinguished Taper'}
            >
              <span className="dec-taper-flame" />
              <span className="dec-taper-smoke" />
              <span className="dec-taper-wax" />
            </span>
          );
        })}
      </div>
      {watch.milestoneBanner && (
        <div className="dec-watch-banner">{watch.milestoneBanner}</div>
      )}
    </div>
  );
};
