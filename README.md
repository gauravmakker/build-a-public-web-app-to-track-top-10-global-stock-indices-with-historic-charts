# Global Stock Indices Dashboard

A small static React/Vite dashboard for tracking the top 10 global stock indices with curated historic chart data. The repository was empty except for Git metadata when this scaffold was added, so this implementation creates the public web app and deployment setup from scratch.

## Live Preview

Vercel URL: _Add the production deployment URL here after connecting the project to Vercel._

## What is included

- Mobile-friendly summary cards for 10 widely watched global stock indices.
- A selected-index detail panel with region, exchange, latest level, daily move, and an eight-month chart.
- Local static data in `src/data/indices.js`, so the app builds and deploys without API keys, secrets, server infrastructure, or runtime network dependencies.
- Vercel configuration for static Vite output from the `main` branch.

## Local development

```bash
npm install
npm run dev
```

Open the local Vite URL shown in the terminal.

## Build and test

```bash
npm run build
npm test -- --run
```

The production build is emitted to `dist/`.

## Vercel deployment from `main`

1. Create or open a Vercel account.
2. Import this Git repository as a new Vercel project.
3. Set the production branch to `main`.
4. Use these build settings:
   - Framework preset: `Vite`
   - Install command: `npm install`
   - Build command: `npm run build`
   - Output directory: `dist`
5. Keep the repository's `vercel.json` checked in so Vercel also applies the SPA fallback rewrite to `/index.html`.
6. Push or merge to `main`; Vercel's Git integration should start the production deployment automatically.
7. Copy the generated production URL into the Live Preview section above.

## Data note

Historic market values are curated local sample data for a deployment-ready static dashboard. Integrating live market feeds is future work and would require choosing a data provider, deciding refresh cadence, and adding the required credentials in the deployment platform.
