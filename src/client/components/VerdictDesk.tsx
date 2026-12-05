import React, { useState } from 'react';
import { DOUBT, factStatus } from '../../shared/gameReducer';
import type { GameState } from '../../shared/types';
import { getVerdictArt } from '../art';
import { soundEngine } from '../audio/soundEngine';

const ROMAN_NUM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

/**
 * Magistrate's Verdict Desk:
 * Resolve each of the 4 Core Doubts using only accounts uncovered during cross-examination,
 * or inscribe the matter as unresolved in the chronicle margin.
 */
export const VerdictDesk: React.FC<{
  state: GameState;
  initialChoices?: Record<string, string>;
  submitting?: boolean;
  onSubmit: (choices: Record<string, string>) => void;
  onBack: () => void;
}> = ({ state, initialChoices, submitting = false, onSubmit, onBack }) => {
  const { facts } = state.caseDef;
  const [choices, setChoices] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      facts.map((f) => {
        if (initialChoices?.[f.id]) return [f.id, initialChoices[f.id]];
        const truth = f.versions.find((v) => v.isTruth);
        if (truth && state.unlockedVersionIds.includes(truth.id)) {
          return [f.id, truth.id];
        }
        return [f.id, f.initialVersionIds[0] ?? DOUBT];
      })
    )
  );

  const verdictBg = getVerdictArt(state.caseDef.id);
  const provenCount = facts.filter((f) => factStatus(state, f.id) === 'proven').length;
  const showEarlySealNotice = provenCount === 0 && state.candles > 0;

  return (
    <section className="verdict">
      {verdictBg && (
        <div className="verdict-hero">
          <img src={verdictBg} alt={`${state.caseDef.title} Verdict Chamber`} draggable={false} />
          <div className="verdict-hero-shade" />
          <div className="verdict-hero-caption">
            <span>{state.caseDef.chronicleTitle}</span>
            <strong>Final Inscription</strong>
          </div>
        </div>
      )}

      <header>
        <h2>Seal the Chronicle</h2>
        <p>
          {state.caseDef.verdictLead ||
            'How this night enters history rests on your quill. You may only inscribe accounts uncovered at the bench—or leave a doubt unresolved in the margin.'}
        </p>
      </header>

      <ol className="verdict-list">
        {facts.map((f, idx) => {
          const options = f.versions.filter((v) => state.unlockedVersionIds.includes(v.id));
          const st = factStatus(state, f.id);
          return (
            <li key={f.id} className="verdict-item">
              <div className="verdict-q">
                <span className="vq-no">{ROMAN_NUM[idx] ?? String(idx + 1)}</span>
                <span>{f.question}</span>
                <em className={`st st-${st}`}>
                  {st === 'proven' ? 'Verified' : st === 'claims' ? 'Contested' : 'Unproven'}
                </em>
              </div>
              <div className="verdict-opts">
                {options.map((v) => (
                  <label key={v.id} className={choices[f.id] === v.id ? 'on' : ''}>
                    <input
                      type="radio"
                      name={f.id}
                      checked={choices[f.id] === v.id}
                      onChange={() => {
                        soundEngine.playQuill();
                        setChoices((c) => ({ ...c, [f.id]: v.id }));
                      }}
                    />
                    <span>
                      {v.text}
                      {v.isOfficial && <em className="verdict-official">Official Account</em>}
                    </span>
                  </label>
                ))}
                <label className={choices[f.id] === DOUBT ? 'on' : ''}>
                  <input
                    type="radio"
                    name={f.id}
                    checked={choices[f.id] === DOUBT}
                    onChange={() => {
                      soundEngine.playQuill();
                      setChoices((c) => ({ ...c, [f.id]: DOUBT }));
                    }}
                  />
                  <span>Leave Unresolved — Enter Both Accounts in the Margin</span>
                </label>
              </div>
            </li>
          );
        })}
      </ol>

      {showEarlySealNotice && (
        <div className="verdict-early-warning" role="alert">
          <strong>Notice:</strong> You still hold {state.candles} burning{' '}
          {state.candles === 1 ? 'wax taper' : 'wax tapers'} and have not yet proven any core
          truth. Return to the bench to cross-examine witnesses, or seal the official record early.
        </div>
      )}

      <div className="verdict-actions">
        {state.candles > 0 && (
          <button type="button" className="btn-ghost" onClick={onBack}>
            Return to Bench ({state.candles} {state.candles === 1 ? 'Taper' : 'Tapers'} Left)
          </button>
        )}
        <button
          type="button"
          className="btn-primary btn-lg"
          disabled={submitting}
          onClick={() => onSubmit(choices)}
        >
          {submitting ? 'Pressing Crimson Wax...' : 'Seal the Verdict'}
        </button>
      </div>
    </section>
  );
};
