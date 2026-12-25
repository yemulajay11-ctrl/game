# GUPT. (Indian Imposter Party Game) — Complete Project Analysis

**Repository / Package Name:** `gupt-game` (`v1.0.0`)  
**Product Title:** `GUPT.` (*"The Art of Not Getting Caught"*)  
**Architecture Type:** Client-side, offline-first Single Page Application (SPA) & Progressive Web App (PWA)  
**Scope Note:** This document is strictly based on verified source code and configuration files in `/home/antigravity`. Any server-side layers absent from the codebase are explicitly marked as **Not Found / None**.

---

## 1. Project Overview

### What the Application Is Designed to Do
`GUPT.` (`gupt-game`) is a local pass-and-play social deduction party game tailored for Indian audiences and designed mobile-first on a single shared device. One device passes among 3–12 friends in person: normal players ("Citizens") privately see a shared Indian secret word and its category, while 1–3 randomly chosen "Imposters" see **only** that they are an Imposter and the round's category (never the secret word). Players then discuss face-to-face, vote to identify the Imposter(s), optionally give a caught Imposter one final chance to guess the secret word, and view round verdicts or multi-round tournament standings.

### Intended Users
- Groups of 3 to 12 friends or family playing together in person on a single phone, tablet, or laptop.
- Specifically curated around Indian pop culture, cinema, cricket, food, memes, television, web series, brands, cities, festivals, mythology, politics, everyday objects, landmarks, influencers, songs, and characters.
- Designed to operate completely offline after initial PWA load (no accounts, logins, or internet access required during gameplay).

### Main Features and Functionalities
- **Dual Game Modes:**
  - **Quick Game:** Single-round setup → private pass-and-play reveal → discussion timer → group suspect accusation (selects `imposterCount` suspects) → optional Imposter final secret word guess → results & session win counters.
  - **Continuous Play (Tournament Mode):** Unlimited consecutive rounds with persistent player roster and cumulative in-memory tournament scoring, **Group Voting** vs. **Individual Private Voting**, dedicated between-round category selection, top-3 podium leaderboard with rank deltas, round history log, and confirmed tournament end screen (`TournamentEndScreen`).
- **Indian Word Database & Custom Decks:** 19 built-in Indian categories totaling **632 words** (257 easy, 230 medium, 145 hard) in `src/data/words.ts`, plus user-created custom categories and comma-separated words persisted to `localStorage`.
- **Imposter Team Awareness:** When `imposterCount >= 2`, a configurable toggle (`impostersKnowEachOther`) lets Imposters either see fellow Imposters' names on their private reveal card or operate blind to each other.
- **Privacy-Hardened Pass-and-Play UX:** Handoff screens, configurable **Press-and-Hold** (`320ms` hold-to-reveal with pointer-move cancellation) or **Tap-to-Reveal** modes, blank clearing frames between players, strict navigation locks during role reveal and private individual voting, and in-memory-only storage of active roles and secret words.
- **Offline Audio & Haptics:** Local `.wav` sound effects (`SoundEngine`) with Web Audio API (`AudioContext`) oscillator fallback and `navigator.vibrate` haptic feedback.

### Overall Application Workflow
1. **Quick Game Flow:**
   `home` → `setup` (players, imposter count, team awareness, categories, difficulty, timer) → `round-intro` → `reveal` (sequential pass-and-play) → `discussion` (optional countdown timer + random starting speaker) → `voting` (group suspect selection) → `results` (verdict + optional Imposter final guess + replay/change setup).
2. **Continuous Play Flow:**
   `home` → `setup` (players, imposter settings, difficulty, timer) → `voting-mode` (`group` or `individual`) → `category-select` → `round-intro` → `reveal` → `discussion` → [`voting` (1 suspect) **OR** `individual-voting` → `voting-results` (bar chart tally + tie resolution)] → `results` (verdict + optional Imposter final guess + point scoring + live leaderboard) → repeat (`Next Round` or `Categories`) indefinitely until `End Game` confirmation → `tournament-end`.

---

## 2. Technology Stack

| Layer | Technology / Package | Version (`package.json`) | Notes / Usage |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React (`react`, `react-dom`) | `^19.3.1` | Functional components, Hooks (`useState`, `useMemo`, `useCallback`, `useEffect`, `useRef`) |
| **Language** | TypeScript (`typescript`) | `~7.1.2` | Strict bundler setup (`tsconfig.app.json`), `erasableSyntaxOnly: true` |
| **Build Tool** | Vite (`vite`, `@vitejs/plugin-react`) | `^8.4.5` / `^6.3.1` | ESM bundling, dev server, production build (`tsc -b && vite build`) |
| **Styling** | Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite`) | `^4.3.5` | `@import "tailwindcss"` + CSS `@theme` tokens & custom glass/safe-area rules in `src/index.css` |
| **Animation** | Framer Motion (`framer-motion`) | `^15.0.3` | Screen transitions (`AnimatePresence`), spring nav pills (`layoutId`), wrapped in `<MotionConfig reducedMotion="user">` |
| **Icons** | Lucide React (`lucide-react`) | `^1.96.0` | Thin-line (`stroke-[1.75]`) iconography mapped dynamically in `CategoryIcon.tsx` and across screens |
| **Offline Fonts** | `@fontsource/inter` | `^5.3.2` | Weights 400, 500, 600, 700 imported in `src/main.tsx` as fallback alongside Apple SF Pro system stack (`@fontsource/space-grotesk` `^5.3.1` & `@fontsource/syne` `^5.3.1` are installed in `package.json` but unused) |
| **PWA / Offline** | `vite-plugin-pwa` (Workbox) | `^2.0.0` | `registerType: 'autoUpdate'`, generates `sw.js` & `manifest.webmanifest`, precaches 83 entries (`1668.75 KiB`) |
| **Linter** | Oxlint (`oxlint`) | `^1.98.0` | Configured via `.oxlintrc.json` (`react`, `typescript`, `oxc` plugins, 116 rules) |
| **Backend Framework** | **None / Not Found** | N/A | Pure client-side static web app |
| **Database & ORM** | **None / Not Found** (Browser `localStorage` only) | N/A | Persists preferences & custom decks locally in JSON; no server DB or IndexedDB |
| **Authentication** | **None / Not Found** | N/A | Zero login/account system |
| **APIs / 3rd-Party Services** | **None / Not Found** | N/A | Zero `fetch`/XHR calls; zero analytics or external runtime dependencies |
| **Hosting / Deployment** | Vercel config (`vercel.json`) | N/A | Vite output `dist`, SPA rewrite `/(.*) -> /index.html`, non-cached `/sw.js` headers |

> **Dependency Note:** In `package.json`, `@tailwindcss/vite`, `tailwindcss`, and `vite-plugin-pwa` are listed under `dependencies` rather than `devDependencies`.

---

## 3. Project Structure

### Directory Layout
```text
/home/antigravity/
├── index.html                  # Document shell, viewport-fit=cover, PWA icons & theme color
├── package.json                # Package manifest, scripts (dev, build, lint, preview)
├── tsconfig.json               # Root TS solution references
├── tsconfig.app.json           # App TypeScript config (src/)
├── tsconfig.node.json          # Node/Vite TypeScript config (vite.config.ts)
├── vite.config.ts              # Vite + Tailwind v4 + VitePWA Workbox configuration
├── vercel.json                 # Vercel build settings, SW cache headers, SPA rewrite
├── .oxlintrc.json              # Oxlint configuration (react, typescript, oxc)
├── .gitignore                  # Excludes node_modules, dist, logs, env files, local artifacts
├── README.md                   # Project documentation
├── public/                     # Static assets copied & precached by PWA
│   ├── favicon.svg
│   ├── pwa-192x192.png
│   ├── pwa-512x512.png
│   └── sounds/                 # 8 local WAV sound effects (alarm, hide, imposter, imposter-win, reveal, tap, tick, victory)
└── src/
    ├── main.tsx                # Entry point: font imports, SW registration, React root mount
    ├── App.tsx                 # Top-level state machine, orchestrator, navigation, modals, toast
    ├── index.css               # Tailwind v4 theme variables, Apple glassmorphism classes, safe-area & reduced-motion CSS
    ├── vite-env.d.ts           # Vite & vite-plugin-pwa client type references
    ├── types/
    │   └── game.ts             # All domain TypeScript interfaces and union types
    ├── data/
    │   └── words.ts            # 19 built-in Indian categories & 632 difficulty-graded words
    ├── utils/
    │   ├── gameLogic.ts        # Round generation, role assignment, guess matching, voting tally, scoring, leaderboard
    │   ├── storage.ts          # Safe window.localStorage persistence & schema fallbacks
    │   ├── sound.ts            # SoundEngine class (HTMLAudioElement + Web Audio fallback)
    │   └── haptics.ts          # navigator.vibrate wrapper (light, medium, success, warning)
    ├── assets/                 # Unused Vite template assets (hero.png, react.svg, vite.svg)
    └── components/
        ├── AppNavigation.tsx   # Mobile top/bottom bars, Tablet top bar, Desktop macOS sidebar
        ├── CategoryIcon.tsx    # Maps category icon string keys to Lucide icons
        ├── HomeScreen.tsx
        ├── SetupScreen.tsx
        ├── VotingModeScreen.tsx
        ├── CategorySelectionScreen.tsx
        ├── RoundIntroScreen.tsx
        ├── RevealScreen.tsx
        ├── DiscussionScreen.tsx
        ├── VotingScreen.tsx
        ├── IndividualVotingScreen.tsx
        ├── VotingResultsScreen.tsx
        ├── ResultsScreen.tsx
        ├── LeaderboardPanel.tsx
        ├── LeaderboardView.tsx
        ├── TournamentEndScreen.tsx
        ├── RulesScreen.tsx
        ├── CustomWordsScreen.tsx
        ├── SettingsView.tsx
        ├── SettingsModal.tsx
        └── ui/                 # Reusable Apple-inspired design system primitives
            ├── Button.tsx
            ├── CategoryCard.tsx
            ├── ConfirmDialog.tsx
            ├── GlassCard.tsx
            ├── InputField.tsx
            ├── ModalSheet.tsx
            ├── PlayerAvatar.tsx
            ├── PlayerCard.tsx
            ├── ScoreCard.tsx
            └── Toast.tsx
```

### Communication & Entry Points
- **Entry Point:** `index.html` loads `/src/main.tsx`, which imports local Inter CSS weights (`400`, `500`, `600`, `700`), registers the Workbox service worker (`registerSW({ immediate: true })`), and mounts `<App />`.
- **State Orchestration:** `src/App.tsx` owns all global state (`settings`, `customCategories`, `config`, `gameMode`, `phase`, `resumePhase`, `activeRound`, `recentWordIds`, `lastWordId`, `sessionStats`, `tournament`, `toast`, `settingsOpen`, `abortConfirmOpen`). Child screens receive immutable props and emit event callbacks back up to `App.tsx`; there is no React Context store or third-party state library (Redux/Zustand).

---

## 4. Frontend Analysis

### Screens & State-Machine Phases (`GamePhase`)
There is **no URL router** (`react-router` is not used). Navigation is driven entirely by `phase: GamePhase` inside `src/App.tsx`:

| `GamePhase` | Component | Purpose |
| :--- | :--- | :--- |
| `'home'` | `HomeScreen` | Dashboard with `GUPT.` branding, Quick Game & Continuous Play launch cards, active tournament leader preview, last-round chip, session stats, Custom Words / How to Play shortcuts. |
| `'setup'` | `SetupScreen` | Configure 3–12 players (steppers, add/edit/remove), imposter count (1–3), `impostersKnowEachOther` toggle (when imposters ≥ 2), difficulty (`easy`/`medium`/`hard`), timer (`0`/`60`/`90`/`120`s), and categories (Quick Game only; searches & toggles decks). |
| `'voting-mode'` | `VotingModeScreen` | Continuous Play step to pick `'group'` (collective 1-suspect accusation) or `'individual'` (private pass-and-play ballots). |
| `'category-select'` | `CategorySelectionScreen` | Dedicated Continuous Play category selector supporting single, multi-select, Select All, and Random All mode; displays next round number (`roundsCompleted + 1`). |
| `'round-intro'` | `RoundIntroScreen` | Pre-round card showing Round #, chosen Category, player/imposter counts, difficulty, and (in Continuous mode) active voting system before secret reveal begins. |
| `'reveal'` | `RevealScreen` | Sequential pass-and-play role reveal (`handoff` → `sealed` → `revealed` → `clearing`). Displays Secret Word for Citizens or IMPOSTER + Category (+ fellow Imposters if enabled) for Imposters. |
| `'discussion'` | `DiscussionScreen` | Shows category, player/imposter counts, randomized first speaker with re-roll button, optional circular countdown timer (`60`/`90`/`120`s or untimed `0`), pause/resume/reset, and Start Voting action. |
| `'voting'` | `VotingScreen` | Group accusation grid (`PlayerCard` tiles). Requires selecting `imposterCount` suspects in Quick Game, or `singleSuspectOnly` (1 suspect) in Continuous Group mode. |
| `'individual-voting'` | `IndividualVotingScreen` | Sequential pass-and-play private ballot (`handoff` → `ballot` → `clearing`) preventing self-votes and immediately hiding each voter's pick. |
| `'voting-results'` | `VotingResultsScreen` | Reveals full vote counts, voter breakdown per suspect, and resolves ties interactively (break tie to 1 suspect or declare No Majority). |
| `'results'` | `ResultsScreen` | Reveals winner, Imposter identities, Secret Word, accused players, optional final Secret Word guess input for caught Imposters, round score events + live `LeaderboardPanel` (Continuous mode), and Next Round / Categories / End Tournament / Play Again actions. |
| `'tournament-end'` | `TournamentEndScreen` | Final tournament rankings, winner banner, `LeaderboardPanel`, and options to start a fresh tournament keeping current players or return Home. |
| `'leaderboard'` | `LeaderboardView` | Dedicated tab view displaying `LeaderboardPanel` (if tournament rounds > 0) or empty CTA + scoring rules reference + `Resume Match` button when an active round exists. |
| `'rules'` | `RulesScreen` | Visual rulebook explaining roles, discussion, group vs. individual voting, caught-imposter word guess, and Continuous Play scoring. |
| `'custom-words'` | `CustomWordsScreen` | Create/delete custom categories and add/remove comma-separated words tagged with `easy`/`medium`/`hard` difficulty. |
| `'settings'` | `SettingsView` | Full-screen Settings tab (sound, hold vs. tap reveal, final guess toggle, default timer, Reset All Saved Data with confirmation). Also accessible quickly via `SettingsModal` (`ModalSheet`) on focused/in-game screens. |

### Reusable UI Components (`src/components/ui/`)
- `Button`: Variants (`primary`, `secondary`, `lavender`, `ghost`, `danger`), sizes (`sm`, `md`, `lg`), `fullWidth`, built-in haptic trigger, minimum 44px–52px touch targets, press scale (`active:scale-[0.985]`).
- `GlassCard`: Variants (`default`, `elevated`, `champagne`, `lavender`, `danger`), padding (`none`, `sm`, `md`, `lg`), optional `interactive` hover/press state.
- `InputField`: Apple-styled rounded (`14px`) dark input with optional leading icon, validation `error` text, `min-h-[46px]`.
- `ModalSheet`: Mobile bottom sheet (`rounded-t-[28px]`, grabber bar) adapting to centered dialog (`sm:rounded-[28px]`), Escape-key dismissal, `max-h-[88dvh] overflow-y-auto overscroll-contain`.
- `ConfirmDialog`: Built atop `ModalSheet` for destructive confirmations (Exit/Restart Round, End Tournament, Reset All Saved Data).
- `PlayerAvatar`: Gradient/tinted initials badge (`sm`/`md`/`lg`, `default`/`champagne`/`lavender`/`danger`/`gold`/`silver`/`bronze` tones).
- `PlayerCard`: Interactive suspect/player card with avatar, subtitle, selection badge.
- `CategoryCard`: Interactive category selector tile with `CategoryIcon`, word count, difficulty-matched word count, and check badge.
- `ScoreCard`: Compact metric tile with tabular numerals (`tabular-nums`).
- `Toast`: Non-interactive floating pill notification (`fixed`, safe-area top offset, `lg:pl-64` sidebar offset).

### Navigation & Privacy Locks (`AppNavigation.tsx`)
- **Tabs (`NavTab`):** `home`, `play` (switches dynamically to `"Resume"` if `hasActiveRound`), `leaderboard`, `settings`.
- **Focused Mode (`isPrivateOrFocusedPhase`):** Hides the mobile bottom tab bar on game/setup/result phases (`setup` through `tournament-end`) so navigation chrome never overlaps primary full-width CTA buttons.
- **Strict Privacy Lock (`isStrictPrivacyPhase`):** Active during `reveal` and `individual-voting`. Hides tablet nav tabs and disables desktop sidebar navigation links, replacing them with a `"Privacy Lock Active"` notice and an `"Exit Round"` confirmation button so players cannot switch screens mid-handoff to peek at state.

### UI Design System & Responsive Layout (`src/index.css`, `AppNavigation.tsx`)
- **Color Palette (`@theme`):**
  - Canvas background: `#101114` (`--color-bg-main`) with faint champagne/lavender top radial ambience (`.bg-gupt-canvas`)
  - Secondary surface: `#191A20` | Elevated surface: `#22232A`
  - Primary text: `#F5F5F7` | Muted text: `#989AA3`
  - Primary accent: Champagne gold (`#DEC492`, muted `#C7A96D`)
  - Secondary accent: Muted lavender (`#B8AFDF`, muted `#988EC8`)
  - Semantic accents: `#FF453A` / `#FF6961` (danger/imposter), `#30D158` (emerald success)
- **Surfaces & Corners:** High-opacity fallback backgrounds (`rgba(25,26,32,0.94)`) progressively enhanced inside `@supports (backdrop-filter: blur(1px))` with `blur(22px–28px) saturate(145%–175%)`. Radii scale from `10–12px` (chips), `14–18px` (buttons/inputs), `20–26px` (cards), to `26–32px` (modals/sidebars).
- **Typography:** `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", "Inter", sans-serif` with tightened negative tracking on headings and `tabular-nums` for timers, counters, ranks, and scores.
- **Responsive Breakpoints:**
  - **Mobile (`< 768px` / `< md`):** Sticky top bar (`pt-safe`), single-column or compact 2-column layouts, floating bottom glass pill tab bar (`pb-[max(0.75rem,env(safe-area-inset-bottom))]`), `overflow-x: clip`, `min-height: 100dvh`, `overflow-y: visible` for natural mobile vertical scrolling.
  - **Tablet (`768px–1023px` / `md` to `< lg`):** Sticky top header with centered segmented glass tab switcher (`layoutId="tablet-nav-pill"`), wider `max-w-3xl` / `max-w-4xl` layouts and 2-column grids.
  - **Desktop (`>= 1024px` / `>= lg`):** Fixed macOS Sequoia-style `w-64` left glass sidebar (`lg:pl-64` offset on main wrapper and `Toast`), displaying brand, Offline PWA status indicator, nav tabs, How to Play, Custom Words, Tournament Progress badge, and Sound toggle.

---

## 5. Backend Analysis

- **Backend Architecture:** **Not Found / None.** There is no backend server, Node/Express/Fastify/Next API layer, Edge Functions, or serverless handlers anywhere in `/home/antigravity`.
- **API Endpoints:** **None.**
- **Server-Side Middleware / Functions:** **None.**
- **Request Processing:** All game logic, word filtering, role shuffling, voting tallies, scoring calculations, and round resolution execute synchronously in the browser via pure TypeScript functions in `src/utils/gameLogic.ts` and React state handlers in `src/App.tsx`.

---

## 6. Database Analysis

- **Server / External Database & ORM:** **Not Found / None.**
- **Local Persistence Mechanism:** `window.localStorage` accessed exclusively via `src/utils/storage.ts`. Active round roles, secret words, votes, and Continuous Play tournament standings are intentionally **excluded** from `localStorage` and kept solely in React memory (`App.tsx`).

### `localStorage` Schema (`src/utils/storage.ts`)
| Key | TypeScript Type | Contents | Default / Fallback |
| :--- | :--- | :--- | :--- |
| `khi_settings_v1` | `GameSettings` | `{ soundEnabled: boolean, revealMode: 'hold' \| 'tap', allowImposterGuess: boolean, defaultTimer: 0 \| 60 \| 90 \| 120 }` | `soundEnabled: true`, `revealMode: 'hold'`, `allowImposterGuess: true`, `defaultTimer: 90` |
| `khi_config_v1` | `GameConfig` | `{ players: Player[], imposterCount: number, impostersKnowEachOther: boolean, selectedCategoryIds: string[], randomCategoryMode: boolean, difficulty: Difficulty, timerDuration: TimerDuration }` | 4 default players (`Aarav`, `Diya`, `Kabir`, `Meera`), `imposterCount: 1`, `impostersKnowEachOther: true`, all built-in categories, `'easy'`, `90`s |
| `khi_custom_categories_v1` | `Category[]` | User-created categories (`{ id, name, description, icon: 'FolderHeart', isCustom: true, words: WordEntry[] }`) | `[]` |

### Static Built-In Word Dataset (`src/data/words.ts`)
- Stored as an in-bundle constant `BUILTIN_CATEGORIES: Category[]` (**19 categories, 632 total words**; 257 easy, 230 medium, 145 hard):
  1. `Bollywood Movies` (`indian-movies`, 34 words)
  2. `Indian Celebrities` (`bollywood-celebrities`, 34 words)
  3. `Indian Cricketers` (`indian-cricketers`, 34 words)
  4. `Indian Food` (`indian-food`, 36 words)
  5. `Indian Cities` (`indian-cities`, 34 words)
  6. `Indian Memes` (`indian-memes`, 32 words)
  7. `Indian TV Shows` (`indian-tv-shows`, 32 words)
  8. `Indian Brands` (`indian-brands`, 34 words)
  9. `Indian Web Series` (`indian-web-series`, 32 words)
  10. `Indian Songs and Singers` (`indian-songs-singers`, 34 words)
  11. `Indian Politicians` (`indian-politicians`, 32 words)
  12. `Indian Festivals` (`indian-festivals`, 32 words)
  13. `Indian Mythology` (`indian-mythology`, 34 words)
  14. `Indian Influencers` (`indian-influencers`, 32 words)
  15. `Indian Characters` (`indian-actors-characters`, 34 words)
  16. `Indian Sports` (`indian-sports`, 32 words)
  17. `Indian Culture` (`indian-culture`, 32 words)
  18. `Indian Everyday Objects` (`indian-everyday-objects`, 34 words)
  19. `Indian Places and Landmarks` (`indian-places-landmarks`, 34 words)

### CRUD Operations
- **Create/Update:** `saveSettings`, `saveConfig`, `saveCustomCategories` serialize via `JSON.stringify` inside `try/catch` (silently ignoring `localStorage` quota errors).
- **Read/Validate:** `loadSettings`, `loadConfig`, and `loadCustomCategories` parse stored JSON safely, validate array lengths (`players` 3–12), strip deleted category IDs from `selectedCategoryIds`, normalize enum fields (`difficulty`, `timerDuration`), and fall back cleanly on corrupted data.
- **Delete:** Individual custom categories/words removed via `CustomWordsScreen`; full wipe via `clearAllSavedData()` (`SettingsView`), which removes all three `khi_*_v1` keys and resets in-memory React state.

---

## 7. Authentication and Authorization

- **Authentication / Login / Registration:** **Not Found / None.** There are no user accounts, tokens, cookies, OAuth providers, or session endpoints.
- **Roles & Access Control (Game-State Privacy Only):** Rather than server-side authorization, the game enforces **local UI privacy isolation**:
  - Imposters never receive the `secretWord` in UI markup when `currentPlayer.isImposter` is `true` (`RevealScreen.tsx`).
  - Citizens never see Imposter identities until `ResultsScreen` after voting completes.
  - `RevealScreen` and `IndividualVotingScreen` trigger an intermediate `clearing` state (`220ms` delay in `IndividualVotingScreen`) and sequential `handoff` guards before moving to the next player.
  - `AppNavigation.tsx` engages `isStrictPrivacyPhase` (`reveal` | `individual-voting`) to disable tablet/desktop navigation switching mid-turn.

---

## 8. Existing Features

1. **Quick Game Mode:** Rapid single-round play with 3–12 players, 1–3 imposters, multi-category selection, difficulty filtering, and session win tracking (`sessionStats`).
2. **Continuous Play (Tournament Mode):** Multi-round unlimited play preserving player names and cumulative scores, featuring `VotingModeScreen` + `CategorySelectionScreen`, per-round scoring breakdowns, `RoundHistoryItem[]` log, and `TournamentEndScreen` with confirmation dialog.
3. **Player Roster Management:** Add, rename, or remove players (3–12 supported), instant stepper buttons, duplicate case-insensitive & empty-name validation, persistent saved names across sessions.
4. **Imposter Count & Team Awareness:** Auto-clamped maximum imposters (`<=4 -> 1`, `<=7 -> 2`, `>=8 -> 3` ensuring at least 2 Citizens), plus `impostersKnowEachOther` toggle (hidden/ignored when `imposterCount === 1`, reveals fellow Imposter names when `>= 2`).
5. **Dual Voting Systems (Continuous Mode):**
   - **Group Voting:** Collective selection of 1 accused suspect (`singleSuspectOnly=true` in Continuous; `imposterCount` suspects in Quick Game).
   - **Individual Voting:** Pass-and-play secret ballot where each player picks 1 suspect (cannot self-vote), votes are tallied together in `VotingResultsScreen` with vote bars and voter lists, and ties trigger an interactive tie-breaker (`Pick 1 suspect` or `Declare No Majority`).
6. **Imposter Final Word Guess:** When enabled (`settings.allowImposterGuess`) and Imposter(s) are caught, allows submitting a final text guess validated via `isGuessMatch` (with Quick Game allowing manual `"Close enough? Award Imposter Win"` override).
7. **Live Podium Leaderboard:** Ranked standings (`LeaderboardPanel`, `LeaderboardView`) featuring Gold/Silver/Bronze top-3 podium cards, total scores, rank delta arrows (`rankDelta`) compared to the previous round's snapshot, and latest-round point chips.
8. **Difficulty & Anti-Repeat Word Engine:** 3 difficulty modes (`easy`, `medium` = easy+medium, `hard` = medium+hard) plus tracking of `previousRoundWordId` and `recentWordIds` so words do not repeat until the active candidate pool is exhausted.
9. **Custom Categories & Words Manager:** Full offline CRUD for user decks (`CustomWordsScreen`), supporting batch comma-separated entry, difficulty tagging, deletion, and immediate integration into round word pools.
10. **Discussion Timer & Speaker Picker:** Optional countdown (`Off`, `60s`, `90s`, `120s`) with circular SVG progress ring, 10-second tick cues, expiry alarm, pause/resume/reset, and randomized starting speaker with re-roll.
11. **Zero Clue System:** As explicitly required in earlier project updates, there are no clue submission screens, hint buttons, or clue timers anywhere in the codebase.
12. **PWA Installability & Offline Support:** Configured manifest + Workbox Service Worker caching JS, CSS, HTML, SVG/PNG icons, Inter `.woff2` fonts, and `.wav` audio files.

---

## 9. External Integrations

- **Runtime External APIs / Services:** **None / Not Found.** The application makes zero outbound runtime HTTP requests. Local fonts (`@fontsource/inter`) and sound effects (`/public/sounds/*.wav`) are bundled into the static `dist/` build.
- **Browser APIs Used:**
  - `window.localStorage` (`src/utils/storage.ts`)
  - `HTMLAudioElement` + `AudioContext` / `webkitAudioContext` (`src/utils/sound.ts`)
  - `navigator.vibrate` (`src/utils/haptics.ts`)
  - Service Worker (`virtual:pwa-register` via `vite-plugin-pwa` in `src/main.tsx`)
- **Build & Deployment Configuration:** `vercel.json` specifies Vercel deployment config (`framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`, `sw.js` `max-age=0, must-revalidate`, SPA fallback rewrite).

---

## 10. Current Issues and Limitations

### Verified Bugs & Behavioral Edge Cases
1. **Empty Main Area When Navigating Back from `CategorySelectionScreen` Mid-Tournament (`src/App.tsx`):**
   - In `handleOpenCategoriesBetweenRounds` (`src/App.tsx:396-398`), clicking **Categories** from `ResultsScreen` sets `setActiveRound(null)` and navigates to `phase = 'category-select'`.
   - In `CategorySelectionScreen`'s `onBack` callback (`src/App.tsx:690-692`), pressing **Back** checks `tournament.roundsCompleted > 0` and sets `phase = 'results'`.
   - Because `ResultsScreen` only mounts when `{phase === 'results' && activeRound && ...}` (`src/App.tsx:822`), returning `'results'` while `activeRound` is `null` renders an empty `<main>` container until the user uses navigation chrome or refreshes.
2. **Leaderboard Rank Deltas Lost When Changing Categories Between Rounds (`src/App.tsx`):**
   - Clicking **Next Round** (`handleNextContinuousRound`) snapshots `previousRanks` before starting the next round, whereas `handleOpenCategoriesBetweenRounds` (`src/App.tsx:390-395`) snapshots `previousRanks` *and* clears `latestRoundScores: []` before the user starts the next round, meaning `Start Round` from `CategorySelectionScreen` doesn't clash directly—except if a player navigates via Back bug above or cancels, `latestRoundScores` for the completed round is already wiped.
3. **Caught Multi-Imposter Group Vote Semantic Difference (`ResultsScreen.tsx` vs `VotingScreen.tsx`):**
   - In Quick Game (`singleSuspectOnly = false`), `ResultsScreen` (`line 71`) marks `isImposterCaught = caughtImposters.length === imposters.length`, meaning if there are 2 imposters and the group correctly identifies 1 imposter and misses 1, the Citizens lose immediately without even triggering the final-guess stage, and the 1 caught imposter is treated the same as if all escaped.
4. **Resetting Session Does Not Reset `tournament` State (`src/App.tsx:446-453`):**
   - `handleResetSession` clears `sessionStats`, `recentWordIds`, `lastWordId`, `lastCategoryName`, and `lastWinner`, while leaving an in-progress `tournament` untouched (intentional if treated separately, though `HomeScreen` displays both).

### Technical Limitations & Code Debt
5. **Unused Dependencies & Template Leftovers:**
   - `@fontsource/space-grotesk` and `@fontsource/syne` remain in `package.json` despite `src/main.tsx` only importing `@fontsource/inter`.
   - Build-only tools (`tailwindcss`, `@tailwindcss/vite`, `vite-plugin-pwa`) are declared in `dependencies` instead of `devDependencies` in `package.json`.
   - Unused template assets remain in `src/assets/` (`hero.png`, `react.svg`, `vite.svg`).
6. **Large Single-Chunk Bundle (~555 kB):**
   - All 20 screen components, `framer-motion`, and `src/data/words.ts` (632 words) are eagerly imported into `src/App.tsx`, producing a `dist/assets/index-*.js` chunk of `555.47 kB` (above Vite's 500 kB chunk warning threshold).
7. **No URL History / Browser Back Button Support:**
   - Because `phase` is stored purely in React state (`useState<GamePhase>('home')`), pressing the hardware/browser Back button on Android or desktop navigates away from the site rather than stepping back a screen.
8. **Volatile Tournament State on Page Refresh:**
   - Active Continuous Play tournament scores and `roundHistory` live strictly in React memory (`App.tsx`); accidentally refreshing or closing the PWA tab wipes ongoing tournament points (though player roster and custom words remain saved).
9. **String-Equality Guess Matching (`isGuessMatch`):**
   - Word guessing strips punctuation/parentheticals and spaces, so minor spelling typos (e.g., `"Amir Khan"` vs `"Aamir Khan"` or `"Gol Gappa"` vs `"Pani Puri"`) fail automatic validation. In Quick Game, a manual `"Close enough? Award Imposter Win"` button mitigates this, but Continuous Play intentionally hides that manual override (`!isContinuous` in `ResultsScreen.tsx:300`) to prevent post-scoring edits.
10. **No Automated Tests:**
    - `package.json` has `lint` (`oxlint`) and `build` (`tsc -b && vite build`), both passing with 0 errors (`oxlint` verified: 0 warnings, 0 errors across 40 files), but **no unit or E2E test suite** (e.g., Vitest or Playwright) is configured in the repository.

### Security / Privacy Constraints (Local Trust Model)
- Because `GUPT.` runs offline on one shared device, privacy relies on UI transitions (`RevealScreen`, `IndividualVotingScreen`, `isStrictPrivacyPhase`) rather than cryptographic isolation. Any player inspecting browser memory/DevTools or capturing the screen could see in-memory React state (`activeRound.secretWord`).

---

## 11. Important Business Logic (Must Preserve on Future Changes)

1. **Imposter Count & Minimum Citizen Rule (`src/utils/gameLogic.ts`):**
   - `getMaxImposters(playerCount)`: `<= 4` players → `1`; `<= 7` players → `2`; `>= 8` players → `3`.
   - `SetupScreen` (`line 84`) enforces `playerCount - effectiveImposters >= 2` (never fewer than 2 Citizens).
2. **Difficulty Pooling & Anti-Repeat Algorithm (`createRound` in `src/utils/gameLogic.ts`):**
   - `easy` → only `'easy'` words; `medium` → `'easy' | 'medium'`; `hard` → `'medium' | 'hard'` (falls back to all category words if a custom category has 0 words in the chosen difficulty tier).
   - Filters out `previousRoundWordId` (immediate repeat guard) and previously played `recentWordIds` until exhausted.
   - Picks a category **uniformly at random** from eligible categories first (`categoriesInPool`), then picks a word within that category so categories with slightly more words (e.g., 36 vs 32) are not over-represented.
3. **Imposter Team Awareness (`createRound` & `RevealScreen`):**
   - `impostersKnowEachOther` is forced `false` whenever `safeImposterCount < 2` (`gameLogic.ts:109`).
   - Imposter reveal cards **must never** render `secretWord` (`RevealScreen.tsx`).
4. **Secret Word Guess Normalization (`isGuessMatch` in `src/utils/gameLogic.ts`):**
   - Lowercases, strips parenthetical remarks (`\([^)]*\)`), strips non-alphanumeric chars, collapses whitespace, and checks both spaced and space-stripped exact equality (when compact target length ≥ 4).
5. **Individual Vote Tally & Self-Vote Guard (`tallyIndividualVotes` in `src/utils/gameLogic.ts`):**
   - Skips any entry where `voterId === targetId`.
   - Computes `counts`, `votersByTarget`, `topCandidateIds` (all IDs tied at `maxVotes > 0`), and `isTie: topCandidateIds.length > 1`.
6. **Continuous Play Scoring Rules (`calculateContinuousRoundScores` in `src/utils/gameLogic.ts`):**
   - **Individual Voting Catch:** `+3` points to every **normal player (Citizen)** whose individual vote targeted **any** actual imposter (even if the group/tie accused someone else).
   - **Group Voting Catch:** `+2` points to every normal player if `caughtIds.size > 0`.
   - **Imposter Escape:** `+3` points to each imposter **not** in `caughtIds`.
   - **Caught Imposter Word Guess Bonus:** `+5` points to caught imposter(s) if `round.imposterGuessCorrect === true && caughtIds.size > 0`.
   - **Duplicate-Scoring Guard (`App.tsx:335-337`):** `tournament.scoredRounds.includes(prev.roundNumber)` ensures each round is scored **at most once**.
7. **Competition Ranking & Rank Delta (`buildLeaderboard` in `src/utils/gameLogic.ts`):**
   - Sorts descending by `totalPoints`, preserving setup roster index on ties.
   - Standard competition ranking (`1, 1, 3` — ties share rank, next rank skips).
   - `rankDelta = previousRank - currentRank` (positive = moved up).

---

## 12. Recommendations (Not Implemented)

1. **Fix `CategorySelectionScreen` Back Bug (`src/App.tsx:396-398` & `690-692`):**
   - Either keep `activeRound` populated until the next round starts when clicking **Categories** from `ResultsScreen`, or navigate `onBack` to `'leaderboard'` / `'home'` whenever `activeRound === null`.
2. **Code-Splitting & Dependency Cleanup:**
   - Lazy-load secondary views (`CustomWordsScreen`, `RulesScreen`, `TournamentEndScreen`, `LeaderboardView`) with `React.lazy` + `Suspense` to bring the initial chunk well below `500 kB`.
   - Remove unused `@fontsource/space-grotesk` and `@fontsource/syne`, delete unused `src/assets/{hero.png,react.svg,vite.svg}`, and move build-time packages (`tailwindcss`, `@tailwindcss/vite`, `vite-plugin-pwa`) to `devDependencies`.
3. **Fuzzy Word Guess Matching & Continuous Tie Handling UX:**
   - Add small Levenshtein edit-distance tolerance (e.g., distance ≤ 1 for long words) in `isGuessMatch`, or allow an optional group-approved override confirmation in Continuous Play before locking `scoredRounds`.
4. **Optional Tournament Persistence (`sessionStorage` or `localStorage`):**
   - Persist non-secret tournament scores (`scores`, `roundHistory`, `roundsCompleted`) under a separate key (`khi_tournament_v1`) so an accidental browser refresh between rounds doesn't erase leaderboard standings, while keeping `activeRound` secret roles in memory.
5. **History API Sync for Back Navigation:**
   - Synchronize `history.pushState` / `popstate` (only for non-strict-privacy phases) so Android hardware Back / browser Back moves smoothly between tabs instead of exiting the PWA.
6. **Automated Unit & Component Tests:**
   - Add `vitest` unit tests covering `src/utils/gameLogic.ts` (`createRound`, `tallyIndividualVotes`, `calculateContinuousRoundScores`, `buildLeaderboard`, `isGuessMatch`) and `storage.ts` schema validation.

---

## 13. Final Technical Summary

- **Complete Technology Stack:** React `19.3.1`, TypeScript `~7.1.2`, Vite `8.4.5`, Tailwind CSS `4.3.5`, Framer Motion `15.0.3`, Lucide React `1.96.0`, `@fontsource/inter` `5.3.2`, `vite-plugin-pwa` `2.0.0` (Workbox), `oxlint` `1.98.0`, Vercel static config (`vercel.json`).
- **Complete Screen / `GamePhase` List (16 states):** `home`, `setup`, `voting-mode`, `category-select`, `round-intro`, `reveal`, `discussion`, `voting`, `individual-voting`, `voting-results`, `results`, `tournament-end`, `leaderboard`, `rules`, `custom-words`, `settings` (+ `SettingsModal` & `ConfirmDialog` overlays).
- **Complete API List:** **None / Not Found** (0 backend endpoints; 0 external HTTP calls).
- **Database Schema Overview:** **No server database**. Three `localStorage` JSON keys (`khi_settings_v1`, `khi_config_v1`, `khi_custom_categories_v1`) + static built-in `BUILTIN_CATEGORIES` (19 categories, 632 words). Active round roles/words and tournament scores are strictly in-memory.
- **Core Files:** `src/App.tsx` (939 lines, state router & orchestrator), `src/utils/gameLogic.ts` (336 lines, core rules/scoring), `src/utils/storage.ts` (125 lines, persistence), `src/utils/sound.ts` (110 lines, audio engine), `src/data/words.ts` (830 lines, Indian dataset), `src/types/game.ts` (132 lines, domain types), `src/components/AppNavigation.tsx` (467 lines, responsive shell & privacy locks), `vite.config.ts`, `vercel.json`.
- **Existing Features Summary:** Offline PWA, Quick Game & unlimited Continuous Play tournament, 3–12 players, 1–3 imposters with Team Awareness toggle, Group & Individual secret voting with tie resolution, Imposter final word guess, live Top-3 podium leaderboard with rank deltas, 19 Indian categories + Custom Words builder, countdown discussion timer, sound effects + haptics, zero clue/hint mechanics.
- **Known Critical Bugs & Limitations:** Returning Back from `CategorySelectionScreen` after opening Categories between Continuous rounds leaves `phase === 'results'` with `activeRound === null` (empty render); `~555 kB` main bundle; no URL history sync; in-memory tournament loss on hard refresh; unused font/asset leftovers; no automated test runner.
- **Verification Status (`oxlint`):** Read-only `npx oxlint` check passed with **0 warnings and 0 errors** across 40 files.
