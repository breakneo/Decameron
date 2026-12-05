import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PLAYABLE_CASES } from '../../../shared/cases';
import { CASE_ART_EXTRAS_PART2 } from '../caseArtExtrasPart2';

const PART2_CASE_IDS = [
  'kirk-o-field',
  'joan-of-arc',
  'iron-mask',
  'alexander-cup',
  'knights-templar',
] as const;

const ENDING_IDS = ['truth', 'curved', 'scapegoat', 'sealed', 'partial'] as const;

const MAX_FIGURE_WIDTH = 512;
const MAX_FIGURE_BYTES = 60 * 1024;
const MAX_ENDING_WIDTH = 960;
const MAX_ENDING_BYTES = 85 * 1024;

/** 解析 RIFF WEBP 二进制头（支持 VP8 / VP8L / VP8X），返回像素宽高 */
function parseWebpDimensions(buf: Buffer): { width: number; height: number } {
  if (buf.length < 30) {
    throw new Error('WebP buffer too small');
  }
  const riff = buf.toString('ascii', 0, 4);
  const webp = buf.toString('ascii', 8, 12);
  if (riff !== 'RIFF' || webp !== 'WEBP') {
    throw new Error(`Invalid WebP header: ${riff}/${webp}`);
  }
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    const width = 1 + (buf[24]! | (buf[25]! << 8) | (buf[26]! << 16));
    const height = 1 + (buf[27]! | (buf[28]! << 8) | (buf[29]! << 16));
    return { width, height };
  }
  if (chunk === 'VP8 ') {
    // 跳过 12B RIFF + 8B chunk header + 3B frame tag + 3B start code (9D 01 2A)
    const width = buf.readUInt16LE(26) & 0x3fff;
    const height = buf.readUInt16LE(28) & 0x3fff;
    return { width, height };
  }
  if (chunk === 'VP8L') {
    const b0 = buf[21]!;
    const b1 = buf[22]!;
    const b2 = buf[23]!;
    const b3 = buf[24]!;
    const width = 1 + (b0 | ((b1 & 0x3f) << 8));
    const height = 1 + (((b1 & 0xc0) >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10));
    return { width, height };
  }
  throw new Error(`Unsupported WebP chunk: ${chunk}`);
}

describe('P1 Extra Oil Painting Art Pipeline (Nights 6-10 Figures & Endings)', () => {
  it('registers exact 1:1 mapping for every relatedFigure and all 5 endings across Nights 6-10', () => {
    expect(Object.keys(CASE_ART_EXTRAS_PART2).sort()).toEqual([...PART2_CASE_IDS].sort());

    for (const caseId of PART2_CASE_IDS) {
      const caseDef = PLAYABLE_CASES[caseId];
      expect(caseDef, `Missing case definition for ${caseId}`).toBeDefined();
      const entry = CASE_ART_EXTRAS_PART2[caseId];
      expect(entry, `Missing art extras entry for ${caseId}`).toBeDefined();

      const expectedFigureIds = (caseDef.relatedFigures ?? []).map((f) => f.id).sort();
      expect(expectedFigureIds.length).toBeGreaterThan(0);
      expect(Object.keys(entry!.figures).sort()).toEqual(expectedFigureIds);

      for (const figId of expectedFigureIds) {
        expect(entry!.figures[figId]).toBe(`/art/${caseId}/fig_${figId}.webp`);
      }

      expect(Object.keys(entry!.endings).sort()).toEqual([...ENDING_IDS].sort());
      for (const endId of ENDING_IDS) {
        expect(caseDef.endings[endId], `Missing ending ${endId} in ${caseId}`).toBeDefined();
        expect(entry!.endings[endId]).toBe(`/art/${caseId}/ending_${endId}.webp`);
      }
    }
  });

  it('verifies all physical WebP files exist, are valid WebP, and meet width & byte budgets', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    let figureCount = 0;
    let endingCount = 0;

    for (const caseId of PART2_CASE_IDS) {
      const entry = CASE_ART_EXTRAS_PART2[caseId]!;

      for (const [figId, url] of Object.entries(entry.figures)) {
        const fullPath = path.join(publicDir, url.replace(/^\//, ''));
        expect(fs.existsSync(fullPath), `Missing figure WebP: ${fullPath}`).toBe(true);
        const buf = fs.readFileSync(fullPath);
        expect(buf.length, `Figure WebP too small: ${url}`).toBeGreaterThan(2 * 1024);
        expect(
          buf.length,
          `Figure WebP exceeds 60 KB: ${url} (${(buf.length / 1024).toFixed(1)} KB)`
        ).toBeLessThanOrEqual(MAX_FIGURE_BYTES);

        const { width, height } = parseWebpDimensions(buf);
        expect(width, `Figure width > 512px: ${caseId}/${figId} (${width}x${height})`).toBeLessThanOrEqual(
          MAX_FIGURE_WIDTH
        );
        expect(width).toBeGreaterThan(0);
        expect(height).toBeGreaterThan(0);
        figureCount += 1;
      }

      for (const [endId, url] of Object.entries(entry.endings)) {
        const fullPath = path.join(publicDir, url.replace(/^\//, ''));
        expect(fs.existsSync(fullPath), `Missing ending WebP: ${fullPath}`).toBe(true);
        const buf = fs.readFileSync(fullPath);
        expect(buf.length, `Ending WebP too small: ${url}`).toBeGreaterThan(2 * 1024);
        expect(
          buf.length,
          `Ending WebP exceeds 85 KB: ${url} (${(buf.length / 1024).toFixed(1)} KB)`
        ).toBeLessThanOrEqual(MAX_ENDING_BYTES);

        const { width, height } = parseWebpDimensions(buf);
        expect(width, `Ending width > 960px: ${caseId}/${endId} (${width}x${height})`).toBeLessThanOrEqual(
          MAX_ENDING_WIDTH
        );
        expect(width, `Ending must be landscape 16:9: ${caseId}/${endId} (${width}x${height})`).toBeGreaterThan(
          height
        );
        endingCount += 1;
      }
    }

    expect(figureCount).toBe(20);
    expect(endingCount).toBe(25);
  });
});
