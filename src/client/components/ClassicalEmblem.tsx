import React, { useState } from 'react';
import type { EmotionMood, FlairRank } from '../../shared/types';

/**
 * European classical heraldic medallions, gilded oil-painting frames, and wax-seal crests.
 * Displays authentic chiaroscuro WebP artwork when available, falling back cleanly to SVG crests.
 */

export const WaxSealCrest: React.FC<{ label?: string; size?: number }> = ({
  label,
  size = 64,
}) => {
  const showCustomText = Boolean(label && label !== 'X');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className="dec-wax-svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="waxGrad" cx="36%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#C13336" />
          <stop offset="60%" stopColor="#8E1F22" />
          <stop offset="100%" stopColor="#4F0E11" />
        </radialGradient>
        <linearGradient id="giltGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5DC9B" />
          <stop offset="52%" stopColor="#B88A38" />
          <stop offset="100%" stopColor="#855E1E" />
        </linearGradient>
        <radialGradient id="lapisShieldGrad" cx="42%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#2A4C7A" />
          <stop offset="100%" stopColor="#162A47" />
        </radialGradient>
      </defs>
      {/* Scalloped Venetian Crimson Wax Outer Ring */}
      <path
        d="M40 4 C48 3, 55 7, 61 10 C67 14, 72 19, 74 26 C77 33, 78 40, 75 48 C73 55, 71 62, 65 67 C59 72, 52 76, 44 77 C36 78, 28 76, 21 72 C14 68, 9 62, 6 54 C3 46, 3 38, 6 30 C8 22, 13 15, 20 10 C27 6, 33 4, 40 4 Z"
        fill="url(#waxGrad)"
        stroke="#4B0D10"
        strokeWidth="1.6"
      />
      <circle cx="40" cy="40" r="29" fill="none" stroke="url(#giltGrad)" strokeWidth="1.6" />
      <circle
        cx="40"
        cy="40"
        r="24.5"
        fill={showCustomText ? 'none' : 'url(#lapisShieldGrad)'}
        stroke="url(#giltGrad)"
        strokeWidth="1"
        strokeDasharray="2.5 1.8"
        opacity="0.88"
      />
      {showCustomText ? (
        <text
          x="40"
          y="44"
          textAnchor="middle"
          fill="#F5ECD7"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="Georgia, serif"
          letterSpacing="1.4"
        >
          {label}
        </text>
      ) : (
        <>
          {/* Ten-Pointed Starburst Emblem (Ten Nights of the Decameron) */}
          <polygon
            points="40,18 43,31 53,22 47,34 61,33 49,40 61,47 47,46 53,58 43,49 40,62 37,49 27,58 33,46 19,47 31,40 19,33 33,34 27,22 37,31"
            fill="url(#giltGrad)"
            opacity="0.32"
          />
          {/* Heraldic Crest Shield */}
          <path
            d="M40 22 L53 27.5 L51 43 C49.8 51, 45.2 56.2, 40 59.5 C34.8 56.2, 30.2 51, 29 43 L27 27.5 Z"
            fill="#1F3A5F"
            stroke="url(#giltGrad)"
            strokeWidth="1.5"
          />
          {/* Illuminated Chronicler's Quill */}
          <path
            d="M50 26.5 C45 28, 39.2 32.5, 35 39.2 C32.5 43, 30.6 48, 28.8 54 C34.5 51, 39.5 47.6, 43.8 42 C47.6 37, 50 31.4, 50 26.5 Z"
            fill="#F5ECD7"
            stroke="url(#giltGrad)"
            strokeWidth="1"
          />
          <path d="M28.2 54.6 L49.4 27.2" stroke="#8E1F22" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="40" cy="40" r="2.2" fill="url(#giltGrad)" />
        </>
      )}
    </svg>
  );
};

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
          loading="eager"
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
