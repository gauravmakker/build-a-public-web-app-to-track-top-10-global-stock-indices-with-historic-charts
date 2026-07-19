# Global Stock Indices Dashboard

A Vite + React + TypeScript public dashboard for the top 10 global stock indices. The preview is designed to deploy from `main` to Vercel and render well on desktop, tablet, and mobile devices.

## Live preview

**Production URL:** _Add the Vercel production URL here after the first deployment._

## What is included

- Responsive cards for 10 major global stock indices.
- A historical trend comparison chart using bundled seed data.
- Automated tests with Vitest and React Testing Library.
- Vercel configuration for the Vite `dist` build output and static routing fallback.

The data in `src/data/indices.ts` is deterministic bundled historical data for a deployable public preview. It does not call a live or paid market-data API. A real market-data feed can be added later when the app has API credentials, caching, and update requirements defined.

## Local development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Run the test suite:

```bash
npm run test
```

Build for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Deployment on Vercel

1. Create or open the Vercel project for this repository.
2. Connect the Git repository and set production deployments to use the `main` branch.
3. Keep the build command as `npm run build` and the output directory as `dist`.
4. Push changes to `main`; Vercel should run the build automatically and publish a production deployment.
5. Copy the production URL from Vercel and replace the placeholder in the **Live preview** section above.

The checked-in `vercel.json` sets the Vite framework, `dist` output directory, `npm run build` command, and an `index.html` fallback so direct browser refreshes continue to serve the dashboard.

## Future market-data integration

When live data is required, replace the bundled records with a provider-backed data layer that includes:

- Confirmed API credentials and secret storage.
- Server-side caching or scheduled refreshes to avoid leaking keys in the browser.
- Clear source attribution, update cadence, and failure-state UI.

Until then, the bundled data keeps the public preview deterministic and deployable without private runtime setup.
