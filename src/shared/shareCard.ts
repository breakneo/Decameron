import type { EndingId, GameState } from './types';

const ENDING_HOOKS: Record<EndingId, string> = {
  truth: 'I broke all three testimonies before daybreak and sealed the true chronicle.',
  curved: 'I uncovered the truth, yet sealed the polite official record. What would you ink?',
  scapegoat: 'The docket is closed and one man took the fall—yet a shadow still lingers.',
  sealed: 'All ten wax tapers burned down to ash. Their alibis held firm through the night.',
  partial: 'Half the conspiracy cracked open before dawn; the rest waits for a sharper quill.',
};

const ENDING_EMOJI: Record<EndingId, string> = {
  truth: '⚖️',
  curved: '🖋️',
  scapegoat: '🎭',
  sealed: '🕯️',
  partial: '📜',
};

/**
 * Generates a Wordle-style spoiler-free Emoji verdict card for Reddit comments and clipboard sharing.
 * Contains zero witness names, evidence titles, or historical spoilers.
 */
export function buildVerdictShareCard(
  state: GameState,
  options?: { dayId?: string; nightNumber?: number; streak?: number }
): string {
  const { facts, title, eraLine } = state.caseDef;
  const endingId: EndingId = state.ending?.id ?? 'partial';
  const grid = facts
    .map((f) => {
      const chosen = f.versions.find((v) => v.id === state.verdictChoices[f.id]);
      if (chosen?.isTruth) return '🟩';
      if (chosen) return '🟨';
      return '⬜';
    })
    .join('');

  const truthCount = state.ending?.truthCount ?? 0;
  const rulesCleared = state.ending?.rulesCleared ?? state.usedRuleIds.length;
  const totalRules = state.ending?.totalRules ?? state.caseDef.contradictions.length;
  const pct =
    state.ending?.coveragePct ??
    (totalRules > 0 ? Math.round((rulesCleared / totalRules) * 100) : 0);
  const stamp = state.ending?.stamp.replace(/\n/g, ' ') ?? 'Pending';
  const grade = state.ending?.grade ?? 'Unranked';
  const nightLabel = options?.nightNumber ? `Night ${options.nightNumber}` : 'Archive Trial';
  const streakPart =
    options?.streak && options.streak > 0 ? ` | 🔥 ${options.streak}-Day Streak` : '';
  const taperBar =
    '🕯️'.repeat(Math.min(state.candles, 10)) +
    '▫️'.repeat(Math.max(0, state.maxCandles - state.candles));

  return [
    `📜 **Decameron — ${nightLabel}: ${title}** (${eraLine})`,
    `${ENDING_EMOJI[endingId]} Verdict: **${stamp}** · ${grade}${streakPart}`,
    `⚖️ Core Doubts: ${grid} (${truthCount}/${facts.length})`,
    `🔎 Contradictions Broken: ${rulesCleared}/${totalRules} (${pct}%)`,
    `🕯️ Wax Tapers Left: ${state.candles}/${state.maxCandles} [${taperBar}] (${state.turn} clashes)`,
    '',
    `> "${ENDING_HOOKS[endingId]}"`,
  ].join('\n');
}
