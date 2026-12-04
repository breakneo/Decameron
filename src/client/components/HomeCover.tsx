import React, { useEffect, useMemo, useState } from 'react';
import type { InitResponse } from '../../shared/apiTypes';
import { getCaseById, SEASON_ONE_CATALOG } from '../../shared/cases';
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
  initData: InitResponse | null;
  musicMuted: boolean;
  voiceEnabled: boolean;
  onSelectCase: (caseId: string) => void;
  onBeginDaily: (event: React.MouseEvent<HTMLButtonElement>, restart?: boolean) => void;
  onStartCase: (event: React.MouseEvent<HTMLButtonElement>, caseId: string) => void;
  onOpenSources: (caseId: string) => void;
  onToggleMusic: () => void;
  onToggleVoice: () => void;
}

/**
 * Full-bleed oil-painting home shelf:
 * - Full-viewport Rembrandt chiaroscuro cover + atmospheric weather overlay
 * - Featured Daily Trial banner card (Begin Today's Trial, Streak flame, User Flair)
 * - Four Equal Books horizontal category tabs + dynamic oil-painting dossier shelf
 */
export const HomeCover: React.FC<HomeCoverProps> = ({
  selectedCase,
  dailyCase,
  initData,
  musicMuted,
  voiceEnabled,
  onSelectCase,
  onBeginDaily,
  onStartCase,
  onOpenSources,
  onToggleMusic,
  onToggleVoice,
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

  const heroArt = getCaseCoverArt(selectedCase.id) ?? getCaseCoverArt(dailyCase.id);
  const dailyCover = getCaseCoverArt(dailyCase.id);
  const dailyTier = getDifficultyMeta(dailyCase.difficultyTier);
  const selectedTier = getDifficultyMeta(selectedCase.difficultyTier);
  const hasResumeDaily = Boolean(
    initData?.savedSession &&
      initData.savedSession.caseId === dailyCase.id &&
      initData.savedSession.phase !== 'splash' &&
      initData.savedSession.phase !== 'ended'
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
        {/* Top brand row + community flair/streak + audio quick controls */}
        <div className="home-top-row">
          <div className="home-brand-row">
            <WaxSealCrest label="X" size={48} />
            <div>
              <h1 className="home-title">DECAMERON</h1>
              <p className="home-kicker">Daily Historical Trials · r/{initData?.subredditName ?? 'DecameronDaily'}</p>
            </div>
          </div>

          <div className="home-meta-tools">
            <span className="home-streak-pill" title="Daily Consecutive Streak">
              🔥 {initData?.profile.streak ?? 0}
            </span>
            <FlairBadge flair={initData?.profile.flair ?? 'Novice Scribe'} />
            <button
              type="button"
              className={`btn-ghost sm ${voiceEnabled ? 'active-tool' : 'dim-tool'}`}
              onClick={onToggleVoice}
              title="Toggle Character & Narrator Voices"
            >
              {voiceEnabled ? 'Voice On' : 'Voice Off'}
            </button>
            <button
              type="button"
              className={`btn-ghost sm ${!musicMuted ? 'active-tool' : 'dim-tool'}`}
              onClick={onToggleMusic}
              title="Toggle Chamber Music & Foley"
            >
              {musicMuted ? 'Music Off' : 'Music On'}
            </button>
          </div>
        </div>

        <p className="home-sub">
          One dark night, three sworn accounts.<br />
          What parchment claims is seldom the truth; your quill seals history.
        </p>

        {/* Featured Daily Trial Banner Card */}
        <div className="home-daily-banner">
          {dailyCover && (
            <div className="home-daily-thumb">
              <img src={dailyCover} alt={dailyCase.title} draggable={false} />
              <span className="home-daily-night">Night {initData?.nightNumber ?? 1}</span>
            </div>
          )}
          <div className="home-daily-info">
            <div className="home-daily-eyebrow">
              <span className="daily-tag">Today’s Featured Trial · {initData?.dayId ?? 'Daily Court'}</span>
              <i className={`case-tier-pill tier-${dailyTier.tier}`}>
                {dailyTier.shortLabel} · {dailyTier.title}
              </i>
              {initData?.todaySubmission && (
                <span className="daily-sealed-pill">Verdict Sealed ✓</span>
              )}
            </div>
            <h2 className="home-daily-title">{dailyCase.title}</h2>
            <p className="home-daily-era">
              {dailyCase.eraLine} — {dailyCase.locationLine}
              {totalPlays > 0 && (
                <>
                  {' · '}
                  <b>{totalPlays}</b> verdicts sealed ({truthPct}% truth)
                </>
              )}
            </p>
            <div className="home-daily-actions">
              <button
                type="button"
                className="btn-primary home-start-btn"
                onClick={(e) => onBeginDaily(e, false)}
              >
                {hasResumeDaily ? "Resume Today's Trial" : "Begin Today's Trial"}
              </button>
              {hasResumeDaily && (
                <button
                  type="button"
                  className="btn-ghost sm"
                  onClick={(e) => onBeginDaily(e, true)}
                >
                  Fresh Vigil
                </button>
              )}
              <button
                type="button"
                className="btn-ghost sm"
                onClick={() => onOpenSources(dailyCase.id)}
              >
                Chronicle Sources
              </button>
            </div>
          </div>
        </div>

        {/* Selected Shelf Case Primary Action Strip */}
        <div className="home-actions">
          <button
            type="button"
            className="btn-primary btn-lg home-start-btn"
            onClick={(e) => onStartCase(e, selectedCase.id)}
          >
            Open Dossier · {selectedCase.title}
          </button>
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

        {/* Four Equal Books Shelf */}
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
                  <span className="tab-roman">{cat.emblem}</span>
                  <strong>{cat.label}</strong>
                  {count > 0 && (
                    <sup className="tab-new-dot" aria-label={`${count} open dossiers`}>
                      {count}
                    </sup>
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
