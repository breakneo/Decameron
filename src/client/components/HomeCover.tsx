import React, { useEffect, useMemo, useState } from 'react';
import type { InitResponse } from '../../shared/apiTypes';
import { getCaseById, SEASON_ONE_CATALOG } from '../../shared/cases';
import type { RecommendedCaseResult } from '../../shared/dailySchedule';
import {
  CASE_CATEGORIES,
  getDifficultyMeta,
  sortCategoryCases,
} from '../../shared/progression';
import type { CaseCategory, CaseDefinition } from '../../shared/types';
import { getCaseCoverArt } from '../art';
import { FlairBadge, WaxSealCrest } from './ClassicalEmblem';
import { WeatherOverlay } from './WeatherOverlay';

interface HomeCoverProps {
  selectedCase: CaseDefinition;
  dailyCase: CaseDefinition;
  recommended: RecommendedCaseResult;
  initData: InitResponse | null;
  onSelectCase: (caseId: string) => void;
  onBeginRecommended: (event: React.MouseEvent<HTMLButtonElement>, restart?: boolean) => void;
  onBeginDaily: (event: React.MouseEvent<HTMLButtonElement>, restart?: boolean) => void;
  onStartCase: (
    event: React.MouseEvent<HTMLButtonElement>,
    caseId: string,
    restart?: boolean
  ) => void;
  onOpenSources: (caseId: string) => void;
  onOpenSettings: () => void;
}

/** Check whether an active, resumable session snapshot exists for the given dossier. */
export function hasResumableSessionForCase(
  savedSession: InitResponse['savedSession'] | null | undefined,
  caseId: string
): boolean {
  return Boolean(
    savedSession &&
      savedSession.caseId === caseId &&
      savedSession.phase !== 'splash' &&
      savedSession.phase !== 'ended'
  );
}

/** Show the secondary selected-dossier strip only when browsing a dossier other than the featured recommendation. */
export function shouldShowSelectedActionStrip(
  selectedCaseId: string,
  recommendedCaseId: string
): boolean {
  return selectedCaseId !== recommendedCaseId;
}

/**
 * Full-bleed Illuminated Manuscript & Candlelit Library home shelf:
 * - Full-viewport oil-painting cover + atmospheric weather overlay
 * - Progressive Tier 1 -> Tier 2 -> Tier 3 "Your Next Vigil" parchment card (never skips ahead)
 * - Clear Today's Reddit Chronicle indicator + Four Equal Books Archive (all 10 dossiers open)
 */
export const HomeCover: React.FC<HomeCoverProps> = ({
  selectedCase,
  dailyCase,
  recommended,
  initData,
  onSelectCase,
  onBeginRecommended,
  onBeginDaily,
  onStartCase,
  onOpenSources,
  onOpenSettings,
}) => {
  const [activeBook, setActiveBook] = useState<CaseCategory>(selectedCase.category ?? 'crown');
  const [bgFailed, setBgFailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveBook(selectedCase.category ?? 'crown');
  }, [selectedCase.category, selectedCase.id]);

  const solvedSet = useMemo(
    () => new Set(initData?.profile.solvedCaseIds ?? []),
    [initData]
  );

  const recommendedCase = useMemo(() => getCaseById(recommended.caseId), [recommended.caseId]);

  const bookEntries = useMemo(() => {
    const filtered = SEASON_ONE_CATALOG.filter((c) => c.category === activeBook);
    return sortCategoryCases(filtered);
  }, [activeBook]);

  const unsolvedByBook = useMemo(() => {
    const counts: Record<CaseCategory, number> = {
      crown: 0,
      state: 0,
      magistrate: 0,
      lore: 0,
    };
    for (const entry of SEASON_ONE_CATALOG) {
      if (entry.playable && !solvedSet.has(entry.id)) {
        counts[entry.category] += 1;
      }
    }
    return counts;
  }, [solvedSet]);

  const handleSelectBook = (catId: CaseCategory) => {
    setActiveBook(catId);
    const list = sortCategoryCases(SEASON_ONE_CATALOG.filter((c) => c.category === catId));
    if (list.length > 0 && !list.some((c) => c.id === selectedCase.id)) {
      onSelectCase(list[0].id);
    }
  };

  const heroArt = getCaseCoverArt(selectedCase.id) ?? getCaseCoverArt(recommendedCase.id);
  const recCover = getCaseCoverArt(recommendedCase.id);
  const recTier = getDifficultyMeta(recommendedCase.difficultyTier);
  const dailyTier = getDifficultyMeta(dailyCase.difficultyTier);
  const selectedTier = getDifficultyMeta(selectedCase.difficultyTier);

  const hasResumeRecommended = hasResumableSessionForCase(
    initData?.savedSession,
    recommendedCase.id
  );
  const hasResumeSelected = hasResumableSessionForCase(
    initData?.savedSession,
    selectedCase.id
  );
  const totalPlays = initData?.stats.totalPlays ?? 0;
  const truthPct =
    totalPlays > 0
      ? Math.round(((initData?.stats.endings.truth ?? 0) / totalPlays) * 100)
      : 0;

  return (
    <section className="home">
      <div className="home-bg" aria-hidden="true">
        {heroArt && !bgFailed[heroArt] && (
          <img
            src={heroArt}
            alt=""
            draggable={false}
            onError={() => setBgFailed((m) => ({ ...m, [heroArt]: true }))}
          />
        )}
      </div>
      <div className="home-shade" aria-hidden="true" />
      <WeatherOverlay key={selectedCase.id} theme={selectedCase.weatherTheme ?? 'rain'} />

      <div className="home-content">
        {/* Top brand row + community flair/streak + unified Settings button */}
        <div className="home-top-row">
          <div className="home-brand-row">
            <WaxSealCrest size={50} />
            <div>
              <h1 className="home-title">DECAMERON</h1>
              <p className="home-kicker">
                Daily Historical Trials · r/{initData?.subredditName ?? 'DecameronDaily'}
              </p>
            </div>
          </div>

          <div className="home-meta-tools">
            <span className="home-streak-pill" title="Daily Consecutive Streak">
              🔥 {initData?.profile.streak ?? 0}
            </span>
            <FlairBadge flair={initData?.profile.flair ?? 'Novice Scribe'} />
            <button
              type="button"
              className="btn-ghost sm settings-trigger-btn"
              onClick={onOpenSettings}
              aria-label="Open Chamber Settings"
              title="Chamber Settings"
            >
              <span aria-hidden="true">⚙</span>
              <span>Settings</span>
            </button>
          </div>
        </div>

        <p className="home-sub">
          One dark night, three sworn accounts.
          <br />
          What parchment claims is seldom the truth; your quill seals history.
        </p>

        {/* Progressive Next Vigil Recommendation Card (Tier 1 -> Tier 2 -> Tier 3) */}
        <div className="home-daily-banner" data-recommendation-stage={recommended.stage}>
          {recCover && (
            <div className="home-daily-thumb">
              <img src={recCover} alt={recommendedCase.title} draggable={false} />
              <span className="home-daily-night">Night {recommended.nightNumber}</span>
            </div>
          )}
          <div className="home-daily-info">
            <div className="home-daily-eyebrow">
              <span className="daily-tag">
                {recommended.isDailyMatch
                  ? `Your Next Vigil · Today’s Reddit Chronicle`
                  : `Your Next Vigil · ${recommended.completedCount}/${recommended.totalCount} Sealed`}
              </span>
              <i className={`case-tier-pill tier-${recTier.tier}`}>
                {recTier.shortLabel} · {recTier.title}
              </i>
              {recommended.isDailyMatch && initData?.todaySubmission && (
                <span className="daily-sealed-pill">Verdict Sealed ✓</span>
              )}
            </div>
            <h2 className="home-daily-title">{recommendedCase.title}</h2>
            <p className="home-daily-era">
              {recommendedCase.eraLine} — {recommendedCase.locationLine} ·{' '}
              <em>{recommended.reasonLabel}</em>
            </p>

            {/* Secondary Today's Reddit Chronicle ribbon when progression recommends an earlier tier */}
            {!recommended.isDailyMatch ? (
              <div className="home-today-ribbon">
                <span>
                  Today’s Reddit Chronicle ({initData?.dayId ?? 'Daily Court'} · Night{' '}
                  {initData?.nightNumber ?? 1}): <strong>{dailyCase.title}</strong> (
                  {dailyTier.shortLabel})
                  {totalPlays > 0 ? ` · ${totalPlays} verdicts (${truthPct}% truth)` : ''}
                </span>
                <button
                  type="button"
                  className="home-today-jump"
                  onClick={(e) => onBeginDaily(e, false)}
                >
                  Open Today’s Court
                </button>
              </div>
            ) : (
              totalPlays > 0 && (
                <p className="home-daily-stats">
                  <b>{totalPlays}</b> verdicts sealed in Today’s Reddit Chronicle ({truthPct}% truth
                  restored)
                </p>
              )
            )}

            <div className="home-daily-actions">
              <button
                type="button"
                className="btn-primary home-start-btn"
                onClick={(e) => onBeginRecommended(e, false)}
              >
                {hasResumeRecommended ? 'Resume Vigil' : 'Begin Vigil'}
              </button>
              {hasResumeRecommended && (
                <button
                  type="button"
                  className="btn-ghost sm"
                  onClick={(e) => onBeginRecommended(e, true)}
                >
                  Fresh Vigil
                </button>
              )}
              <button
                type="button"
                className="btn-ghost sm"
                onClick={() => onOpenSources(recommendedCase.id)}
              >
                Chronicle Sources
              </button>
            </div>
          </div>
        </div>

        {/* Selected Shelf Case Primary Action Strip (shown only when browsing another dossier) */}
        {shouldShowSelectedActionStrip(selectedCase.id, recommendedCase.id) && (
          <div className="home-actions">
            <button
              type="button"
              className="btn-primary btn-lg home-start-btn"
              onClick={(e) => onStartCase(e, selectedCase.id, !hasResumeSelected)}
            >
              {hasResumeSelected
                ? `Resume Dossier · ${selectedCase.title}`
                : `Open Dossier · ${selectedCase.title}`}
            </button>
            {hasResumeSelected && (
              <button
                type="button"
                className="btn-ghost sm"
                onClick={(e) => onStartCase(e, selectedCase.id, true)}
              >
                Fresh Vigil
              </button>
            )}
            <div className="home-actions-sub">
              <span className={`briefing-tier-badge tier-${selectedTier.tier}`}>
                {selectedTier.shortLabel} · {selectedTier.title}
              </span>
              <button
                type="button"
                className="btn-ghost sm"
                onClick={() => onOpenSources(selectedCase.id)}
              >
                Sources
              </button>
            </div>
          </div>
        )}

        {/* Four Equal Books Shelf (All 10 Dossiers Open) */}
        <div className="home-shelf">
          <div className="home-entry-bar" role="tablist" aria-label="Four Books of the Decameron">
            {CASE_CATEGORIES.map((cat) => {
              const count = unsolvedByBook[cat.id];
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeBook === cat.id}
                  className={`home-entry-tab ${activeBook === cat.id ? 'on' : ''}`}
                  title={cat.desc}
                  onClick={() => handleSelectBook(cat.id)}
                >
                  <strong>{cat.label}</strong>
                  {count > 0 && (
                    <span className="tab-count-pill" aria-label={`${count} open dossiers`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <ul className="home-cases home-cases-grid">
            {bookEntries.map((entry) => {
              const active = entry.id === selectedCase.id;
              const solved = solvedSet.has(entry.id);
              const isToday = entry.id === dailyCase.id;
              const isNextRec = entry.id === recommendedCase.id;
              const coverUrl = getCaseCoverArt(entry.id);
              const dm = getDifficultyMeta(entry.difficultyTier);
              const fullCase = getCaseById(entry.id);

              return (
                <li
                  key={entry.id}
                  className={`playable ${active ? 'on' : ''} ${solved ? 'cleared' : ''}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={active}
                  onClick={() => onSelectCase(entry.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCase(entry.id);
                    }
                  }}
                >
                  {coverUrl && (
                    <div className="case-card-art">
                      <img src={coverUrl} alt="" draggable={false} loading="lazy" />
                      <div className="case-card-art-shade" />
                      <div className="case-card-art-badges">
                        <i className={`case-tier-pill tier-${dm.tier}`}>{dm.shortLabel}</i>
                        {isToday && <em className="case-new-pill">Today</em>}
                        {isNextRec && !isToday && <em className="case-rec-pill">Next</em>}
                        {solved && <b className="case-grade-seal tone-top">Sealed ✓</b>}
                      </div>
                    </div>
                  )}
                  <div className="case-card-body">
                    <strong title={fullCase.title}>{entry.title}</strong>
                    <div className="case-card-foot">
                      <em>
                        {entry.eraTag} · {entry.location}
                      </em>
                      <button
                        type="button"
                        className="case-history-btn"
                        title={`Read Primary Chronicles for ${entry.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenSources(entry.id);
                        }}
                      >
                        Sources
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};
