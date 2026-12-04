import type { ClashCutscene, EmotionMood, GameState } from './types';

export type InterjectTone = 'angry' | 'panic' | 'scoff';

export interface CrosstalkEvent {
  npcId: string;
  npcName: string;
  portraitKey: string;
  mood: EmotionMood;
  tone: InterjectTone;
  line: string;
}

/**
 * Every witness interjection bubble is strictly <= 8 words
 * to remain crisp on mobile portrait screens and never spoil locked facts.
 */
const ANGRY_LINES = [
  'Vile slander! You held the blade!',
  'Falsehood! Look to your own hands!',
  'How dare you cast blame here!',
  'Swear that lie before the gods!',
];

const PANIC_CONFESS_LINES = [
  'Silence! Have you lost your wits?',
  'Hold your tongue, fool! Stop speaking!',
  'Madness... he will ruin us all!',
];

const PANIC_SECRET_LINES = [
  'You kept that sealed note hidden!',
  'Traitor! Burn that parchment at once!',
  'Gods... he turns to save himself!',
];

const BLUFF_SIDE_EYE_LINES = [
  'A neat tale, if anyone believes it.',
  'Let us see how long that holds.',
  'Smooth words rarely mend a crack.',
];

const GUARDED_SCOFF_LINES = [
  'His blunder has nothing to do with me.',
  'Do not drag my name into this.',
  'Mark his panic, Chronicler, not mine.',
];

const SWEATING_WORRY_LINES = [
  'Keep calm... do not let him look here.',
  'That flame edges far too close.',
  'Do not trust a cornered witness!',
];

const MISS_SCOFF_LINES = [
  'Two unrelated tales, a wasted taper.',
  'You chase shadows in the dark, Chronicler.',
  'Nothing clashes there; mind the wax.',
];

function pickLine(pool: string[], seed: number): string {
  return pool[Math.abs(seed) % pool.length];
}

export function buildCrosstalk(
  state: GameState,
  cut: ClashCutscene | null
): CrosstalkEvent | null {
  if (!cut) return null;
  if (cut.outcome === 'repeat' || cut.outcome === 'locked') return null;

  const others = state.npcs.filter((n) => n.id !== cut.speakerNpcId);
  if (others.length === 0) return null;
  const seed = state.turn * 13 + cut.dialogue.length + state.usedRuleIds.length * 7;

  if (cut.accusedNpcId) {
    const accused = state.npcs.find((n) => n.id === cut.accusedNpcId);
    if (accused) {
      return {
        npcId: accused.id,
        npcName: accused.name,
        portraitKey: accused.portraitKey,
        mood: accused.mood,
        tone: 'angry',
        line: pickLine(ANGRY_LINES, seed),
      };
    }
  }

  if (cut.confessedNpcId) {
    const watcher = others.find((n) => !n.confessed) ?? others[0];
    return {
      npcId: watcher.id,
      npcName: watcher.name,
      portraitKey: watcher.portraitKey,
      mood: watcher.mood,
      tone: 'panic',
      line: pickLine(PANIC_CONFESS_LINES, seed),
    };
  }

  if (cut.unlockedSecretNpcId) {
    const watcher =
      state.npcs.find((n) => n.id !== cut.unlockedSecretNpcId) ?? others[0];
    return {
      npcId: watcher.id,
      npcName: watcher.name,
      portraitKey: watcher.portraitKey,
      mood: watcher.mood,
      tone: 'panic',
      line: pickLine(PANIC_SECRET_LINES, seed),
    };
  }

  if (cut.outcome === 'bluff' || cut.outcome === 'bluff_hold') {
    const watcher = others[seed % others.length];
    return {
      npcId: watcher.id,
      npcName: watcher.name,
      portraitKey: watcher.portraitKey,
      mood: watcher.mood,
      tone: 'scoff',
      line: pickLine(BLUFF_SIDE_EYE_LINES, seed),
    };
  }

  if (cut.outcome === 'hit') {
    const sorted = [...others].sort((a, b) => b.crack - a.crack);
    const anxious = sorted[0];
    if (anxious.crack >= 40 || anxious.guard <= 45) {
      return {
        npcId: anxious.id,
        npcName: anxious.name,
        portraitKey: anxious.portraitKey,
        mood: anxious.mood,
        tone: 'panic',
        line: pickLine(SWEATING_WORRY_LINES, seed),
      };
    }
    const cold = others[seed % others.length];
    return {
      npcId: cold.id,
      npcName: cold.name,
      portraitKey: cold.portraitKey,
      mood: cold.mood,
      tone: 'scoff',
      line: pickLine(GUARDED_SCOFF_LINES, seed),
    };
  }

  if (cut.outcome === 'miss') {
    const highGuard = [...others].sort((a, b) => b.guard - a.guard)[0];
    return {
      npcId: highGuard.id,
      npcName: highGuard.name,
      portraitKey: highGuard.portraitKey,
      mood: highGuard.mood,
      tone: 'scoff',
      line: pickLine(MISS_SCOFF_LINES, seed),
    };
  }

  return null;
}

export const ALL_CROSSTALK_POOLS = [
  ...ANGRY_LINES,
  ...PANIC_CONFESS_LINES,
  ...PANIC_SECRET_LINES,
  ...BLUFF_SIDE_EYE_LINES,
  ...GUARDED_SCOFF_LINES,
  ...SWEATING_WORRY_LINES,
  ...MISS_SCOFF_LINES,
];
