import type { ActionType, ClashOutcome, RuleValidationResult } from './types';

export interface ValidateContext {
  outcome: ClashOutcome;
  ruleAction?: 'REVISE_ALIBI' | 'COUNTER_ACCUSE';
  crackAfter: number;
  guardAfter: number;
  confessAt?: number;
}

/**
 * Deterministic rule validator: guarantees witness reactions obey composure/crack thresholds.
 */
export function validateActionProposal(
  proposed: ActionType,
  ctx: ValidateContext
): RuleValidationResult {
  const { outcome, ruleAction, crackAfter, guardAfter } = ctx;
  const confessAt = ctx.confessAt ?? 75;

  if (proposed === 'CRACK_CONFESS' && crackAfter < confessAt) {
    return {
      approved: false,
      finalAction:
        outcome === 'hit' && ruleAction
          ? ruleAction
          : outcome === 'bluff'
            ? 'DEFLECT_LIE'
            : 'EVADE_SOFT',
      rejectedReason: `Cracks ${crackAfter} < ${confessAt}; witness cannot confess yet`,
    };
  }

  if (proposed === 'LOCK_EVIDENCE' && guardAfter < 80) {
    return {
      approved: false,
      finalAction:
        outcome === 'hit' && ruleAction
          ? ruleAction
          : outcome === 'bluff'
            ? 'DEFLECT_LIE'
            : 'EVADE_SOFT',
      rejectedReason: `Composure ${guardAfter} < 80; witness cannot refuse comment`,
    };
  }

  if (outcome === 'bluff') {
    return proposed === 'DEFLECT_LIE'
      ? { approved: true, finalAction: 'DEFLECT_LIE' }
      : {
          approved: false,
          finalAction: 'DEFLECT_LIE',
          rejectedReason: 'Composure remains firm; witness offers an evasive revision',
        };
  }

  if (outcome === 'bluff_hold') {
    return proposed === 'EVADE_SOFT' || proposed === 'DEFLECT_LIE'
      ? { approved: true, finalAction: 'DEFLECT_LIE' }
      : {
          approved: false,
          finalAction: 'DEFLECT_LIE',
          rejectedReason: 'Composure holds; witness stands by their prior excuse',
        };
  }

  if (outcome === 'hit') {
    if (proposed === 'CRACK_CONFESS') return { approved: true, finalAction: proposed };
    if (proposed !== ruleAction) {
      return {
        approved: false,
        finalAction: ruleAction ?? 'REVISE_ALIBI',
        rejectedReason: 'Contradiction proven; witness must revise deposition',
      };
    }
    return { approved: true, finalAction: proposed };
  }

  if (outcome === 'locked') {
    return proposed === 'LOCK_EVIDENCE'
      ? { approved: true, finalAction: proposed }
      : {
          approved: false,
          finalAction: 'LOCK_EVIDENCE',
          rejectedReason: 'Composure >= 80; witness remains silent',
        };
  }

  if (
    proposed === 'REVISE_ALIBI' ||
    proposed === 'COUNTER_ACCUSE' ||
    proposed === 'DEFLECT_LIE'
  ) {
    return {
      approved: false,
      finalAction: 'EVADE_SOFT',
      rejectedReason: 'No contradiction found; witness does not revise testimony',
    };
  }

  return { approved: true, finalAction: proposed };
}

export function actionLabel(action: ActionType): string {
  return {
    REVISE_ALIBI: 'Deposition Revised',
    COUNTER_ACCUSE: 'Counter-Accusation',
    DEFLECT_LIE: 'Guarded Explanation',
    LOCK_EVIDENCE: 'Refuses Comment',
    CRACK_CONFESS: 'Full Confession',
    EVADE_SOFT: 'Dismissed',
  }[action];
}
