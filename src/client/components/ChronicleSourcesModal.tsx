import React, { useEffect } from 'react';
import type { CaseDefinition } from '../../shared/types';

/** Primary Historical Chronicles, Witnesses & Glossary Modal */
export const ChronicleSourcesModal: React.FC<{
  caseDef: CaseDefinition;
  onClose: () => void;
}> = ({ caseDef, onClose }) => {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Chronicle Sources"
    >
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <h3>Chronicle Sources · {caseDef.title}</h3>
          <button type="button" className="btn-ghost sm" onClick={onClose}>
            Close
          </button>
        </header>
        <p className="modal-intro">
          <em>
            Notice: The excerpts below come from surviving historical chronicles. Reading them
            before your first vigil may hint at how history judged this night.
          </em>
        </p>
        <p className="modal-intro">{caseDef.historicalIntro}</p>

        {caseDef.historicalRecords.map((r) => (
          <article className="hist" key={r.id}>
            <div className="hist-top">
              <strong>{r.bookTitle}</strong>
              <span>{r.authorEra}</span>
              <em>{r.stanceLabel}</em>
            </div>
            <blockquote>{r.excerpt}</blockquote>
            <p>{r.modernNote}</p>
          </article>
        ))}

        <h4 className="modal-sub">Witnesses at the Bench</h4>
        <ul className="cast-list">
          {caseDef.npcs.map((n) => (
            <li key={n.id}>
              <strong>{n.name}</strong> ({n.title}) ·{' '}
              {n.historical ? 'Historical Figure' : 'Chronicle Composite'} — {n.shortDesc}
            </li>
          ))}
        </ul>

        <h4 className="modal-sub">Terms &amp; Relics Glossary</h4>
        <dl className="gloss-list">
          {caseDef.glossary.map((g) => (
            <div key={g.term}>
              <dt>{g.term}</dt>
              <dd>{g.meaning}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
};
