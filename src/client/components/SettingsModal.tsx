import React, { useEffect } from 'react';

export interface SettingsModalProps {
  open: boolean;
  musicMuted: boolean;
  voiceEnabled: boolean;
  canReplayGuide: boolean;
  inGame: boolean;
  caseTitle?: string;
  onToggleMusic: () => void;
  onToggleVoice: () => void;
  onReplayGuide: () => void;
  onRestartVigil: () => void;
  onReturnShelf: () => void;
  onClose: () => void;
}

/**
 * Unified Chamber Settings modal consolidating audio controls, Night 1 guide replay,
 * vigil restart, and return to the Chronicle Shelf.
 */
export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  musicMuted,
  voiceEnabled,
  canReplayGuide,
  inGame,
  caseTitle,
  onToggleMusic,
  onToggleVoice,
  onReplayGuide,
  onRestartVigil,
  onReturnShelf,
  onClose,
}) => {
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal settings-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Chamber Settings"
      onClick={onClose}
    >
      <div className="modal-box settings-modal-box" onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <div className="settings-head-copy">
            <span className="settings-kicker">Magistrate’s Chambers</span>
            <h3>Settings</h3>
          </div>
          <button type="button" className="btn-ghost sm" onClick={onClose}>
            Close
          </button>
        </header>

        {inGame && caseTitle && (
          <p className="settings-case-banner">
            Current Dossier: <strong>{caseTitle}</strong>
          </p>
        )}

        <div className="settings-section">
          <h4 className="settings-section-title">Sound &amp; Voices</h4>

          <div className="settings-row">
            <div className="settings-row-copy">
              <strong>Chamber Music &amp; SFX</strong>
              <span>Period strings, gavel strikes, quill strokes, and taper crackle.</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={!musicMuted}
              className={`settings-switch ${!musicMuted ? 'on' : ''}`}
              onClick={onToggleMusic}
            >
              <span>{musicMuted ? 'Off' : 'On'}</span>
            </button>
          </div>

          <div className="settings-row">
            <div className="settings-row-copy">
              <strong>Witness &amp; Narrator Voices</strong>
              <span>Spoken sworn depositions, cross-examination replies, and chronicle narration.</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={voiceEnabled}
              className={`settings-switch ${voiceEnabled ? 'on' : ''}`}
              onClick={onToggleVoice}
            >
              <span>{voiceEnabled ? 'On' : 'Off'}</span>
            </button>
          </div>
        </div>

        {(canReplayGuide || inGame) && (
          <div className="settings-section">
            <h4 className="settings-section-title">Vigil Controls</h4>
            <div className="settings-actions">
              {canReplayGuide && (
                <button
                  type="button"
                  className="settings-action-btn"
                  onClick={() => {
                    onClose();
                    onReplayGuide();
                  }}
                >
                  <strong>Replay Chronicler’s Guide</strong>
                  <span>Walk through the spotlight bench primer for Night 1.</span>
                </button>
              )}

              {inGame && (
                <button
                  type="button"
                  className="settings-action-btn"
                  onClick={() => {
                    onClose();
                    onRestartVigil();
                  }}
                >
                  <strong>Restart Current Vigil</strong>
                  <span>Relight all wax tapers and reset sworn testimonies for this dossier.</span>
                </button>
              )}

              {inGame && (
                <button
                  type="button"
                  className="settings-action-btn tone-shelf"
                  onClick={() => {
                    onClose();
                    onReturnShelf();
                  }}
                >
                  <strong>Return to Chronicle Shelf</strong>
                  <span>Leave the bench and browse all ten dossiers across the Four Books.</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
