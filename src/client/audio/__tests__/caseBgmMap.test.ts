import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PLAYABLE_CASE_LIST } from '../../../shared/cases';
import { CASE_BGM_URLS } from '../caseBgmMap';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const MAX_TRACK_BYTES = 800 * 1024; // 800 KB hard ceiling per track
const MAX_TOTAL_BYTES = Math.round(6.5 * 1024 * 1024); // 6.5 MB combined ceiling

const EXPECTED_CASE_IDS = [
  'ides-of-march',
  'christopher-marlowe',
  'martin-guerre',
  'pazzi-conspiracy',
  'princes-in-the-tower',
  'kirk-o-field',
  'joan-of-arc',
  'iron-mask',
  'alexander-cup',
  'knights-templar',
] as const;

describe('CASE_BGM_URLS — 10 dedicated historical case BGMs', () => {
  it('covers all 10 playable cases with exact /audio/bgm/<caseId>.mp3 paths', () => {
    expect(Object.keys(CASE_BGM_URLS).sort()).toEqual([...EXPECTED_CASE_IDS].sort());
    for (const c of PLAYABLE_CASE_LIST) {
      expect(CASE_BGM_URLS[c.id], `Missing CASE_BGM_URLS entry for ${c.id}`).toBe(
        `/audio/bgm/${c.id}.mp3`
      );
    }
  });

  it('has all 10 MP3 files physically present, non-empty, <= 800 KB each, <= 6.5 MB total, and unique by SHA1', () => {
    const sha1Set = new Set<string>();
    let totalBytes = 0;

    for (const caseId of EXPECTED_CASE_IDS) {
      const relUrl = CASE_BGM_URLS[caseId];
      expect(relUrl).toBe(`/audio/bgm/${caseId}.mp3`);

      const fullPath = path.join(PUBLIC_DIR, relUrl.replace(/^\//, ''));
      expect(fs.existsSync(fullPath), `Missing BGM MP3: ${fullPath}`).toBe(true);

      const buf = fs.readFileSync(fullPath);
      expect(buf.length, `${caseId}.mp3 should be non-empty`).toBeGreaterThan(0);
      expect(buf.length, `${caseId}.mp3 exceeds 800 KB (${buf.length} bytes)`).toBeLessThanOrEqual(
        MAX_TRACK_BYTES
      );

      totalBytes += buf.length;
      const sha1 = crypto.createHash('sha1').update(buf).digest('hex');
      expect(sha1Set.has(sha1), `Duplicate SHA1 detected for ${caseId}.mp3`).toBe(false);
      sha1Set.add(sha1);
    }

    expect(sha1Set.size).toBe(10);
    expect(totalBytes, `Combined 10 BGM size ${totalBytes} exceeds 6.5 MB`).toBeLessThanOrEqual(
      MAX_TOTAL_BYTES
    );
  });

  it('preserves the 4 legacy category BGM files untouched', () => {
    const legacyFiles = [
      'crown-chamber.mp3',
      'state-tribunal.mp3',
      'magistrate-court.mp3',
      'chronicle-hall.mp3',
    ];
    for (const file of legacyFiles) {
      const fullPath = path.join(PUBLIC_DIR, 'audio', 'bgm', file);
      expect(fs.existsSync(fullPath), `Legacy category BGM missing: ${file}`).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(0);
    }
  });
});
