import React, { useState } from 'react';
import { getDifficultyMeta } from '../../shared/progression';
import type { CaseDefinition } from '../../shared/types';
import { getCaseCoverArt } from '../art';
import { WaxSealCrest } from './ClassicalEmblem';
import { WeatherOverlay } from './WeatherOverlay';

export interface InlineSplashCardProps {
  featuredCase: CaseDefinition;
  nightNumber: number;
  subredditName: string;
  hasResume: boolean;
  isDailyMatch: boolean;
  totalPlays?: number;
  truthPct?: number;
  onOpenFeatured: (event: React.MouseEvent<HTMLElement> | null) => void;
  onBrowseAll: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

/**
 * Devvit Inline (<= 512px) zero-scroll illuminated manuscript theater entry card.
 * Keeps title, oil-painting artwork, suspense hook, primary CTA, and shelf escape hatch
 * completely visible within Reddit's fixed 732x512 inline frame with zero clipping.
 */
export const InlineSplashCard: React.FC<InlineSplashCardProps> = ({
  featuredCase,
  nightNumber,
  subredditName,
  hasResume,
  isDailyMatch,
  totalPlays = 0,
  truthPct = 0,
  onOpenFeatured,
  onBrowseAll,
}) => {
  const [bgFailed, setBgFailed] = useState(false);
  const coverArt = getCaseCoverArt(featuredCase.id);
  const tierMeta = getDifficultyMeta(featuredCase.difficultyTier);
  const primaryLabel = hasResume ? 'Resume Vigil' : 'Open the Dossier';
  const eyebrowLabel = hasResume
    ? 'Vigil in Progress'
    : isDailyMatch
      ? 'Today’s Reddit Chronicle'
      : 'Featured Vigil';

  return (
    <section
      className="inline-splash"
      data-webview-mode="inline"
      data-case-id={featuredCase.id}
      role="button"
      tabIndex={0}
      aria-label={`${primaryLabel}: ${featuredCase.title}`}
      onClick={(e) => onOpenFeatured(e)}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenFeatured(null);
        }
      }}
    >
      <div className="inline-splash-bg" aria-hidden="true">
        {coverArt && !bgFailed && (
          <img
            src={coverArt}
            alt=""
            draggable={false}
            onError={() => setBgFailed(true)}
          />
        )}
      </div>
      <div className="inline-splash-shade" aria-hidden="true" />
      <div className="inline-splash-frame" aria-hidden="true" />
      <WeatherOverlay key={featuredCase.id} theme={featuredCase.weatherTheme ?? 'rain'} />

      <div className="inline-splash-inner">
        <header className="inline-splash-head">
          <div className="inline-splash-brand">
            <WaxSealCrest size={34} />
            <div className="inline-splash-brand-copy">
              <h1 className="inline-splash-logo">DECAMERON</h1>
              <span className="inline-splash-sub">r/{subredditName}</span>
            </div>
          </div>

          <div className="inline-splash-badges">
            <span className="inline-splash-night-pill">Night {nightNumber}</span>
            <i className={`case-tier-pill tier-${tierMeta.tier}`}>
              {tierMeta.shortLabel}
            </i>
          </div>
        </header>

        <div className="inline-splash-body">
          <div className="inline-splash-eyebrow">
            <span className="inline-splash-tag">{eyebrowLabel}</span>
            {totalPlays > 0 && (
              <span className="inline-splash-stat">
                {totalPlays} verdicts · {truthPct}% truth
              </span>
            )}
          </div>
          <h2 className="inline-splash-title">{featuredCase.title}</h2>
          <p className="inline-splash-era">
            {featuredCase.eraLine} — {featuredCase.locationLine}
          </p>
          <p className="inline-splash-hook">{featuredCase.mission}</p>
        </div>

        <footer className="inline-splash-actions">
          <button
            type="button"
            className="btn-primary inline-splash-cta"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFeatured(e);
            }}
          >
            {primaryLabel}
          </button>
          <button
            type="button"
            className="inline-splash-browse-btn"
            onClick={(e) => {
              e.stopPropagation();
              onBrowseAll(e);
            }}
          >
            Browse All 10 Chronicles
          </button>
        </footer>
      </div>
    </section>
  );
};
