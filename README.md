# Type Orbit

**Find your rhythm. Beat your best.**

Type Orbit is a private, client-side, bilingual (English & Simplified Chinese) Classic typing practice web application built for Cloudflare Pages. All articles, typing history, personal records, local leaderboards, daily quests, and preferences are stored locally in the user's browser with zero backend, zero login, and zero third-party tracking.

---

## Project Background

Most typing apps either force online accounts, ignore Chinese IME ergonomics, or turn practice into distracting arcade noise. Type Orbit focuses on **Pure Classic Typing Excellence**:
- **Four Classic Practice Styles**: `Passage` (full-text accuracy & rhythm), `Time` (`15s` / `30s` / `60s` / `120s` timed sprints with seamless passage continuation), `Focus` (distraction-free minimal UI), and `Custom` (import your own `.txt` / `.md` or pasted text).
- **English Interface, Bilingual Content**: Clean English UI with dedicated English (`WPM`) and Simplified Chinese (`CPM`, including mixed alphanumeric equivalent calculation) training.
- **Input Method Agnostic**: Works identically with Pinyin, Shuangpin, Wubi, or any OS-level Chinese IME by evaluating committed characters and dynamically anchoring a `1x1px` transparent `textarea` to the active character so the system IME candidate window always pops up directly beneath the cursor.
- **Privacy by Default**: 100% client-side SPA/PWA with `localStorage` + `IndexedDB` persistence and full JSON export/import.

---

## Architecture Overview

Type Orbit follows a **Modular Client-Side Clean Architecture (Pure Core + Imperative Shell)** detailed in [system_design.md](./system_design.md) and [ui_ux_design.md](./ui_ux_design.md):

1. **Core Engine (`src/engine/`)**: 100% pure TypeScript modules (`matcher`, `scoring`, `timing`, `typing`, `quests`) with explicit input/output contracts, zero React/DOM dependencies, and standalone CLI entry points.
2. **Content Layer (`src/content/`, `public/content/`)**: 200 curated bilingual passages (100 English, 100 Simplified Chinese across 8 categories and 4 length levels) split into `manifest.json` + 16 on-demand static JSON chunks, plus pure-text `.txt` / `.md` import, cleaning, and sentence-boundary segmentation.
3. **Persistence Layer (`src/storage/`)**: `localStorage` for instant theme/player settings and `IndexedDB` (`type-orbit-db v1`) with 7 object stores (`custom_passages`, `passage_user_states`, `reading_progress`, `practice_sessions`, `leaderboard_entries`, `daily_progress`, `achievements`).
4. **Presentation Layer (`src/pages/`, `src/components/`)**: React 19 + Tailwind CSS v4 + Zustand with a 4-card Classic Play Hub (`Passage`, `Time`, `Focus`, `Custom`), windowed 5-line `InPlaceTypingViewport`, SVG speed/error charts, and an isolated manual test sandbox (`/dev-sandbox`).

---

## Design Principles

- **Strict Prefix Truncation + Block Rollback** for multi-character Chinese IME commits with partial errors under `Correct Before Continue`.
- **IME-Safe Shortcuts**: `Tab` (or `Tab + Enter`) restarts and `Esc` pauses/resumes only when NOT in `Composing` state.
- **Auto-Save & Local Multi-Player Switching**: Completed sessions automatically save to History and Leaderboard under the active local player nickname (`Player 1` by default), with instant `Switch Player / Edit Name` controls for families sharing a browser.
- **Engineering Quality Gates**: Strict TypeScript (`no any`), ESLint zero-warning policy (`complexity <= 10`, `max-lines-per-function <= 30` for logic modules), Vitest coverage `>= 90%`, StrykerJS mutation score `>= 85%`, and Playwright browser E2E verification.

---

## Setup & Build Instructions

> Note: Type Orbit is a pure TypeScript/React client-side project managed with Node.js (`>= 20`) and `npm` (no Python/Docker backend is used).

### 1. Install Dependencies

```bash
npm install
```

### 2. Build & Validate the 200-Passage Curated Corpus

```bash
npm run corpus:build
npm run corpus:validate
```

### 3. Run Local Development Server

```bash
npm run dev
```

### 4. Production Build (Static SPA + PWA)

```bash
npm run build
```

Output is generated in `dist/` (with `dist/sw.js` for offline PWA caching and `public/_redirects` for SPA routing).

---

## Testing Instructions

### Static Analysis & Type Checking

```bash
npm run typecheck
npm run lint
```

### Unit & Integration Tests with Coverage (>= 90% threshold)

```bash
npm run test:coverage
```

### Mutation Testing (StrykerJS, >= 85% threshold)

```bash
npm run test:mutation
```

### Browser E2E Simulator Tests (Playwright)

```bash
npm run build
npm run test:e2e
```

---

## Deployment Instructions (Cloudflare Pages)

1. Connect the repository to **Cloudflare Pages**.
2. Configure build settings:
   - **Build Command**: `npm run build`
   - **Build Output Directory**: `dist`
3. No Workers, D1, KV, R2, or environment secrets are required.

---

## Usage Examples

### Standalone Module CLI Invocation

Every core engine module supports standalone manual CLI execution:

```bash
# Scoring Engine (Chinese mixed CJK + alphanumeric CPM)
npx tsx src/engine/scoring/cli.ts --lang zh --cjk 115 --alnum 25 --errors 2 --duration-sec 60

# Text Matcher (Chinese multi-char partial error prefix truncation)
npx tsx src/engine/matcher/cli.ts --lang zh --target "渐入佳境" --input "渐入家境"

# Daily Quests Generator
npx tsx src/engine/quests/cli.ts 2026-11-22

# Library Text Cleaner & Segmenter
npx tsx src/features/library/cli.ts --strip-md --text "# Hello\n\n**Type Orbit** is ready."
```

### Isolated Frontend Manual Test UI

Start the dev or preview server and open `/dev-sandbox` to interactively test:
- The IME coordinate-following `InPlaceTypingViewport` (with visible cyan anchor indicator and live event log)
