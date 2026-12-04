import React, { useState } from 'react';
import type { CaseDefinition } from '../../shared/types';

interface Props {
  caseDef: CaseDefinition;
  onClose: () => void;
}

export const ChronicleSourcesModal: React.FC<Props> = ({ caseDef, onClose }) => {
  const [tab, setTab] = useState<'sources' | 'glossary'>('sources');

  return (
    <div className="dec-modal-backdrop" role="dialog" aria-modal="true" aria-label="Chronicle Sources">
      <div className="dec-modal-card">
        <div className="dec-modal-head">
          <div>
            <p className="dec-kicker">Historical Archive</p>
            <h3>{caseDef.title}</h3>
          </div>
          <button type="button" className="dec-icon-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <p className="dec-modal-intro">{caseDef.historicalIntro}</p>

        <div className="dec-tabs">
          <button
            type="button"
            className={tab === 'sources' ? 'is-active' : ''}
            onClick={() => setTab('sources')}
          >
            Primary Chronicles ({caseDef.historicalRecords.length})
          </button>
          <button
            type="button"
            className={tab === 'glossary' ? 'is-active' : ''}
            onClick={() => setTab('glossary')}
          >
            Historical Glossary ({caseDef.glossary.length})
          </button>
        </div>

        <div className="dec-modal-body">
          {tab === 'sources' ? (
            <div className="dec-source-list">
              {caseDef.historicalRecords.map((rec) => (
                <article key={rec.id} className="dec-source-item">
                  <div className="dec-source-top">
                    <strong>{rec.bookTitle}</strong>
                    <span className="dec-source-tag">{rec.stanceLabel}</span>
                  </div>
                  <p className="dec-source-author">{rec.authorEra}</p>
                  <blockquote>{rec.excerpt}</blockquote>
                  <p className="dec-source-note">{rec.modernNote}</p>
                </article>
              ))}
            </div>
          ) : (
            <dl className="dec-glossary-list">
              {caseDef.glossary.map((g) => (
                <div key={g.term} className="dec-glossary-item">
                  <dt>{g.term}</dt>
                  <dd>{g.meaning}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </div>
  );
};
