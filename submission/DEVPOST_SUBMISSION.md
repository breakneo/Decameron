# Decameron — Daily Historical Trials (Devpost Submission Package)

> **Hackathon:** Reddit's Game of the Day Hackathon (`redditgameofday2026.devpost.com`)  
> **App Name:** `decameron-daily`  
> **Developer Account:** `u/Break-Neo`  
> **Devvit App Page:** https://developers.reddit.com/apps/decameron-daily  
> **Live Test Subreddit (with `u/devvit-dev-bot` installed):** https://www.reddit.com/r/decameron_daily_dev/  
> **Direct Live Interactive Post (Night 1):** https://www.reddit.com/r/decameron_daily_dev/comments/1yex4i7/decameron_night_1_the_ides_of_march_caesars_last/  
> *(Note: Primary demo subreddit `r/DecameronDaily` is currently awaiting admin review for a false-positive Rule 2 ban — appealed via `r/ModSupport` & `r/Devvit` https://www.reddit.com/r/Devvit/comments/1yexi3e/. Once unbanned, `v0.0.6` will be installed there immediately; until then, `r/decameron_daily_dev` with `u/devvit-dev-bot` serves as the live verified playtest venue.)*

---

## 1. Project Name & Elevator Pitch (Tagline)

**Project Name:**  
`Decameron — Daily Historical Trials`

**Tagline (<= 200 chars):**  
`A 5-minute daily historical cross-examination mystery inside Reddit posts: expose lies across 3 sworn witnesses before 10 wax tapers burn out, seal history, and share spoiler-free verdicts.`

---

## 2. About the Project (Copy-Paste Ready for Devpost Story)

### Inspiration
Most daily web games ask players to guess a word or arrange tiles in silence. We wanted to ask a richer question tailored to Reddit's love of history, debate, and detective work: **what if every morning's subreddit post dropped you onto a candlelit magistrate's bench to cross-examine three sworn witnesses from one of history's great unsolved controversies—in five tense minutes?**

Named after Boccaccio's *Decameron* (ten tales told across ten nights), **Decameron** adapts contested moments from European and Mediterranean history—from Caesar's final night in 44 BC to the fall of the Knights Templar in 1307—into tight, deterministic daily courtroom duels built natively for **Devvit Web**.

### What it does
Every day at `00:00 UTC`, Decameron's Reddit scheduler opens a fresh historical tribunal directly inside a Reddit post:

- **One-Click Illuminated Inline Splash → Fullscreen Courtroom:** Inside the Reddit feed's `512px` inline slot, players see a crisp, zero-scroll gilded manuscript cover with today's oil painting and a single red wax CTA (**Open the Dossier**). One click triggers Devvit's Expanded Mode and drops the player straight into the rain-swept opening cinematic—no double clicks, no cluttered scrollbars.
- **Ten Wax Tapers (`10` Turns Until Dawn):** Cross-examining a pair of statements burns `1` wax taper. On Tier II–III trials, careless pairings cost `2` tapers, while piercing a witness's prior excuse (*Bluff*) costs `0`. A sticky candle bar shifts through three urgency phases (*Calm → Tense → Critical*) with flickering flames and smoke-off tremor as dawn approaches.
- **4 × 3 Sworn Deposition Matrix + 3 Sealed Relics:** Three historical witnesses present 12 scannable deposition slips alongside 3 physical relics. Tapping any slip opens the **Focus Statement Bar** with full bite-sized English prose (16–26 words), inline historical glossary tooltips, and studio-grade **pre-recorded English voice acting**.
- **Mathematically Verified Contradictions & Chain Reactions:** Pair two conflicting statements (or a statement and a relic) and press **Confront**. Caught lies strike through in Venetian crimson, spike **Cracks**, erode **Composure (Guard)** to unlock each witness's wax-sealed 4th deposition, and—on Tier III trials—trigger **same-card revision cascades** where a witness's coerced cover story creates a brand-new contradiction.
- **4 Core Doubts, 5 Historical Endings & Period Archival Chronicles:** At the Verdict Desk, players decide what enters official history (*Veritas Sealed*, *Curia Amnesty*, *Clerk Condemned*, *Half Chronicle*, or *Dossier Sealed*), compare their ruling line-by-line against primary historians (Plutarch, Suetonius, Coroner's Inquest rolls, Rouen trial transcripts, etc.), and receive a real-time woven chronicle rendered on one of four period carriers (*Roman Papyrus Scroll*, *Medieval Illuminated Vellum*, *Renaissance Letterpress Folio*, or *Enlightenment Secret Dossier*).
- **Full-Cast Audiovisual Production (Zero Runtime API Calls):** Season 1 ships **10 complete nights across 4 thematic books & 3 escalating difficulty tiers**, bundled with **488 pre-recorded English voice lines** (`378` character lines + `110` narrator lines), **290 custom chiaroscuro oil paintings (WebP)**, **10 bespoke period classical scores**, and procedural Web Audio courtroom foley (gavel strikes, quill scratches, wax seals, candle crackles).
- **Native Reddit Community Loop:**
  - **The Court of Reddit:** Post-verdict telemetry comparing your verdict against the subreddit's 5-ending distribution and daily **High Bench** leaderboard.
  - **One-Click Spoiler-Free Comment Reports (`runAs: 'USER'`):** Wordle-style `🟩 / 🟨 / 🟥 / ⬜` verdict grids posted straight to the thread comments—zero witness names or plot spoilers.
  - **Automatic Streaks & Reddit User Flair Progression:** Consecutive daily verdicts advance your streak and automatically promote your subreddit User Flair from **Novice Scribe** → **Town Bailiff** → **Royal Inquisitor** → **Grand Chronicler**.
  - **Offline 9:16 Ex Libris Poster Export:** Instant HTML5 Canvas export of a bespoke Western Ex Libris keepsake poster combining your ending oil painting, woven chronicle, streak, and crimson wax seal.

### How we built it
- **Devvit Web Architecture (`@devvit/web` 0.15.6):**
  - **Client (`src/client/`):** React 19, TypeScript, Vite (`dist/client`), and an **Illuminated Manuscript & Candlelit Parchment Library** visual system engineered for strict Devvit CSP compliance—zero external CDNs, zero runtime LLM calls, 100% static local asset bundle.
  - **Deterministic Pure Engine (`src/shared/`):** Pure TypeScript reducer (`gameReducer.ts`), an 8-gate mathematical integrity & solvability validator (`caseValidator.ts`) proving every dossier is strictly winnable within 10 tapers with verified Tier III same-card cascades, a real-time chronicle weaver (`chronicleWeave.ts`), and a progressive `Tier I → II → III` daily recommender (`dailySchedule.ts`).
  - **Server (`src/server/`):** Hono HTTP API (`dist/server/index.cjs`) using Devvit Redis atomic counters/hashes/sorted sets for breakpoint session persistence (`/api/state`), atomic verdict submission & leaderboards (`/api/submit-verdict`, `/api/leaderboard`), spoiler-free comment posting (`/api/post-comment`), daily UTC scheduler (`/internal/scheduler/daily-post`), and Moderator Menu triggers (`/internal/menu/daily-post`).
- **Offline Production Pipeline:**
  - Dual-model **Gemini 3.8 TTS** (`gemini-3.8-flash-tts` for 378 character lines across 30 distinct historical voices; `gemini-3.8-flash-lite-tts` for 110 opening/relic/verdict narrations), **Lyria** classical chamber scores (10 bespoke tracks), and **Imagen** oil-painting generation compressed to lightweight WebP (`290` images in ~`12 MB`).

### Challenges we ran into
1. **Inline `512px` vs. Expanded Mode Friction on Live Reddit:** Our first live Reddit test exposed two subtle Devvit WebView traps: rendering a full 10-case library inside Reddit's `512px` inline post box pushed the primary CTA below the fold, and returning early after `requestExpandedMode()` forced players to click **Begin Vigil** twice. We solved both by building a dedicated zero-scroll `InlineSplashCard` paired with official `getWebViewMode()` / `addWebViewModeListener()` detection and a short-lived `sessionStorage` launch-intent bridge so one click enters the courtroom seamlessly.
2. **Making Complex Historical Logic Playable in 5 Minutes on Mobile WebViews (`390×660`):** Reddit's mobile WebView leaves very tight vertical real estate. After two rounds of ruthless dual-viewport QA (`1440×900`, `390×844`, and `390×660`), we stripped card surfaces down to scannable micro-summaries, consolidated controls into a single `⚙ Settings` modal, compressed the mobile Confront Dock from `139px` to `83px` with inline taper badges, and moved full English depositions into a focused reading bar.
3. **Guaranteeing Mathematical Fairness Across 10 Handcrafted Tribunals:** Every single case passes automated Vitest verification proving zero broken art/audio URLs, exact 12-card alignment, zero unsolvable lock states, verified Tier III same-card revision chains, and exact taper-cost preview parity.

### Accomplishments that we're proud of
- **All 10 Season 1 Nights 100% Complete & Fully Voiced (`488/488`):** Zero placeholder art, zero silent fallback chapters, zero truncated endings—every witness in every dossier from 44 BC Rome to 1703 Paris speaks aloud over period-authentic classical strings.
- **87/87 Automated Tests Green Across 13 Test Suites:** Covering mathematical case integrity, 290/290 physical oil-painting resolution, 488/488 voice coverage, Hono server Redis/Reddit API endpoints, dual-viewport QA regressions, and Devvit Inline→Expanded handoff.
- **True Zero-Dependency Offline Resilience:** Runs smoothly inside Reddit's strict CSP sandbox with instant asset loading, offline Canvas Ex Libris poster generation, and graceful persistence across mid-trial returns.

### What we learned
- Designing **Reddit-first** means respecting the `512px` inline feed frame as a theater marquee—not a miniature website—and using Expanded Mode as the stage curtain.
- Automated Playwright/browser QA on exact Reddit mobile WebView dimensions (`390×660`) catches real friction (dock height, sticky bar overlap, modal z-index stacking) that unit tests alone never reveal.
- Deterministic historical writing backed by strict mathematical validators creates far tighter "aha!" detective moments than unpredictable runtime LLM dialogue.

### What's next for Decameron
- **Season 2 & Community-Voted Dossiers:** Expanding from 10 nights to 30+ dossiers across Ancient, Medieval, Renaissance, and Early Modern history, letting subreddits vote in thread comments on next week's historical trial.
- **Master Mode & Cross-Subreddit Tournaments:** Activating the built-in Master Variant ruleset (tighter taper budgets and deeper bluff chains) for weekend community tournaments and seasonal Grand Chronicler badges.

---

## 3. Built With (Devpost Tags)
`devvit-web`, `reddit-devvit`, `react`, `typescript`, `hono`, `redis`, `vite`, `vitest`, `html5-canvas`, `web-audio-api`, `gemini-tts`, `lyria`

---

## 4. Included Media Assets (`submission/`)
- **Demo Video (< 60s, 1280×720, H.264 MP4 with Classical Score & 3.8 TTS Voiceover):** `submission/decameron_demo_55s.mp4`
- **Devpost Image Gallery (Clean English, 2x Retina PNG):**
  1. `submission/screenshots/01_inline_splash.png` — Inline `512px` Gilded Manuscript Marquee
  2. `submission/screenshots/02_library_shelf.png` — Season 1 Ten-Night Illuminated Library (4 Books · 3 Tiers)
  3. `submission/screenshots/03_opening_cinematic.png` — Rain-Swept Opening Theater with 3.8 TTS Narration
  4. `submission/screenshots/04_cross_examination.png` — Candlelit Cross-Examination Bench & Focus Statement Bar
  5. `submission/screenshots/05_contradiction_hit.png` — Contradiction Exposed (Crimson Revision Strike & Witness Crack)
  6. `submission/screenshots/06_ending_chronicle.png` — Woven Historical Chronicle & Court of Reddit Verdict
  7. `submission/screenshots/07_ex_libris_poster.png` — Offline 9:16 Ex Libris Archival Poster Preview
