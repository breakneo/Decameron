import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { InitResponse } from '../shared/apiTypes';
import { getCaseById, SEASON_ONE_CATALOG } from '../shared/cases';
import { buildCrosstalk } from '../shared/crosstalk';
import {
  applyClash,
  buildDeterministicProposal,
  computeTrialScore,
  createInitialGameState,
  DOUBT,
  factStatus,
  getCardLabel,
  hydrateGameState,
  resolveVerdict,
  serializeSessionSnapshot,
} from '../shared/gameReducer';
import {
  CASE_CATEGORIES,
  getChroniclerHint,
  getDifficultyMeta,
  isOnboardingAvailable,
  shouldAutoOpenTour,
  sortCategoryCases,
} from '../shared/progression';
import { buildVerdictShareCard } from '../shared/shareCard';
import type { CaseCategory, GameState } from '../shared/types';
import {
  getCaseCoverArt,
  getEvidenceArt,
  getOpeningArt,
  getVerdictArt,
  getWitnessPortrait,
} from './art';
import { soundEngine } from './audio/soundEngine';
import { STATIC_CUTSCENE_VOICE_MAP } from './audio/staticVoiceMap';
import { ChronicleSourcesModal } from './components/ChronicleSourcesModal';
import {
  FlairBadge,
  OilPaintingPlate,
  PortraitMedallion,
  RelicSeal,
  WaxSealCrest,
} from './components/ClassicalEmblem';
import { CourtOfReddit } from './components/CourtOfReddit';
import { OnboardingModal } from './components/OnboardingModal';
import { WaxTapersBar } from './components/WaxTapersBar';
import { WeatherOverlay } from './components/WeatherOverlay';
import {
  fetchInitData,
  persistSessionState,
  postVerdictComment,
  submitDailyVerdict,
  tryRequestExpandedMode,
} from './services/communityClient';

const TOUR_DONE_KEY = 'decameron_tour_done_v1';

export const App: React.FC = () => {
  const [initData, setInitData] = useState<InitResponse | null>(null);
  const [viewTab, setViewTab] = useState<'daily' | 'archive'>('daily');
  const [activeBook, setActiveBook] = useState<CaseCategory>('crown');
  const [state, setState] = useState<GameState>(() =>
    createInitialGameState(getCaseById('ides-of-march'), { initialPhase: 'splash' })
  );
  const [openingIdx, setOpeningIdx] = useState(0);
  const [muted, setMuted] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [showNotesDrawer, setShowNotesDrawer] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [tourDone, setTourDone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(TOUR_DONE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [hintExpandedRuleId, setHintExpandedRuleId] = useState<string | null>(null);
  const [draftChoices, setDraftChoices] = useState<Record<string, string>>({});
  const [postingComment, setPostingComment] = useState(false);
  const [commentPosted, setCommentPosted] = useState(false);
  const [commentNotice, setCommentNotice] = useState<string | null>(null);
  const [submittingVerdict, setSubmittingVerdict] = useState(false);

  // Hydrate daily challenge + saved session on mount
  useEffect(() => {
    let alive = true;
    void fetchInitData().then((data) => {
      if (!alive) return;
      setInitData(data);
      setCommentPosted(Boolean(data.todaySubmission?.commentPosted));
      const caseDef = getCaseById(data.dailyCaseId);

      // If opened via ?view=expanded in Devvit expanded modal, enter the dossier directly
      const params =
        typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      const expanded = params?.get('view') === 'expanded';

      if (data.savedSession && data.savedSession.caseId === caseDef.id) {
        const restored = hydrateGameState(caseDef, data.savedSession);
        if (expanded && restored.phase === 'splash') {
          restored.phase = 'opening';
        }
        setState(restored);
        setDraftChoices(restored.verdictChoices);
      } else {
        setState(
          createInitialGameState(caseDef, {
            masterVariant: data.masterVariant,
            initialPhase: expanded ? 'opening' : 'splash',
          })
        );
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  // Persist session progress whenever gameplay changes
  const saveProgress = useCallback(
    (nextState: GameState) => {
      if (!initData) return;
      if (nextState.phase === 'splash') return;
      const snapshot = serializeSessionSnapshot(nextState, initData.dayId);
      void persistSessionState({ dayId: initData.dayId, snapshot });
    },
    [initData]
  );

  // Manage BGM cues across phases
  useEffect(() => {
    if (muted) return;
    if (state.phase === 'opening' || state.phase === 'briefing') {
      soundEngine.playCue('opening', state.caseDef.bgmTheme);
    } else if (state.phase === 'playing' || state.phase === 'verdict') {
      soundEngine.playCue('play', state.caseDef.bgmTheme);
    } else if (state.phase === 'ended') {
      soundEngine.playCue('ending', state.caseDef.bgmTheme);
    }
  }, [state.phase, state.caseDef.bgmTheme, muted]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
    if (next) soundEngine.stopVoice();
  };

  const handleOpenDossier = async (
    event: React.MouseEvent<HTMLButtonElement>,
    caseId?: string,
    restart = false
  ) => {
    soundEngine.unlock();
    soundEngine.playPageTurn();
    const expanded = await tryRequestExpandedMode(event.nativeEvent);
    if (expanded) return;

    const targetId = caseId ?? initData?.dailyCaseId ?? 'ides-of-march';
    const caseDef = getCaseById(targetId);

    if (!restart && initData?.savedSession && initData.savedSession.caseId === targetId) {
      const restored = hydrateGameState(caseDef, initData.savedSession);
      if (restored.phase === 'splash') restored.phase = 'playing';
      setState(restored);
      setDraftChoices(restored.verdictChoices);
      setViewTab('daily');
      return;
    }

    const fresh = createInitialGameState(caseDef, {
      masterVariant: targetId === initData?.dailyCaseId ? initData.masterVariant : false,
      initialPhase: 'opening',
    });
    setOpeningIdx(0);
    setDraftChoices({});
    setState(fresh);
    setViewTab('daily');
    saveProgress(fresh);
  };

  const enterPlayingPhase = (nextBase?: GameState) => {
    soundEngine.playPageTurn();
    setState((prev) => {
      const target = nextBase ?? prev;
      const next: GameState = { ...target, phase: 'playing', cutscene: null };
      saveProgress(next);
      return next;
    });
    if (shouldAutoOpenTour(state.caseDef.id, tourDone)) {
      setShowTour(true);
    }
  };

  const handleCompleteTour = (applyStarter = false) => {
    setShowTour(false);
    setTourDone(true);
    try {
      window.localStorage.setItem(TOUR_DONE_KEY, '1');
    } catch {
      // Ignore
    }
    if (applyStarter && state.caseDef.starterPair) {
      soundEngine.playQuill();
      setState((prev) => ({ ...prev, selectedIds: [...(prev.caseDef.starterPair ?? [])] }));
    }
  };

  const handleToggleSelect = (id: string, isLocked?: boolean) => {
    if (isLocked) {
      soundEngine.playWaxSeal();
      return;
    }
    soundEngine.unlock();
    soundEngine.playQuill();
    setState((prev) => {
      if (prev.selectedIds.includes(id)) {
        return { ...prev, selectedIds: prev.selectedIds.filter((x) => x !== id) };
      }
      const nextIds =
        prev.selectedIds.length >= 2 ? [prev.selectedIds[1], id] : [...prev.selectedIds, id];
      return { ...prev, selectedIds: nextIds };
    });
  };

  const handleConfront = () => {
    if (state.selectedIds.length !== 2 || state.candles <= 0) return;
    soundEngine.unlock();
    const [a, b] = state.selectedIds;
    const proposal = buildDeterministicProposal(state, a, b);
    const next = applyClash(state, a, b, proposal);
    const cost = state.candles - next.candles;
    const cut = next.cutscene;

    soundEngine.playGavel(cut?.outcome === 'hit');
    soundEngine.playCandleBurn(cost, next.candles, Boolean(cut?.piercedBluff));
    if (cut?.unlockedSecretNpcId) {
      setTimeout(() => soundEngine.playUnlock(), 220);
    }

    // Play static recorded voice clip if available (silently skipped if unrecorded)
    const voiceKey =
      cut?.ruleId && cut.outcome === 'hit'
        ? `${next.caseDef.id}:rule:${cut.ruleId}`
        : cut?.ruleId && cut.outcome === 'bluff'
          ? `${next.caseDef.id}:bluff:${cut.ruleId}`
          : cut?.speakerNpcId && cut.outcome === 'miss'
            ? `${next.caseDef.id}:miss:${cut.speakerNpcId}`
            : null;
    if (voiceKey && STATIC_CUTSCENE_VOICE_MAP[voiceKey]) {
      void soundEngine.playStaticVoice(STATIC_CUTSCENE_VOICE_MAP[voiceKey]);
    }

    const crosstalk = buildCrosstalk(next, cut);
    if (crosstalk) {
      setTimeout(() => soundEngine.playInterject(crosstalk.tone), 360);
    }

    setHintExpandedRuleId(null);
    setState(next);
    saveProgress(next);
  };

  const handleOpenVerdictDesk = () => {
    soundEngine.playPageTurn();
    const initialDraft: Record<string, string> = {};
    for (const f of state.caseDef.facts) {
      if (draftChoices[f.id]) {
        initialDraft[f.id] = draftChoices[f.id];
      } else {
        const truth = f.versions.find((v) => v.isTruth);
        const official = f.versions.find((v) => v.isOfficial);
        if (truth && state.unlockedVersionIds.includes(truth.id)) {
          initialDraft[f.id] = truth.id;
        } else if (official) {
          initialDraft[f.id] = official.id;
        } else {
          initialDraft[f.id] = DOUBT;
        }
      }
    }
    setDraftChoices(initialDraft);
    setState((prev) => {
      const next: GameState = { ...prev, phase: 'verdict', cutscene: null };
      saveProgress(next);
      return next;
    });
  };

  const handleSealVerdict = async () => {
    if (submittingVerdict) return;
    setSubmittingVerdict(true);
    soundEngine.playWaxSeal();

    const ended = resolveVerdict(state, draftChoices);
    setState(ended);
    saveProgress(ended);

    if (initData && ended.ending) {
      try {
        const resp = await submitDailyVerdict({
          dayId: initData.dayId,
          caseId: ended.caseDef.id,
          endingId: ended.ending.id,
          gradeCode: ended.ending.gradeCode,
          truthCount: ended.ending.truthCount,
          rulesCleared: ended.ending.rulesCleared,
          totalRules: ended.ending.totalRules,
          candlesLeft: ended.candles,
          turns: ended.turn,
          score: computeTrialScore(ended),
          verdictChoices: draftChoices,
        });
        setInitData((prev) =>
          prev
            ? {
                ...prev,
                profile: resp.profile,
                stats: resp.stats,
                leaderboard: resp.leaderboard,
                todaySubmission: resp.submission,
              }
            : prev
        );
      } finally {
        setSubmittingVerdict(false);
      }
    } else {
      setSubmittingVerdict(false);
    }
  };

  const shareCardText = useMemo(
    () =>
      buildVerdictShareCard(state, {
        dayId: initData?.dayId,
        nightNumber: initData?.nightNumber ?? 1,
        streak: initData?.profile.streak ?? 0,
      }),
    [state, initData]
  );

  const handlePostComment = async () => {
    if (!initData || postingComment || commentPosted) return;
    setPostingComment(true);
    setCommentNotice(null);
    try {
      const res = await postVerdictComment({
        dayId: initData.dayId,
        caseId: state.caseDef.id,
        commentText: shareCardText,
      });
      if (res.ok) {
        setCommentPosted(true);
      }
      setCommentNotice(res.message);
    } finally {
      setPostingComment(false);
    }
  };

  const activeHint = useMemo(() => getChroniclerHint(state), [state]);
  const activeCrosstalk = useMemo(
    () => buildCrosstalk(state, state.cutscene),
    [state]
  );

  const archiveEntries = useMemo(() => {
    const filtered = SEASON_ONE_CATALOG.filter((c) => c.category === activeBook);
    return sortCategoryCases(filtered);
  }, [activeBook]);

  const dailyCase = getCaseById(initData?.dailyCaseId ?? 'ides-of-march');
  const tierMeta = getDifficultyMeta(state.caseDef.difficultyTier);
  const provenCount = state.caseDef.facts.filter(
    (f) => factStatus(state, f.id) === 'proven'
  ).length;

  return (
    <div className="dec-app">
      <WeatherOverlay theme={state.caseDef.weatherTheme} dense={state.phase === 'splash'} />

      {/* Top Navigation & Community Header */}
      <header className="dec-topbar">
        <div className="dec-brand" onClick={() => { setViewTab('daily'); setState((p) => ({ ...p, phase: 'splash', cutscene: null })); }}>
          <WaxSealCrest label="X" size={34} />
          <div>
            <span className="dec-brand-title">DECAMERON</span>
            <span className="dec-brand-sub">Daily Historical Trials</span>
          </div>
        </div>

        <nav className="dec-nav-switch" aria-label="Primary Views">
          <button
            type="button"
            className={viewTab === 'daily' ? 'is-active' : ''}
            onClick={() => setViewTab('daily')}
          >
            Daily Trial
          </button>
          <button
            type="button"
            className={viewTab === 'archive' ? 'is-active' : ''}
            onClick={() => setViewTab('archive')}
          >
            Archive
          </button>
        </nav>

        <div className="dec-topbar-right">
          <span className="dec-streak-pill" title="Daily Consecutive Streak">
            🔥 {initData?.profile.streak ?? 0}
          </span>
          <FlairBadge flair={initData?.profile.flair ?? 'Novice Scribe'} />
          <button
            type="button"
            className="dec-tool-btn"
            onClick={() => setShowSources(true)}
            title="Primary Historical Chronicles"
          >
            Sources
          </button>
          <button
            type="button"
            className="dec-tool-btn"
            onClick={toggleMute}
            title={muted ? 'Unmute Court Audio' : 'Mute Court Audio'}
          >
            {muted ? 'Muted' : 'Audio'}
          </button>
        </div>
      </header>

      <main className="dec-main">
        {/* ARCHIVE VIEW — Four Books of the Decameron */}
        {viewTab === 'archive' && (
          <section className="dec-archive-view">
            <div className="dec-section-head">
              <p className="dec-kicker">The Four Books of the Decameron</p>
              <h1>Historical Trial Archive</h1>
              <p className="dec-lead">
                Explore real historical trials organized across four equal books—arranged from novice inquiries to iron-quill conspiracies.
              </p>
            </div>

            <div className="dec-book-tabs" role="tablist">
              {CASE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeBook === cat.id}
                  className={`dec-book-tab ${activeBook === cat.id ? 'is-active' : ''}`}
                  onClick={() => setActiveBook(cat.id)}
                >
                  <span className="dec-book-roman">{cat.emblem}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            <p className="dec-book-desc">
              {CASE_CATEGORIES.find((c) => c.id === activeBook)?.desc}
            </p>

            <div className="dec-archive-grid">
              {archiveEntries.map((entry) => {
                const entryTier = getDifficultyMeta(entry.difficultyTier);
                const solved = initData?.profile.solvedCaseIds.includes(entry.id);
                const coverUrl = getCaseCoverArt(entry.id);
                return (
                  <article
                    key={entry.id}
                    className={`dec-archive-card ${entry.playable ? 'is-playable' : 'is-sealed'}`}
                  >
                    <OilPaintingPlate
                      src={coverUrl}
                      alt={entry.title}
                      className="dec-archive-art"
                      fallbackLabel={`N${entry.nightNumber}`}
                    >
                      <span className="dec-archive-art-badge">
                        {entry.eraTag} · {entry.location}
                      </span>
                    </OilPaintingPlate>
                    <div className="dec-archive-card-top">
                      <span className="dec-tier-pill">
                        {entryTier.shortLabel} · {entryTier.title}
                      </span>
                      <span className="dec-era-tag">
                        Night {entry.nightNumber}
                      </span>
                    </div>
                    <h3>{entry.title}</h3>
                    <div className="dec-archive-card-foot">
                      {entry.playable ? (
                        <>
                          <span className="dec-status-open">
                            {solved ? 'Chronicle Sealed ✓' : 'Open Dossier'}
                          </span>
                          <button
                            type="button"
                            className="dec-btn dec-btn-crimson"
                            onClick={(e) => handleOpenDossier(e, entry.id, true)}
                          >
                            {solved ? 'Replay Trial' : 'Open Dossier'}
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="dec-status-locked">Wax-Sealed · Upcoming Night</span>
                          <span className="dec-night-pill">Season I</span>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* DAILY VIEW — SPLASH SCREEN */}
        {viewTab === 'daily' && state.phase === 'splash' && (
          <section className="dec-splash-card">
            {getCaseCoverArt(dailyCase.id) ? (
              <div className="dec-splash-hero-wrap">
                <OilPaintingPlate
                  src={getCaseCoverArt(dailyCase.id)}
                  alt={dailyCase.title}
                  className="dec-splash-hero"
                  fallbackLabel="SPQR"
                />
                <div className="dec-splash-crest is-floating">
                  <WaxSealCrest label="SPQR" size={68} />
                </div>
              </div>
            ) : (
              <div className="dec-splash-crest">
                <WaxSealCrest label="SPQR" size={78} />
              </div>
            )}
            <p className="dec-kicker">
              r/{initData?.subredditName ?? 'DecameronDaily'} · Night{' '}
              {initData?.nightNumber ?? 1} · {initData?.dayId ?? 'Today'}
            </p>
            <h1 className="dec-splash-title">{dailyCase.title}</h1>
            <p className="dec-splash-era">
              {dailyCase.eraLine} — {dailyCase.locationLine}
            </p>
            <p className="dec-splash-summary">{dailyCase.briefingSummary}</p>

            <div className="dec-splash-badges">
              <span>{getDifficultyMeta(dailyCase.difficultyTier).shortLabel} · {getDifficultyMeta(dailyCase.difficultyTier).title}</span>
              <span>10 Wax Tapers</span>
              <span>3 Witnesses · 3 Relics</span>
              <span>4 Core Doubts</span>
            </div>

            <div className="dec-splash-actions">
              <button
                type="button"
                className="dec-btn dec-btn-crimson dec-btn-lg"
                onClick={(e) => handleOpenDossier(e, dailyCase.id, false)}
              >
                {initData?.savedSession && initData.savedSession.phase !== 'splash'
                  ? 'Resume the Dossier'
                  : 'Open the Dossier'}
              </button>
              {initData?.savedSession && (
                <button
                  type="button"
                  className="dec-btn dec-btn-ghost"
                  onClick={(e) => handleOpenDossier(e, dailyCase.id, true)}
                >
                  Begin Fresh Vigil
                </button>
              )}
            </div>

            {initData && (
              <div className="dec-splash-foot">
                <span>
                  Today’s Court: <strong>{initData.stats.totalPlays}</strong> verdicts sealed
                </span>
                <span>·</span>
                <span>
                  Truth Uncovered:{' '}
                  <strong>
                    {Math.round(
                      (initData.stats.endings.truth / Math.max(1, initData.stats.totalPlays)) *
                        100
                    )}
                    %
                  </strong>
                </span>
                {initData.mode === 'local-preview' && (
                  <>
                    <span>·</span>
                    <span className="dec-preview-tag">Local Parchment Preview</span>
                  </>
                )}
              </div>
            )}
          </section>
        )}

        {/* OPENING CINEMATIC (3 SHOTS) */}
        {viewTab === 'daily' && state.phase === 'opening' && (() => {
          const openingArt = getOpeningArt(state.caseDef.id, openingIdx);
          const romanNum = openingIdx === 0 ? 'I' : openingIdx === 1 ? 'II' : 'III';
          return (
            <section className="dec-opening-card">
              <p className="dec-kicker">
                {state.caseDef.chronicleTitle} · Scene {openingIdx + 1} of{' '}
                {state.caseDef.openingShots.length}
              </p>
              {openingArt ? (
                <OilPaintingPlate
                  src={openingArt}
                  alt={state.caseDef.openingShots[openingIdx]?.caption ?? state.caseDef.title}
                  className="dec-opening-art-plate"
                  fallbackLabel={romanNum}
                >
                  <div className="dec-opening-art-seal">
                    <WaxSealCrest label={romanNum} size={46} />
                  </div>
                  <p className="dec-opening-art-caption">
                    {state.caseDef.openingShots[openingIdx]?.caption}
                  </p>
                </OilPaintingPlate>
              ) : (
                <div className="dec-opening-plate">
                  <WaxSealCrest label={romanNum} size={64} />
                  <p className="dec-opening-caption">
                    {state.caseDef.openingShots[openingIdx]?.caption}
                  </p>
                </div>
              )}
              <div className="dec-opening-actions">
                <button
                  type="button"
                  className="dec-btn dec-btn-ghost"
                  onClick={() => enterPlayingPhase()}
                >
                  Skip to Desk
                </button>
                <button
                  type="button"
                  className="dec-btn dec-btn-crimson"
                  onClick={() => {
                    soundEngine.playPageTurn();
                    if (openingIdx < state.caseDef.openingShots.length - 1) {
                      setOpeningIdx((i) => i + 1);
                    } else {
                      setState((prev) => ({ ...prev, phase: 'briefing' }));
                    }
                  }}
                >
                  {openingIdx < state.caseDef.openingShots.length - 1
                    ? 'Turn Parchment'
                    : 'Inspect Briefing'}
                </button>
              </div>
            </section>
          );
        })()}

        {/* CASE BRIEFING */}
        {viewTab === 'daily' && state.phase === 'briefing' && (
          <section className="dec-briefing-card">
            <p className="dec-kicker">
              {state.caseDef.chroniclerRole} · {tierMeta.shortLabel} ({tierMeta.title})
            </p>
            <h2>{state.caseDef.title}</h2>
            <p className="dec-briefing-mission">{state.caseDef.mission}</p>

            <div className="dec-briefing-grid">
              {state.caseDef.npcs.map((npc) => (
                <div key={npc.id} className="dec-briefing-witness">
                  <PortraitMedallion
                    name={npc.name}
                    mood="calm"
                    size={58}
                    src={getWitnessPortrait(state.caseDef.id, npc.id, 'calm')}
                  />
                  <div>
                    <strong>{npc.name}</strong>
                    <span className="dec-witness-title">{npc.title}</span>
                    <p>{npc.shortDesc}</p>
                  </div>
                </div>
              ))}
            </div>

            {state.caseDef.relatedFigures && state.caseDef.relatedFigures.length > 0 && (
              <div className="dec-related-strip">
                <h4>Key Historical Figures</h4>
                <div className="dec-related-pills">
                  {state.caseDef.relatedFigures.map((fig) => (
                    <div key={fig.id} className="dec-related-item">
                      <strong>{fig.name}</strong> <em>({fig.relationTag})</em> — {fig.bio}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="dec-briefing-foot">
              <button
                type="button"
                className="dec-btn dec-btn-ghost"
                onClick={() => setShowSources(true)}
              >
                Read Primary Chronicles
              </button>
              <button
                type="button"
                className="dec-btn dec-btn-crimson dec-btn-lg"
                onClick={() => enterPlayingPhase()}
              >
                Light the Ten Tapers
              </button>
            </div>
          </section>
        )}

        {/* PLAYING PHASE — FULL INVESTIGATION TABLE */}
        {viewTab === 'daily' && state.phase === 'playing' && (
          <div className="dec-desk">
            <WaxTapersBar
              candles={state.candles}
              maxCandles={state.maxCandles}
              tier={state.caseDef.difficultyTier}
              masterVariant={state.masterVariant}
            />

            {/* Core Doubts Tracker + Notes/Guide controls */}
            <section className="dec-doubts-bar">
              <div className="dec-doubts-head">
                <span className="dec-doubts-title">
                  Core Doubts Proven: <strong>{provenCount}/{state.caseDef.facts.length}</strong>
                </span>
                <div className="dec-doubts-tools">
                  {isOnboardingAvailable(state.caseDef.id) && (
                    <button
                      type="button"
                      className="dec-mini-btn"
                      onClick={() => setShowTour(true)}
                    >
                      Primer
                    </button>
                  )}
                  <button
                    type="button"
                    className="dec-mini-btn"
                    onClick={() => setShowNotesDrawer((v) => !v)}
                  >
                    Ledger Notes ({state.notes.length})
                  </button>
                </div>
              </div>

              <div className="dec-doubts-pills">
                {state.caseDef.facts.map((f, idx) => {
                  const status = factStatus(state, f.id);
                  return (
                    <div key={f.id} className={`dec-doubt-pill status-${status}`}>
                      <span className="dec-doubt-num">Doubt {idx + 1}</span>
                      <span className="dec-doubt-q">{f.question}</span>
                      <span className="dec-doubt-badge">
                        {status === 'proven'
                          ? 'Verified'
                          : status === 'claims'
                            ? 'Contested'
                            : 'Open'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {showNotesDrawer && (
                <div className="dec-notes-drawer">
                  {state.notes.length === 0 ? (
                    <p className="dec-muted">No contradictions recorded in the margin yet.</p>
                  ) : (
                    <ul>
                      {state.notes.map((n, idx) => (
                        <li key={idx}>{n}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Night 1 Starter Guide Strip */}
              {isOnboardingAvailable(state.caseDef.id) &&
                state.turn === 0 &&
                state.caseDef.starterHint && (
                  <div className="dec-starter-strip">
                    <span>{state.caseDef.starterHint}</span>
                    {state.caseDef.starterPair && (
                      <button
                        type="button"
                        className="dec-mini-btn is-gold"
                        onClick={() => {
                          soundEngine.playQuill();
                          setState((p) => ({
                            ...p,
                            selectedIds: [...(p.caseDef.starterPair ?? [])],
                          }));
                        }}
                      >
                        Select Pair
                      </button>
                    )}
                  </div>
                )}

              {/* Two-stage Chronicler's Hint */}
              {activeHint && (
                <div className="dec-hint-scroll">
                  <p>{activeHint.directionText}</p>
                  {activeHint.level === 'two-step' && activeHint.exactText && (
                    hintExpandedRuleId === activeHint.ruleId ? (
                      <p className="dec-hint-exact">{activeHint.exactText}</p>
                    ) : (
                      <button
                        type="button"
                        className="dec-mini-btn"
                        onClick={() => setHintExpandedRuleId(activeHint.ruleId)}
                      >
                        Read Clerk’s Closer Gloss
                      </button>
                    )
                  )}
                </div>
              )}
            </section>

            {/* Three Witnesses Status Strip */}
            <section className="dec-witnesses-row" aria-label="Witnesses">
              {state.npcs.map((npc) => (
                <article
                  key={npc.id}
                  className={`dec-witness-card mood-${npc.mood} ${
                    npc.confessed ? 'is-confessed' : ''
                  }`}
                >
                  <div className="dec-witness-top">
                    <PortraitMedallion
                      name={npc.name}
                      mood={npc.mood}
                      size={56}
                      src={getWitnessPortrait(state.caseDef.id, npc.id, npc.mood)}
                    />
                    <div className="dec-witness-info">
                      <strong>{npc.name}</strong>
                      <span>{npc.title}</span>
                    </div>
                    {npc.confessed && <span className="dec-stamp-mini">Confessed</span>}
                  </div>
                  <div className="dec-meters">
                    <div className="dec-meter">
                      <label>
                        <span>Composure</span>
                        <span>{npc.guard}</span>
                      </label>
                      <div className="dec-meter-track">
                        <div
                          className="dec-meter-fill fill-guard"
                          style={{ width: `${npc.guard}%` }}
                        />
                      </div>
                    </div>
                    <div className="dec-meter">
                      <label>
                        <span>Cracks</span>
                        <span>{npc.crack}</span>
                      </label>
                      <div className="dec-meter-track">
                        <div
                          className="dec-meter-fill fill-crack"
                          style={{ width: `${npc.crack}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            {/* Relics Tray (3 Exhibits) */}
            <section className="dec-relics-section" aria-label="Physical Relics">
              <div className="dec-subhead">
                <h3>Sealed Relics</h3>
                <span>Pair a relic against any sworn deposition below</span>
              </div>
              <div className="dec-relics-grid">
                {state.caseDef.evidences.map((ev) => {
                  const selected = state.selectedIds.includes(ev.id);
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      className={`dec-relic-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => handleToggleSelect(ev.id)}
                    >
                      <RelicSeal
                        artKey={ev.artKey}
                        src={getEvidenceArt(state.caseDef.id, ev.id)}
                        title={ev.title}
                      />
                      <div className="dec-relic-body">
                        <strong>{ev.title}</strong>
                        <span className="dec-relic-sub">{ev.shortLabel}</span>
                        <p>{ev.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4 Watches × 3 Witnesses Testimony Matrix */}
            <section className="dec-matrix-section" aria-label="Sworn Depositions">
              <div className="dec-subhead">
                <h3>Sworn Depositions</h3>
                <span>Tap two cards that contradict each other</span>
              </div>
              <div className="dec-watches-list">
                {state.caseDef.timeSlots.map((slot, timeIdx) => {
                  const rowSlips = state.slips.filter((s) => s.timeIndex === timeIdx);
                  return (
                    <div key={slot.label} className="dec-watch-group">
                      <div className="dec-watch-header">
                        <strong>{slot.label}</strong>
                        <span>
                          {slot.clock} · {slot.caption}
                        </span>
                      </div>
                      <div className="dec-slips-row">
                        {rowSlips.map((slip) => {
                          const npc = state.npcs.find((n) => n.id === slip.npcId);
                          const selected = state.selectedIds.includes(slip.id);
                          const verified = slip.version > 1 && !slip.bluffed && !slip.locked;
                          return (
                            <button
                              key={slip.id}
                              type="button"
                              className={`dec-slip-card ${selected ? 'is-selected' : ''} ${
                                slip.locked ? 'is-locked' : ''
                              } ${slip.bluffed ? 'is-bluffed' : ''} ${
                                verified ? 'is-verified' : ''
                              }`}
                              onClick={() => handleToggleSelect(slip.id, slip.locked)}
                            >
                              <div className="dec-slip-top">
                                <span className="dec-slip-who">{npc?.name}</span>
                                <div className="dec-slip-tags">
                                  {slip.locked && (
                                    <span className="dec-tag-locked">Sealed</span>
                                  )}
                                  {verified && (
                                    <span className="dec-tag-verified">Revised v{slip.version}</span>
                                  )}
                                  {slip.bluffed && (
                                    <span className="dec-tag-guarded">Amended</span>
                                  )}
                                </div>
                              </div>
                              <div className="dec-slip-summary">{slip.summary}</div>
                              {slip.history.length > 0 && (
                                <div className="dec-slip-history">
                                  <s>{slip.history[slip.history.length - 1]}</s>
                                </div>
                              )}
                              <p className="dec-slip-text">
                                {slip.locked ? slip.unlockHint : slip.currentText}
                              </p>
                              <div className="dec-slip-loc">{slip.location}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Sticky Confrontation Bar */}
            <div className="dec-action-dock">
              <div className="dec-dock-slots">
                <span className="dec-slot-chip">
                  {state.selectedIds[0]
                    ? getCardLabel(state, state.selectedIds[0])
                    : 'Select First Card'}
                </span>
                <span className="dec-slot-x">×</span>
                <span className="dec-slot-chip">
                  {state.selectedIds[1]
                    ? getCardLabel(state, state.selectedIds[1])
                    : 'Select Second Card'}
                </span>
              </div>
              <div className="dec-dock-buttons">
                {state.selectedIds.length > 0 && (
                  <button
                    type="button"
                    className="dec-btn dec-btn-ghost"
                    onClick={() => setState((p) => ({ ...p, selectedIds: [] }))}
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  className="dec-btn dec-btn-crimson"
                  disabled={state.selectedIds.length !== 2 || state.candles <= 0}
                  onClick={handleConfront}
                >
                  Confront
                </button>
                <button
                  type="button"
                  className={`dec-btn ${
                    provenCount === state.caseDef.facts.length || state.candles === 0
                      ? 'dec-btn-gold'
                      : 'dec-btn-ink'
                  }`}
                  onClick={handleOpenVerdictDesk}
                >
                  Verdict Desk
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VERDICT DESK */}
        {viewTab === 'daily' && state.phase === 'verdict' && (
          <section className="dec-verdict-desk">
            {getVerdictArt(state.caseDef.id) && (
              <OilPaintingPlate
                src={getVerdictArt(state.caseDef.id)}
                alt={`${state.caseDef.title} Verdict Chamber`}
                className="dec-verdict-banner"
                fallbackLabel="V"
              >
                <div className="dec-verdict-banner-caption">
                  <span>{state.caseDef.chronicleTitle}</span>
                </div>
              </OilPaintingPlate>
            )}
            <p className="dec-kicker">
              {state.caseDef.chronicleTitle} · Final Inscription
            </p>
            <h2>Seal the Chronicle</h2>
            <p className="dec-lead">{state.caseDef.verdictLead}</p>

            <div className="dec-verdict-list">
              {state.caseDef.facts.map((fact, idx) => {
                const chosen = draftChoices[fact.id] ?? DOUBT;
                return (
                  <fieldset key={fact.id} className="dec-verdict-item">
                    <legend>
                      Doubt {idx + 1}: {fact.question}
                    </legend>
                    <div className="dec-verdict-options">
                      {fact.versions.map((ver) => {
                        const unlocked = state.unlockedVersionIds.includes(ver.id);
                        return (
                          <label
                            key={ver.id}
                            className={`dec-verdict-option ${
                              chosen === ver.id ? 'is-checked' : ''
                            } ${!unlocked ? 'is-disabled' : ''}`}
                          >
                            <input
                              type="radio"
                              name={`fact-${fact.id}`}
                              value={ver.id}
                              disabled={!unlocked}
                              checked={chosen === ver.id}
                              onChange={() => {
                                soundEngine.playQuill();
                                setDraftChoices((p) => ({ ...p, [fact.id]: ver.id }));
                              }}
                            />
                            <span>
                              {unlocked
                                ? ver.text
                                : 'Unproven testimony — uncover this contradiction before sealing.'}
                              {ver.isOfficial && unlocked && (
                                <em className="dec-official-tag">Official Version</em>
                              )}
                            </span>
                          </label>
                        );
                      })}
                      <label
                        className={`dec-verdict-option ${chosen === DOUBT ? 'is-checked' : ''}`}
                      >
                        <input
                          type="radio"
                          name={`fact-${fact.id}`}
                          value={DOUBT}
                          checked={chosen === DOUBT}
                          onChange={() => {
                            soundEngine.playQuill();
                            setDraftChoices((p) => ({ ...p, [fact.id]: DOUBT }));
                          }}
                        />
                        <span>Leave Unresolved — Inscribe as Unverified in the Margin</span>
                      </label>
                    </div>
                  </fieldset>
                );
              })}
            </div>

            <div className="dec-verdict-foot">
              {state.candles > 0 && (
                <button
                  type="button"
                  className="dec-btn dec-btn-ghost"
                  onClick={() => setState((p) => ({ ...p, phase: 'playing' }))}
                >
                  Return to Cross-Examination ({state.candles} Tapers Left)
                </button>
              )}
              <button
                type="button"
                className="dec-btn dec-btn-crimson dec-btn-lg"
                disabled={submittingVerdict}
                onClick={handleSealVerdict}
              >
                {submittingVerdict ? 'Pressing Crimson Wax...' : 'Seal the Verdict'}
              </button>
            </div>
          </section>
        )}

        {/* ENDING SCREEN + THE COURT OF REDDIT */}
        {viewTab === 'daily' && state.phase === 'ended' && state.ending && (
          <div className="dec-ending-wrap">
            <section className="dec-ending-card">
              {getVerdictArt(state.caseDef.id) && (
                <OilPaintingPlate
                  src={getVerdictArt(state.caseDef.id)}
                  alt={state.ending.title}
                  className="dec-verdict-banner dec-ending-banner"
                  fallbackLabel={state.ending.gradeCode}
                >
                  <div className="dec-verdict-banner-caption">
                    <span>{state.caseDef.chronicleTitle} · {state.ending.grade}</span>
                  </div>
                </OilPaintingPlate>
              )}
              <div className="dec-ending-head">
                <div className="dec-wax-stamp-box">
                  <WaxSealCrest label={state.ending.gradeCode} size={74} />
                  <span className="dec-stamp-text">{state.ending.stamp}</span>
                </div>
                <div>
                  <p className="dec-kicker">{state.ending.grade}</p>
                  <h2>{state.ending.title}</h2>
                  <div className="dec-ending-stats">
                    <span>
                      Truths: <strong>{state.ending.truthCount}/{state.caseDef.facts.length}</strong>
                    </span>
                    <span>
                      Contradictions:{' '}
                      <strong>
                        {state.ending.rulesCleared}/{state.ending.totalRules} ({state.ending.coveragePct}%)
                      </strong>
                    </span>
                    <span>
                      Tapers Left: <strong>{state.candles}/{state.maxCandles}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <p className="dec-ending-body">{state.ending.body}</p>
              <blockquote className="dec-ending-aftermath">
                {state.ending.aftermath}
              </blockquote>

              {/* Historical Sources Comparison */}
              <div className="dec-history-compare">
                <h4>How Your Chronicle Compares With Classical Historians</h4>
                <div className="dec-compare-grid">
                  {state.caseDef.facts.map((fact) => {
                    const picked = fact.versions.find(
                      (v) => v.id === state.verdictChoices[fact.id]
                    );
                    return (
                      <div key={fact.id} className="dec-compare-item">
                        <strong>{fact.question}</strong>
                        <p className="dec-compare-yours">
                          Your Ruling:{' '}
                          <span>{picked ? picked.text : 'Left Unresolved'}</span>
                        </p>
                        <ul>
                          {fact.history.map((h) => (
                            <li key={h.book}>
                              <strong>{h.book}:</strong> {h.note}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="dec-ending-actions">
                <button
                  type="button"
                  className="dec-btn dec-btn-gold"
                  onClick={(e) => handleOpenDossier(e, state.caseDef.id, true)}
                >
                  Replay This Trial
                </button>
                <button
                  type="button"
                  className="dec-btn dec-btn-ghost"
                  onClick={() => setViewTab('archive')}
                >
                  Browse Four Books Archive
                </button>
              </div>
            </section>

            {initData && (
              <CourtOfReddit
                stats={initData.stats}
                leaderboard={initData.leaderboard}
                profile={initData.profile}
                currentEndingId={state.ending.id}
                shareCardText={shareCardText}
                commentPosted={commentPosted}
                postingComment={postingComment}
                commentNotice={commentNotice}
                onPostComment={handlePostComment}
              />
            )}
          </div>
        )}
      </main>

      {/* CUTSCENE MODAL WITH THREE-WAY WITNESS INTERJECTION BUBBLE */}
      {state.cutscene && state.phase === 'playing' && (
        <div className="dec-modal-backdrop" role="dialog" aria-modal="true" aria-label="Cross-Examination Result">
          <div className={`dec-cutscene-card outcome-${state.cutscene.outcome}`}>
            <div className="dec-cutscene-head">
              {state.cutscene.speakerNpcId && (() => {
                const sp = state.npcs.find((n) => n.id === state.cutscene!.speakerNpcId);
                return sp ? (
                  <PortraitMedallion
                    name={sp.name}
                    mood={sp.mood}
                    size={72}
                    src={getWitnessPortrait(state.caseDef.id, sp.id, sp.mood)}
                  />
                ) : null;
              })()}
              <div>
                <p className="dec-kicker">
                  {state.cutscene.piercedBluff
                    ? 'Excuse Pierced · 0 Tapers Spent'
                    : state.cutscene.outcome === 'hit'
                      ? 'Contradiction Proven'
                      : state.cutscene.outcome === 'bluff'
                        ? 'Witness Revises Deposition'
                        : 'Cross-Examination'}
                </p>
                <h3>{state.cutscene.headline}</h3>
              </div>
            </div>

            <blockquote className="dec-cutscene-dialogue">
              {state.cutscene.dialogue}
            </blockquote>

            {state.cutscene.bluffHint && (
              <p className="dec-cutscene-note">{state.cutscene.bluffHint}</p>
            )}

            {state.cutscene.unlockedSecretNpcId && (
              <div className="dec-cutscene-callout is-gold">
                Sealed Deposition Broken:{' '}
                {state.npcs.find((n) => n.id === state.cutscene!.unlockedSecretNpcId)?.name}{' '}
                yielded a hidden document!
              </div>
            )}

            {state.cutscene.confessedNpcId && (
              <div className="dec-cutscene-callout is-crimson">
                Full Confession:{' '}
                {state.npcs.find((n) => n.id === state.cutscene!.confessedNpcId)?.name}’s
                composure has collapsed!
              </div>
            )}

            {/* Three-way interjection short bubble (<= 8 words) */}
            {activeCrosstalk && (
              <div className={`dec-crosstalk tone-${activeCrosstalk.tone}`}>
                <PortraitMedallion
                  name={activeCrosstalk.npcName}
                  mood={activeCrosstalk.mood}
                  size={44}
                  src={getWitnessPortrait(
                    state.caseDef.id,
                    activeCrosstalk.npcId,
                    activeCrosstalk.mood
                  )}
                />
                <div className="dec-crosstalk-bubble">
                  <strong>{activeCrosstalk.npcName} interjects:</strong> “{activeCrosstalk.line}”
                </div>
              </div>
            )}

            <div className="dec-cutscene-foot">
              <button
                type="button"
                className="dec-btn dec-btn-crimson"
                onClick={() => {
                  soundEngine.stopVoice();
                  setState((p) => ({ ...p, cutscene: null }));
                }}
              >
                Continue Vigil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHRONICLE SOURCES MODAL */}
      {showSources && (
        <ChronicleSourcesModal
          caseDef={state.caseDef}
          onClose={() => setShowSources(false)}
        />
      )}

      {/* NIGHT 1 ONBOARDING MODAL */}
      {showTour && state.caseDef.onboardingSteps && (
        <OnboardingModal
          steps={state.caseDef.onboardingSteps}
          starterHint={state.caseDef.starterHint}
          onComplete={handleCompleteTour}
        />
      )}
    </div>
  );
};
