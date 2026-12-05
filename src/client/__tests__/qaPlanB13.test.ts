import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  IDES_OF_MARCH_CASE,
  IRON_MASK_CASE,
  JOAN_OF_ARC_CASE,
  PAZZI_CONSPIRACY_CASE,
  PLAYABLE_CASE_LIST,
} from '../../shared/cases';
import { weaveChronicleEntry } from '../../shared/chronicleWeave';
import { resolveRecommendedCase } from '../../shared/dailySchedule';
import {
  createInitialGameState,
  DOUBT,
  resolveVerdict,
} from '../../shared/gameReducer';
import {
  buildVerdictShareCard,
  resolveEndingBodyDisplay,
} from '../../shared/shareCard';
import { DecameronSoundEngine } from '../audio/soundEngine';
import { RelicSeal } from '../components/ClassicalEmblem';
import { EndingScreen } from '../components/EndingScreen';
import { HomeCover, shouldShowSelectedActionStrip } from '../components/HomeCover';
import { Portrait } from '../components/Portrait';
import { VerdictDesk } from '../components/VerdictDesk';
import { renderVerdictCardCanvas } from '../utils/verdictCardCanvas';

const CJK_REGEX = /[\u4e00-\u9fff]/;

function readRepoFile(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

describe('QA Plan B (13-Issue Suite): Audio BGM Deduplication & Seamless Transitions (P1-4)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('fetches static case BGM once and never stops or restarts bgmSrc across opening -> play -> ending', async () => {
    const startedSources: Array<{ start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }> = [];
    const fakeDecoded = { duration: 60 } as unknown as AudioBuffer;

    let resolveFetch!: (val: { ok: boolean; arrayBuffer: () => Promise<ArrayBuffer> }) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise<{ ok: boolean; arrayBuffer: () => Promise<ArrayBuffer> }>((res) => {
          resolveFetch = res;
        })
    );

    const makeGain = () => ({
      gain: {
        value: 1,
        setTargetAtTime: vi.fn(),
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
        cancelScheduledValues: vi.fn(),
      },
      connect: vi.fn(),
      disconnect: vi.fn(),
    });

    class FakeAudioContext {
      public state: AudioContextState = 'running';
      public sampleRate = 44100;
      public currentTime = 0;
      public destination = {};
      public resume = vi.fn().mockResolvedValue(undefined);
      public suspend = vi.fn().mockResolvedValue(undefined);
      public createGain = vi.fn(() => makeGain());
      public createChannelMerger = vi.fn(() => ({ connect: vi.fn(), disconnect: vi.fn() }));
      public createDelay = vi.fn(() => ({
        delayTime: { value: 0 },
        connect: vi.fn(),
        disconnect: vi.fn(),
      }));
      public createBiquadFilter = vi.fn(() => ({
        type: 'lowpass',
        frequency: { value: 1000 },
        Q: { value: 1 },
        connect: vi.fn(),
        disconnect: vi.fn(),
      }));
      public createBuffer = vi.fn(() => ({
        getChannelData: () => new Float32Array(16),
      }));
      public decodeAudioData = vi.fn().mockResolvedValue(fakeDecoded);
      public createBufferSource = vi.fn(() => {
        const src = {
          buffer: null as AudioBuffer | null,
          loop: false,
          onended: null as (() => void) | null,
          connect: vi.fn(),
          disconnect: vi.fn(),
          start: vi.fn(),
          stop: vi.fn(),
        };
        startedSources.push(src);
        return src;
      });
    }

    vi.stubGlobal('window', {
      AudioContext: FakeAudioContext,
      setInterval: vi.fn(),
    });
    vi.stubGlobal('fetch', fetchMock);

    const engine = new DecameronSoundEngine();

    // Concurrent calls while initial fetch is still in flight
    engine.playCue('opening', 'crown-chamber', 'ides-of-march');
    engine.playCue('play', 'crown-chamber', 'ides-of-march');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Resolve the single fetch and flush microtasks
    resolveFetch({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(16),
    });
    await new Promise((r) => setTimeout(r, 20));

    expect(startedSources).toHaveLength(1);
    expect(startedSources[0].start).toHaveBeenCalledTimes(1);
    expect(startedSources[0].stop).not.toHaveBeenCalled();

    // Subsequent phase transition into ending must NOT stop or re-fetch
    engine.playCue('ending', 'crown-chamber', 'ides-of-march');
    await new Promise((r) => setTimeout(r, 10));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(startedSources).toHaveLength(1);
    expect(startedSources[0].stop).not.toHaveBeenCalled();

    // Explicit stopBgm stops current source and clears state
    engine.stopBgm();
    expect(startedSources[0].stop).toHaveBeenCalledTimes(1);
  });
});

describe('QA Plan B: Early Sealed Verdict Narrative & Warning Consistency (P1-3)', () => {
  it('rewrites early-seal body cleanly across all 10 cases when tapers remain, and preserves original text when candles === 0', () => {
    for (const caseDef of PLAYABLE_CASE_LIST) {
      const base = createInitialGameState(caseDef, { initialPhase: 'playing' });
      const officialChoices = Object.fromEntries(
        caseDef.facts.map((f) => [f.id, f.versions.find((v) => v.isOfficial)!.id])
      );

      // Early seal with 10/10 tapers still lit
      const earlyEnded = resolveVerdict({ ...base, candles: 10 }, officialChoices);
      expect(earlyEnded.ending?.id).toBe('sealed');
      const earlyBody = resolveEndingBodyDisplay(earlyEnded);
      expect(earlyBody).toContain('The vigil closed early with 10 of 10 wax tapers still lit');
      expect(earlyBody).not.toMatch(/All ten wax tapers have/i);
      expect(earlyBody).not.toMatch(CJK_REGEX);

      // Share card also matches early seal
      const earlyCard = buildVerdictShareCard(earlyEnded, { nightNumber: 1 });
      expect(earlyCard).toContain('The vigil closed early before a single truth was proven.');
      expect(earlyCard).not.toContain('All ten wax tapers burned down to ash.');

      // Exhausted tapers (candles === 0) keeps original sealed text and hook
      const exhaustedEnded = resolveVerdict({ ...base, candles: 0 }, officialChoices);
      expect(exhaustedEnded.ending?.id).toBe('sealed');
      const exhaustedBody = resolveEndingBodyDisplay(exhaustedEnded);
      expect(exhaustedBody).toBe(caseDef.endings.sealed.body);
      expect(exhaustedBody).toMatch(/^All ten wax tapers have /i);

      const exhaustedCard = buildVerdictShareCard(exhaustedEnded, { nightNumber: 1 });
      expect(exhaustedCard).toContain('All ten wax tapers burned down to ash.');
    }
  });

  it('shows non-blocking early seal notice on VerdictDesk when 0 facts proven and candles > 0, and renders coherent EndingScreen', () => {
    const fresh = createInitialGameState(IDES_OF_MARCH_CASE, { initialPhase: 'verdict' });
    const warnHtml = renderToStaticMarkup(
      React.createElement(VerdictDesk, {
        state: fresh,
        onSubmit: () => {},
        onBack: () => {},
      })
    );
    expect(warnHtml).toContain('verdict-early-warning');
    expect(warnHtml).toContain('10 burning wax tapers');

    // Once candles === 0 or a truth is proven, hide the early seal warning
    const zeroCandleHtml = renderToStaticMarkup(
      React.createElement(VerdictDesk, {
        state: { ...fresh, candles: 0 },
        onSubmit: () => {},
        onBack: () => {},
      })
    );
    expect(zeroCandleHtml).not.toContain('verdict-early-warning');

    const oneTruthId = IDES_OF_MARCH_CASE.facts[0].versions.find((v) => v.isTruth)!.id;
    const provenHtml = renderToStaticMarkup(
      React.createElement(VerdictDesk, {
        state: { ...fresh, unlockedVersionIds: [...fresh.unlockedVersionIds, oneTruthId] },
        onSubmit: () => {},
        onBack: () => {},
      })
    );
    expect(provenHtml).not.toContain('verdict-early-warning');

    // EndingScreen early seal output has no contradiction with Tapers Left: 10/10
    const earlyEnded = resolveVerdict(
      fresh,
      Object.fromEntries(
        IDES_OF_MARCH_CASE.facts.map((f) => [f.id, f.versions.find((v) => v.isOfficial)!.id])
      )
    );
    const endingHtml = renderToStaticMarkup(
      React.createElement(EndingScreen, {
        state: earlyEnded,
        initData: null,
        shareCardText: buildVerdictShareCard(earlyEnded),
        commentPosted: false,
        postingComment: false,
        commentNotice: null,
        onPostComment: () => {},
        onReplay: () => {},
        onHome: () => {},
        onSources: () => {},
      })
    );
    expect(endingHtml).toContain('The vigil closed early with 10 of 10 wax tapers still lit');
    expect(endingHtml).not.toContain('All ten wax tapers have guttered out');
  });
});

describe('QA Plan B: Chronicle Capitalization & 9:16 Poster Layout Without Void or Truncation (P1-7)', () => {
  it('enforces uniform uppercase initial letters after every colon prefix in cardSnippet across all 10 cases', () => {
    for (const caseDef of PLAYABLE_CASE_LIST) {
      const base = createInitialGameState(caseDef, { initialPhase: 'playing' });
      const allTruthIds = caseDef.facts.map((f) => f.versions.find((v) => v.isTruth)!.id);
      const provenState = {
        ...base,
        candles: 5,
        unlockedVersionIds: [...new Set([...base.unlockedVersionIds, ...allTruthIds])],
      };
      const officialChoices = Object.fromEntries(
        caseDef.facts.map((f) => [f.id, f.versions.find((v) => v.isOfficial)!.id])
      );
      const doubtChoices = Object.fromEntries(caseDef.facts.map((f) => [f.id, DOUBT]));
      const scapegoatFact = caseDef.facts.find((f) => f.versions.some((v) => v.scapegoat))!;
      const scapegoatChoices = {
        ...officialChoices,
        [scapegoatFact.id]: scapegoatFact.versions.find((v) => v.scapegoat)!.id,
      };

      for (const [src, choices] of [
        [base, officialChoices],
        [provenState, officialChoices],
        [provenState, scapegoatChoices],
        [base, doubtChoices],
      ] as const) {
        const ended = resolveVerdict(src, choices);
        const doc = weaveChronicleEntry(ended);
        for (const art of doc.articles) {
          const colonIdx = art.cardSnippet.indexOf(': ');
          if (colonIdx !== -1) {
            const afterColon = art.cardSnippet.slice(colonIdx + 2);
            expect(
              /^[A-Z]/.test(afterColon),
              `${caseDef.id} ${art.factId} snippet "${art.cardSnippet}" must capitalize after colon`
            ).toBe(true);
          }
        }
      }
    }
  });

  it('renders 9:16 Ex Libris poster across all 4 carriers with Archival Judgment Note and untruncated colophon', () => {
    const drawnTexts: string[] = [];
    const fakeCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      textAlign: 'left',
      textBaseline: 'top',
      shadowColor: '',
      shadowBlur: 0,
      shadowOffsetY: 0,
      save: vi.fn(),
      restore: vi.fn(),
      clip: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      beginPath: vi.fn(),
      closePath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      drawImage: vi.fn(),
      createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      measureText: vi.fn((text: string) => ({ width: text.length * 10 })),
      fillText: vi.fn((text: string) => {
        drawnTexts.push(text);
      }),
    };

    const fakeCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => fakeCtx),
      toDataURL: vi.fn(() => 'data:image/png;base64,stub'),
    };

    vi.stubGlobal('document', {
      createElement: vi.fn(() => fakeCanvas),
    });

    try {
      for (const caseDef of [
        IDES_OF_MARCH_CASE,
        JOAN_OF_ARC_CASE,
        PAZZI_CONSPIRACY_CASE,
        IRON_MASK_CASE,
      ]) {
        drawnTexts.length = 0;
        const s0 = createInitialGameState(caseDef, { initialPhase: 'playing' });
        const ended = resolveVerdict(
          s0,
          Object.fromEntries(
            caseDef.facts.map((f) => [f.id, f.versions.find((v) => v.isOfficial)!.id])
          )
        );
        const doc = weaveChronicleEntry(ended);
        const canvas = renderVerdictCardCanvas(doc, {
          streak: 3,
          flair: 'Town Bailiff',
          nightNumber: 1,
          subredditName: 'DecameronDaily',
        });
        expect(canvas.width).toBe(1080);
        expect(canvas.height).toBe(1920);
        expect(drawnTexts).toContain('ARCHIVAL JUDGMENT NOTE');
        expect(drawnTexts.some((t) => t.startsWith('EX LIBRIS'))).toBe(true);

        // Full colophon must appear across drawn lines with zero ellipsis truncation
        const combined = drawnTexts.join(' ');
        expect(combined).toContain(doc.colophon);
        expect(drawnTexts.some((t) => t.includes('…') && doc.colophon.startsWith(t.slice(0, 16)))).toBe(
          false
        );
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('QA Plan B: HomeCover Single CTA Deduplication & Tab Styling (P1-5 & P2-5)', () => {
  it('hides duplicate .home-actions CTA when selectedCase matches recommendedCase and removes Roman numerals & red dots', () => {
    const rec = resolveRecommendedCase([], {
      dayId: '2026-12-08',
      nightNumber: 1,
      caseId: IDES_OF_MARCH_CASE.id,
      masterVariant: false,
    });

    expect(shouldShowSelectedActionStrip(IDES_OF_MARCH_CASE.id, rec.caseId)).toBe(false);
    expect(shouldShowSelectedActionStrip(JOAN_OF_ARC_CASE.id, rec.caseId)).toBe(true);

    const sameHtml = renderToStaticMarkup(
      React.createElement(HomeCover, {
        selectedCase: IDES_OF_MARCH_CASE,
        dailyCase: IDES_OF_MARCH_CASE,
        recommended: rec,
        initData: null,
        onSelectCase: () => {},
        onBeginRecommended: () => {},
        onBeginDaily: () => {},
        onStartCase: () => {},
        onOpenSources: () => {},
        onOpenSettings: () => {},
      })
    );
    expect(sameHtml).toContain('Begin Vigil');
    expect(sameHtml).not.toContain('home-actions');
    expect(sameHtml).not.toContain('Open Dossier ·');
    expect(sameHtml).not.toContain('tab-roman');
    expect(sameHtml).not.toContain('tab-new-dot');
    expect(sameHtml).toContain('tab-count-pill');

    const diffHtml = renderToStaticMarkup(
      React.createElement(HomeCover, {
        selectedCase: JOAN_OF_ARC_CASE,
        dailyCase: IDES_OF_MARCH_CASE,
        recommended: rec,
        initData: null,
        onSelectCase: () => {},
        onBeginRecommended: () => {},
        onBeginDaily: () => {},
        onStartCase: () => {},
        onOpenSources: () => {},
        onOpenSettings: () => {},
      })
    );
    expect(diffHtml).toContain('home-actions');
    expect(diffHtml).toContain(`Open Dossier · ${JOAN_OF_ARC_CASE.title}`);
  });
});

describe('QA Plan B: Structural Guardrails for P0-1, P1-1, P1-2, P1-6 & P2-1..P2-5', () => {
  const cssSource = readRepoFile('src/client/styles.css');
  const appSource = readRepoFile('src/client/App.tsx');
  const endingSource = readRepoFile('src/client/components/EndingScreen.tsx');
  const cutsceneSource = readRepoFile('src/client/components/Cutscene.tsx');

  it('portals verdict poster modal to document.body above sticky topbar with Escape close & flex viewport lock (P0-1)', () => {
    expect(endingSource).toContain('createPortal');
    expect(endingSource).toContain("ev.key === 'Escape'");
    expect(cssSource).toMatch(/^\.modal\s*\{[^}]*z-index:\s*90/m);
    expect(cssSource).toMatch(/\.verdict-card-modal-box\s*\{[^}]*display:\s*flex[^}]*flex-direction:\s*column[^}]*overflow:\s*hidden/s);
    expect(cssSource).toMatch(/\.verdict-card-preview-frame\s*\{[^}]*flex:\s*1 1 auto[^}]*min-height:\s*0[^}]*height:\s*min\(54dvh,\s*500px\)/s);
    expect(cssSource).toMatch(/\.verdict-card-preview-frame img\s*\{[^}]*width:\s*100%[^}]*height:\s*100%[^}]*object-fit:\s*contain/s);
    expect(cssSource).toMatch(/height:\s*min\(48dvh,\s*400px\)/);
  });

  it('deduplicates mobile dock, keeps cost pill inside mobile Confront button, and positions Focus Bar above witness pane (P1-1 & P1-2)', () => {
    expect(appSource).toContain('dock-cost-inline');
    expect(appSource).toContain('dock-verdict-btn');
    expect(appSource).not.toContain('className="btn-ghost sm mobile-only notes-toggle"');
    expect(appSource).toContain('data-tour="notes-toggle"');
    expect(appSource).toContain('notes-backdrop');
    expect(appSource).toContain('npc-meta-row');
    expect(cssSource).toMatch(/\.dock-cost-hint\s*\{\s*display:\s*none;\s*\}/);
    expect(cssSource).toMatch(/\.dock \.dock-verdict-btn\s*\{\s*display:\s*none;\s*\}/);
  });

  it('enforces touch targets, eager relic/briefing portrait loading, fast caption & typewriter, and wrap-safe hints (P1-6 & P2-1..P2-5)', () => {
    expect(cssSource).toMatch(/\.topbar \.settings-trigger-btn\s*\{[^}]*min-width:\s*38px[^}]*min-height:\s*36px/s);
    expect(cssSource).toMatch(/\.meter-q::after\s*\{[^}]*inset:\s*-10px/s);
    expect(cssSource).toMatch(/\.case-history-btn\s*\{[^}]*min-height:\s*32px/s);
    expect(cssSource).toMatch(/\.cine-caption\s*\{[^}]*0\.84[^}]*0\.32s/s);
    expect(cssSource).toMatch(/\.hint-btns,\s*\.stuck-hint-actions\s*\{[^}]*flex-wrap:\s*wrap/s);
    expect(cutsceneSource).toContain('speed = 14');

    const relicHtml = renderToStaticMarkup(
      React.createElement(RelicSeal, {
        artKey: 'scroll',
        src: '/art/ides-of-march/ev_scroll.webp',
        title: 'Warning Scroll',
      })
    );
    expect(relicHtml).toContain('loading="eager"');

    const briefPortraitHtml = renderToStaticMarkup(
      React.createElement(Portrait, {
        caseId: IDES_OF_MARCH_CASE.id,
        witnessId: IDES_OF_MARCH_CASE.npcs[0].id,
        mood: 'calm',
        name: IDES_OF_MARCH_CASE.npcs[0].name,
        preloadAllMoods: false,
      })
    );
    expect((briefPortraitHtml.match(/<img /g) ?? []).length).toBe(1);
    expect(briefPortraitHtml).toContain('loading="eager"');
  });
});
