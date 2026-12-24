# KAUN HAI IMPOSTER? (`gupt-game`)

An offline-ready, mobile-first Indian pass-and-play social deduction party game built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, **Framer Motion**, **Lucide React**, and **vite-plugin-pwa**.

## Features

- **Quick Game & Continuous Play**: Single-round play or unlimited tournament rounds with cumulative scoring, live Gold/Silver/Bronze podium leaderboard, and rank movement tracking.
- **Voting Modes**: Group Voting (consensus) and Private Individual Voting (pass-and-play secret ballots with tie resolution).
- **Multiple Imposter Team Awareness**: Configure 1–3 imposters and toggle whether imposters know each other's identities.
- **19 Indian Categories (630+ Graded Words)** + Custom Categories & Custom Words saved locally.
- **100% Offline PWA**: Bundled local fonts, icons, and `.wav` sound effects cached via Workbox Service Worker.

## Local Development & Production Build

```bash
npm install
npm run dev      # Start local dev server
npm run lint     # Run oxlint
npm run build    # Typecheck (tsc -b) and build production bundle into dist/
npm run preview  # Preview production build
```

## Deploying to Vercel

This repository includes `vercel.json` configured for Vite (`npm run build` → `dist/`) with SPA rewrites and PWA service-worker headers. Connect this GitHub repository in Vercel and deploy directly.
