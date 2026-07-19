# Global Index Dashboard

A public dashboard for top global market indices. The app runs as one Node process: an Express API owns Alpha Vantage access and SQLite caching, while a Vite React frontend renders cards and an interactive one-year chart.

## Features

- Public React dashboard with no authentication.
- Ten configured global indices, including India's Nifty 50.
- Server-side Alpha Vantage calls so the API key is never exposed to the browser.
- SQLite cache for current values and one year of daily history.
- Daily scheduled refresh with per-index failure tolerance.
- Chart.js tooltips, pan, and zoom.

## Configuration

Copy `.env.example` to `.env` and set:

- `ALPHA_VANTAGE_API_KEY` (required for live refreshes): Alpha Vantage API key.
- `PORT` (optional): Express port. Defaults to `3000`.
- `DATABASE_PATH` (optional): SQLite file path. Defaults to `./data/indices.sqlite`.
- `REFRESH_CRON` (optional): node-cron expression. Defaults to `15 21 * * 1-5`.

If provider calls fail because of rate limits or a missing key, the API still returns the latest cached SQLite data when available.

## Development

```bash
npm install
npm run dev      # Vite frontend, proxies /api to the Express server
npm run server   # Express API on PORT or 3000
```

## Production

```bash
npm install
npm run build
npm start
```

`npm start` serves `/api/*` and the built React assets from `dist/`.

## Verification

```bash
npm run build
npm test
```
