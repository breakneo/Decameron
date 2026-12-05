import React, { useState } from 'react';
import type {
  DailyEndingStats,
  LeaderboardEntry,
  UserProfile,
} from '../../shared/apiTypes';
import type { EndingId } from '../../shared/types';
import { FlairBadge } from './ClassicalEmblem';

interface Props {
  stats: DailyEndingStats;
  leaderboard: LeaderboardEntry[];
  profile: UserProfile;
  currentEndingId: EndingId;
  shareCardText: string;
  commentPosted: boolean;
  postingComment: boolean;
  commentNotice: string | null;
  onPostComment: () => void;
  onDownloadParchmentCard?: () => void;
  downloadingCard?: boolean;
}

const ENDING_LABELS: Array<{ id: EndingId; label: string; tone: string }> = [
  { id: 'truth', label: 'Veritas Sealed (Truth)', tone: 'bar-truth' },
  { id: 'curved', label: 'Curia Amnesty (Diplomatic)', tone: 'bar-curved' },
  { id: 'scapegoat', label: 'Clerk Condemned (Scapegoat)', tone: 'bar-scapegoat' },
  { id: 'partial', label: 'Half Chronicle (Partial)', tone: 'bar-partial' },
  { id: 'sealed', label: 'Dossier Sealed (Unresolved)', tone: 'bar-sealed' },
];

export const CourtOfReddit: React.FC<Props> = ({
  stats,
  leaderboard,
  profile,
  currentEndingId,
  shareCardText,
  commentPosted,
  postingComment,
  commentNotice,
  onPostComment,
  onDownloadParchmentCard,
  downloadingCard = false,
}) => {
  const [copied, setCopied] = useState(false);
  const total = Math.max(1, stats.totalPlays);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareCardText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="dec-court-panel" aria-label="The Court of Reddit">
      <div className="dec-court-head">
        <div>
          <p className="dec-kicker">Community Verdict Ledger</p>
          <h3>The Court of Reddit</h3>
        </div>
        <div className="dec-court-kpis">
          <span>
            <strong>{stats.totalPlays}</strong> Verdicts
          </span>
          <span>
            <strong>{Math.round((stats.perfectCount / total) * 100)}%</strong> Rank S
          </span>
          <span>
            <strong>{stats.avgCandlesLeft.toFixed(1)}</strong> Avg Tapers
          </span>
        </div>
      </div>

      {/* Global 5-ending distribution bars */}
      <div className="dec-dist-list">
        {ENDING_LABELS.map((item) => {
          const count = stats.endings[item.id] ?? 0;
          const pct = Math.round((count / total) * 100);
          const isYours = item.id === currentEndingId;
          return (
            <div key={item.id} className={`dec-dist-row ${isYours ? 'is-yours' : ''}`}>
              <div className="dec-dist-labels">
                <span>
                  {item.label} {isYours && <em className="dec-your-tag">Your Ruling</em>}
                </span>
                <strong>{pct}%</strong>
              </div>
              <div className="dec-dist-track">
                <div
                  className={`dec-dist-fill ${item.tone}`}
                  style={{ width: `${Math.max(pct, count > 0 ? 4 : 0)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Spoiler-free comment card + actions */}
      <div className="dec-share-box">
        <div className="dec-share-head">
          <span>Spoiler-Free Thread Chronicle</span>
          <div className="dec-share-actions">
            <button
              type="button"
              className="dec-btn dec-btn-crimson"
              disabled={postingComment || commentPosted}
              onClick={onPostComment}
            >
              {commentPosted
                ? 'Posted to Comments'
                : postingComment
                  ? 'Sealing Comment...'
                  : 'Post Verdict to Comments'}
            </button>
            <button type="button" className="dec-btn dec-btn-ghost" onClick={handleCopy}>
              {copied ? 'Copied Card' : 'Copy Card'}
            </button>
            {onDownloadParchmentCard && (
              <button
                type="button"
                className="dec-btn dec-btn-parchment"
                disabled={downloadingCard}
                onClick={onDownloadParchmentCard}
              >
                {downloadingCard
                  ? 'Inking Parchment...'
                  : 'Download Parchment Verdict Card (PNG)'}
              </button>
            )}
          </div>
        </div>
        <pre className="dec-share-preview">{shareCardText}</pre>
        {commentNotice && <p className="dec-comment-notice">{commentNotice}</p>}
      </div>

      {/* Daily Leaderboard */}
      <div className="dec-leaderboard">
        <div className="dec-lb-head">
          <h4>Today’s High Bench</h4>
          <span>
            Your Streak: <strong>🔥 {profile.streak}</strong> · <FlairBadge flair={profile.flair} />
          </span>
        </div>
        <ol className="dec-lb-list">
          {leaderboard.slice(0, 8).map((entry) => {
            const isSelf = entry.username === profile.username;
            return (
              <li key={`${entry.rank}-${entry.username}`} className={isSelf ? 'is-self' : ''}>
                <span className="dec-lb-rank">#{entry.rank}</span>
                <span className="dec-lb-user">
                  u/{entry.username} <FlairBadge flair={entry.flair} />
                </span>
                <span className="dec-lb-meta">
                  Rank {entry.gradeCode} · 🕯️{entry.candlesLeft} · <strong>{entry.score}</strong>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
