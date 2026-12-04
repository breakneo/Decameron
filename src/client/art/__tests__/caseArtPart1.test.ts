import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PLAYABLE_CASES } from '../../../shared/cases';
import {
  CASE_ART_PART1,
  type ArtMood,
} from '../caseArtPart1';
import {
  getCaseCoverArt,
  getEvidenceArt,
  getOpeningArt,
  getVerdictArt,
  getWitnessPortrait,
  normalizeArtMood,
} from '../index';

const PART1_CASE_IDS = [
  'ides-of-march',
  'christopher-marlowe',
  'martin-guerre',
  'pazzi-conspiracy',
  'princes-in-the-tower',
] as const;

const ART_MOODS: ArtMood[] = ['calm', 'nervous', 'defensive', 'broken'];

describe('Phase 3B Oil Painting Art Pipeline (Nights 1-5)', () => {
  it('normalizes game EmotionMood values to WebP art mood suffixes accurately', () => {
    expect(normalizeArtMood('calm')).toBe('calm');
    expect(normalizeArtMood('guarded')).toBe('defensive');
    expect(normalizeArtMood('defensive')).toBe('defensive');
    expect(normalizeArtMood('sweating')).toBe('nervous');
    expect(normalizeArtMood('nervous')).toBe('nervous');
    expect(normalizeArtMood('broken')).toBe('broken');
  });

  it('returns undefined cleanly for unregistered cases to guarantee zero 404 requests', () => {
    expect(getCaseCoverArt('non-existent-case')).toBeUndefined();
    expect(getOpeningArt('non-existent-case', 0)).toBeUndefined();
    expect(getWitnessPortrait('non-existent-case', 'anyone', 'calm')).toBeUndefined();
    expect(getEvidenceArt('non-existent-case', 'ev-none')).toBeUndefined();
    expect(getVerdictArt('non-existent-case')).toBeUndefined();
  });

  it('registers and verifies all 100 physical WebP oil paintings across Nights 1-5 within size budgets', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    let totalFiles = 0;

    for (const caseId of PART1_CASE_IDS) {
      const caseDef = PLAYABLE_CASES[caseId];
      expect(caseDef, `Missing case definition for ${caseId}`).toBeDefined();
      expect(CASE_ART_PART1[caseId]).toBeDefined();

      const urls: string[] = [];

      const cover = getCaseCoverArt(caseId);
      expect(cover).toBe(`/art/${caseId}/cover.webp`);
      urls.push(cover!);

      for (let i = 0; i < 3; i++) {
        const openUrl = getOpeningArt(caseId, i);
        expect(openUrl).toBe(`/art/${caseId}/open_${i}.webp`);
        urls.push(openUrl!);
      }

      for (const npc of caseDef.npcs) {
        for (const mood of ART_MOODS) {
          const pUrl = getWitnessPortrait(caseId, npc.id, mood);
          expect(pUrl).toBe(`/art/${caseId}/${npc.id}_${mood}.webp`);
          urls.push(pUrl!);
        }
        // Also verify game EmotionMood aliases resolve properly
        expect(getWitnessPortrait(caseId, npc.id, 'guarded')).toBe(
          `/art/${caseId}/${npc.id}_defensive.webp`
        );
        expect(getWitnessPortrait(caseId, npc.id, 'sweating')).toBe(
          `/art/${caseId}/${npc.id}_nervous.webp`
        );
      }

      for (const ev of caseDef.evidences) {
        const evUrl = getEvidenceArt(caseId, ev.id);
        expect(evUrl).toBe(`/art/${caseId}/${ev.id}.webp`);
        urls.push(evUrl!);
      }

      const verdictUrl = getVerdictArt(caseId);
      expect(verdictUrl).toBe(`/art/${caseId}/verdict_bg.webp`);
      urls.push(verdictUrl!);

      expect(urls).toHaveLength(20);

      let caseBytes = 0;
      for (const url of urls) {
        const fullPath = path.join(publicDir, url.replace(/^\//, ''));
        expect(fs.existsSync(fullPath), `Missing WebP file: ${fullPath}`).toBe(true);
        const stat = fs.statSync(fullPath);
        expect(stat.size, `WebP too small: ${url}`).toBeGreaterThan(4 * 1024);
        expect(stat.size, `WebP exceeds 90 KB: ${url} (${stat.size}B)`).toBeLessThanOrEqual(
          90 * 1024
        );
        // Verify RIFF....WEBP magic bytes
        const header = Buffer.alloc(12);
        const fd = fs.openSync(fullPath, 'r');
        fs.readSync(fd, header, 0, 12, 0);
        fs.closeSync(fd);
        expect(header.toString('ascii', 0, 4)).toBe('RIFF');
        expect(header.toString('ascii', 8, 12)).toBe('WEBP');
        caseBytes += stat.size;
        totalFiles += 1;
      }

      expect(
        caseBytes,
        `${caseId} exceeds 1.8 MB budget (${(caseBytes / 1024 / 1024).toFixed(2)} MB)`
      ).toBeLessThanOrEqual(1.8 * 1024 * 1024);
    }

    expect(totalFiles).toBe(100);
  });
});
