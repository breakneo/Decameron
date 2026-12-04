import React, { useState } from 'react';
import type { EmotionMood, FlairRank } from '../../shared/types';

/**
 * European classical heraldic medallions, gilded oil-painting frames, and wax-seal crests.
 * Displays authentic chiaroscuro WebP artwork when available, falling back cleanly to SVG crests.
 */

export const WaxSealCrest: React.FC<{ label?: string; size?: number }> = ({
  label = 'SPQR',
  size = 64,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 80 80"
    className="dec-wax-svg"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="waxGrad" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stopColor="#B83333" />
        <stop offset="65%" stopColor="#8B1E1E" />
        <stop offset="100%" stopColor="#571010" />
      </radialGradient>
    </defs>
    <path
      d="M40 4 C51 3, 62 9, 69 17 C76 26, 78 39, 73 50 C69 62, 59 72, 47 75 C35 78, 22 74, 13 65 C5 56, 3 42, 7 30 C11 17, 24 6, 40 4 Z"
      fill="url(#waxGrad)"
      stroke="#5C1212"
      strokeWidth="1.8"
    />
    <circle
      cx="40"
      cy="40"
      r="27"
      fill="none"
      stroke="#D9A85B"
      strokeWidth="1.2"
      strokeDasharray="3 2"
      opacity="0.7"
    />
    <circle
      cx="40"
      cy="40"
      r="22"
      fill="none"
      stroke="#521010"
      strokeWidth="1.4"
      opacity="0.65"
    />
    <text
      x="40"
      y="44"
      textAnchor="middle"
      fill="#F4ECD8"
      fontSize="12"
      fontWeight="700"
      fontFamily="Georgia, serif"
      letterSpacing="1.6"
    >
      {label}
    </text>
  </svg>
);

const MOOD_ACCENT: Record<EmotionMood, { ring: string; label: string; bg: string }> = {
  calm: { ring: '#C69C47', label: 'Composed', bg: '#2B221D' },
  guarded: { ring: '#7A6855', label: 'Guarded', bg: '#241E1B' },
  sweating: { ring: '#C96A29', label: 'Shaken', bg: '#311F16' },
  broken: { ring: '#9E2424', label: 'Broken', bg: '#3B1515' },
};

export const PortraitMedallion: React.FC<{
  name: string;
  mood: EmotionMood;
  size?: number;
  src?: string;
}> = ({ name, mood, size = 48, src }) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const accent = MOOD_ACCENT[mood] ?? MOOD_ACCENT.calm;
  const showImage = Boolean(src && failedSrc !== src);

  return (
    <div
      className={`dec-portrait-medallion mood-${mood} ${showImage ? 'has-art' : ''}`}
      style={{
        width: size,
        height: size,
        borderColor: accent.ring,
        background: `radial-gradient(circle at 35% 30%, #44352C, ${accent.bg})`,
      }}
      title={`${name} — ${accent.label}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={`${name} (${accent.label})`}
          className="dec-portrait-img"
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        <span className="dec-portrait-initials">{initials}</span>
      )}
      <span className="dec-portrait-dot" style={{ backgroundColor: accent.ring }} />
    </div>
  );
};

export const RelicSeal: React.FC<{ artKey: string; src?: string; title?: string }> = ({
  artKey,
  src,
  title,
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src && failedSrc !== src);

  if (showImage) {
    return (
      <div className="dec-relic-art-frame">
        <img
          src={src}
          alt={title ?? 'Physical Relic'}
          className="dec-relic-art-img"
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src ?? null)}
        />
      </div>
    );
  }

  const icon =
    artKey.includes('scroll') ? (
      <path d="M12 7h14a3 3 0 0 1 0 6H12v14h12" stroke="#8B1E1E" strokeWidth="2.2" fill="none" />
    ) : artKey.includes('will') ? (
      <>
        <rect x="9" y="6" width="18" height="24" rx="2" stroke="#1F1A17" strokeWidth="1.8" fill="#FBF5E6" />
        <circle cx="22" cy="24" r="4" fill="#8B1E1E" />
        <line x1="13" y1="12" x2="23" y2="12" stroke="#5A4B3C" strokeWidth="1.5" />
        <line x1="13" y1="17" x2="21" y2="17" stroke="#5A4B3C" strokeWidth="1.5" />
      </>
    ) : (
      <>
        <circle cx="18" cy="18" r="9" stroke="#C69C47" strokeWidth="2.4" fill="none" />
        <line x1="11" y1="25" x2="26" y2="10" stroke="#8B1E1E" strokeWidth="2.2" />
      </>
    );

  return (
    <svg width="44" height="44" viewBox="0 0 36 36" className="dec-relic-svg" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill="#EFE4C9" stroke="#C69C47" strokeWidth="1.4" />
      {icon}
    </svg>
  );
};

export const OilPaintingPlate: React.FC<{
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  children?: React.ReactNode;
}> = ({ src, alt, className = '', fallbackLabel = 'X', children }) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src && failedSrc !== src);

  return (
    <div className={`dec-oil-plate ${showImage ? 'has-art' : 'is-fallback'} ${className}`}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          className="dec-oil-plate-img"
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        <div className="dec-oil-plate-fallback">
          <WaxSealCrest label={fallbackLabel} size={52} />
        </div>
      )}
      <div className="dec-oil-plate-vignette" aria-hidden="true" />
      {children}
    </div>
  );
};

export const FlairBadge: React.FC<{ flair: FlairRank }> = ({ flair }) => {
  const cls =
    flair === 'Grand Chronicler'
      ? 'flair-grand'
      : flair === 'Royal Inquisitor'
        ? 'flair-inquisitor'
        : flair === 'Town Bailiff'
          ? 'flair-bailiff'
          : 'flair-novice';
  return <span className={`dec-flair-badge ${cls}`}>{flair}</span>;
};
