import type { CaseCatalogEntry, CaseDefinition } from '../types';
import { IDES_OF_MARCH_CASE } from './idesOfMarch';
import { PRINCES_IN_THE_TOWER_CASE } from './princesInTheTower';
import { KIRK_O_FIELD_CASE } from './kirkOField';
import { JOAN_OF_ARC_CASE } from './joanOfArc';
import { IRON_MASK_CASE } from './ironMask';

export {
  IDES_OF_MARCH_CASE,
  PRINCES_IN_THE_TOWER_CASE,
  KIRK_O_FIELD_CASE,
  JOAN_OF_ARC_CASE,
  IRON_MASK_CASE,
};

export const PLAYABLE_CASES: Record<string, CaseDefinition> = {
  [IDES_OF_MARCH_CASE.id]: IDES_OF_MARCH_CASE,
  [PRINCES_IN_THE_TOWER_CASE.id]: PRINCES_IN_THE_TOWER_CASE,
  [KIRK_O_FIELD_CASE.id]: KIRK_O_FIELD_CASE,
  [JOAN_OF_ARC_CASE.id]: JOAN_OF_ARC_CASE,
  [IRON_MASK_CASE.id]: IRON_MASK_CASE,
};

export const PLAYABLE_CASE_LIST: CaseDefinition[] = Object.values(PLAYABLE_CASES);

/**
 * Season 1: Nights I-X full catalog (Four Books of the Decameron, unnumbered dynamic shelf).
 * Night 1 is live and playable in Phase 1; Nights II-X appear as upcoming sealed dossiers.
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
    playable: false,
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
    playable: false,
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
    playable: false,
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
    playable: true,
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
    playable: true,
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
    playable: true,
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
    playable: true,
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
    playable: false,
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
    playable: false,
    nightNumber: 10,
    weatherTheme: 'blizzard',
    bgmTheme: 'state-tribunal',
  },
];

export function getCaseById(caseId: string): CaseDefinition {
  return PLAYABLE_CASES[caseId] ?? IDES_OF_MARCH_CASE;
}
