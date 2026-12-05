import React from 'react';
import type {
  CandleBurnFxState,
  CandleUrgencyMeta,
  WatchInfo,
} from '../../shared/progression';

export interface WaxTapersBarProps {
  candles: number;
  maxCandles: number;
  watchInfo: WatchInfo;
  urgency: CandleUrgencyMeta;
  missCandleCost: number;
  fx: (CandleBurnFxState & { seq: number }) | null;
  masterVariant?: boolean;
}

/**
 * Assign non-resonant prime-step phase offsets and natural wax heights to each taper
 * so neighboring flames sway, breathe, and spark independently on the GPU.
 */
function getTaperStyleVars(index: number, snuffOrder: number): React.CSSProperties {
  const flameDelay = -(((index * 0.43) % 2.3) + 0.12);
  const coreDelay = -(((index * 0.67 + 0.35) % 1.9) + 0.08);
  const auraDelay = -(((index * 0.89 + 0.5) % 3.1) + 0.15);
  const sparkDelay = -(((index * 1.17 + 0.25) % 3.8) + 0.2);
  const durFactor = 0.88 + ((index * 19) % 7) * 0.045;
  const waxHeight = 16 + ((index * 5 + 2) % 4);
  const dripHeight = 4 + ((index * 7) % 5);
  const leanSign = index % 2 === 0 ? 1 : -1;
  const snuffDelay = snuffOrder >= 0 ? snuffOrder * 130 : 0;

  return {
    '--flame-delay': `${flameDelay.toFixed(2)}s`,
    '--core-delay': `${coreDelay.toFixed(2)}s`,
    '--aura-delay': `${auraDelay.toFixed(2)}s`,
    '--spark-delay': `${sparkDelay.toFixed(2)}s`,
    '--dur-factor': durFactor.toFixed(3),
    '--wax-h': `${waxHeight}px`,
    '--drip-h': `${dripHeight}px`,
    '--lean-sign': String(leanSign),
    '--snuff-delay': `${snuffDelay}ms`,
  } as React.CSSProperties;
}

/**
 * Sticky-topbar wax tapers tray:
 * - Independent phase-offset flames with inner core, glow aura, and rising ember motes
 * - Snuff collapse, spark scatter, glowing wick ember, and dual smoke wisps on burn
 * - Three-tier atmospheric urgency (calm >= 6 / tense 3-5 / critical <= 2)
 */
export const WaxTapersBar: React.FC<WaxTapersBarProps> = ({
  candles,
  maxCandles,
  watchInfo,
  urgency,
  missCandleCost,
  fx,
  masterVariant = false,
}) => {
  const isCritical = urgency.level === 'critical';
  const shockClass = fx?.heavyShock ? 'shake-heavy' : fx?.kind === 'miss' ? 'shake-mild' : '';
  const fxKindClass = fx ? `fx-kind-${fx.kind}` : '';

  // Extinguish newly spent tapers right-to-left with staggered smoke wisps
  const extinguishedDesc = fx ? [...fx.extinguishedIndices].sort((a, b) => b - a) : [];

  return (
    <div
      className={`candles urgency-${urgency.level} ${isCritical ? 'urgent' : ''} ${shockClass} ${fxKindClass}`}
      data-tour="candles"
      data-urgency={urgency.level}
      title={
        missCandleCost > 1
          ? `${maxCandles} Wax Tapers (${watchInfo.phaseText}): each confrontation burns 1 taper; unrelated probes burn 2; piercing a prior excuse costs 0.`
          : `${maxCandles} Wax Tapers (${watchInfo.phaseText}): each confrontation burns 1 taper until dawn.`
      }
    >
      {fx && fx.kind !== 'free' && (
        <span
          key={`flash-${fx.seq}`}
          className={`candles-flash ${fx.heavyShock ? 'heavy' : 'mild'}`}
          aria-hidden="true"
        />
      )}

      <div
        className="candle-rack"
        role="img"
        aria-label={`${candles} of ${maxCandles} wax tapers burning`}
      >
        {Array.from({ length: maxCandles }).map((_, i) => {
          const isLit = i < candles;
          const snuffOrder = extinguishedDesc.indexOf(i);
          const isExtinguishing = !isLit && snuffOrder >= 0;
          const unitState = isLit ? 'lit' : isExtinguishing ? 'extinguishing' : 'spent';

          return (
            <span
              key={isExtinguishing && fx ? `c-${i}-ext-${fx.seq}` : `c-${i}`}
              className={`candle-unit ${unitState}`}
              style={getTaperStyleVars(i, snuffOrder)}
              aria-hidden="true"
            >
              {isLit && (
                <>
                  <span className="candle-aura" />
                  <span className="candle-flame">
                    <span className="candle-core" />
                  </span>
                  <span className="candle-spark" />
                </>
              )}
              {isExtinguishing && (
                <>
                  <span className="candle-snuff-flame" />
                  <span className="candle-spark-burst burst-l" />
                  <span className="candle-spark-burst burst-r" />
                  <span className="candle-ember" />
                  <span className="candle-smoke wisp-a" />
                  <span className="candle-smoke wisp-b" />
                </>
              )}
              <span className="candle-wick" />
              <span className="candle-body" />
            </span>
          );
        })}
      </div>

      <div className="candle-meta">
        <b className={`watch-tag urgency-${urgency.level} ${watchInfo.urgent ? 'urgent' : ''}`}>
          {watchInfo.label}
        </b>
        <span className={`candle-count urgency-${urgency.level}`}>
          <em>{candles}</em>/{maxCandles}
          {masterVariant ? ' · Master' : ''}
        </span>
        {urgency.alertBadge && (
          <strong className="candle-alert-pill" role="status">
            {urgency.alertBadge}
          </strong>
        )}
      </div>

      {fx && (
        <em
          key={fx.seq}
          className={`candle-delta kind-${fx.kind} ${fx.heavyShock ? 'heavy' : ''}`}
          role="status"
        >
          {fx.label}
        </em>
      )}
    </div>
  );
};
