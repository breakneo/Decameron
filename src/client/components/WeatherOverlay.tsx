import React, { useMemo } from 'react';
import type { WeatherTheme } from '../../shared/types';

interface Props {
  theme?: WeatherTheme;
  dense?: boolean;
}

export interface WeatherParticleSpec {
  x: number;
  y: number;
  d: number;
  delay: number;
  size: number;
  len: number;
  dx: number;
  opacity: number;
}

/** Deterministic Mulberry32 PRNG for organic, band-free European weather effects */
export function createWeatherRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randBetween(rng: () => number, min: number, max: number): number {
  return min + rng() * (max - min);
}

function buildStratifiedAxis(
  rng: () => number,
  count: number,
  min: number,
  max: number
): number[] {
  const step = (max - min) / Math.max(1, count);
  const arr = Array.from({ length: count }, (_, i) => min + (i + rng()) * step);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

const THEME_SEED: Record<WeatherTheme, number> = {
  snow: 0x1a9f7c31,
  blizzard: 0x29e5b4d7,
  sleet: 0x3f8291a5,
  rain: 0x4c1d76e9,
  'autumn-rain': 0x57b3a91d,
  'heat-dust': 0x68e4c23b,
  'dawn-mist': 0x7a95f103,
};

export function buildWeatherParticles(
  theme: WeatherTheme,
  count: number,
  salt = 0
): WeatherParticleSpec[] {
  const rng = createWeatherRng(
    (THEME_SEED[theme] ?? 0x12345678) ^ Math.imul(salt + 1, 0x9e3779b1)
  );
  const xs = buildStratifiedAxis(rng, count, -4, 106);
  const list: WeatherParticleSpec[] = [];

  for (let i = 0; i < count; i++) {
    const x = xs[i];
    if (theme === 'rain' || theme === 'autumn-rain' || theme === 'sleet') {
      const d = randBetween(rng, 0.72, 1.55);
      list.push({
        x,
        y: 0,
        d,
        delay: -randBetween(rng, 0, d * 1.5),
        size: 1.4,
        len: randBetween(rng, 16, 38),
        dx: randBetween(rng, -110, -70),
        opacity: randBetween(rng, 0.22, 0.52),
      });
    } else if (theme === 'heat-dust' || theme === 'dawn-mist') {
      const d = randBetween(rng, 6.5, 16);
      list.push({
        x,
        y: randBetween(rng, 5, 95),
        d,
        delay: -randBetween(rng, 0, d),
        size: randBetween(rng, 2, 4.8),
        len: 0,
        dx: 0,
        opacity: randBetween(rng, 0.2, 0.55),
      });
    } else {
      const d = randBetween(rng, 5.2, 12.5);
      list.push({
        x,
        y: 0,
        d,
        delay: -randBetween(rng, 0, d * 1.3),
        size: randBetween(rng, 2, 5),
        len: 0,
        dx: randBetween(rng, -70, 20),
        opacity: randBetween(rng, 0.3, 0.72),
      });
    }
  }
  return list;
}

export const WeatherOverlay: React.FC<Props> = ({ theme = 'rain', dense = false }) => {
  const particles = useMemo(
    () => buildWeatherParticles(theme, dense ? 42 : 28, 1),
    [theme, dense]
  );

  const isRainLike = theme === 'rain' || theme === 'autumn-rain' || theme === 'sleet';
  const isFloat = theme === 'heat-dust' || theme === 'dawn-mist';

  return (
    <div
      className={`dec-weather ${
        isRainLike ? 'dec-weather-rain' : isFloat ? 'dec-weather-float' : 'dec-weather-snow'
      }`}
      aria-hidden="true"
    >
      {particles.map((p, i) => (
        <i
          key={i}
          style={
            {
              '--x': `${p.x.toFixed(2)}%`,
              '--y': `${p.y.toFixed(2)}%`,
              '--dx': `${p.dx.toFixed(0)}px`,
              '--d': `${p.d.toFixed(2)}s`,
              '--delay': `${p.delay.toFixed(2)}s`,
              '--s': `${p.size.toFixed(1)}px`,
              '--len': `${p.len.toFixed(0)}px`,
              '--o': p.opacity.toFixed(2),
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
