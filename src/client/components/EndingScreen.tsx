import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { InitResponse } from '../../shared/apiTypes';
import { weaveChronicleEntry } from '../../shared/chronicleWeave';
import { resolveEndingBodyDisplay } from '../../shared/shareCard';
import type { GameState } from '../../shared/types';
import { getCaseCoverArt, getEndingArt } from '../art';
import { resolveEndingVoiceKey, voiceEngine } from '../audio/voiceEngine';
import { buildArchivalPosterPreview } from '../utils/verdictCardCanvas';
import { CourtOfReddit } from './CourtOfReddit';

/** Format grammatically accurate singular/plural contradiction coverage tip for truth endings. */
export function formatRemainingContradictionsTip(
  rulesCleared: number,
  totalRules: number
): string | null {
  const remaining = totalRules - rulesCleared;
  if (remaining <= 0) return null;
  if (rulesCleared < 6) {
    const nounVerb =
      remaining === 1
        ? '1 hidden contradiction remains'
        : `${remaining} hidden contradictions remain`;
    return `You uncovered all core truths, yet ${nounVerb}. Expose 6+ to earn Rank S · Iron Quill.`;
  }
  const nounVerb =
    remaining === 1 ? '1 side contradiction remains' : `${remaining} side contradictions remain`;
  return `${nounVerb} unexposed. Clear all ${totalRules}/${totalRules} to earn Rank S · Complete Chronicle.`;
}

/**
 * Ending Verdict Screen:
 * - Full-bleed oil-painting hero with Ken Burns push-in + slamming Crimson Wax Seal
 * - Auto-plays narrator verdict recording with Replay Verdict Narration button
 * - Personalized Chronicle Entry woven in real time across 4 Western archival carriers
 * - Offline 9:16 Parchment Verdict Card (PNG) download with iframe-safe preview fallback
 * - Three-column Historical Sources Comparison table
 * - Seamlessly embeds The Court of Reddit (5-ending distribution, Daily Leaderboard, spoiler-free Post to Comments)
 */
export const EndingScreen: React.FC<{
  state: GameState;
  initData: InitResponse | null;
  shareCardText: string;
  commentPosted: boolean;
  postingComment: boolean;
  commentNotice: string | null;
  onPostComment: () => void;
  onReplay: () => void;
  onHome: () => void;
  onSources: () => void;
}> = ({
  state,
  initData,
  shareCardText,
  commentPosted,
  postingComment,
  commentNotice,
  onPostComment,
  onReplay,
  onHome,
  onSources,
}) => {
  const e = state.ending!;
  const { facts } = state.caseDef;
  const [voiceSnap, setVoiceSnap] = useState(() => voiceEngine.getSnapshot());
  const [downloadingCard, setDownloadingCard] = useState(false);
  const [cardPreview, setCardPreview] = useState<{
    dataUrl: string;
    filename: string;
    downloaded: boolean;
  } | null>(null);
  const [cardNotice, setCardNotice] = useState<string | null>(null);

  const chronicle = useMemo(() => weaveChronicleEntry(state), [state]);
  const endingBodyDisplay = useMemo(() => resolveEndingBodyDisplay(state), [state]);

  useEffect(() => {
    if (!cardPreview || typeof window === 'undefined') return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setCardPreview(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cardPreview]);

  const endingSpeechId = `ending-${state.caseDef.id}-${e.id}`;
  const endingIdKey = resolveEndingVoiceKey(state.caseDef.id, e.id);
  const hasEndingVoice = Boolean(
    voiceEngine.resolveStaticUrl({
      idKey: endingIdKey,
      npcId: 'narrator',
      text: `${e.title}. ${e.body}`,
    })
  );
  const isSpeaking = voiceSnap.speakingId === endingSpeechId;

  const speakEnding = useCallback(() => {
    voiceEngine.unlock();
    void voiceEngine.speak({
      id: endingSpeechId,
      idKey: endingIdKey,
      npcId: 'narrator',
      text: `${e.title}. ${e.body}`,
    });
  }, [endingSpeechId, endingIdKey, e.title, e.body]);

  useEffect(() => {
    const unsub = voiceEngine.subscribe(setVoiceSnap);
    speakEnding();
    return () => {
      unsub();
      voiceEngine.stop();
    };
  }, [speakEnding]);

  const heroArt =
    getEndingArt(state.caseDef.id, e.id) ?? getCaseCoverArt(state.caseDef.id);

  const handleOpenPosterPreview = useCallback(async () => {
    if (downloadingCard) return;
    setDownloadingCard(true);
    setCardNotice(null);
    try {
      const result = await buildArchivalPosterPreview(chronicle, {
        artworkUrl: heroArt,
        streak: initData?.profile.streak ?? 0,
        flair: initData?.profile.flair ?? 'Novice Scribe',
        nightNumber: initData?.nightNumber ?? 1,
        subredditName: initData?.subredditName ?? 'DecameronDaily',
      });
      setCardPreview({
        dataUrl: result.dataUrl,
        filename: result.filename,
        downloaded: false,
      });
    } catch {
      setCardNotice('Unable to render archival poster in this viewer.');
    } finally {
      setDownloadingCard(false);
    }
  }, [chronicle, downloadingCard, heroArt, initData]);

  return (
    <section className="ending">
      <div className="ending-hero">
        {heroArt && <img src={heroArt} alt={e.title} draggable={false} />}
        <div className="ending-hero-shade" />
        <div className="ending-stamp" aria-label={`Rank ${e.gradeCode} ${e.stamp}`}>
          <small>{e.gradeCode}</small>
          <span>{e.stamp}</span>
        </div>
        <div className="ending-headline">
          <span>
            {state.caseDef.chronicleTitle} · {e.grade}
          </span>
          <h2>{e.title}</h2>
        </div>
      </div>

      <div className="ending-body">
        <div className="ending-top-bar">
          <div className="ending-metrics-pills">
            <span>
              Truths Verified: <strong>{e.truthCount}/{facts.length}</strong>
            </span>
            <span>
              Contradictions: <strong>{e.rulesCleared}/{e.totalRules} ({e.coveragePct}%)</strong>
            </span>
            <span>
              Tapers Left: <strong>{state.candles}/{state.maxCandles}</strong>
            </span>
          </div>

          {voiceSnap.enabled && hasEndingVoice && (
            <button
              type="button"
              className={`voice-btn sm ${isSpeaking ? 'on' : ''}`}
              onClick={() => (isSpeaking ? voiceEngine.stop() : speakEnding())}
            >
              <span className="voice-wave" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span>
                {isSpeaking
                  ? voiceSnap.loading
                    ? 'Preparing...'
                    : 'Narrating Verdict'
                  : 'Replay Verdict Narration'}
              </span>
            </button>
          )}
        </div>

        <p className="reveal r1">{endingBodyDisplay}</p>
        <p className="reveal r2 ending-after">{e.aftermath}</p>

        {/* Personalized Chronicle Entry — Real-time Western Archival Manuscript */}
        <article
          className={`reveal r2 chronicle-entry ${chronicle.carrier.className}`}
          data-carrier={chronicle.carrier.id}
          aria-label="Personalized Chronicle Entry"
        >
          <div className="chronicle-frame">
            <header className="chronicle-rubric">
              <div className="chronicle-rubric-top">
                <span className="chronicle-folio-label">{chronicle.folioLabel}</span>
                <span className="chronicle-carrier-tag">{chronicle.carrier.name}</span>
              </div>
              <p className="chronicle-dateline">{chronicle.dateline}</p>
              <div className="chronicle-office-row">
                <span>{chronicle.officeTitle}</span>
                <em>“{chronicle.rubricMotto}”</em>
              </div>
            </header>

            <ol className="chronicle-articles">
              {chronicle.articles.map((art) => (
                <li key={art.factId} className={`chronicle-article kind-${art.kind}`}>
                  <div className="chronicle-article-head">
                    <span className="chronicle-article-num">{art.articleHeader}</span>
                    <em className={`chronicle-stance kind-${art.kind}`}>{art.stanceBadge}</em>
                  </div>
                  <p className="chronicle-article-prose">{art.prose}</p>
                </li>
              ))}
            </ol>

            <footer className="chronicle-colophon">
              <div className="chronicle-colophon-copy">
                <span className="chronicle-colophon-kicker">Colophon &amp; Archival Seal</span>
                <p>{chronicle.colophon}</p>
                <small className="chronicle-signature">{chronicle.signatureLine}</small>
              </div>
              <div
                className="chronicle-wax-seal"
                aria-label={`${chronicle.sealTitle} — ${chronicle.sealLegend}`}
              >
                <strong>{chronicle.gradeCode}</strong>
                <span>{chronicle.sealTitle}</span>
              </div>
            </footer>
          </div>

          <div className="chronicle-export-bar">
            <span className="chronicle-export-note">
              {chronicle.carrier.eraTag} · {chronicle.archivalCode} · 9:16 Ex Libris Poster
            </span>
            <button
              type="button"
              className="btn-primary sm"
              disabled={downloadingCard}
              onClick={() => void handleOpenPosterPreview()}
            >
              {downloadingCard
                ? 'Inking Archival Poster...'
                : 'Preview & Share Archival Poster'}
            </button>
          </div>
          {cardNotice && <p className="chronicle-card-notice">{cardNotice}</p>}
        </article>

        {/* Three-Column Historical Sources Comparison */}
        <div className="reveal r3 compare">
          <div className="compare-head">
            <h3>Your Chronicle · Classical Historians Compared</h3>
            <div className="compare-stats">
              <strong>
                Core Doubts · {e.truthCount} / {facts.length} Restored
              </strong>
              <span className="compare-coverage">
                Contradictions Exposed {e.rulesCleared} / {e.totalRules} ({e.coveragePct}%)
              </span>
            </div>
          </div>

          {e.id === 'truth' &&
            (() => {
              const tip = formatRemainingContradictionsTip(e.rulesCleared, e.totalRules);
              return tip ? <p className="compare-coverage-tip">{tip}</p> : null;
            })()}

          <div className="compare-table">
            {facts.map((f) => {
              const pick = f.versions.find((v) => v.id === state.verdictChoices[f.id]);
              const truth = f.versions.find((v) => v.isTruth)!;
              const truthProven = state.unlockedVersionIds.includes(truth.id);
              const mineStatus = pick?.isTruth ? 'ok' : truthProven ? 'curved' : 'unproven';
              const mineNote = pick?.isTruth
                ? '✓ Verified & inscribed faithfully'
                : truthProven
                  ? '· Truth uncovered, yet another account entered'
                  : '· Unproven during this vigil';
              return (
                <div key={f.id} className="compare-row">
                  <div className="cr-q">{f.question}</div>
                  <div className={`cr-mine ${mineStatus}`}>
                    <span>Your Ruling</span>
                    {pick ? pick.text : 'Left Unresolved'}
                    <i>{mineNote}</i>
                  </div>
                  <ul className="cr-books">
                    {f.history.map((h) => {
                      const rel =
                        h.versionId === null
                          ? 'none'
                          : pick && h.versionId === pick.id
                            ? 'same'
                            : 'diff';
                      return (
                        <li key={h.book} className={`rel-${rel}`}>
                          <b>{h.book}</b>
                          <span>
                            {rel === 'same' ? 'Aligned' : rel === 'diff' ? 'Divergent' : 'Silent'}
                          </span>
                          <em>{h.note}</em>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* The Court of Reddit — Global 5-Ending Distribution, Daily Leaderboard & Spoiler-Free Comment Card */}
        {initData && (
          <div className="reveal r4 ending-reddit-wrap">
            <CourtOfReddit
              stats={initData.stats}
              leaderboard={initData.leaderboard}
              profile={initData.profile}
              currentEndingId={e.id}
              shareCardText={shareCardText}
              commentPosted={commentPosted}
              postingComment={postingComment}
              commentNotice={commentNotice}
              onPostComment={onPostComment}
              onDownloadParchmentCard={() => void handleOpenPosterPreview()}
              downloadingCard={downloadingCard}
            />
          </div>
        )}

        <div className="reveal r4 ending-footer-btns">
          <button type="button" className="btn-primary" onClick={onReplay}>
            Replay This Trial
          </button>
          <button type="button" className="btn-ghost" onClick={onSources}>
            Primary Chronicles
          </button>
          <button type="button" className="btn-ghost" onClick={onHome}>
            Return to Shelf
          </button>
        </div>
      </div>

      {/* High-Resolution 9:16 Ex Libris Archival Poster Preview Modal (Portaled above sticky topbar) */}
      {cardPreview &&
        (() => {
          const modalNode = (
            <div
              className="modal verdict-card-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Archival Poster Preview"
              onClick={() => setCardPreview(null)}
            >
              <div
                className="modal-box verdict-card-modal-box"
                onClick={(ev) => ev.stopPropagation()}
              >
                <div className="modal-head">
                  <h3>Ex Libris Archival Poster (9:16)</h3>
                  <button
                    type="button"
                    className="btn-ghost sm"
                    onClick={() => setCardPreview(null)}
                  >
                    Close
                  </button>
                </div>
                <p className="modal-intro">
                  Your 9:16 Ex Libris verdict poster is rendered offline. Click Download PNG below,
                  or long-press / right-click the poster to save and share.
                </p>
                <div className="verdict-card-preview-frame">
                  <img
                    src={cardPreview.dataUrl}
                    alt={`Decameron Ex Libris Archival Poster — ${chronicle.caseTitle}`}
                  />
                </div>
                <div className="verdict-card-modal-actions">
                  <a
                    href={cardPreview.dataUrl}
                    download={cardPreview.filename}
                    className="btn-primary sm"
                    onClick={() =>
                      setCardPreview((cur) => (cur ? { ...cur, downloaded: true } : cur))
                    }
                  >
                    {cardPreview.downloaded ? 'Download PNG Again' : 'Download PNG'}
                  </a>
                  <button
                    type="button"
                    className="btn-ghost sm"
                    onClick={() => setCardPreview(null)}
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          );
          return typeof document !== 'undefined'
            ? createPortal(modalNode, document.body)
            : modalNode;
        })()}
    </section>
  );
};
