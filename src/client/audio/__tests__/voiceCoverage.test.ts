import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CHRISTOPHER_MARLOWE_CASE,
  IDES_OF_MARCH_CASE,
  MARTIN_GUERRE_CASE,
  PAZZI_CONSPIRACY_CASE,
  PLAYABLE_CASE_LIST,
  PRINCES_IN_THE_TOWER_CASE,
} from '../../../shared/cases';
import { createInitialGameState } from '../../../shared/gameReducer';
import type { CaseDefinition, ClashCutscene, EndingId } from '../../../shared/types';
import {
  AVAILABLE_BGM_URLS,
  STATIC_CUTSCENE_VOICE_MAP,
  STATIC_ID_VOICE_MAP,
  STATIC_VOICE_MAP,
} from '../staticVoiceMap';
import {
  resolveCutsceneVoiceKeys,
  resolveEndingVoiceKey,
  resolveEvidenceVoiceKey,
  resolveOpeningVoiceKey,
  resolveSlipVoiceKey,
  resolveVoiceUrlById,
  voiceEngine,
} from '../voiceEngine';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const ENDING_IDS: EndingId[] = ['truth', 'curved', 'scapegoat', 'sealed', 'partial'];

function assertPhysicalAudio(relUrl: string | null | undefined, label: string): string {
  expect(relUrl, `Missing voice URL for ${label}`).toBeTruthy();
  const fullPath = path.join(PUBLIC_DIR, relUrl!.replace(/^\//, ''));
  expect(fs.existsSync(fullPath), `Physical MP3 missing for ${label}: ${fullPath}`).toBe(true);
  expect(fs.statSync(fullPath).size, `MP3 too small for ${label}`).toBeGreaterThanOrEqual(3000);
  return relUrl!;
}

function verifyFullClipCoverage(caseDef: CaseDefinition) {
  const uniqueUrls = new Set<string>();
  const baseState = createInitialGameState(caseDef, { initialPhase: 'playing' });
  const isTier1 = (caseDef.difficultyTier ?? 1) === 1;

  // 1) Opening shots (3)
  expect(caseDef.openingShots).toHaveLength(3);
  caseDef.openingShots.forEach((_, idx) => {
    const key = resolveOpeningVoiceKey(caseDef.id, idx);
    const url = assertPhysicalAudio(resolveVoiceUrlById(key), key);
    expect(voiceEngine.resolveStaticUrl({ idKey: key, npcId: 'narrator' })).toBe(url);
    uniqueUrls.add(url);
  });

  // 2) Evidence / Sealed Relics (3)
  expect(caseDef.evidences).toHaveLength(3);
  for (const ev of caseDef.evidences) {
    const key = resolveEvidenceVoiceKey(caseDef.id, ev.id);
    const url = assertPhysicalAudio(resolveVoiceUrlById(key), key);
    expect(voiceEngine.resolveStaticUrl({ idKey: key, npcId: 'narrator' })).toBe(url);
    uniqueUrls.add(url);
  }

  // 3a) Initial unlocked testimony slips (11)
  const unlockedSlips = baseState.slips.filter((s) => !s.locked);
  expect(unlockedSlips).toHaveLength(11);
  for (const slip of unlockedSlips) {
    const key = resolveSlipVoiceKey(baseState, slip);
    expect(key).toBe(`${caseDef.id}:slip:${slip.id}`);
    const url = assertPhysicalAudio(resolveVoiceUrlById(key), key!);
    uniqueUrls.add(url);
  }

  // 3b) Locked secret slip -> null while locked, resolves to :secret:<npcId> when unlocked (1)
  const lockedSlips = baseState.slips.filter((s) => s.locked);
  expect(lockedSlips).toHaveLength(1);
  const secretSlip = lockedSlips[0];
  expect(resolveSlipVoiceKey(baseState, secretSlip)).toBeNull();
  const unlockedSecretSlip = {
    ...secretSlip,
    locked: false,
    version: 2,
    currentText:
      baseState.npcs.find((n) => n.id === secretSlip.npcId)?.secretUnlockText ??
      secretSlip.currentText,
  };
  const secretKey = resolveSlipVoiceKey(baseState, unlockedSecretSlip);
  expect(secretKey).toBe(`${caseDef.id}:secret:${secretSlip.npcId}`);
  uniqueUrls.add(assertPhysicalAudio(resolveVoiceUrlById(secretKey), secretKey!));

  // 3c) Revised testimony slips after each of the 9 contradiction rules (9)
  expect(caseDef.contradictions).toHaveLength(9);
  for (const rule of caseDef.contradictions) {
    const targetSlip = baseState.slips.find((s) => s.id === rule.revisedSlipId)!;
    const revisedState = {
      ...baseState,
      usedRuleIds: [rule.id],
    };
    const revisedSlip = {
      ...targetSlip,
      locked: false,
      version: 2,
      bluffed: false,
      currentText: rule.newText,
    };
    const revKey = resolveSlipVoiceKey(revisedState, revisedSlip);
    expect(revKey).toBe(`${caseDef.id}:rev:${rule.id}`);
    uniqueUrls.add(assertPhysicalAudio(resolveVoiceUrlById(revKey), revKey!));
  }

  // 4) Hit cutscenes (9)
  for (const rule of caseDef.contradictions) {
    const cut: ClashCutscene = {
      speakerNpcId: rule.speakerNpcId,
      outcome: 'hit',
      ruleId: rule.id,
      headline: 'Contradiction Proven',
      dialogue: rule.fallbackDialogue,
      newFacts: [],
    };
    const keys = resolveCutsceneVoiceKeys(caseDef.id, cut);
    expect(keys).toEqual([`${caseDef.id}:rule:${rule.id}`]);
    uniqueUrls.add(assertPhysicalAudio(resolveVoiceUrlById(keys[0]), keys[0]));
  }

  // 5) Confessions (3) — both direct speaker confession & chained counter-accusation confession
  expect(caseDef.npcs).toHaveLength(3);
  for (const npc of caseDef.npcs) {
    const directCut: ClashCutscene = {
      speakerNpcId: npc.id,
      outcome: 'hit',
      ruleId: caseDef.contradictions[0].id,
      headline: `${npc.name} Breaks Into Confession`,
      dialogue: npc.confessText,
      newFacts: [],
      confessedNpcId: npc.id,
    };
    const directKeys = resolveCutsceneVoiceKeys(caseDef.id, directCut);
    expect(directKeys).toEqual([`${caseDef.id}:confess:${npc.id}`]);
    uniqueUrls.add(assertPhysicalAudio(resolveVoiceUrlById(directKeys[0]), directKeys[0]));
  }
  const counterRule = caseDef.contradictions.find((r) => Boolean(r.accuseNpcId))!;
  const chainedCut: ClashCutscene = {
    speakerNpcId: counterRule.speakerNpcId,
    outcome: 'hit',
    ruleId: counterRule.id,
    headline: 'Counter-Accusation Triggers Confession',
    dialogue: counterRule.fallbackDialogue,
    newFacts: [],
    accusedNpcId: counterRule.accuseNpcId,
    confessedNpcId: counterRule.accuseNpcId,
  };
  const chainedKeys = resolveCutsceneVoiceKeys(caseDef.id, chainedCut);
  expect(chainedKeys).toEqual([
    `${caseDef.id}:rule:${counterRule.id}`,
    `${caseDef.id}:confess:${counterRule.accuseNpcId}`,
  ]);
  chainedKeys.forEach((k) => assertPhysicalAudio(resolveVoiceUrlById(k), k));

  // 6) Miss & Locked cutscenes (3 unique MP3s, 6 keys)
  for (const npc of caseDef.npcs) {
    const missCut: ClashCutscene = {
      speakerNpcId: npc.id,
      outcome: 'miss',
      headline: 'No Contradiction Found',
      dialogue: npc.missLine,
      newFacts: [],
    };
    const missKeys = resolveCutsceneVoiceKeys(caseDef.id, missCut);
    expect(missKeys).toEqual([`${caseDef.id}:miss:${npc.id}`]);
    const missUrl = assertPhysicalAudio(resolveVoiceUrlById(missKeys[0]), missKeys[0]);
    uniqueUrls.add(missUrl);

    const lockedCut: ClashCutscene = {
      speakerNpcId: npc.id,
      outcome: 'locked',
      headline: `${npc.name} Refuses to Answer`,
      dialogue: npc.missLine,
      newFacts: [],
    };
    const lockedKeys = resolveCutsceneVoiceKeys(caseDef.id, lockedCut);
    expect(lockedKeys).toEqual([`${caseDef.id}:locked:${npc.id}`]);
    expect(resolveVoiceUrlById(lockedKeys[0])).toBe(missUrl);
  }

  // 7) Ending narrations (5)
  for (const endId of ENDING_IDS) {
    const key = resolveEndingVoiceKey(caseDef.id, endId);
    uniqueUrls.add(assertPhysicalAudio(resolveVoiceUrlById(key), key));
  }

  // 8) Tier 2-5 bluff clips (3 unique MP3s, shared by bluffed testimony slip & bluff cutscene)
  const bluffRules = isTier1 ? [] : caseDef.contradictions.filter((r) => Boolean(r.bluff));
  for (const rule of bluffRules) {
    const targetSlip = baseState.slips.find((s) => s.id === rule.revisedSlipId)!;
    const bluffedState = {
      ...baseState,
      bluffedRuleIds: [rule.id],
    };
    const bluffedSlip = {
      ...targetSlip,
      locked: false,
      version: 2,
      bluffed: true,
      currentText: rule.bluff!.newText,
    };
    const slipKey = resolveSlipVoiceKey(bluffedState, bluffedSlip);
    expect(slipKey).toBe(`${caseDef.id}:bluff:${rule.id}`);
    const bluffUrl = assertPhysicalAudio(resolveVoiceUrlById(slipKey), slipKey!);

    const bluffCut: ClashCutscene = {
      speakerNpcId: rule.speakerNpcId,
      outcome: 'bluff',
      ruleId: rule.id,
      headline: 'Witness Bluffs',
      dialogue: rule.bluff!.newText,
      newFacts: [],
    };
    const cutKeys = resolveCutsceneVoiceKeys(caseDef.id, bluffCut);
    expect(cutKeys).toEqual([`${caseDef.id}:bluff:${rule.id}`]);
    expect(resolveVoiceUrlById(cutKeys[0])).toBe(bluffUrl);
    uniqueUrls.add(bluffUrl);
  }

  // Exact full count: 47 for Tier 1, 50 (47 + 3 bluff) for Tier 2-5
  const expectedCount = isTier1 ? 47 : 47 + bluffRules.length;
  expect(uniqueUrls.size).toBe(expectedCount);
}

describe('Decameron 7-Node Pre-Recorded 3.8 TTS Voice Coverage & Physical Integrity', () => {
  it('resolves all 47/47 clips for Night 1 (ides-of-march) across all 7 court playback nodes', () => {
    verifyFullClipCoverage(IDES_OF_MARCH_CASE);
  });

  it('resolves all 47/47 clips for Night 2 (christopher-marlowe) across all 7 court playback nodes', () => {
    verifyFullClipCoverage(CHRISTOPHER_MARLOWE_CASE);
  });

  it('resolves all 47/47 clips for Night 3 (martin-guerre) across all 7 court playback nodes', () => {
    verifyFullClipCoverage(MARTIN_GUERRE_CASE);
  });

  it('resolves all 47/47 clips for Night 4 (pazzi-conspiracy) across all 7 court playback nodes', () => {
    verifyFullClipCoverage(PAZZI_CONSPIRACY_CASE);
  });

  it('resolves all 50/50 clips (incl. 3 bluffs) for Night 5 (princes-in-the-tower) across all court playback nodes', () => {
    verifyFullClipCoverage(PRINCES_IN_THE_TOWER_CASE);
  });

  it('resolves all 110/110 narrator clips (opening, relics, endings) across all 10 Season 1 dossiers', () => {
    const narratorUrls = new Set<string>();
    for (const caseDef of PLAYABLE_CASE_LIST) {
      caseDef.openingShots.forEach((_, idx) => {
        const key = resolveOpeningVoiceKey(caseDef.id, idx);
        narratorUrls.add(assertPhysicalAudio(resolveVoiceUrlById(key), key));
      });
      for (const ev of caseDef.evidences) {
        const key = resolveEvidenceVoiceKey(caseDef.id, ev.id);
        narratorUrls.add(assertPhysicalAudio(resolveVoiceUrlById(key), key));
      }
      for (const endId of ENDING_IDS) {
        const key = resolveEndingVoiceKey(caseDef.id, endId);
        narratorUrls.add(assertPhysicalAudio(resolveVoiceUrlById(key), key));
      }
    }
    expect(narratorUrls.size).toBe(110);
  });

  it('registers all physically present MP3 clips (>= 310) in STATIC_ID_VOICE_MAP with zero phantom URLs and all 4 Lyria BGMs intact', () => {
    const diskVoiceFiles = fs
      .readdirSync(path.join(PUBLIC_DIR, 'audio', 'voice'))
      .filter((f) => f.endsWith('.mp3'));
    expect(diskVoiceFiles.length).toBeGreaterThanOrEqual(310);

    const mappedUniqueVoiceUrls = new Set(Object.values(STATIC_ID_VOICE_MAP));
    expect(mappedUniqueVoiceUrls.size).toBe(diskVoiceFiles.length);

    for (const [k, url] of Object.entries(STATIC_ID_VOICE_MAP)) {
      assertPhysicalAudio(url, `STATIC_ID_VOICE_MAP[${k}]`);
    }
    for (const [k, url] of Object.entries(STATIC_VOICE_MAP)) {
      assertPhysicalAudio(url, `STATIC_VOICE_MAP[${k}]`);
    }
    for (const [k, url] of Object.entries(STATIC_CUTSCENE_VOICE_MAP)) {
      assertPhysicalAudio(url, `STATIC_CUTSCENE_VOICE_MAP[${k}]`);
    }

    expect(Object.keys(AVAILABLE_BGM_URLS).sort()).toEqual([
      'chronicle-hall',
      'crown-chamber',
      'magistrate-court',
      'state-tribunal',
    ]);
    for (const [theme, url] of Object.entries(AVAILABLE_BGM_URLS)) {
      assertPhysicalAudio(url, `AVAILABLE_BGM_URLS[${theme}]`);
    }
  });
});
