# AntiStrat.gg

> *"See where their Operator holds, when their utility drops, and the exact window to break the setup."*

[![Hackathon](https://img.shields.io/badge/Hackathon-Cloud9%20x%20JetBrains%202026-00AEEF?style=flat-square)](#overview)
[![Category](https://img.shields.io/badge/Category-Category%201%3A%20VAL%2FGC-FF4655?style=flat-square)](#overview)
[![Stack](https://img.shields.io/badge/Stack-React%2019%20%7C%20TypeScript%20%7C%20Tailwind%20CSS%20v4-1EE0B2?style=flat-square)](#tech-stack--project-structure)
[![Tests](https://img.shields.io/badge/Tests-8%2F8%20passing-10B981?style=flat-square)](#getting-started-local-setup--verification)
[![License](https://img.shields.io/badge/License-MIT-E8C362?style=flat-square)](./LICENSE)

**Links:**
- **Live Demo:** `[Live Demo URL]`
- **3-Minute Demo Video:** `[3-Minute Demo Video URL]`
- **Submission Track:** Cloud9 x JetBrains: *Sky's The Limit Hackathon 2026* — Category 1 (VAL/GC)

---

## Overview

**AntiStrat.gg — The Utility-Timing & Operator Threat Engine** is a 100% client-side tactical scouting web application built for VALORANT and Game Changers (GC) coaches, analysts, and IGLs.

### The Problem
Coaches spend hours jumping between VOD timestamps, static heatmaps, and manual spreadsheets just to answer two connected questions: *when does the opponent's site/mid utility actually fade*, and *where is their Operator holding when it happens*? Reviewing utility timings and sniper economy habits in separate tools hides the exact mid-round exploit window.

### The Solution
AntiStrat.gg unifies both Category 1 blueprints — a **Utility Placement & Ability Analysis Engine** and an **Operator Tendency & Sniper Profiler** — onto one interactive round-clock timeline (`1:40` → `0:00`). Coaches can filter by map, side, buy type, team, and focus player, inspect live SVG layers, click directly from auto-detected **Vulnerable Windows** into supporting GRID Round IDs, upload custom `.json` / `.jsonl` logs, and export a 1-page pre-match **Coach Brief** in seconds.

---

## Key Features

- **All 13 Official Standard VALORANT Maps**
  - **Active Competitive Pool (7):** `Abyss` (outer-wall death drops, A Tunnel & Mid), `Bind` (no Mid, two one-way teleporters `A→B` & `B→A`), `Corrode` (three-lane salt fortress, Mid → A Link), `Haven` (3 sites `A`/`B`/`C`, C Garage), `Lotus` (3 sites, rotating stone doors), `Summit` (3 droppable walls), `Sunset` (Mid Courtyard & Market door).
  - **Classic / Out of Rotation (6):** `Ascent` (sealable bomb doors), `Breeze` (wide long-range lanes & wood doors), `Fracture` (H-shaped layout, dual attacker spawns, cross ziplines), `Icebox` (vertical containers & A zipline), `Pearl` (compact Mid & long B ramp), `Split` (Mid Vent & two rope ascenders).
  - Every map uses a distinct top-down SVG minimap in `src/data/mapGeometry.ts` with labeled sites, chokes, and special map mechanics, grouped with `Active Pool` / `Classic` badges.
- **Interactive Round-Clock Scrubber (`1:40` → `0:00`)**
  - Play/Pause countdown, `1x / 2x` speed toggle (`500ms` / `250ms` per second), Reset to `1:40`, drag slider, clickable Event Log rows, and live opacity animation across Utility, Op Sightlines, and Duels (`opacityAtClock`).
- **Dynamic Multi-Filter Engine & Independent SVG Layer Toggles**
  - Live filtering across **Map**, **Side** (`Defense` / `Attack`), **Buy Type** (`All`, `Full Buy`, `Eco`, `Pistol`), **Opponent Team**, and **Focus Player** (available on **both desktop and mobile** viewports).
  - Independent SVG toggle chips for **`Utility`**, **`Op Sightlines`**, **`Kill/Death Vectors`**, and **`Gap Zones`** — with Gap Zones remaining toggleable even when inspecting a single focused round.
- **Operator Economy Profiler**
  - Computes Full Buy Op pick rate, Post-Pistol force rate, average first contact timestamp (**strictly from Operator rounds**), Op duel K/D, dominant buy trigger, primary Op player, and an Aggression vs. Anchor meter (cleanly displays `N/A` when zero Operator rounds exist in the active filter slice).
- **Auto-Detected Vulnerable Windows & Clickable GRID Round IDs**
  - Automatically surfaces up to 3 actionable callouts (utility fade gap, over-exposed Operator duel cluster, and weakest repeated default setup) with plain-English exploit calls and clickable **GRID Round ID** badges that switch to the Timeline, highlight that round, and jump the clock straight to the window start.
- **Utility Coverage Chart & Top 5 Repeated Default Setups**
  - 10-second `Utility Coverage vs. Round Clock` bar chart aligned to a shared **60% safe** threshold (`< 60%` gap / amber, `< 36%` critical / red) with click-to-jump timestamps, plus a sortable **Top 5 Repeated Default Setups** table with frequency, win rate, average cast time, primary agents, and counter-utility recommendations.
- **Upload GRID Log (`.json` / `.jsonl`)**
  - Client-side parser supporting full match JSON objects/arrays and flat JSONL event streams — including proper `op_pickup` parsing, strict map name validation, finite `0` coordinate/`0:00` timestamp preservation, `localStorage` persistence, file input reset for re-uploads, auto-selection of the uploaded team/map, and a 1-click **Load Demo GRID Match** generator.
- **Export Coach Brief (1-Page Scouting Report)**
  - Synced to the active filter slice with one-click **Copy MD**, **Download `.md`**, and **Print / Save PDF** (`window.print()` with dedicated `@media print` styling).
- **First-Load Splash & 5-Card Tactical Lobby**
  - Full-bleed editorial splash screen (`?autostart=1` jumps straight to the lobby), 5-card staggered roster lineup with the primary Operator centered, map pool rotator, and a filterable Match Archive (52 preloaded deterministic matches / 832 rounds).

---

## Methodology Write-Up

1. **Spatial & Temporal Normalization**
   - Every map event (`utility`, `duels`, and `operatorPickup.sightline`) is normalized onto a `0–100` SVG coordinate grid matching each map's geometry in `src/data/mapGeometry.ts`.
   - Round timestamps are expressed in **seconds remaining** on the VALORANT round clock (`100` = `1:40`, `0` = `0:00`). Both the parser (`toFiniteNumber` using `Number.isFinite`) and formatter (`formatRoundTime`) preserve valid `0` coordinates and `0:00` timestamps without falsy-coercion bugs.
2. **Utility Clustering & Coverage Gap Scoring**
   - Utility casts are clustered by `type | abilityName | zone` to compute mean coordinates, cast timing bounds, average duration, and round frequency percentage.
   - The clock is split into ten 10-second buckets (`1:40–1:30` down to `0:10–0:00`). A round is marked *covered* in a bucket if any filtered player's utility active span `[timestamp - max(4, duration), timestamp]` overlaps the bucket.
   - Severity and `isGap` share a single source of truth exported from `src/utils/analytics.ts`: **`SAFE_COVERAGE_THRESHOLD_PCT = 60`** (`< 60%` = `amber` / gap, `< 36%` = `red` / critical). The Performance chart, Vulnerable Windows, and Coach Brief all agree identically.
3. **Operator Duel Vectors & Economy Triggers**
   - Operator pickups are categorized by economy trigger (`Full Buy Anchor`, `Post-Pistol Force`, `Saved Op`, `Bonus Round Gamble`, `Hero Buy`), paired with sightline vectors, bank remaining, hold start time, and a `0–100` aggression score.
   - `fullBuyPickRatePct`, `postPistolForcePct`, `avgFirstContactSec`, `opKdRatio`, and `aggressionIndex` are derived strictly from the active filtered slice — with `avgFirstContactSec` and `aggressionIndex` returning `null` (`N/A`) when `opRounds.length === 0` rather than synthesizing placeholder metrics.
4. **Dynamic Vulnerable Window Detection**
   - **Window 1 (Utility Fade Gap):** Selects the lowest-coverage 10s bucket, derives the exposed zone from the **modal utility zone** in uncovered filtered rounds (never hardcoded), and reports the true non-inflated WR drop (`Math.max(0, overallWr - punishedWr)`).
   - **Window 2 (Operator Punishment Cluster):** Filters Operator deaths by `filters.player`, computes the true **modal zone** across those duels (`findModeZone`), averages death timestamps, and reports the actual WR delta (`Math.max(0, overallWr - wrWhenDead)`). Falls back to predictable Op contact timing (`0%` drop) only when no Op deaths exist.
   - **Window 3 (Weakest Default Setup Fade):** Ranks repeated setups by win rate and occurrence count, computes primary smoke/utility fade timing, and links directly to the setup's counter-utility plan and evidence rounds.

> **Data Note:** Built-in telemetry (`src/data/sampleMatches.ts`) is deterministic, reproducible GRID-style sample data generated client-side (52 matches / 832 rounds across all 13 maps). Individual player economy/loadout columns (`Est. Econ` / `Est. Equip`) and the red enemy round-strip bars (`Red = Est. Enemy`) are explicitly labeled as estimates derived from round buy values.

---

## JetBrains Tools Used

| Tool | Role During Development | Supporting Evidence |
| :--- | :--- | :--- |
| **WebStorm** | Primary TypeScript/React IDE for project navigation, strict `tsc --noEmit` diagnostics, SVG coordinate editing across all 13 maps, refactoring shared analytics thresholds, and running `node:test` suites. | Commit local `.idea/` workspace config when pushing from WebStorm |
| **JetBrains Air** | Agentic workspace orchestration for planning multi-file UI/analytics changes, reviewing diffs before applying, and coordinating verification loops across parser, analytics, and React views. | Commit local `.air/` session artifacts when present |
| **AI Coding Agent Junie** | Assisted with iterative codebase audits, edge-case detection (`op_pickup` parsing, falsy `0` coercion, player-scope leaks), and generating targeted unit/regression tests. | Commit local `.junie/` task history/guidelines when present |

> **Submission Checklist Note:** This snapshot does not include `.idea/`, `.air/`, or `.junie/` directories in the workspace root yet. Before final hackathon submission, commit your local JetBrains configuration folder(s) to the GitHub repository as supporting evidence for judges.

---

## AI-Powered Workflow Story

Building a multi-view tactical scouting engine covering all 13 VALORANT maps under hackathon time constraints worked because we paired AI-assisted iteration with strict verification gates rather than shipping unverified generated code:

1. **Rapid Scaffolding & Visual Direction:** We translated the tactical VALORANT match-details layout into modular React components (`Splash` → `5-Card Lobby` → `Scoreboard` / `Performance` / `Anti-Strat` / `Timeline`) with custom SVG map geometry for all 13 maps — including special mechanics like Bind's one-way teleporters, Lotus's rotating stone doors, Summit's droppable walls, and Fracture's dual-spawn ziplines.
2. **Adversarial QA Audit (No Edits First):** Before polishing for submission, we ran a strict read-only QA audit inspecting every feature against the actual source code rather than trusting visual appearance. That audit exposed real, subtle defects:
   - JSONL `op_pickup` events were silently falling through into the `Smoke` (`'Dark Cover'`) utility branch instead of populating `round.operatorPickup`.
   - `Number(...) || default` coercions were silently overwriting valid `0` map coordinates and `0:00` timestamps, and unknown map names silently defaulted to `'Ascent'`.
   - `ScoreboardView` omitted `filters.map` when building roster economy rows.
   - `buildVulnerableWindows` contained synthetic WR-drop floors/offsets (`+14`, `+12`, `16`, `10–12`), ignored `filters.player`, hardcoded Window 1's zone to `anchors[1]`, and selected `opDeathsAll[0].duel.zone` instead of the true mode.
   - Chart safe-line labeling (`60%`) disagreed with `analytics.ts` (`< 58%` amber / `isGap` restricted to `80–30`), and `Gap Zones` disappeared during single-round focus even while toggled on.
3. **Targeted Priority Fixes & Regression Tests:** We resolved all 10 prioritized defects in order — switching to `Number.isFinite` parsing, strict map validation, true modal zone calculation, nullable Op metrics (`N/A` when zero Op rounds exist), shared `SAFE_COVERAGE_THRESHOLD_PCT = 60`, mobile Focus Player filtering, honest `Est. Econ` / `Est. Equip` labeling, and theme cleanup in `UploadModal` — and locked them down with automated regression tests in `src/utils/analytics.test.ts`.
4. **Automated Confidence Gate:** Every change batch was gated on `npx tsc --noEmit`, `npx tsx --test src/utils/analytics.test.ts` (**8/8 passing**), and `npm run build`.

---

## Tech Stack & Project Structure

- **Frontend:** React `19`, TypeScript `7`, Tailwind CSS `v4`, Lucide React (`0.546`)
- **Build & Dev Server:** Vite `8` (`@vitejs/plugin-react`, `@tailwindcss/vite`)
- **Testing & Typechecking:** Node.js built-in test runner (`node:test` + `tsx`), `tsc --noEmit`
- **Persistence:** Browser `localStorage` for uploaded custom GRID logs (100% client-side; no backend database or API key required)

```text
.
├── LICENSE                         # MIT License
├── README.md                       # Project documentation
├── index.html                      # Entry HTML & metadata
├── metadata.json                   # App metadata
├── package.json                    # Scripts & dependencies
├── tsconfig.json                   # TypeScript configuration
├── vite.config.ts                  # Vite configuration
└── src/
    ├── App.tsx                     # App shell, navigation (Splash/Lobby/Match Views), filter & clock state
    ├── index.css                   # Tailwind v4 imports, custom Valorant-inspired theme utilities & print rules
    ├── main.tsx                    # React entry point
    ├── assets/                     # Bundled artwork assets
    ├── components/
    │   ├── CoachBriefModal.tsx     # 1-page Coach Brief preview, Copy MD, Download .md, Print/PDF
    │   ├── LobbyPlayerCard.tsx     # Staggered full-bleed roster card with wireframe wings
    │   ├── UploadModal.tsx         # .json / .jsonl drag-and-drop uploader, demo loader & session list
    │   ├── ValorantHomeView.tsx    # 5-card tactical lobby, map pool rotator & Match Archive
    │   ├── ValorantMinimap.tsx     # 13-map SVG renderer, 4 independent layers, scrubber & tooltips
    │   ├── ValorantRoundStrip.tsx  # Round-by-round economy & outcome strip (with Est. Enemy label)
    │   ├── ValorantSplashView.tsx  # First-load full-bleed editorial splash screen
    │   ├── ValorantSubViews.tsx    # Scoreboard (Top 5 Setups), Performance (Op + Chart), Anti-Strat tabs
    │   ├── ValorantTimelineView.tsx# Event Log, minimap stage, Est. Econ roster & Detected Exploits
    │   └── ValorantTopBar.tsx      # Top navigation bar & grouped filters (desktop + mobile)
    ├── data/
    │   ├── mapGeometry.ts          # Distinct top-down SVG geometry & mechanics for all 13 maps
    │   ├── maps.ts                 # 13-map registry (7 Active Pool + 6 Classic) & anchor coordinates
    │   └── sampleMatches.ts        # Deterministic 52-match (832-round) sample GRID dataset
    ├── types/
    │   └── grid.ts                 # Core TypeScript types & interfaces
    └── utils/
        ├── analytics.ts            # Filtering, utility clusters, 60% coverage buckets, Op stats & windows
        ├── analytics.test.ts       # Unit & regression test suite (8 tests)
        ├── exportBrief.ts          # Markdown Coach Brief generator
        ├── gridParser.ts           # Strict JSON / JSONL parser (incl. op_pickup) & demo match builder
        └── timeline.ts             # Chronological Event Log & estimated roster econ builders
```

---

## Getting Started (Local Setup & Verification)

### Prerequisites
- **Node.js 20+** and **npm**

### Clone, Install & Run

```bash
git clone <repository-url>
cd <repository-folder>
npm install
npm run dev
```

Open `http://localhost:3000` in your browser (append `?autostart=1` to skip the splash screen and land directly in the Lobby).

### Verification Commands

```bash
# TypeScript type-check (strict check across the codebase)
npx tsc --noEmit

# Run the unit & regression test suite (8/8 passing)
npx tsx --test src/utils/analytics.test.ts

# Build the production bundle to dist/
npm run build
```

Other available `package.json` scripts: `npm run lint` (`tsc --noEmit`), `npm run preview` (`vite preview`), and `npm run clean`.

---

## Custom GRID Log Upload Format

Upload `.json` (full match object or array) or `.jsonl` (event stream) files via **Upload GRID Log**. Coordinates are normalized `0–100`, and timestamps are seconds remaining on the round clock (`100` = `1:40`, `0` = `0:00`).

Example `.jsonl` event stream:

```jsonl
{"map":"Bind","team":"MyTeam","roundId":"GRID-BND-01-R04","roundNumber":4,"side":"Defense","buyType":"Full Buy","type":"Smoke","abilityName":"Sky Smoke","player":"player1","agent":"Brimstone","x":70,"y":50,"timestamp":90,"duration":15,"zone":"A Short"}
{"map":"Bind","team":"MyTeam","roundId":"GRID-BND-01-R04","roundNumber":4,"side":"Defense","buyType":"Full Buy","eventType":"op_pickup","player":"player2","agent":"Jett","trigger":"Full Buy Anchor","bankAfter":1200,"holdStart":91,"aggressionScore":72,"x1":72,"y1":28,"x2":70,"y2":52,"label":"Hookah Hold"}
{"map":"Bind","team":"MyTeam","roundId":"GRID-BND-01-R04","roundNumber":4,"side":"Defense","buyType":"Full Buy","eventType":"duel","player":"player2","agent":"Jett","weapon":"Operator","outcome":"kill","x1":72,"y1":28,"x2":70,"y2":50,"timestamp":76,"zone":"A Short"}
```

You can also click **Download Sample JSON Schema** inside the Upload modal to inspect the complete match JSON format, or click **Load Demo GRID Match** to test with one click.

---

## License

This project is licensed under the **MIT License** — see [`./LICENSE`](./LICENSE) for full details.
