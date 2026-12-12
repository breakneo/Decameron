# Decameron — Daily Historical Trials

[![Play Live](https://img.shields.io/badge/Play_Online-decameron.breakneo.cv-0f3d99?style=flat-square)](https://decameron.breakneo.cv)
[![License: BSD-3-Clause](https://img.shields.io/badge/License-BSD--3--Clause-blue?style=flat-square)](LICENSE)

> **Play Standalone Web Edition (Zero Login, All 10 Nights Playable)**: **[https://decameron.breakneo.cv](https://decameron.breakneo.cv)**  
> **10 Nights · 488 Full English Voiced Lines (100% Complete) · 290 Chiaroscuro Oil Paintings · 14 Classical Lyria Scores · Zero External CDNs**

| The Library Shelf | Cross-Examination Bench | Offline 9:16 Ex Libris Poster |
| :---: | :---: | :---: |
| ![Decameron Library Shelf](submission/screenshots/02_library_shelf.png) | ![Decameron Cross-Examination](submission/screenshots/04_cross_examination.png) | ![Decameron Ex Libris Poster](submission/screenshots/07_ex_libris_poster.png) |

---

**A daily Reddit Devvit Web historical cross-examination mystery game.**  
*One dark night, three sworn accounts. What parchment claims is seldom the truth; your quill seals history.*

Built for **Reddit's Game of the Day Hackathon**, **Decameron** turns contested moments from European and Mediterranean history into crisp, 5-minute daily courtroom duels inside Reddit posts—styled as an **Illuminated Manuscript & Candlelit Parchment Library** (deep walnut desk, warm ivory vellum cards, iron-gall ink, medieval ultramarine, burnished gilt, and Venetian crimson wax).

---

## Core Gameplay

Every vigil places you at the magistrate's bench before dawn with a single objective: expose the lies buried across three witnesses' sworn depositions and decide what enters the official chronicle.

- **Ten Wax Tapers (`10` Turns Until Dawn):** Every cross-examination burns `1` wax taper. On Tier II–V tribunals, pairing unrelated cards costs `2` tapers; piercing a witness's prior excuse costs `0`. Three urgency stages (*Calm*, *Tense*, *Critical*) shift the sticky flame tray, candle flicker physics, and stage vignette as daybreak closes in.
- **Aligned 4 × 3 Sworn Deposition Matrix (`12` Slips) + `3` Sealed Physical Relics:** Each of the three witnesses gives four time-watch statements (`16–26` words of bite-sized English prose). Cards display concise scannable titles on the bench, while tapping or hovering opens the full sworn English statement, glossary tooltips, and spoken narration in the **Focus Statement Bar**.
- **9 Mathematically Verified Contradiction Rules:** Pair any two contradicting depositions—or a deposition against a physical relic—and press **Confront**. Caught lies strike through in crimson and force revised testimony.
- **Cracks, Composure & Bluff-Piercing:** Raising **Cracks** forces full confession; lowering **Composure (Guard)** via counter-accusation unlocks each witness's wax-sealed 4th deposition. On Tier II–III trials, poised witnesses initially deflect sharp probes with plausible excuses (*Bluffs*); breaking their composure lets you pierce those excuses for `0` wax tapers.
- **Tier III Same-Card Revision Cascades:** High-tier tribunals include mandatory chain reactions where forcing a witness to revise a card creates a brand-new contradiction on that same card against another witness.
- **4 Core Doubts & 5 Historical Endings:** Seal your ruling at the Verdict Desk (*Veritas Sealed*, *Curia Amnesty*, *Clerk Condemned*, *Half Chronicle*, or *Dossier Sealed*), compare your ruling line-by-line against primary historians, and weave a real-time personalized chronicle entry rendered on one of four period archival carriers (*Roman Papyrus Scroll*, *Medieval Illuminated Vellum*, *Renaissance Letterpress Folio*, or *Enlightenment Secret Dossier*).

---

## Reddit-Native Community Features

- **The Court of Reddit (Embedded Post-Verdict Telemetry):** Immediately after sealing a verdict, compare your ruling against the global subreddit distribution across all 5 endings, inspect today's top **High Bench** leaderboard, and track average tapers remaining.
- **Wordle-Style Spoiler-Free Comment Reports:** One click posts a formatted, spoiler-free chronicle grid (`🟩 / 🟨 / 🟥 / ⬜`, rank, tapers left, and streak—zero witness names) directly into the Reddit post's comments (`runAs: 'USER'`).
- **Offline 9:16 Ex Libris Archival Poster:** Dual-track alongside the comment report, **Preview & Share Archival Poster** renders a 1080×1920 Western Ex Libris keepsake PNG completely offline on HTML5 Canvas—combining local oil-painting artwork, your real-time woven chronicle, streak & flair record, and scalloped crimson wax seal.
- **Daily Streaks & Automatic Reddit User Flair:** Consecutive daily verdicts advance your streak and automatically promote your subreddit User Flair: **Novice Scribe** → **Town Bailiff** → **Royal Inquisitor** → **Grand Chronicler**.
- **Daily UTC Scheduler + Progressive Tier 1 → 2 → 3 Onboarding:** Automated daily posts (`0 0 * * *` UTC, calibrated to launch Night 1 on `2026-12-08`) plus a Moderator Menu action (*Create Today's Decameron Trial*). On the home shelf, `resolveRecommendedCase` guides players through **Tier I → Tier II → Tier III** without skipping ahead while keeping all 10 Season 1 Archive dossiers open for free exploration.

---

## Season 1 Catalog — Ten Nights Across Four Books

| Night | Dossier | Era & Place | Book | Tier | Archival Carrier |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **I** | *The Ides of March: Caesar's Last Night* | 44 BC · Rome | Crown & Dagger | Tier I | Roman Papyrus Scroll |
| **II** | *The Death of Christopher Marlowe* | 1593 · Deptford, London | Chronicles & Lore | Tier I | Renaissance Letterpress Folio |
| **III** | *The Return of Martin Guerre* | 1560 · Toulouse | Magistrate's Docket | Tier I | Renaissance Letterpress Folio |
| **IV** | *The Pazzi Conspiracy* | 1478 · Florence | Trials of State | Tier I | Renaissance Letterpress Folio |
| **V** | *The Princes in the Tower* | 1483 · London | Crown & Dagger | Tier II | Medieval Illuminated Vellum |
| **VI** | *The Murder at Kirk o' Field* | 1567 · Edinburgh | Magistrate's Docket | Tier II | Renaissance Letterpress Folio |
| **VII** | *The Relapse of Joan of Arc* | 1431 · Rouen | Trials of State | Tier II | Medieval Illuminated Vellum |
| **VIII** | *The Man in the Iron Mask* | 1703 · Paris | Chronicles & Lore | Tier II | Enlightenment Secret Dossier |
| **IX** | *The Poisoned Cup of Alexander* | 323 BC · Babylon | Crown & Dagger | Tier III | Roman Papyrus Scroll |
| **X** | *The Fall of the Knights Templar* | 1307 · Paris | Trials of State | Tier III | Medieval Illuminated Vellum |

---

## Architecture & Self-Contained Offline Bundle

Decameron is engineered for **zero external runtime API calls, zero third-party CDNs, and strict Devvit CSP compliance**:

- **Client (`src/client/`):** React 19 + TypeScript + Vite (`dist/client`). Pre-bundled WebP chiaroscuro oil paintings (`public/art/<caseId>/`), pre-rendered dual-tier English character & narrator MP3 voice recordings (`public/audio/voice/`), 14 period classical acoustic BGM tracks (`public/audio/bgm/`), Web Audio procedural foley (gavel, quill, wax seal, page turn, candle burn), and 100% offline HTML5 Canvas 9:16 poster export.
- **Shared Pure Engine (`src/shared/`):** Deterministic game reducer (`gameReducer.ts`), 8-gate mathematical integrity & cascade validator (`caseValidator.ts`), real-time 4-carrier chronicle weaver (`chronicleWeave.ts`), UTC daily scheduler & progressive tier recommender (`dailySchedule.ts`), and spoiler-free share card builder (`shareCard.ts`).
- **Devvit Server (`src/server/`):** Hono HTTP server bundled via esbuild (`dist/server/index.cjs`), backed by Devvit Redis atomic counters/sorted sets (`storage.ts`) and Reddit API integrations (`/api/init`, `/api/state`, `/api/submit-verdict`, `/api/post-comment`, `/api/leaderboard`, `/internal/scheduler/daily-post`, `/internal/menu/daily-post`, `/internal/on-app-install`, `/internal/on-app-upgrade`).

---

## Local Development, Verification & Deployment

### Prerequisites
- Node.js `>= 20`
- npm `>= 10`
- Devvit CLI (`npm i -g devvit`) for subreddit playtesting & upload

### Commands

```bash
# Install dependencies
npm install

# Run local preview dev server (client standalone preview mode)
npm run dev

# Full TypeScript check
npx tsc --noEmit

# Run complete Vitest integrity, UI guardrail, voice, art & server API suites
npm test

# Build production client (dist/client) and Devvit server bundle (dist/server/index.cjs)
npm run build

# Playtest on your Reddit Devvit test subreddit (configured in devvit.json)
npx devvit playtest r/DecameronDaily

# Upload a new version to Reddit Devvit
npx devvit upload
```

---

## License

BSD-3-Clause
