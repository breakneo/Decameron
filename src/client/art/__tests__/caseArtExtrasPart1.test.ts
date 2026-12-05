import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PLAYABLE_CASES } from '../../../shared/cases';
import { CASE_ART_EXTRAS_PART1 } from '../caseArtExtrasPart1';

const PART1_CASE_IDS = [
  'ides-of-march',
  'christopher-marlowe',
  'martin-guerre',
  'pazzi-conspiracy',
  'princes-in-the-tower',
] as const;

const ENDING_IDS = ['truth', 'curved', 'scapegoat', 'sealed', 'partial'] as const;

const MIN_VALID_BYTES = 4 * 1024;
const FIGURE_MAX_WIDTH = 512;
const FIGURE_MAX_BYTES = 60 * 1024;
const ENDING_MAX_WIDTH = 960;
const ENDING_MAX_BYTES = 85 * 1024;

/**
 * Parses pixel width and height from a valid WebP binary buffer
 * (supports VP8, VP8L, and VP8X extended chunk formats).
 */
function parseWebpDimensions(buf: Buffer): { width: number; height: number } {
  expect(buf.length).toBeGreaterThanOrEqual(30);
  expect(buf.toString('ascii', 0, 4)).toBe('RIFF');
  expect(buf.toString('ascii', 8, 12)).toBe('WEBP');

  const chunkHeader = buf.toString('ascii', 12, 16);
  if (chunkHeader === 'VP8X') {
    const width = 1 + buf.readUIntLE(24, 3);
    const height = 1 + buf.readUIntLE(27, 3);
    return { width, height };
  }
  if (chunkHeader === 'VP8 ') {
    // Lossy VP8 bitstream: frame tag (3B) + start code 0x9d 0x01 0x2a (3B) + 16-bit LE width/height
    const startCodeOffset = 23;
    expect(buf[startCodeOffset]).toBe(0x9d);
    expect(buf[startCodeOffset + 1]).toBe(0x01);
    expect(buf[startCodeOffset + 2]).toBe(0x2a);
    const width = buf.readUInt16LE(26) & 0x3fff;
    const height = buf.readUInt16LE(28) & 0x3fff;
    return { width, height };
  }
  if (chunkHeader === 'VP8L') {
    expect(buf[20]).toBe(0x2f);
    const bits = buf.readUInt32LE(21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    return { width, height };
  }
  throw new Error(`Unsupported WebP chunk type: ${chunkHeader}`);
}

describe('P1 Extras Oil Painting Art Assets (Nights 1–5: Related Figures & 5 Endings)', () => {
  it('registers all 5 Night 1–5 cases with exact relatedFigures and 5 endings coverage', () => {
    expect(Object.keys(CASE_ART_EXTRAS_PART1).sort()).toEqual([...PART1_CASE_IDS].sort());

    for (const caseId of PART1_CASE_IDS) {
      const caseDef = PLAYABLE_CASES[caseId];
      expect(caseDef, `Missing case definition for ${caseId}`).toBeDefined();

      const entry = CASE_ART_EXTRAS_PART1[caseId];
      expect(entry, `Missing extras entry for ${caseId}`).toBeDefined();

      const expectedFigureIds = (caseDef.relatedFigures ?? []).map((f) => f.id);
      expect(expectedFigureIds.length).toBeGreaterThan(0);
      expect(Object.keys(entry.figures).sort()).toEqual([...expectedFigureIds].sort());

      const expectedEndingIds = Object.keys(caseDef.endings);
      expect(expectedEndingIds.sort()).toEqual([...ENDING_IDS].sort());
      expect(Object.keys(entry.endings).sort()).toEqual([...ENDING_IDS].sort());
    }
  });

  it('verifies every Night 1–5 related figure portrait is a valid WebP within <=512px and <=60KB', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    let totalFigures = 0;

    for (const caseId of PART1_CASE_IDS) {
      const caseDef = PLAYABLE_CASES[caseId];
      const entry = CASE_ART_EXTRAS_PART1[caseId];

      for (const fig of caseDef.relatedFigures ?? []) {
        const url = entry.figures[fig.id];
        expect(url).toBe(`/art/${caseId}/fig_${fig.id}.webp`);

        const fullPath = path.join(publicDir, url.replace(/^\//, ''));
        expect(fs.existsSync(fullPath), `Missing figure WebP: ${fullPath}`).toBe(true);

        const buf = fs.readFileSync(fullPath);
        expect(buf.length, `Figure WebP too small: ${url}`).toBeGreaterThan(MIN_VALID_BYTES);
        expect(
          buf.length,
          `Figure WebP exceeds 60 KB: ${url} (${(buf.length / 1024).toFixed(1)} KB)`
        ).toBeLessThanOrEqual(FIGURE_MAX_BYTES);

        const { width, height } = parseWebpDimensions(buf);
        expect(width, `Figure width invalid: ${url}`).toBeGreaterThan(0);
        expect(height, `Figure height invalid: ${url}`).toBeGreaterThan(0);
        expect(width, `Figure width exceeds 512px: ${url} (${width}x${height})`).toBeLessThanOrEqual(
          FIGURE_MAX_WIDTH
        );
        totalFigures += 1;
      }
    }

    expect(totalFigures).toBe(20);
  });

  it('verifies all 5x5=25 Night 1–5 ending oil paintings are valid 16:9 WebPs within <=960px and <=85KB', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    let totalEndings = 0;

    for (const caseId of PART1_CASE_IDS) {
      const entry = CASE_ART_EXTRAS_PART1[caseId];

      for (const endingId of ENDING_IDS) {
        const url = entry.endings[endingId];
        expect(url).toBe(`/art/${caseId}/ending_${endingId}.webp`);

        const fullPath = path.join(publicDir, url.replace(/^\//, ''));
        expect(fs.existsSync(fullPath), `Missing ending WebP: ${fullPath}`).toBe(true);

        const buf = fs.readFileSync(fullPath);
        expect(buf.length, `Ending WebP too small: ${url}`).toBeGreaterThan(MIN_VALID_BYTES);
        expect(
          buf.length,
          `Ending WebP exceeds 85 KB: ${url} (${(buf.length / 1024).toFixed(1)} KB)`
        ).toBeLessThanOrEqual(ENDING_MAX_BYTES);

        const { width, height } = parseWebpDimensions(buf);
        expect(width, `Ending width invalid: ${url}`).toBeGreaterThan(0);
        expect(height, `Ending height invalid: ${url}`).toBeGreaterThan(0);
        expect(width, `Ending width exceeds 960px: ${url} (${width}x${height})`).toBeLessThanOrEqual(
          ENDING_MAX_WIDTH
        );
        // Landscape widescreen aspect check (16:9 ~= 1.77, allow 1.5–2.0 tolerance)
        const ratio = width / height;
        expect(ratio, `Ending aspect ratio not widescreen: ${url} (${width}x${height})`).toBeGreaterThan(1.45);
        expect(ratio, `Ending aspect ratio too extreme: ${url} (${width}x${height})`).toBeLessThan(2.05);
        totalEndings += 1;
      }
    }

    expect(totalEndings).toBe(25);
  });
});
