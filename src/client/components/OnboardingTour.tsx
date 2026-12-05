import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getRulesForTier } from '../../shared/gameReducer';
import { isOnboardingAvailable } from '../../shared/progression';
import type { CaseDefinition } from '../../shared/types';

export interface OnboardingTourProps {
  open: boolean;
  caseDef: CaseDefinition;
  allowStarterDemo?: boolean;
  onClose: (applyStarterDemo: boolean) => void;
  onSelectMobileTab: (tabId: string) => void;
}

interface TourStep {
  id: string;
  selector: string;
  mobileSelector?: string;
  mobileTab?: string;
  preferAbove?: boolean;
  title: string;
  body: string;
  mobileBody?: string;
}

function getEffectiveRect(el: HTMLElement): DOMRect | null {
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') return null;
  if (style.display === 'contents') {
    const rects = [...el.children]
      .map((c) => (c as HTMLElement).getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0);
    if (rects.length === 0) return null;
    const left = Math.min(...rects.map((r) => r.left));
    const top = Math.min(...rects.map((r) => r.top));
    const right = Math.max(...rects.map((r) => r.right));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    return new DOMRect(left, top, right - left, bottom - top);
  }
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? r : null;
}

function buildSteps(caseDef: CaseDefinition, allowStarterDemo: boolean): TourStep[] {
  const tierRules = getRulesForTier(caseDef.difficultyTier);
  const firstNpcId = caseDef.npcs[0]?.id ?? '';
  const npcNames = caseDef.npcs.map((n) => n.name).join(', ');
  const firstSlot = caseDef.timeSlots[0]?.label ?? 'First Watch';
  const lastSlot =
    caseDef.timeSlots[caseDef.timeSlots.length - 1]?.label ?? 'Final Watch';
  const candlePenaltyText =
    tierRules.missCandleCost > 1
      ? 'Each confrontation consumes 1 wax taper; pairing unrelated cards costs 2. When all tapers burn out, you must seal the verdict.'
      : 'Each confrontation consumes 1 wax taper, and on this first vigil a misstep costs no extra flame. When all tapers burn out, you must seal the verdict.';

  return [
    {
      id: 'candles',
      selector: '[data-tour="candles"]',
      title: 'I · Ten Wax Tapers',
      body: `You have only one night before dawn. ${candlePenaltyText}`,
    },
    {
      id: 'npc',
      selector: '[data-tour="npc-status"]',
      mobileSelector: '[data-tour="mobile-tabs"]',
      mobileTab: firstNpcId,
      title: 'II · Witnesses, Cracks & Composure',
      body: `${npcNames} each guard a secret. Reaching ${tierRules.confessAt} Cracks forces full confession; Composure at ${tierRules.lockAt} locks silence, while dropping to ${tierRules.secretUnlockAt} or below forces a witness to yield a sealed deposition.`,
      mobileBody: `Switch between the three witnesses and physical relics here. Cracks at ${tierRules.confessAt} trigger confession; Composure at ${tierRules.secretUnlockAt} or below unlocks a sealed deposition.`,
    },
    {
      id: 'slips',
      selector: '[data-tour="slips-row"]',
      mobileTab: firstNpcId,
      title: 'III · Aligned Time-Watch Depositions',
      body: `Four watches (${firstSlot} through ${lastSlot}) align directly beneath each witness. Click any slip to hear the witness speak and place it into the confrontation dock. Caught lies strike through in crimson and force revised testimony.`,
    },
    {
      id: 'reader',
      selector: '[data-tour="reader"]',
      mobileTab: firstNpcId,
      title: 'IV · Full-Quote Comparison Desk',
      body: 'Read your last two selected accounts side by side with full sworn text, locations, and dotted-gold historical glossary tooltips, plus an instant voice replay toggle.',
    },
    {
      id: 'evidence',
      selector: '[data-tour="evidence"]',
      mobileTab: 'evidence',
      title: 'V · Sealed Physical Relics',
      body: 'Three material exhibits never lie. Click any relic to hear the narrator’s description and pair it directly against a sworn deposition that contradicts it.',
    },
    {
      id: 'notes',
      selector: '[data-tour="notes"]',
      mobileSelector: '[data-tour="notes-toggle"]',
      mobileTab: firstNpcId,
      preferAbove: true,
      title: 'VI · Chronicler’s Ledger',
      body: `Tracks all ${caseDef.facts.length} Core Doubts and margin notes uncovered tonight. When you draft the verdict, you may only inscribe facts proven here.`,
    },
    {
      id: 'dock',
      selector: '[data-tour="dock"]',
      mobileTab: firstNpcId,
      preferAbove: true,
      title: 'VII · Confrontation Dock',
      body: allowStarterDemo
        ? 'Once two conflicting cards sit in the dock, press Confront. Ready to test the bench? Click below to load your first contradiction pair automatically.'
        : 'Once two conflicting cards sit in the dock, press Confront to cross-examine the witness, or press Draft Verdict whenever you are ready to seal the chronicle.',
    },
  ];
}

interface SpotRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Interactive spotlight primer matching Rashomon's OnboardingTour:
 * automatically adapts between desktop and mobile targets, tracks scroll, and never clips off-screen.
 */
export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  open,
  caseDef,
  allowStarterDemo,
  onClose,
  onSelectMobileTab,
}) => {
  const starterDemoEnabled = allowStarterDemo ?? isOnboardingAvailable(caseDef.id);
  const steps = useMemo(
    () => buildSteps(caseDef, starterDemoEnabled),
    [caseDef, starterDemoEnabled]
  );
  const firstNpcId = caseDef.npcs[0]?.id ?? '';
  const [stepIdx, setStepIdx] = useState(0);
  const [spot, setSpot] = useState<SpotRect | null>(null);
  const [cardPos, setCardPos] = useState<{ top: number; left: number; width: number }>({
    top: 80,
    left: 16,
    width: 340,
  });
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) setStepIdx(0);
  }, [open]);

  const step = steps[stepIdx] ?? steps[0];

  useEffect(() => {
    if (!open) return;
    if (typeof window !== 'undefined' && window.innerWidth <= 860 && step.mobileTab) {
      onSelectMobileTab(step.mobileTab);
    }
  }, [open, step, onSelectMobileTab]);

  useLayoutEffect(() => {
    if (!open || typeof window === 'undefined') return;
    let alive = true;
    let scrollTimeout: number | null = null;

    const getTarget = (): HTMLElement | null => {
      const mobile = window.innerWidth <= 860;
      const sel = mobile && step.mobileSelector ? step.mobileSelector : step.selector;
      return document.querySelector(sel) as HTMLElement | null;
    };

    const measure = () => {
      if (!alive) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const el = getTarget();
      const cardW = Math.min(360, vw - 24);
      const cardH = cardRef.current?.offsetHeight || 235;

      const r = el ? getEffectiveRect(el) : null;
      if (!r) {
        setSpot(null);
        setCardPos({
          top: Math.max(12, Math.round((vh - cardH) / 2)),
          left: Math.round((vw - cardW) / 2),
          width: cardW,
        });
        return;
      }

      const pad = 6;
      const sLeft = Math.max(4, r.left - pad);
      const sTop = Math.max(4, r.top - pad);
      const sRight = Math.min(vw - 4, r.right + pad);
      const sBottom = Math.min(vh - 4, r.bottom + pad);
      const rect: SpotRect = {
        left: Math.round(sLeft),
        top: Math.round(sTop),
        width: Math.max(24, Math.round(sRight - sLeft)),
        height: Math.max(24, Math.round(sBottom - sTop)),
      };
      setSpot(rect);

      const spaceAbove = rect.top - 12;
      const spaceBelow = vh - (rect.top + rect.height) - 12;
      let top: number;
      if (step.preferAbove && spaceAbove >= Math.min(cardH, 165)) {
        top = rect.top - cardH - 12;
      } else if (!step.preferAbove && spaceBelow >= Math.min(cardH, 185)) {
        top = rect.top + rect.height + 12;
      } else if (spaceAbove > spaceBelow && spaceAbove >= Math.min(cardH, 165)) {
        top = rect.top - cardH - 12;
      } else if (spaceBelow >= Math.min(cardH, 165)) {
        top = rect.top + rect.height + 12;
      } else {
        top = Math.round((vh - cardH) / 2);
      }
      top = Math.max(12, Math.min(top, vh - cardH - 12));

      const centerLeft = rect.left + rect.width / 2 - cardW / 2;
      const left = Math.max(12, Math.min(Math.round(centerLeft), vw - cardW - 12));
      setCardPos({ top: Math.round(top), left, width: cardW });
    };

    const initLocate = () => {
      const el = getTarget();
      const r = el ? getEffectiveRect(el) : null;
      if (el && r) {
        const isPinnedElement =
          step.id === 'candles' ||
          step.id === 'dock' ||
          step.mobileSelector === '[data-tour="notes-toggle"]';
        const stickyHeader = document.querySelector('header.topbar') as HTMLElement | null;
        const topGuard = stickyHeader
          ? Math.ceil(stickyHeader.getBoundingClientRect().height) + 12
          : 56;
        if (!isPinnedElement && (r.top < topGuard || r.bottom > window.innerHeight - 96)) {
          const scrollTarget =
            window.getComputedStyle(el).display === 'contents'
              ? (el.firstElementChild as HTMLElement | null)
              : el;
          scrollTarget?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          scrollTimeout = window.setTimeout(measure, 280);
        }
      }
      measure();
    };

    const t1 = window.setTimeout(initLocate, 90);
    const t2 = window.setTimeout(measure, 240);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true, capture: true });
    return () => {
      alive = false;
      clearTimeout(t1);
      clearTimeout(t2);
      if (scrollTimeout !== null) clearTimeout(scrollTimeout);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, step, stepIdx]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSelectMobileTab(firstNpcId);
        onClose(false);
      } else if (e.key === 'ArrowRight') {
        setStepIdx((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, firstNpcId, steps.length, onClose, onSelectMobileTab]);

  if (!open || typeof document === 'undefined') return null;

  const isFirst = stepIdx === 0;
  const isLast = stepIdx === steps.length - 1;

  const finish = (applyStarter: boolean) => {
    onSelectMobileTab(firstNpcId);
    onClose(applyStarter);
  };

  return createPortal(
    <div className="tour-root" role="dialog" aria-modal="true" aria-label="Chronicler Primer">
      {!spot && <div className="tour-dim" />}
      {spot && (
        <div
          className="tour-spot"
          style={{
            left: `${spot.left}px`,
            top: `${spot.top}px`,
            width: `${spot.width}px`,
            height: `${spot.height}px`,
          }}
        />
      )}
      <div
        ref={cardRef}
        className="tour-card"
        style={{
          top: `${cardPos.top}px`,
          left: `${cardPos.left}px`,
          width: `${cardPos.width}px`,
        }}
      >
        <div className="tour-head">
          <span className="tour-progress">
            Chronicler’s Guide {stepIdx + 1} / {steps.length}
          </span>
          <button type="button" className="tour-skip" onClick={() => finish(false)}>
            Skip Guide
          </button>
        </div>
        <h4>{step.title}</h4>
        <p>
          {typeof window !== 'undefined' && window.innerWidth <= 860 && step.mobileBody
            ? step.mobileBody
            : step.body}
        </p>
        <div className="tour-dots" aria-hidden="true">
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              className={idx === stepIdx ? 'on' : idx < stepIdx ? 'done' : ''}
              onClick={() => setStepIdx(idx)}
              tabIndex={-1}
            />
          ))}
        </div>
        <div className="tour-actions">
          {!isFirst && (
            <button
              type="button"
              className="btn-ghost sm"
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            >
              Previous
            </button>
          )}
          {!isLast ? (
            <button
              type="button"
              className="btn-primary sm"
              onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
            >
              Next
            </button>
          ) : starterDemoEnabled ? (
            <>
              <button
                type="button"
                className="btn-ghost sm"
                onClick={() => finish(false)}
              >
                Explore Myself
              </button>
              <button
                type="button"
                className="btn-primary sm"
                onClick={() => finish(true)}
              >
                Load First Lead
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn-primary sm"
              onClick={() => finish(false)}
            >
              Begin Vigil
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
