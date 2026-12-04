import React, { useState } from 'react';
import type { OnboardingStep } from '../../shared/types';

interface Props {
  steps: OnboardingStep[];
  starterHint?: string;
  onComplete: (applyStarter?: boolean) => void;
}

export const OnboardingModal: React.FC<Props> = ({
  steps,
  starterHint,
  onComplete,
}) => {
  const [idx, setIdx] = useState(0);
  const current = steps[idx];
  const isLast = idx === steps.length - 1;

  if (!current) return null;

  return (
    <div className="dec-modal-backdrop" role="dialog" aria-modal="true" aria-label="Chronicler Primer">
      <div className="dec-modal-card dec-modal-narrow">
        <div className="dec-modal-head">
          <div>
            <p className="dec-kicker">
              Night I · Chronicler’s Primer ({idx + 1}/{steps.length})
            </p>
            <h3>{current.title}</h3>
          </div>
          <button
            type="button"
            className="dec-icon-close"
            onClick={() => onComplete(false)}
            aria-label="Skip primer"
          >
            ×
          </button>
        </div>

        <p className="dec-onboarding-body">{current.body}</p>
        {isLast && starterHint && (
          <div className="dec-starter-callout">{starterHint}</div>
        )}

        <div className="dec-modal-foot">
          <button
            type="button"
            className="dec-btn dec-btn-ghost"
            onClick={() => (idx > 0 ? setIdx(idx - 1) : onComplete(false))}
          >
            {idx > 0 ? 'Previous' : 'Skip'}
          </button>
          <div className="dec-modal-foot-right">
            {isLast ? (
              <>
                <button
                  type="button"
                  className="dec-btn dec-btn-gold"
                  onClick={() => onComplete(true)}
                >
                  Select First Lead
                </button>
                <button
                  type="button"
                  className="dec-btn dec-btn-crimson"
                  onClick={() => onComplete(false)}
                >
                  Begin Vigil
                </button>
              </>
            ) : (
              <button
                type="button"
                className="dec-btn dec-btn-crimson"
                onClick={() => setIdx(idx + 1)}
              >
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
