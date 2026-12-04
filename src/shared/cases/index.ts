import type { CaseCatalogEntry, CaseDefinition } from '../types';
import { IDES_OF_MARCH_CASE } from './idesOfMarch';
import { CHRISTOPHER_MARLOWE_CASE } from './christopherMarlowe';
import { MARTIN_GUERRE_CASE } from './martinGuerre';
import { PAZZI_CONSPIRACY_CASE } from './pazziConspiracy';
import { ALEXANDER_CUP_CASE } from './alexanderCup';
import { KNIGHTS_TEMPLAR_CASE } from './knightsTemplar';

export {
  IDES_OF_MARCH_CASE,
  CHRISTOPHER_MARLOWE_CASE,
  MARTIN_GUERRE_CASE,
  PAZZI_CONSPIRACY_CASE,
  ALEXANDER_CUP_CASE,
  KNIGHTS_TEMPLAR_CASE,
};

export const PLAYABLE_CASES: Record<string, CaseDefinition> = {
  [IDES_OF_MARCH_CASE.id]: IDES_OF_MARCH_CASE,
  [CHRISTOPHER_MARLOWE_CASE.id]: CHRISTOPHER_MARLOWE_CASE,
  [MARTIN_GUERRE_CASE.id]: MARTIN_GUERRE_CASE,
  [PAZZI_CONSPIRACY_CASE.id]: PAZZI_CONSPIRACY_CASE,
  [ALEXANDER_CUP_CASE.id]: ALEXANDER_CUP_CASE,
  [KNIGHTS_TEMPLAR_CASE.id]: KNIGHTS_TEMPLAR_CASE,
};

export const PLAYABLE_CASE_LIST: CaseDefinition[] = Object.values(PLAYABLE_CASES);

/**
 * Season 1: Nights I-X full catalog (Four Books of the Decameron, unnumbered dynamic shelf).
 * Nights I-IV (all four Tier 1 dossiers) are live and playable; Nights V-X appear as upcoming sealed dossiers.
 */
export const SEASON_ONE_CATALOG: CaseCatalogEntry[] = [
  {
    id: 'ides-of-march',
    title: "The Ides of March: Caesar's Last Night",
    eraTag: '44 BC',
    location: 'Rome',
    eraYear: -44,
    category: 'crown',
    difficultyTier: 1,
    playable: true,
    nightNumber: 1,
    weatherTheme: 'rain',
    bgmTheme: 'crown-chamber',
  },
  {
    id: 'christopher-marlowe',
    title: 'The Death of Christopher Marlowe',
    eraTag: '1593',
    location: 'Deptford, London',
    eraYear: 1593,
    category: 'lore',
    difficultyTier: 1,
    playable: true,
    nightNumber: 2,
    weatherTheme: 'autumn-rain',
    bgmTheme: 'chronicle-hall',
  },
  {
    id: 'martin-guerre',
    title: 'The Return of Martin Guerre',
    eraTag: '1560',
    location: 'Toulouse',
    eraYear: 1560,
    category: 'magistrate',
    difficultyTier: 1,
    playable: true,
    nightNumber: 3,
    weatherTheme: 'dawn-mist',
    bgmTheme: 'magistrate-court',
  },
  {
    id: 'pazzi-conspiracy',
    title: 'The Pazzi Conspiracy',
    eraTag: '1478',
    location: 'Florence',
    eraYear: 1478,
    category: 'state',
    difficultyTier: 1,
    playable: true,
    nightNumber: 4,
    weatherTheme: 'rain',
    bgmTheme: 'state-tribunal',
  },
  {
    id: 'princes-in-the-tower',
    title: 'The Princes in the Tower',
    eraTag: '1483',
    location: 'London',
    eraYear: 1483,
    category: 'crown',
    difficultyTier: 2,
    playable: false,
    nightNumber: 5,
    weatherTheme: 'sleet',
    bgmTheme: 'crown-chamber',
  },
  {
    id: 'kirk-o-field',
    title: "The Murder at Kirk o' Field",
    eraTag: '1567',
    location: 'Edinburgh',
    eraYear: 1567,
    category: 'magistrate',
    difficultyTier: 2,
    playable: false,
    nightNumber: 6,
    weatherTheme: 'snow',
    bgmTheme: 'magistrate-court',
  },
  {
    id: 'joan-of-arc',
    title: 'The Relapse of Joan of Arc',
    eraTag: '1431',
    location: 'Rouen',
    eraYear: 1431,
    category: 'state',
    difficultyTier: 2,
    playable: false,
    nightNumber: 7,
    weatherTheme: 'autumn-rain',
    bgmTheme: 'state-tribunal',
  },
  {
    id: 'iron-mask',
    title: 'The Man in the Iron Mask',
    eraTag: '1703',
    location: 'Paris',
    eraYear: 1703,
    category: 'lore',
    difficultyTier: 2,
    playable: false,
    nightNumber: 8,
    weatherTheme: 'sleet',
    bgmTheme: 'chronicle-hall',
  },
  {
    id: 'alexander-cup',
    title: 'The Poisoned Cup of Alexander',
    eraTag: '323 BC',
    location: 'Babylon',
    eraYear: -323,
    category: 'crown',
    difficultyTier: 3,
    playable: true,
    nightNumber: 9,
    weatherTheme: 'heat-dust',
    bgmTheme: 'crown-chamber',
  },
  {
    id: 'knights-templar',
    title: 'The Fall of the Knights Templar',
    eraTag: '1307',
    location: 'Paris',
    eraYear: 1307,
    category: 'state',
    difficultyTier: 3,
    playable: true,
    nightNumber: 10,
    weatherTheme: 'blizzard',
    bgmTheme: 'state-tribunal',
  },
];

export function getCaseById(caseId: string): CaseDefinition {
  return PLAYABLE_CASES[caseId] ?? IDES_OF_MARCH_CASE;
}
