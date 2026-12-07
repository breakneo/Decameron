import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { InitResponse } from '../shared/apiTypes';
import { getCaseById, SEASON_ONE_CATALOG } from '../shared/cases';
import { buildCrosstalk, type CrosstalkEvent } from '../shared/crosstalk';
import {
  getUtcDayId,
  resolveDailyTrial,
  resolveRecommendedCase,
  type DailyTrialAssignment,
} from '../shared/dailySchedule';
import {
  applyClash,
  buildDeterministicProposal,
  computeTrialScore,
  createInitialGameState,
  factStatus,
  getCardLabel,
  getRulesForTier,
  hydrateGameState,
  previewClash,
  resolveVerdict,
  serializeSessionSnapshot,
  type TierRules,
} from '../shared/gameReducer';
import {
  buildCandleBurnFx,
  CASE_CATEGORIES,
  getCandleUrgencyMeta,
  getChroniclerHint,
  getDifficultyMeta,
  getWatchInfo,
  isOnboardingAvailable,
  shouldAutoOpenTour,
  shouldShowBriefingRules,
  type CandleBurnFxState,
} from '../shared/progression';
import { buildVerdictShareCard } from '../shared/shareCard';
import type {
  GameState,
  SavedSessionSnapshot,
  TestimonySlip,
  WitnessState,
} from '../shared/types';
import { getCaseCoverArt, getEvidenceArt, getRelatedFigureArt } from './art';
import { soundEngine } from './audio/soundEngine';
import {
  resolveEvidenceVoiceKey,
  resolveSlipVoiceKey,
  voiceEngine,
} from './audio/voiceEngine';
import { ChronicleSourcesModal } from './components/ChronicleSourcesModal';
import { RelicSeal, WaxSealCrest } from './components/ClassicalEmblem';
import { Cutscene } from './components/Cutscene';
import { EndingScreen } from './components/EndingScreen';
import { GlossText } from './components/GlossText';
import { hasResumableSessionForCase, HomeCover } from './components/HomeCover';
import { InlineSplashCard } from './components/InlineSplashCard';
import { OnboardingTour } from './components/OnboardingTour';
import { OpeningCinematic } from './components/OpeningCinematic';
import { Portrait } from './components/Portrait';
import { SettingsModal } from './components/SettingsModal';
import { VerdictDesk } from './components/VerdictDesk';
import { WaxTapersBar } from './components/WaxTapersBar';
import { WeatherOverlay } from './components/WeatherOverlay';
import {
  clearPendingLaunchIntent,
  consumePendingLaunchIntent,
  detectWebViewMode,
  fetchInitData,
  getInitialWebViewModeSync,
  persistSessionState,
  postVerdictComment,
  submitDailyVerdict,
  subscribeWebViewMode,
  tryRequestExpandedMode,
  writePendingLaunchIntent,
  type ClientWebViewMode,
  type PendingLaunchIntent,
} from './services/communityClient';

const TOUR_DONE_KEY = 'decameron_tour_done_v1';
const ROMAN_NUM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const MOOD_LABELS = {
  calm: 'Composed',
  guarded: 'Guarded',
  sweating: 'Shaken',
  broken: 'Broken',
} as const;

export interface ConfrontActionMeta {
  buttonLabel: string;
  costLabel: string;
  isFreeBluffPierce: boolean;
  isRepeat: boolean;
}

export interface WitnessStatusBadge {
  kind: 'confessed' | 'locked-silent' | 'mood';
  label: string;
  className: string;
  title?: string;
}

/** Keep in-memory initData.savedSession synchronized with gameplay progress and clear it once sealed. */
export function syncInitDataSavedSession(
  prev: InitResponse | null,
  nextState: GameState,
  snapshot?: SavedSessionSnapshot
): InitResponse | null {
  if (!prev || nextState.phase === 'splash') return prev;
  if (nextState.phase === 'ended') {
    return { ...prev, savedSession: null };
  }
  return {
    ...prev,
    savedSession: snapshot ?? serializeSessionSnapshot(nextState, prev.dayId),
  };
}

/** Decide which splash surface to render for the current phase and Devvit WebView presentation mode. */
export function resolveSplashSurface(
  phase: GameState['phase'],
  webViewMode: ClientWebViewMode
): 'inline' | 'home' | null {
  if (phase !== 'splash') return null;
  return webViewMode === 'inline' ? 'inline' : 'home';
}

export interface InitialMountPlan {
  activeSavedSession: SavedSessionSnapshot | null;
  selectedCaseId: string;
  initialMobileTab: string;
  state: GameState;
  shouldPersist: boolean;
}

/**
 * Deterministic initial state hydration across Devvit inline (512px), expanded modal
 * (including cross-iframe sessionStorage launch intent recovery), and standalone local preview.
 */
export function resolveInitialMountPlan(
  data: InitResponse,
  mode: ClientWebViewMode,
  launchIntent: PendingLaunchIntent | null
): InitialMountPlan {
  const activeSavedSession =
    data.savedSession &&
    data.savedSession.phase !== 'splash' &&
    data.savedSession.phase !== 'ended'
      ? data.savedSession
      : null;

  const dailyAssignment: DailyTrialAssignment = {
    dayId: data.dayId,
    nightNumber: data.nightNumber,
    caseId: data.dailyCaseId,
    masterVariant: data.masterVariant,
  };
  const rec = resolveRecommendedCase(data.profile.solvedCaseIds ?? [], dailyAssignment);

  // Inline 512px card must stay on compact splash so Resume Vigil / Open the Dossier stays visible
  if (mode === 'inline') {
    const featuredId = activeSavedSession ? activeSavedSession.caseId : rec.caseId;
    const featuredCase = getCaseById(featuredId);
    return {
      activeSavedSession,
      selectedCaseId: featuredCase.id,
      initialMobileTab: featuredCase.npcs[0].id,
      state: createInitialGameState(featuredCase, {
        masterVariant: featuredCase.id === data.dailyCaseId ? data.masterVariant : false,
        initialPhase: 'splash',
      }),
      shouldPersist: false,
    };
  }

  // Expanded cross-iframe reload fallback: consume short-lived sessionStorage launch intent
  if (mode === 'expanded' && launchIntent) {
    if (launchIntent.action === 'shelf') {
      const shelfCase = getCaseById(launchIntent.caseId ?? rec.caseId);
      return {
        activeSavedSession,
        selectedCaseId: shelfCase.id,
        initialMobileTab: shelfCase.npcs[0].id,
        state: createInitialGameState(shelfCase, {
          masterVariant: shelfCase.id === data.dailyCaseId ? data.masterVariant : false,
          initialPhase: 'splash',
        }),
        shouldPersist: false,
      };
    }

    const targetCase = getCaseById(launchIntent.caseId ?? rec.caseId);
    if (
      !launchIntent.restart &&
      activeSavedSession &&
      activeSavedSession.caseId === targetCase.id
    ) {
      const restored = hydrateGameState(targetCase, activeSavedSession);
      if (restored.phase === 'splash') {
        restored.phase = 'opening';
      }
      return {
        activeSavedSession,
        selectedCaseId: targetCase.id,
        initialMobileTab: targetCase.npcs[0].id,
        state: restored,
        shouldPersist: false,
      };
    }

    return {
      activeSavedSession,
      selectedCaseId: targetCase.id,
      initialMobileTab: targetCase.npcs[0].id,
      state: createInitialGameState(targetCase, {
        masterVariant: targetCase.id === data.dailyCaseId ? data.masterVariant : false,
        initialPhase: 'opening',
      }),
      shouldPersist: true,
    };
  }

  // Standalone browser preview or Expanded mode without an active launch intent
  const activeCaseDef = getCaseById(activeSavedSession ? activeSavedSession.caseId : rec.caseId);
  if (activeSavedSession && activeSavedSession.caseId === activeCaseDef.id) {
    return {
      activeSavedSession,
      selectedCaseId: activeCaseDef.id,
      initialMobileTab: activeCaseDef.npcs[0].id,
      state: hydrateGameState(activeCaseDef, activeSavedSession),
      shouldPersist: false,
    };
  }

  return {
    activeSavedSession,
    selectedCaseId: rec.caseId,
    initialMobileTab: activeCaseDef.npcs[0].id,
    state: createInitialGameState(activeCaseDef, {
      masterVariant: activeCaseDef.id === data.dailyCaseId ? data.masterVariant : false,
      initialPhase: 'splash',
    }),
    shouldPersist: false,
  };
}

export interface DossierLaunchDeps {
  caseId: string;
  restart?: boolean;
  nativeEvent?: MouseEvent | null;
  currentMode: ClientWebViewMode;
  initData: InitResponse | null;
  writeIntent?: typeof writePendingLaunchIntent;
  requestExpanded?: typeof tryRequestExpandedMode;
}

export interface DossierLaunchOutcome {
  expandedRequested: boolean;
  nextMode: ClientWebViewMode;
  nextState: GameState;
  resumed: boolean;
  shouldPersist: boolean;
  bgmCue: 'play' | 'opening';
}

/**
 * Dual-path one-click dossier launch:
 * 1) Records short-lived sessionStorage intent before calling requestExpandedMode (cross-iframe reload safety).
 * 2) NEVER returns early after requestExpandedMode — immediately advances React state and switches mode to
 *    'expanded' for same-iframe modal expansion with zero flicker and zero double-click.
 */
export async function executeDossierLaunch({
  caseId,
  restart = false,
  nativeEvent = null,
  currentMode,
  initData,
  writeIntent = writePendingLaunchIntent,
  requestExpanded = tryRequestExpandedMode,
}: DossierLaunchDeps): Promise<DossierLaunchOutcome> {
  const caseDef = getCaseById(caseId);

  if (currentMode === 'inline') {
    writeIntent({ action: 'start', caseId: caseDef.id, restart: Boolean(restart) });
  }

  const expandedRequested = nativeEvent ? await requestExpanded(nativeEvent, 'game') : false;
  const nextMode: ClientWebViewMode =
    expandedRequested || currentMode === 'inline' ? 'expanded' : currentMode;

  if (!restart && hasResumableSessionForCase(initData?.savedSession, caseDef.id)) {
    const restored = hydrateGameState(caseDef, initData!.savedSession!);
    return {
      expandedRequested,
      nextMode,
      nextState: restored,
      resumed: true,
      shouldPersist: false,
      bgmCue: 'play',
    };
  }

  const fresh = createInitialGameState(caseDef, {
    masterVariant: caseDef.id === initData?.dailyCaseId ? initData.masterVariant : false,
    initialPhase: 'opening',
  });
  return {
    expandedRequested,
    nextMode,
    nextState: fresh,
    resumed: false,
    shouldPersist: true,
    bgmCue: 'opening',
  };
}

export interface ShelfExpandDeps {
  caseId?: string;
  nativeEvent?: MouseEvent | null;
  writeIntent?: typeof writePendingLaunchIntent;
  requestExpanded?: typeof tryRequestExpandedMode;
}

export interface ShelfExpandOutcome {
  expandedRequested: boolean;
  nextMode: ClientWebViewMode;
  phase: 'splash';
}

/** Expand from Inline 512px Splash directly into the full 10-dossier Chronicle Shelf (HomeCover). */
export async function executeShelfExpand({
  caseId,
  nativeEvent = null,
  writeIntent = writePendingLaunchIntent,
  requestExpanded = tryRequestExpandedMode,
}: ShelfExpandDeps): Promise<ShelfExpandOutcome> {
  writeIntent({ action: 'shelf', caseId, restart: false });
  const expandedRequested = nativeEvent ? await requestExpanded(nativeEvent, 'game') : false;
  return {
    expandedRequested,
    nextMode: 'expanded',
    phase: 'splash',
  };
}

/** Resolve Confront button text & wax taper cost badge accurately against gameReducer.applyClash. */
export function resolveConfrontActionMeta(
  state: Pick<GameState, 'bluffedRuleIds'>,
  preview: ReturnType<typeof previewClash> | null,
  tierRules: Pick<TierRules, 'missCandleCost'>
): ConfrontActionMeta {
  const isFreeBluffPierce = Boolean(
    preview?.outcome === 'hit' &&
      preview.rule &&
      state.bluffedRuleIds.includes(preview.rule.id)
  );
  if (isFreeBluffPierce) {
    return {
      buttonLabel: 'Press Again',
      costLabel: '0 Tapers',
      isFreeBluffPierce: true,
      isRepeat: false,
    };
  }
  if (preview?.outcome === 'repeat') {
    return {
      buttonLabel: 'Confront',
      costLabel: '1 Taper · Already Examined',
      isFreeBluffPierce: false,
      isRepeat: true,
    };
  }
  return {
    buttonLabel: 'Confront',
    costLabel: tierRules.missCandleCost > 1 ? '1 Taper · Miss 2' : '1 Taper',
    isFreeBluffPierce: false,
    isRepeat: false,
  };
}

/** Derive witness bench header badge, explicitly flagging composure-locked silence. */
export function resolveWitnessStatusBadge(
  npc: Pick<WitnessState, 'guard' | 'confessed' | 'mood'>,
  lockAt: number
): WitnessStatusBadge {
  if (npc.confessed) {
    return {
      kind: 'confessed',
      label: 'Confessed',
      className: 'confess-seal',
    };
  }
  const isLockedSilent = npc.guard >= lockAt && !npc.confessed;
  if (isLockedSilent) {
    return {
      kind: 'locked-silent',
      label: 'Silent',
      className: 'mood-tag locked-silent',
      title:
        'Composure locked — witness refuses direct questioning until another lead shakes their footing',
    };
  }
  return {
    kind: 'mood',
    label: MOOD_LABELS[npc.mood],
    className: `mood-tag ${npc.mood}`,
  };
}

function readTourDone(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(TOUR_DONE_KEY) === '1';
  } catch {
    return false;
  }
}

function markTourDone() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(TOUR_DONE_KEY, '1');
  } catch {
    // Ignore storage restriction in private browsing
  }
}

export const App: React.FC = () => {
  const [initData, setInitData] = useState<InitResponse | null>(null);
  const [webViewMode, setWebViewMode] = useState<ClientWebViewMode>(() =>
    getInitialWebViewModeSync()
  );
  const [selectedCaseId, setSelectedCaseId] = useState<string>('ides-of-march');
  const [state, setState] = useState<GameState>(() =>
    createInitialGameState(getCaseById('ides-of-march'), { initialPhase: 'splash' })
  );
  const [musicMuted, setMusicMuted] = useState(false);
  const [voiceSnap, setVoiceSnap] = useState(() => voiceEngine.getSnapshot());
  const [sourcesCaseId, setSourcesCaseId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [mobileReaderCollapsed, setMobileReaderCollapsed] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<string>(
    () => getCaseById('ides-of-march').npcs[0].id
  );
  const [hintSeen, setHintSeen] = useState(false);
  const [stuckHintState, setStuckHintState] = useState<{
    ruleId: string;
    stage: 1 | 2;
  } | null>(null);
  const [openMeterTip, setOpenMeterTip] = useState<string | null>(null);
  const [flipIds, setFlipIds] = useState<string[]>([]);
  const [crosstalk, setCrosstalk] = useState<(CrosstalkEvent & { seq: number }) | null>(null);
  const [candleFx, setCandleFx] = useState<(CandleBurnFxState & { seq: number }) | null>(null);
  const [stickyTopbarHeight, setStickyTopbarHeight] = useState(0);
  const [postingComment, setPostingComment] = useState(false);
  const [commentPosted, setCommentPosted] = useState(false);
  const [commentNotice, setCommentNotice] = useState<string | null>(null);
  const [submittingVerdict, setSubmittingVerdict] = useState(false);

  const topbarRef = useRef<HTMLElement | null>(null);
  const candleFxTimerRef = useRef<number | null>(null);
  const candleFxSeqRef = useRef(0);
  const pendingCandleFxRef = useRef<CandleBurnFxState | null>(null);
  const crosstalkTimerRef = useRef<number | null>(null);
  const saveProgressRef = useRef<(nextState: GameState) => void>(() => {});

  const triggerCandleFx = useCallback((fx: CandleBurnFxState) => {
    candleFxSeqRef.current += 1;
    const seq = candleFxSeqRef.current;
    setCandleFx({ ...fx, seq });
    if (candleFxTimerRef.current !== null) clearTimeout(candleFxTimerRef.current);
    candleFxTimerRef.current = window.setTimeout(() => setCandleFx(null), fx.durationMs);
  }, []);

  const clearCandleFx = useCallback(() => {
    pendingCandleFxRef.current = null;
    if (candleFxTimerRef.current !== null) clearTimeout(candleFxTimerRef.current);
    setCandleFx(null);
  }, []);

  // Subscribe to voice playback snapshot
  useEffect(() => {
    const unsub = voiceEngine.subscribe(setVoiceSnap);
    return () => {
      unsub();
      voiceEngine.stop();
      soundEngine.stopBgm();
      if (candleFxTimerRef.current !== null) clearTimeout(candleFxTimerRef.current);
      if (crosstalkTimerRef.current !== null) clearTimeout(crosstalkTimerRef.current);
    };
  }, []);

  // Hydrate daily challenge + Devvit WebView mode + saved session on mount
  useEffect(() => {
    let alive = true;
    void (async () => {
      const data = await fetchInitData();
      const mode = await detectWebViewMode();
      if (!alive) return;

      setWebViewMode(mode);
      const launchIntent = mode === 'expanded' ? consumePendingLaunchIntent() : null;
      const plan = resolveInitialMountPlan(data, mode, launchIntent);

      setInitData({ ...data, savedSession: plan.activeSavedSession });
      setCommentPosted(Boolean(data.todaySubmission?.commentPosted));
      setSelectedCaseId(plan.selectedCaseId);
      setMobileTab(plan.initialMobileTab);
      setState(plan.state);

      if (plan.shouldPersist && plan.state.phase !== 'splash') {
        const snapshot = serializeSessionSnapshot(plan.state, data.dayId);
        setInitData((prev) => syncInitDataSavedSession(prev, plan.state, snapshot));
        void persistSessionState({ dayId: data.dayId, snapshot });
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Subscribe to live Devvit WebView presentation transitions (inline <-> expanded)
  useEffect(() => {
    const unsubscribe = subscribeWebViewMode((nextMode) => {
      setWebViewMode(nextMode);
      if (nextMode === 'inline') {
        voiceEngine.stop();
        soundEngine.stopBgm();
        setNotesOpen(false);
        setTourOpen(false);
        setSettingsOpen(false);
        setSourcesCaseId(null);
        setState((prev) => {
          if (prev.phase === 'splash') return prev;
          if (
            prev.phase === 'briefing' ||
            prev.phase === 'playing' ||
            prev.phase === 'verdict'
          ) {
            saveProgressRef.current(prev);
          }
          return { ...prev, phase: 'splash', cutscene: null };
        });
      }
    });
    return unsubscribe;
  }, []);

  // Close meter tooltips on outside click
  useEffect(() => {
    if (!openMeterTip) return;
    const onDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement | null)?.closest?.('.meter-help-wrap')) {
        setOpenMeterTip(null);
      }
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [openMeterTip]);

  // Measure sticky topbar height live so notes ledger, mobile tabs, watch banner, and tour align cleanly
  useEffect(() => {
    const isInGame = ['briefing', 'playing', 'verdict', 'ended'].includes(state.phase);
    if (!isInGame) {
      setStickyTopbarHeight(0);
      return;
    }
    const el = topbarRef.current;
    if (!el) return;
    const syncHeight = () => {
      const h = Math.ceil(el.getBoundingClientRect().height);
      if (h > 0) setStickyTopbarHeight(h);
    };
    syncHeight();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncHeight);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', syncHeight);
    return () => window.removeEventListener('resize', syncHeight);
  }, [state.phase, state.caseDef.id]);

  // Persist session progress whenever gameplay changes and keep in-memory savedSession fresh
  const activeDayId = initData?.dayId ?? null;
  const saveProgress = useCallback(
    (nextState: GameState) => {
      if (!activeDayId || nextState.phase === 'splash') return;
      const snapshot = serializeSessionSnapshot(nextState, activeDayId);
      setInitData((prev) => syncInitDataSavedSession(prev, nextState, snapshot));
      void persistSessionState({ dayId: activeDayId, snapshot });
    },
    [activeDayId]
  );
  saveProgressRef.current = saveProgress;

  const closeSourcesModal = useCallback(() => {
    setSourcesCaseId(null);
  }, []);

  // Manage BGM cues & phase transitions
  useEffect(() => {
    window.scrollTo({ top: 0 });
    const theme = state.caseDef.bgmTheme;
    const cid = state.caseDef.id;
    if (!musicMuted) {
      if (state.phase === 'opening') {
        soundEngine.playCue('opening', theme, cid);
      } else if (
        state.phase === 'briefing' ||
        state.phase === 'playing' ||
        state.phase === 'verdict'
      ) {
        soundEngine.playCue('play', theme, cid);
      } else if (state.phase === 'ended') {
        soundEngine.playCue('ending', theme, cid);
      }
    }
    if (
      state.phase === 'playing' &&
      state.turn === 0 &&
      shouldAutoOpenTour(state.caseDef.id, readTourDone())
    ) {
      setTourOpen(true);
    }
    if (state.phase !== 'playing') {
      setTourOpen(false);
    }
    if (state.phase === 'splash' || state.phase === 'briefing' || state.phase === 'verdict') {
      voiceEngine.stop();
    }
  }, [state.phase, state.turn, state.caseDef.id, state.caseDef.bgmTheme, musicMuted]);

  const toggleMusic = () => {
    setMusicMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  };

  const toggleVoice = () => {
    voiceEngine.setEnabled(!voiceSnap.enabled);
  };

  const dailyAssignment = useMemo<DailyTrialAssignment>(() => {
    if (initData) {
      return {
        dayId: initData.dayId,
        nightNumber: initData.nightNumber,
        caseId: initData.dailyCaseId,
        masterVariant: initData.masterVariant,
      };
    }
    return resolveDailyTrial(getUtcDayId());
  }, [initData]);

  const dailyCase = useMemo(
    () => getCaseById(dailyAssignment.caseId),
    [dailyAssignment.caseId]
  );
  const recommended = useMemo(
    () => resolveRecommendedCase(initData?.profile.solvedCaseIds ?? [], dailyAssignment),
    [initData?.profile.solvedCaseIds, dailyAssignment]
  );
  const selectedCase = useMemo(() => getCaseById(selectedCaseId), [selectedCaseId]);

  const handleSelectShelfCase = (caseId: string) => {
    const c = getCaseById(caseId);
    setSelectedCaseId(c.id);
    setMobileTab(c.npcs[0].id);
  };

  const startDossier = async (
    event: React.MouseEvent<HTMLElement> | null,
    caseId: string,
    restart = false
  ) => {
    soundEngine.unlock();
    voiceEngine.unlock();
    soundEngine.playPageTurn();

    const outcome = await executeDossierLaunch({
      caseId,
      restart,
      nativeEvent: event?.nativeEvent ?? null,
      currentMode: webViewMode,
      initData,
    });

    const caseDef = outcome.nextState.caseDef;
    setWebViewMode(outcome.nextMode);
    setSelectedCaseId(caseDef.id);
    setMobileTab(caseDef.npcs[0].id);
    setHintSeen(false);
    setStuckHintState(null);
    clearCandleFx();
    setCrosstalk(null);

    if (!musicMuted) soundEngine.playCue(outcome.bgmCue, caseDef.bgmTheme, caseDef.id);
    setState(outcome.nextState);
    if (outcome.shouldPersist) {
      saveProgress(outcome.nextState);
    }
  };

  const openChronicleShelf = async (
    event: React.MouseEvent<HTMLButtonElement> | null,
    caseId?: string
  ) => {
    soundEngine.unlock();
    voiceEngine.unlock();
    soundEngine.playPageTurn();

    const outcome = await executeShelfExpand({
      caseId,
      nativeEvent: event?.nativeEvent ?? null,
    });
    setWebViewMode(outcome.nextMode);
    if (caseId) {
      const c = getCaseById(caseId);
      setSelectedCaseId(c.id);
      setMobileTab(c.npcs[0].id);
    }
    setState((prev) => (prev.phase === 'splash' ? prev : { ...prev, phase: 'splash', cutscene: null }));
  };

  const finishOpening = useCallback(() => {
    setState((prev) => {
      if (prev.phase !== 'opening') return prev;
      const next: GameState = { ...prev, phase: 'briefing' };
      saveProgress(next);
      return next;
    });
  }, [saveProgress]);

  const enterPlayingPhase = () => {
    soundEngine.unlock();
    voiceEngine.unlock();
    soundEngine.playPageTurn();
    setState((prev) => {
      const next: GameState = { ...prev, phase: 'playing', cutscene: null };
      saveProgress(next);
      return next;
    });
  };

  const goHome = () => {
    voiceEngine.stop();
    soundEngine.stopBgm();
    clearPendingLaunchIntent();
    if (state.phase === 'briefing' || state.phase === 'playing' || state.phase === 'verdict') {
      saveProgress(state);
    } else if (state.phase === 'ended') {
      setInitData((prev) => (prev ? { ...prev, savedSession: null } : prev));
    }
    setNotesOpen(false);
    setTourOpen(false);
    setSettingsOpen(false);
    setSourcesCaseId(null);
    setStuckHintState(null);
    clearCandleFx();
    setCrosstalk(null);
    setState((prev) => ({ ...prev, phase: 'splash', cutscene: null }));
  };

  const handleRestartCase = () => {
    voiceEngine.stop();
    const caseDef = state.caseDef;
    setMobileTab(caseDef.npcs[0].id);
    setHintSeen(false);
    setStuckHintState(null);
    clearCandleFx();
    setCrosstalk(null);
    setCommentNotice(null);
    const fresh = createInitialGameState(caseDef, {
      masterVariant: caseDef.id === initData?.dailyCaseId ? initData.masterVariant : false,
      initialPhase: 'playing',
    });
    setState(fresh);
    saveProgress(fresh);
  };

  // --- Voice playback helpers for Testimony Slips & Sealed Relics (Nodes 2 & 3) ---
  const speakSlip = useCallback(
    (slip: TestimonySlip, targetState: GameState = state) => {
      if (slip.locked) return;
      const idKey = resolveSlipVoiceKey(targetState, slip);
      if (!idKey) return;
      const npc = targetState.npcs.find((n) => n.id === slip.npcId);
      voiceEngine.unlock();
      void voiceEngine.speak({
        id: `slip-${slip.id}-v${slip.version}`,
        idKey,
        npcId: slip.npcId,
        text: slip.currentText,
        mood: npc?.mood,
      });
    },
    [state]
  );

  const speakEvidence = useCallback(
    (evId: string, targetState: GameState = state) => {
      const ev = targetState.caseDef.evidences.find((e) => e.id === evId);
      if (!ev) return;
      const idKey = resolveEvidenceVoiceKey(targetState.caseDef.id, ev.id);
      voiceEngine.unlock();
      void voiceEngine.speak({
        id: `ev-${ev.id}`,
        idKey,
        npcId: 'narrator',
        text: `${ev.title}. ${ev.detail}`,
      });
    },
    [state]
  );

  const speakCardById = useCallback(
    (id: string, targetState: GameState = state) => {
      const slip = targetState.slips.find((s) => s.id === id);
      if (slip && !slip.locked) {
        speakSlip(slip, targetState);
        return;
      }
      speakEvidence(id, targetState);
    },
    [state, speakSlip, speakEvidence]
  );

  const handlePickCard = (id: string, locked?: boolean, silentVoice = false) => {
    setMobileReaderCollapsed(false);
    setState((s) => ({ ...s, focusedCardId: id }));
    if (locked) {
      soundEngine.playWaxSeal();
      return;
    }
    const alreadySelected = state.selectedIds.includes(id);
    soundEngine.unlock();
    voiceEngine.unlock();
    soundEngine.playQuill();
    if (!silentVoice && !alreadySelected) {
      speakCardById(id);
    }
    setState((prev) => {
      if (prev.selectedIds.includes(id)) {
        return { ...prev, selectedIds: prev.selectedIds.filter((x) => x !== id) };
      }
      const nextIds =
        prev.selectedIds.length >= 2 ? [prev.selectedIds[1], id] : [...prev.selectedIds, id];
      return { ...prev, selectedIds: nextIds };
    });
  };

  const handleCloseTour = (applyStarterDemo: boolean) => {
    if (isOnboardingAvailable(state.caseDef.id)) {
      markTourDone();
    }
    setTourOpen(false);
    setMobileTab(state.caseDef.npcs[0].id);
    if (applyStarterDemo && isOnboardingAvailable(state.caseDef.id) && state.caseDef.starterPair) {
      const pair = state.caseDef.starterPair;
      voiceEngine.unlock();
      soundEngine.playQuill();
      setHintSeen(true);
      setState((prev) => ({
        ...prev,
        selectedIds: [pair[0], pair[1]],
        focusedCardId: pair[1],
      }));
      speakCardById(pair[1]);
    }
  };

  const handleConfront = () => {
    if (state.selectedIds.length !== 2 || state.candles <= 0) return;
    soundEngine.unlock();
    voiceEngine.unlock();
    const [a, b] = state.selectedIds;
    const before = state;
    const proposal = buildDeterministicProposal(before, a, b);
    const next = applyClash(before, a, b, proposal);
    const cut = next.cutscene;
    const hit = cut?.outcome === 'hit' || cut?.outcome === 'bluff';

    soundEngine.playGavel(hit);

    const burnFx = buildCandleBurnFx({
      beforeCandles: before.candles,
      afterCandles: next.candles,
      maxCandles: before.maxCandles,
      tier: before.caseDef.difficultyTier,
      outcome: cut?.outcome,
      piercedBluff: Boolean(cut?.piercedBluff),
    });
    if (burnFx) {
      // Defer taper snuff, spark scatter, smoke wisps, and tray shock until the cutscene closes
      if (next.cutscene) {
        pendingCandleFxRef.current = burnFx;
      } else {
        triggerCandleFx(burnFx);
      }
      const burnCost = burnFx.cost;
      const isFree = burnFx.kind === 'free';
      setTimeout(() => soundEngine.playCandleBurn(burnCost, next.candles, isFree), 160);
    }

    if (cut?.unlockedSecretNpcId || cut?.confessedNpcId) {
      setTimeout(() => soundEngine.playUnlock(), 420);
    }

    const ct = buildCrosstalk(next, cut);
    if (ct) {
      setCrosstalk((prev) => ({ ...ct, seq: (prev?.seq ?? 0) + 1 }));
      setTimeout(() => soundEngine.playInterject(ct.tone), 300);
      if (crosstalkTimerRef.current !== null) clearTimeout(crosstalkTimerRef.current);
      crosstalkTimerRef.current = window.setTimeout(() => setCrosstalk(null), 9000);
    } else {
      setCrosstalk(null);
    }

    const changed = next.slips
      .filter((s, i) => s.version !== before.slips[i].version)
      .map((s) => s.id);
    setFlipIds(changed);
    setHintSeen(true);
    setStuckHintState(null);
    setState(next);
    saveProgress(next);
  };

  const handleCloseCutscene = () => {
    voiceEngine.stop();
    const pendingFx = pendingCandleFxRef.current;
    pendingCandleFxRef.current = null;
    const willStayPlaying = state.candles > 0;
    setState((prev) => {
      const next: GameState = {
        ...prev,
        cutscene: null,
        phase: prev.candles <= 0 ? 'verdict' : prev.phase,
      };
      saveProgress(next);
      return next;
    });
    if (pendingFx && willStayPlaying) {
      triggerCandleFx(pendingFx);
    }
    setTimeout(() => setFlipIds([]), 900);
  };

  const handleSealVerdict = async (choices: Record<string, string>) => {
    if (submittingVerdict) return;
    setSubmittingVerdict(true);
    soundEngine.unlock();
    voiceEngine.unlock();
    soundEngine.playWaxSeal();

    const ended = resolveVerdict(state, choices);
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
          verdictChoices: choices,
        });
        setInitData((prev) =>
          prev
            ? {
                ...prev,
                profile: resp.profile,
                stats: resp.stats,
                leaderboard: resp.leaderboard,
                todaySubmission: resp.submission,
                savedSession: null,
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
      if (res.ok) setCommentPosted(true);
      setCommentNotice(res.message);
    } finally {
      setPostingComment(false);
    }
  };

  // --- Reader entries (selected cards + focused hover/tap preview) ---
  type ReaderEntry =
    | {
        id: string;
        label: string;
        speakerIdentity: string;
        speechId: string;
        idKey: string | null;
        locked: boolean;
        slip: TestimonySlip;
        ev?: undefined;
      }
    | {
        id: string;
        label: string;
        speakerIdentity: string;
        speechId: string;
        idKey: string;
        locked: false;
        ev: GameState['caseDef']['evidences'][number];
        slip?: undefined;
      };

  const resolveReaderEntry = useCallback(
    (id: string): ReaderEntry | null => {
      const slip = state.slips.find((s) => s.id === id);
      if (slip) {
        const witness = state.npcs.find((n) => n.id === slip.npcId);
        return {
          id: slip.id,
          label: getCardLabel(state, id),
          speakerIdentity: witness ? `${witness.name} · ${witness.title}` : 'Sworn Witness',
          speechId: `slip-${slip.id}-v${slip.version}`,
          idKey: resolveSlipVoiceKey(state, slip),
          locked: Boolean(slip.locked),
          slip,
        };
      }
      const ev = state.caseDef.evidences.find((e) => e.id === id);
      if (ev) {
        return {
          id: ev.id,
          label: `Relic · ${ev.title}`,
          speakerIdentity: 'Sealed Physical Exhibit',
          speechId: `ev-${ev.id}`,
          idKey: resolveEvidenceVoiceKey(state.caseDef.id, ev.id),
          locked: false,
          ev,
        };
      }
      return null;
    },
    [state]
  );

  const readerEntries = useMemo(() => {
    if (state.selectedIds.length >= 2) {
      return state.selectedIds
        .slice(-2)
        .map((id) => resolveReaderEntry(id))
        .filter((x): x is ReaderEntry => x !== null);
    }
    if (state.selectedIds.length === 1) {
      const ids = [state.selectedIds[0]];
      if (state.focusedCardId && state.focusedCardId !== state.selectedIds[0]) {
        ids.push(state.focusedCardId);
      }
      return ids
        .map((id) => resolveReaderEntry(id))
        .filter((x): x is ReaderEntry => x !== null);
    }
    if (state.focusedCardId) {
      const one = resolveReaderEntry(state.focusedCardId);
      return one ? [one] : [];
    }
    return [];
  }, [state.selectedIds, state.focusedCardId, resolveReaderEntry]);

  const activeHint = useMemo(() => getChroniclerHint(state), [state]);
  const tierRules = getRulesForTier(state.caseDef.difficultyTier);
  const diffMeta = getDifficultyMeta(state.caseDef.difficultyTier);
  const watchInfo = getWatchInfo(state.candles, state.maxCandles, state.caseDef.difficultyTier);
  const candleUrgency = getCandleUrgencyMeta(state.candles, state.maxCandles);
  const stageUrgency = state.phase === 'playing' ? candleUrgency.level : 'calm';
  const lowCandleUrgent =
    state.phase === 'playing' && candleUrgency.level === 'critical' && state.candles > 0;
  const showBriefingRules = shouldShowBriefingRules(state.caseDef.id);
  const provenCount = state.caseDef.facts.filter((f) => factStatus(state, f.id) === 'proven').length;
  const preview =
    state.selectedIds.length === 2
      ? previewClash(state, state.selectedIds[0], state.selectedIds[1])
      : null;
  const confrontMeta = resolveConfrontActionMeta(state, preview, tierRules);
  const inGame = ['briefing', 'playing', 'verdict', 'ended'].includes(state.phase);
  const glossary = state.caseDef.glossary;
  const backdropUrl = getCaseCoverArt(state.caseDef.id);
  const categoryLabel =
    CASE_CATEGORIES.find((c) => c.id === state.caseDef.category)?.label ?? 'Chronicle';

  const renderMeters = (n: WitnessState) => {
    const crackKey = `${n.id}:crack`;
    const guardKey = `${n.id}:guard`;
    const crackTip = `How badly testimony has fractured. Reaching ${tierRules.confessAt} breaks composure into full confession.`;
    const guardTip = tierRules.allowBluff
      ? `Witness composure. False probes raise it; at ${tierRules.lockAt} they refuse to answer. High composure also lets seasoned witnesses deflect with smooth excuses; dropping to ${tierRules.secretUnlockAt} forces them to yield a sealed deposition.`
      : `Witness composure. False probes raise it slightly; at ${tierRules.lockAt} they refuse to answer. Counter-accusations drop composure sharply; at ${tierRules.secretUnlockAt} or below they yield a sealed deposition.`;

    return (
      <div className="meters">
        <div className="meter">
          <span className={`meter-help-wrap ${openMeterTip === crackKey ? 'open' : ''}`}>
            <span>Cracks</span>
            <button
              type="button"
              className="meter-q"
              aria-label="Cracks explanation"
              aria-expanded={openMeterTip === crackKey}
              title={`Cracks: ${crackTip}`}
              onClick={(e) => {
                e.stopPropagation();
                setOpenMeterTip((cur) => (cur === crackKey ? null : crackKey));
              }}
            >
              ?
            </button>
            <div className="meter-pop" role="tooltip">
              <b>Cracks</b>
              <span>{crackTip}</span>
            </div>
          </span>
          <div className="bar crack">
            <i style={{ width: `${n.crack}%` }} />
            <b style={{ left: `${tierRules.confessAt}%` }} />
          </div>
          <em>{n.crack}</em>
        </div>
        <div className="meter">
          <span className={`meter-help-wrap ${openMeterTip === guardKey ? 'open' : ''}`}>
            <span>Guard</span>
            <button
              type="button"
              className="meter-q"
              aria-label="Composure explanation"
              aria-expanded={openMeterTip === guardKey}
              title={`Guard: ${guardTip}`}
              onClick={(e) => {
                e.stopPropagation();
                setOpenMeterTip((cur) => (cur === guardKey ? null : guardKey));
              }}
            >
              ?
            </button>
            <div className="meter-pop" role="tooltip">
              <b>Composure (Guard)</b>
              <span>{guardTip}</span>
            </div>
          </span>
          <div className="bar guard">
            <i style={{ width: `${n.guard}%` }} />
            <b style={{ left: `${tierRules.lockAt}%` }} />
          </div>
          <em>{n.guard}</em>
        </div>
      </div>
    );
  };

  const renderWitnessSeat = (n: WitnessState, idx: number, mobileOnlyClass = '') => {
    const isActiveSpeaker = state.log.at(-1)?.speakerNpcId === n.id;
    const statusBadge = resolveWitnessStatusBadge(n, tierRules.lockAt);
    return (
      <div
        key={n.id}
        className={`npc witness-seat mood-${n.mood} ${isActiveSpeaker ? 'active' : ''} ${
          n.confessed ? 'confessed' : ''
        } ${mobileOnlyClass}`}
        data-tour={idx === 0 ? 'npc-status' : undefined}
      >
        <div className="witness-seat-top">
          <Portrait
            caseId={state.caseDef.id}
            witnessId={n.id}
            mood={n.mood}
            name={n.name}
            size="md"
          />
          <div className="npc-info">
            <div className="npc-name">
              <strong>{n.name}</strong>
            </div>
            <div className="npc-meta-row">
              <div className="npc-title">{n.title}</div>
              <span className={statusBadge.className} title={statusBadge.title}>
                {statusBadge.label}
              </span>
            </div>
            {renderMeters(n)}
          </div>
        </div>
        {crosstalk && crosstalk.npcId === n.id && !state.cutscene && (
          <div key={crosstalk.seq} className={`npc-interject-bubble tone-${crosstalk.tone}`}>
            “{crosstalk.line}”
          </div>
        )}
      </div>
    );
  };

  const renderSlipCard = (slip: TestimonySlip) => {
    const slot = state.caseDef.timeSlots[slip.timeIndex];
    const sel = state.selectedIds.includes(slip.id);
    const speechId = `slip-${slip.id}-v${slip.version}`;
    const activeVoice = voiceSnap.speakingId === speechId;
    const idKey = resolveSlipVoiceKey(state, slip);
    const hasVoice = Boolean(
      !slip.locked &&
        idKey &&
        voiceEngine.resolveStaticUrl({
          idKey,
          npcId: slip.npcId,
          text: slip.currentText,
        })
    );
    const isRevisedTrue = slip.version > 1 && !slip.bluffed && !slip.locked;

    return (
      <div
        key={slip.id}
        role="button"
        tabIndex={0}
        aria-pressed={sel}
        className={`slip ${sel ? 'sel' : ''} ${isRevisedTrue ? 'revised' : ''} ${
          slip.bluffed ? 'bluffed' : ''
        } ${slip.locked ? 'locked' : ''} ${flipIds.includes(slip.id) ? 'flip' : ''} ${
          activeVoice ? 'speaking' : ''
        }`}
        onClick={() => handlePickCard(slip.id, slip.locked)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handlePickCard(slip.id, slip.locked);
          }
        }}
        onMouseEnter={() => setState((s) => ({ ...s, focusedCardId: slip.id }))}
        onFocus={() => setState((s) => ({ ...s, focusedCardId: slip.id }))}
      >
        <div className="slip-shade" />
        <div className="slip-top">
          <span className="slip-time">{slot?.label}</span>
          <div className="slip-top-right">
            {slip.locked ? (
              <span className="slip-lock-pill">Wax-Sealed</span>
            ) : isRevisedTrue ? (
              <span className="slip-rev-pill">v{slip.version}</span>
            ) : slip.bluffed ? (
              <span className="slip-bluff-pill">Amended</span>
            ) : (
              <span className="slip-loc">{slip.location}</span>
            )}
            {voiceSnap.enabled && hasVoice && (
              <button
                type="button"
                className={`slip-voice-btn ${activeVoice ? 'on' : ''}`}
                title={activeVoice ? 'Stop voice' : 'Listen to sworn statement'}
                aria-label={activeVoice ? 'Stop voice' : 'Listen to sworn statement'}
                onClick={(e) => {
                  e.stopPropagation();
                  if (activeVoice) voiceEngine.stop();
                  else speakSlip(slip);
                }}
              >
                <span className="voice-wave" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </button>
            )}
          </div>
        </div>
        <div className="slip-body">
          {slip.history.length > 0 && <s>{slip.history[slip.history.length - 1]}</s>}
          <strong>{slip.summary}</strong>
        </div>
        {sel && <span className="slip-badge">{state.selectedIds.indexOf(slip.id) + 1}</span>}
      </div>
    );
  };

  const notesPanel = (
    <aside className={`notes ${notesOpen ? 'open' : ''}`} data-tour="notes">
      <header>
        <h3>Chronicler’s Ledger</h3>
        <span>
          Verified {provenCount}/{state.caseDef.facts.length}
        </span>
        <button
          type="button"
          className="btn-ghost sm mobile-only"
          onClick={() => setNotesOpen(false)}
        >
          Close
        </button>
      </header>
      <ol className="facts">
        {state.caseDef.facts.map((f, i) => {
          const st = factStatus(state, f.id);
          const versions = f.versions.filter((v) => state.unlockedVersionIds.includes(v.id));
          return (
            <li key={f.id} className={`fact st-${st}`}>
              <div className="fact-q">
                <span>{ROMAN_NUM[i] ?? String(i + 1)}</span>
                {f.question}
              </div>
              <ul>
                {versions.map((v) => (
                  <li key={v.id} className={v.isTruth ? 'truth' : ''}>
                    {v.isTruth ? '✔ ' : '· '}
                    {v.text}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
      {state.notes.length > 0 && (
        <div className="clues">
          <h4>Margin Notes</h4>
          <ul>
            {state.notes
              .slice()
              .reverse()
              .map((n, i) => (
                <li key={i}>{n}</li>
              ))}
          </ul>
        </div>
      )}
    </aside>
  );

  const hintStage =
    activeHint && stuckHintState?.ruleId === activeHint.ruleId ? stuckHintState.stage : 0;

  const splashSurface = resolveSplashSurface(state.phase, webViewMode);
  const inlineResumableSession =
    initData?.savedSession &&
    initData.savedSession.phase !== 'splash' &&
    initData.savedSession.phase !== 'ended'
      ? initData.savedSession
      : null;
  const inlineFeaturedCase = useMemo(
    () => getCaseById(inlineResumableSession ? inlineResumableSession.caseId : recommended.caseId),
    [inlineResumableSession, recommended.caseId]
  );
  const inlineNightNumber = useMemo(() => {
    const match = SEASON_ONE_CATALOG.find((entry) => entry.id === inlineFeaturedCase.id);
    return match?.nightNumber ?? recommended.nightNumber;
  }, [inlineFeaturedCase.id, recommended.nightNumber]);
  const inlineTotalPlays = initData?.stats.totalPlays ?? 0;
  const inlineTruthPct =
    inlineTotalPlays > 0
      ? Math.round(((initData?.stats.endings.truth ?? 0) / inlineTotalPlays) * 100)
      : 0;

  return (
    <div
      className={`app phase-${state.phase} webview-${webViewMode} ${
        lowCandleUrgent ? 'low-candle' : ''
      } ${state.phase === 'playing' ? `candle-urgency-${stageUrgency}` : ''}`}
      style={
        inGame && stickyTopbarHeight > 0
          ? ({ '--sticky-topbar-h': `${stickyTopbarHeight}px` } as React.CSSProperties)
          : undefined
      }
    >
      {inGame && backdropUrl && (
        <div
          className="app-backdrop"
          style={{ backgroundImage: `url(${backdropUrl})` }}
          aria-hidden="true"
        />
      )}
      {inGame && <WeatherOverlay theme={state.caseDef.weatherTheme} />}
      {state.phase === 'playing' && stageUrgency !== 'calm' && state.candles > 0 && (
        <div className="stage-candle-vignette" aria-hidden="true" />
      )}

      {/* DEVVIT INLINE (<= 512px) ZERO-SCROLL SPLASH CARD */}
      {splashSurface === 'inline' && (
        <InlineSplashCard
          featuredCase={inlineFeaturedCase}
          nightNumber={inlineNightNumber}
          subredditName={initData?.subredditName ?? 'DecameronDaily'}
          hasResume={hasResumableSessionForCase(initData?.savedSession, inlineFeaturedCase.id)}
          isDailyMatch={inlineFeaturedCase.id === dailyCase.id}
          totalPlays={inlineTotalPlays}
          truthPct={inlineTruthPct}
          onOpenFeatured={(e) => void startDossier(e, inlineFeaturedCase.id, false)}
          onBrowseAll={(e) => void openChronicleShelf(e, inlineFeaturedCase.id)}
        />
      )}

      {/* FULL 10-DOSSIER HOME COVER SHELF (STANDALONE & EXPANDED) */}
      {splashSurface === 'home' && (
        <HomeCover
          selectedCase={selectedCase}
          dailyCase={dailyCase}
          recommended={recommended}
          initData={initData}
          onSelectCase={handleSelectShelfCase}
          onBeginRecommended={(e, restart) =>
            void startDossier(e, recommended.caseId, Boolean(restart))
          }
          onBeginDaily={(e, restart) => void startDossier(e, dailyCase.id, Boolean(restart))}
          onStartCase={(e, cid, restart) => void startDossier(e, cid, Boolean(restart))}
          onOpenSources={(cid) => setSourcesCaseId(cid)}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {/* OPENING CINEMATIC (3 SHOTS + AUTO NARRATION) */}
      {state.phase === 'opening' && (
        <OpeningCinematic caseDef={state.caseDef} onDone={finishOpening} />
      )}

      {/* IN-GAME TOPBAR (STICKY) */}
      {inGame && (
        <header
          ref={topbarRef}
          className={`topbar ${state.phase === 'playing' ? 'topbar-sticky' : ''}`}
          data-sticky="true"
        >
          <div className="brand" aria-label="Decameron">
            <WaxSealCrest size={34} />
            <span className="brand-name">
              DECAMERON
              <em>
                {categoryLabel} · {state.caseDef.title} ({state.caseDef.eraLine})
              </em>
            </span>
          </div>

          {state.phase === 'playing' && (
            <WaxTapersBar
              candles={state.candles}
              maxCandles={state.maxCandles}
              watchInfo={watchInfo}
              urgency={candleUrgency}
              missCandleCost={tierRules.missCandleCost}
              fx={candleFx}
              masterVariant={state.masterVariant}
            />
          )}

          <div className="top-tools">
            <button
              type="button"
              className="btn-ghost sm"
              onClick={() => setSourcesCaseId(state.caseDef.id)}
            >
              Sources
            </button>
            {state.phase === 'playing' && (
              <button
                type="button"
                className="btn-ghost sm mobile-only"
                data-tour="notes-toggle"
                onClick={() => setNotesOpen(true)}
                title="Open Chronicler's Ledger"
              >
                Ledger {provenCount}/{state.caseDef.facts.length}
              </button>
            )}
            <button
              type="button"
              className="btn-ghost sm settings-trigger-btn"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open Chamber Settings"
              title="Chamber Settings"
            >
              <span aria-hidden="true">⚙</span>
              <span className="pc-label">Settings</span>
            </button>
            {state.phase === 'playing' && (
              <button
                type="button"
                className={`btn-ghost sm ${
                  provenCount === state.caseDef.facts.length || state.candles === 0
                    ? 'active-tool dock-verdict-ready'
                    : ''
                }`}
                onClick={() => {
                  voiceEngine.stop();
                  soundEngine.playPageTurn();
                  setState((s) => {
                    const next: GameState = { ...s, phase: 'verdict', cutscene: null };
                    saveProgress(next);
                    return next;
                  });
                }}
              >
                Draft Verdict
              </button>
            )}
          </div>
        </header>
      )}

      {state.phase === 'playing' && candleFx?.milestone && (
        <div
          key={`wm-${candleFx.seq}`}
          className={`watch-banner ${watchInfo.urgent ? 'urgent' : ''}`}
          role="status"
        >
          <span>{watchInfo.label}</span>
          <strong>{candleFx.milestone}</strong>
        </div>
      )}

      {/* CASE BRIEFING */}
      {state.phase === 'briefing' && (
        <section className="briefing">
          <div className="briefing-meta-row">
            <div className="briefing-role">
              Your Office · {state.caseDef.chroniclerRole}
            </div>
            <span className={`briefing-tier-badge tier-${diffMeta.tier}`} title={diffMeta.desc}>
              {diffMeta.shortLabel} · {diffMeta.title}
            </span>
          </div>
          <h2>{state.caseDef.mission}</h2>
          {state.caseDef.briefingSummary && (
            <div className="briefing-summary-wrap">
              <p className="briefing-summary">{state.caseDef.briefingSummary}</p>
            </div>
          )}

          <div className="briefing-section-title">Sworn Witnesses at the Bench</div>
          <div className="briefing-cast">
            {state.npcs.map((n) => (
              <div className="cast" key={n.id}>
                <Portrait
                  caseId={state.caseDef.id}
                  witnessId={n.id}
                  mood="calm"
                  name={n.name}
                  size="md"
                  preloadAllMoods={false}
                />
                <div className="cast-meta">
                  <strong>{n.name}</strong>
                  <span>{n.title}</span>
                  <p>{n.shortDesc}</p>
                </div>
              </div>
            ))}
          </div>

          {state.caseDef.relatedFigures && state.caseDef.relatedFigures.length > 0 && (
            <>
              <div className="briefing-section-title">Key Historical Figures</div>
              <div className={`briefing-related count-${state.caseDef.relatedFigures.length}`}>
                {state.caseDef.relatedFigures.map((fig) => {
                  const figArt = getRelatedFigureArt(state.caseDef.id, fig.id);
                  return (
                    <div className="rel-card" key={fig.id}>
                      {figArt && (
                        <div className="rel-avatar">
                          <img src={figArt} alt={fig.name} draggable={false} loading="eager" />
                        </div>
                      )}
                      <div className="rel-meta">
                        <div className="rel-head">
                          <strong>{fig.name}</strong>
                          <em className="rel-tag">{fig.relationTag}</em>
                        </div>
                        <span className="rel-title">{fig.title}</span>
                        <p className="rel-bio">{fig.bio}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {showBriefingRules && (
            <div className="briefing-rules">
              <div>
                <b>Cross-Examination</b>
                Select two contradicting cards (deposition vs. deposition, or deposition vs.
                relic) and press Confront. Caught lies force immediate revision.
              </div>
              <div>
                <b>Wax Tapers</b>
                {tierRules.missCandleCost > 1
                  ? `${state.maxCandles} tapers until dawn. Each confrontation burns 1; unrelated probes burn 2. Piercing a prior excuse burns 0.`
                  : `${state.maxCandles} tapers until dawn. Every confrontation burns 1 taper with no extra penalty on this first vigil.`}
              </div>
              <div>
                <b>Cracks</b>
                Measures fractured testimony. Reaching {tierRules.confessAt} breaks a witness into
                full confession.
              </div>
              <div>
                <b>Composure (Guard)</b>
                Rises on false probes; at {tierRules.lockAt} the witness locks silent. Counter-accusations
                drop composure sharply—at {tierRules.secretUnlockAt} or below they yield a sealed deposition.
              </div>
            </div>
          )}

          <div className="briefing-foot">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setSourcesCaseId(state.caseDef.id)}
            >
              Read Primary Chronicles
            </button>
            <button type="button" className="btn-primary btn-lg" onClick={enterPlayingPhase}>
              Light the Ten Tapers
            </button>
          </div>
        </section>
      )}

      {/* MAIN INTERROGATION HALL */}
      {state.phase === 'playing' && (
        <div className="play">
          <main className="board">
            {/* Night 1 Turn-0 Starter Guide Strip */}
            {!hintSeen &&
              !tourOpen &&
              isOnboardingAvailable(state.caseDef.id) &&
              state.turn === 0 && (
                <div className="hint">
                  <span>
                    {state.caseDef.starterHint ||
                      'Select two contradicting cards below, then press Confront.'}
                  </span>
                  <div className="hint-btns">
                    {state.caseDef.starterPair && (
                      <button
                        type="button"
                        onClick={() => {
                          const pair = state.caseDef.starterPair!;
                          soundEngine.playQuill();
                          voiceEngine.unlock();
                          setHintSeen(true);
                          setState((p) => ({
                            ...p,
                            selectedIds: [pair[0], pair[1]],
                            focusedCardId: pair[1],
                          }));
                          speakCardById(pair[1]);
                        }}
                      >
                        Load First Lead
                      </button>
                    )}
                    <button type="button" onClick={() => setTourOpen(true)}>
                      Guide
                    </button>
                    <button type="button" onClick={() => setHintSeen(true)}>
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

            {/* Two-Stage Chronicler's Hint Strip */}
            {activeHint &&
              !(
                !hintSeen &&
                isOnboardingAvailable(state.caseDef.id) &&
                state.turn === 0
              ) && (
                <div className="hint stuck-hint-bar">
                  <div className="stuck-hint-copy">
                    <span>
                      {hintStage === 0
                        ? activeHint.level === 'two-step'
                          ? 'A senior clerk left a faint margin note beside these depositions.'
                          : 'A subtle margin gloss points toward an unexamined seam.'
                        : activeHint.directionText}
                    </span>
                    {hintStage === 2 && activeHint.exactText && (
                      <strong className="stuck-hint-exact">{activeHint.exactText}</strong>
                    )}
                  </div>
                  <div className="stuck-hint-actions">
                    {hintStage === 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setStuckHintState({ ruleId: activeHint.ruleId, stage: 1 })
                        }
                      >
                        Chronicler’s Hint
                      </button>
                    )}
                    {hintStage === 1 && activeHint.exactText && (
                      <button
                        type="button"
                        onClick={() =>
                          setStuckHintState({ ruleId: activeHint.ruleId, stage: 2 })
                        }
                      >
                        Read Clerk’s Closer Gloss
                      </button>
                    )}
                  </div>
                </div>
              )}

            {/* Mobile 4-Tab Switcher (3 Witnesses + Relics) */}
            <div
              className="mobile-tabs"
              data-tour="mobile-tabs"
              role="tablist"
              aria-label="Switch witness or relics"
            >
              {state.npcs.map((n) => {
                const slots = state.selectedIds
                  .map((id, idx) =>
                    state.slips.some((s) => s.id === id && s.npcId === n.id) ? idx + 1 : 0
                  )
                  .filter(Boolean);
                const changed =
                  n.mood !== 'calm' ||
                  state.slips.some((s) => s.npcId === n.id && s.version > 1);
                return (
                  <button
                    key={n.id}
                    type="button"
                    role="tab"
                    aria-selected={mobileTab === n.id}
                    className={`mobile-tab ${mobileTab === n.id ? 'on' : ''} ${
                      changed ? 'alert' : ''
                    }`}
                    onClick={() => setMobileTab(n.id)}
                  >
                    <span>{n.name.split(' ').slice(-1)[0]}</span>
                    {slots.length > 0 && <em className="tab-badge">{slots.join('·')}</em>}
                  </button>
                );
              })}
              {(() => {
                const evSlots = state.selectedIds
                  .map((id, idx) =>
                    state.caseDef.evidences.some((e) => e.id === id) ? idx + 1 : 0
                  )
                  .filter(Boolean);
                return (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mobileTab === 'evidence'}
                    className={`mobile-tab ${mobileTab === 'evidence' ? 'on' : ''}`}
                    onClick={() => setMobileTab('evidence')}
                  >
                    <span>Relics</span>
                    {evSlots.length > 0 && <em className="tab-badge">{evSlots.join('·')}</em>}
                  </button>
                );
              })()}
            </div>

            {/* DESKTOP: Top 3 Witness Portraits + Aligned 4 Watches × 3 Witnesses Matrix */}
            <div
              className={`matrix-stage ${mobileTab === 'evidence' ? 'mob-off' : ''}`}
              aria-label="Witness Bench and Sworn Depositions"
            >
              <div className="matrix-desktop">
                <div className="matrix-corner">
                  <span>Watches</span>
                  <em>Tap any slip to hear &amp; pair</em>
                </div>
                {state.npcs.map((n, idx) => renderWitnessSeat(n, idx))}

                {state.caseDef.timeSlots.map((slot, timeIdx) => (
                  <React.Fragment key={slot.label}>
                    <div className="matrix-time-rail">
                      <strong>{slot.label}</strong>
                      <span>{slot.clock}</span>
                      <em>{slot.caption}</em>
                    </div>
                    {state.npcs.map((n, npcIdx) => {
                      const slip = state.slips.find(
                        (s) => s.npcId === n.id && s.timeIndex === timeIdx
                      );
                      if (!slip) return <div key={`${timeIdx}-${n.id}`} />;
                      return (
                        <div
                          key={slip.id}
                          className="matrix-cell"
                          data-tour={timeIdx === 0 && npcIdx === 0 ? 'slips-row' : undefined}
                        >
                          {renderSlipCard(slip)}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>

              {/* MOBILE: Active Witness Seat + 2x2 Slips Grid */}
              <div className="matrix-mobile">
                {state.npcs.map((n, idx) => (
                  <div
                    key={n.id}
                    className={`mob-witness-pane ${mobileTab === n.id ? 'mob-on' : 'mob-off'}`}
                  >
                    {renderWitnessSeat(n, idx)}
                    <div className="row-slips" data-tour={idx === 0 ? 'slips-row' : undefined}>
                      {state.slips.filter((s) => s.npcId === n.id).map(renderSlipCard)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* DUAL FULL-QUOTE FOCUS STATEMENT BAR (with GlossText + Voice Replay) */}
            <div
              className={`reader focus-statement-bar ${readerEntries.length >= 2 ? 'dual' : ''} ${
                readerEntries.length > 0 ? 'has-entries' : 'is-empty'
              } ${mobileReaderCollapsed ? 'mob-collapsed' : ''}`}
              data-tour="reader"
            >
              {readerEntries.length > 0 ? (
                <>
                  <div className="reader-mob-bar mobile-only">
                    <span className="reader-mob-summary">
                      {readerEntries.length >= 2
                        ? `Comparing 2 Sworn Statements`
                        : readerEntries[0]?.label ?? 'Selected Statement'}
                    </span>
                    <button
                      type="button"
                      className="reader-mob-toggle"
                      aria-expanded={!mobileReaderCollapsed}
                      onClick={() => setMobileReaderCollapsed((c) => !c)}
                    >
                      {mobileReaderCollapsed ? 'Expand' : 'Hide'}
                    </button>
                  </div>
                  <div className="reader-stack">
                  {readerEntries.map((entry, idx) => {
                    const isPrev = readerEntries.length >= 2 && idx === 0;
                    const isSelectedCard = state.selectedIds.includes(entry.id);
                    const itemSpeaking = Boolean(
                      entry.speechId && voiceSnap.speakingId === entry.speechId
                    );
                    const hasEntryVoice = Boolean(
                      !entry.locked &&
                        entry.idKey &&
                        voiceEngine.resolveStaticUrl({
                          idKey: entry.idKey,
                          npcId: entry.slip ? entry.slip.npcId : 'narrator',
                          text: entry.slip
                            ? entry.slip.currentText
                            : `${entry.ev?.title}. ${entry.ev?.detail}`,
                        })
                    );
                    const slotTag = isPrev
                      ? 'First Pick'
                      : isSelectedCard
                        ? readerEntries.length >= 2
                          ? 'Second Pick'
                          : 'Selected'
                        : 'Focus Preview';

                    return (
                      <div
                        key={entry.id}
                        className={`reader-item ${isPrev ? 'prev' : 'curr'} ${
                          itemSpeaking ? 'speaking' : ''
                        }`}
                      >
                        <div className="reader-head">
                          <span className={`reader-slot-tag ${isPrev ? 'prev' : 'curr'}`}>
                            {slotTag}
                          </span>
                          <span className="reader-label">{entry.label}</span>
                          <span className="reader-speaker">{entry.speakerIdentity}</span>
                          {voiceSnap.enabled && !entry.locked && hasEntryVoice && (
                            <button
                              type="button"
                              className={`voice-btn sm ${itemSpeaking ? 'on' : ''}`}
                              onClick={() => {
                                if (itemSpeaking) voiceEngine.stop();
                                else speakCardById(entry.id);
                              }}
                              aria-label={itemSpeaking ? 'Stop voice' : 'Listen to statement'}
                            >
                              <span className="voice-wave" aria-hidden="true">
                                <i />
                                <i />
                                <i />
                              </span>
                              <span>{itemSpeaking ? 'Speaking' : 'Listen'}</span>
                            </button>
                          )}
                        </div>
                        {entry.slip ? (
                          <div className="reader-text">
                            <div className="reader-meta">
                              {entry.slip.locked
                                ? 'Status: Wax-sealed deposition (lower witness composure to break)'
                                : `Location: ${entry.slip.location} · Present: ${entry.slip.present.join(', ')}`}
                            </div>
                            {entry.slip.version > 1 && !entry.slip.locked && (
                              <s className="reader-old">
                                <GlossText text={entry.slip.originalText} glossary={glossary} />
                              </s>
                            )}
                            <p>
                              <GlossText
                                text={
                                  entry.slip.locked
                                    ? entry.slip.unlockHint ?? ''
                                    : entry.slip.currentText
                                }
                                glossary={glossary}
                              />
                            </p>
                            {entry.slip.bluffed && (
                              <p className="reader-bluff-note">
                                Clerk’s observation: The phrasing is smooth and composed—yet
                                something in the account still rings hollow.
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="reader-text">
                            <GlossText
                              text={entry.ev ? entry.ev.detail : ''}
                              glossary={glossary}
                            />
                          </p>
                        )}
                      </div>
                    );
                  })}
                  </div>
                </>
              ) : (
                <span className="reader-empty">
                  Select any two cards to compare full sworn text side by side and hear original
                  testimony; dotted-gold historical terms open glossary notes.
                </span>
              )}
            </div>

            {/* SEALED RELICS SHELF (3 Physical Exhibits with Oil Art + Voice Playback) */}
            <div
              className={`evidence ${mobileTab === 'evidence' ? 'mob-on' : 'mob-off'}`}
              data-tour="evidence"
              aria-label="Sealed Physical Relics"
            >
              {state.caseDef.evidences.map((ev) => {
                const selected = state.selectedIds.includes(ev.id);
                const speechId = `ev-${ev.id}`;
                const speaking = voiceSnap.speakingId === speechId;
                const evKey = resolveEvidenceVoiceKey(state.caseDef.id, ev.id);
                const hasVoice = Boolean(
                  voiceEngine.resolveStaticUrl({
                    idKey: evKey,
                    npcId: 'narrator',
                    text: `${ev.title}. ${ev.detail}`,
                  })
                );

                return (
                  <div
                    key={ev.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={selected}
                    className={`ev ${selected ? 'sel' : ''} ${speaking ? 'speaking' : ''}`}
                    onClick={() => handlePickCard(ev.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handlePickCard(ev.id);
                      }
                    }}
                    onMouseEnter={() => setState((s) => ({ ...s, focusedCardId: ev.id }))}
                    onFocus={() => setState((s) => ({ ...s, focusedCardId: ev.id }))}
                  >
                    <RelicSeal
                      artKey={ev.artKey}
                      src={getEvidenceArt(state.caseDef.id, ev.id)}
                      title={ev.title}
                    />
                    <div className="ev-text">
                      <div className="ev-head-row">
                        <strong>{ev.title}</strong>
                        {voiceSnap.enabled && hasVoice && (
                          <button
                            type="button"
                            className={`slip-voice-btn ${speaking ? 'on' : ''}`}
                            title={speaking ? 'Stop narration' : 'Listen to relic narration'}
                            aria-label={speaking ? 'Stop narration' : 'Listen to relic narration'}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (speaking) voiceEngine.stop();
                              else speakEvidence(ev.id);
                            }}
                          >
                            <span className="voice-wave" aria-hidden="true">
                              <i />
                              <i />
                              <i />
                            </span>
                          </button>
                        )}
                      </div>
                      <span>{ev.shortLabel}</span>
                    </div>
                    {selected && (
                      <span className="slip-badge">{state.selectedIds.indexOf(ev.id) + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </main>

          {notesOpen && (
            <div
              className="notes-backdrop"
              aria-hidden="true"
              onClick={() => setNotesOpen(false)}
            />
          )}
          {notesPanel}

          {/* FIXED BOTTOM CONFRONTATION DOCK */}
          <div className="dock" data-tour="dock">
            <div className="dock-slots">
              {[0, 1].map((slotIdx) => {
                const id = state.selectedIds[slotIdx];
                return (
                  <React.Fragment key={slotIdx}>
                    {slotIdx === 1 && <i>×</i>}
                    <button
                      type="button"
                      className={`dock-slot ${id ? 'on' : ''}`}
                      disabled={!id}
                      title={id ? 'Click to deselect' : undefined}
                      onClick={() => id && handlePickCard(id, false, true)}
                    >
                      <span>
                        {id
                          ? getCardLabel(state, id)
                          : slotIdx === 0
                            ? 'Select first card'
                            : 'Select second card'}
                      </span>
                      {id && <b>×</b>}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            {activeHint && (
              <button
                type="button"
                className="btn-ghost sm dock-hint-btn"
                onClick={() => {
                  const nextStage: 1 | 2 =
                    hintStage === 0 ? 1 : activeHint.exactText ? 2 : 1;
                  setStuckHintState({ ruleId: activeHint.ruleId, stage: nextStage });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                {hintStage === 0 ? "Chronicler's Hint" : 'Closer Gloss'}
              </button>
            )}

            <div className="dock-clash-wrap">
              <button
                type="button"
                className="btn-primary dock-confront-btn"
                disabled={state.selectedIds.length < 2 || state.candles <= 0}
                onClick={handleConfront}
              >
                <span>{confrontMeta.buttonLabel}</span>
                {state.selectedIds.length === 2 && (
                  <span className={`dock-cost-inline ${watchInfo.urgent ? 'urgent' : ''}`}>
                    {confrontMeta.costLabel}
                  </span>
                )}
              </button>
              {state.selectedIds.length === 2 && (
                <span className={`dock-cost-hint ${watchInfo.urgent ? 'urgent' : ''}`}>
                  {confrontMeta.costLabel}
                </span>
              )}
            </div>

            <button
              type="button"
              className={`btn-ghost dock-verdict-btn ${
                provenCount === state.caseDef.facts.length || state.candles === 0
                  ? 'dock-verdict-ready'
                  : ''
              }`}
              onClick={() => {
                voiceEngine.stop();
                soundEngine.playPageTurn();
                setState((s) => {
                  const next: GameState = { ...s, phase: 'verdict', cutscene: null };
                  saveProgress(next);
                  return next;
                });
              }}
            >
              Draft Verdict
            </button>
          </div>
        </div>
      )}

      {/* VERDICT DESK */}
      {state.phase === 'verdict' && (
        <VerdictDesk
          state={state}
          initialChoices={state.verdictChoices}
          submitting={submittingVerdict}
          onBack={() => {
            soundEngine.playPageTurn();
            setState((s) => {
              const next: GameState = { ...s, phase: 'playing' };
              saveProgress(next);
              return next;
            });
          }}
          onSubmit={(choices) => void handleSealVerdict(choices)}
        />
      )}

      {/* ENDING SCREEN + THE COURT OF REDDIT */}
      {state.phase === 'ended' && state.ending && (
        <EndingScreen
          state={state}
          initData={initData}
          shareCardText={shareCardText}
          commentPosted={commentPosted}
          postingComment={postingComment}
          commentNotice={commentNotice}
          onPostComment={() => void handlePostComment()}
          onReplay={handleRestartCase}
          onHome={goHome}
          onSources={() => setSourcesCaseId(state.caseDef.id)}
        />
      )}

      {/* INTERACTIVE SPOTLIGHT PRIMER (NIGHT 1) */}
      <OnboardingTour
        open={tourOpen && isOnboardingAvailable(state.caseDef.id)}
        caseDef={state.caseDef}
        allowStarterDemo={isOnboardingAvailable(state.caseDef.id)}
        onClose={handleCloseTour}
        onSelectMobileTab={setMobileTab}
      />

      {/* CONFRONTATION CUTSCENE OVERLAY */}
      {state.cutscene && state.phase === 'playing' && (
        <Cutscene
          state={state}
          cut={state.cutscene}
          crosstalk={crosstalk}
          onClose={handleCloseCutscene}
        />
      )}

      {/* PRIMARY CHRONICLE SOURCES MODAL */}
      {sourcesCaseId && (
        <ChronicleSourcesModal
          caseDef={getCaseById(sourcesCaseId)}
          onClose={closeSourcesModal}
        />
      )}

      {/* UNIFIED CHAMBER SETTINGS MODAL */}
      <SettingsModal
        open={settingsOpen}
        musicMuted={musicMuted}
        voiceEnabled={voiceSnap.enabled}
        canReplayGuide={state.phase === 'playing' && isOnboardingAvailable(state.caseDef.id)}
        inGame={inGame}
        caseTitle={state.caseDef.title}
        onToggleMusic={toggleMusic}
        onToggleVoice={toggleVoice}
        onReplayGuide={() => {
          voiceEngine.stop();
          setMobileTab(state.caseDef.npcs[0].id);
          setTourOpen(true);
        }}
        onRestartVigil={handleRestartCase}
        onReturnShelf={goHome}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
};
