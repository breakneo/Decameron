import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PLAYABLE_CASE_LIST } from '../../../shared/cases';
import {
  getCaseCoverArt,
  getEndingArt,
  getEvidenceArt,
  getOpeningArt,
  getRelatedFigureArt,
  getVerdictArt,
  getWitnessPortrait,
  type ArtMood,
} from '../index';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const MOODS: ArtMood[] = ['calm', 'nervous', 'defensive', 'broken'];
const ENDING_IDS = ['truth', 'curved', 'scapegoat', 'sealed', 'partial'] as const;

function assertPhysicalWebp(url: string | undefined, label: string) {
  expect(url, `${label} must resolve to a non-empty URL`).toBeTruthy();
  const absPath = path.join(PUBLIC_DIR, url!.replace(/^\//, ''));
  expect(fs.existsSync(absPath), `${label} -> ${absPath} must exist on disk`).toBe(true);
  const stat = fs.statSync(absPath);
  expect(stat.size, `${label} must be non-empty`).toBeGreaterThan(2048);
}

describe('All 10 Season-1 Cases Art Resolution & Brand Non-Clickable Guard', () => {
  it('resolves all 290 oil-painting assets across all 10 cases via src/client/art/index.ts', () => {
    expect(PLAYABLE_CASE_LIST).toHaveLength(10);
    let totalResolved = 0;

    for (const c of PLAYABLE_CASE_LIST) {
      assertPhysicalWebp(getCaseCoverArt(c.id), `${c.id}:cover`);
      totalResolved += 1;

      for (let i = 0; i < 3; i++) {
        assertPhysicalWebp(getOpeningArt(c.id, i), `${c.id}:open_${i}`);
        totalResolved += 1;
      }

      for (const npc of c.npcs) {
        for (const mood of MOODS) {
          assertPhysicalWebp(
            getWitnessPortrait(c.id, npc.id, mood),
            `${c.id}:portrait:${npc.id}:${mood}`
          );
          totalResolved += 1;
        }
      }

      for (const ev of c.evidences) {
        assertPhysicalWebp(getEvidenceArt(c.id, ev.id), `${c.id}:evidence:${ev.id}`);
        totalResolved += 1;
      }

      assertPhysicalWebp(getVerdictArt(c.id), `${c.id}:verdictBg`);
      totalResolved += 1;

      for (const fig of c.relatedFigures ?? []) {
        assertPhysicalWebp(getRelatedFigureArt(c.id, fig.id), `${c.id}:figure:${fig.id}`);
        totalResolved += 1;
      }

      for (const endingId of ENDING_IDS) {
        const endingUrl = getEndingArt(c.id, endingId);
        assertPhysicalWebp(endingUrl, `${c.id}:ending:${endingId}`);
        expect(endingUrl).toContain(`ending_${endingId}.webp`);
        totalResolved += 1;
      }
    }

    expect(totalResolved).toBe(290);
  });

  it('prevents top-left brand area from acting as a clickable return-to-home button', () => {
    const appSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/client/App.tsx'),
      'utf8'
    );
    expect(appSource).not.toMatch(/<button[^>]*className="brand"[^>]*onClick=\{goHome\}/);
    expect(appSource).toMatch(/<div className="brand"/);
  });
});
