# Global Indices Dashboard

A public Next.js App Router dashboard for tracking 10 major global equity indices. Market data is fetched server-side through `/api/indices`, normalized from Yahoo Finance's public chart endpoint, and rendered as responsive summary cards plus an interactive historical chart powered by `lightweight-charts`.

## Tracked indices

- S&P 500 (`^GSPC`)
- Dow Jones Industrial Average (`^DJI`)
- Nasdaq Composite (`^IXIC`)
- FTSE 100 (`^FTSE`)
- DAX (`^GDAXI`)
- CAC 40 (`^FCHI`)
- Nikkei 225 (`^N225`)
- Hang Seng (`^HSI`)
- Shanghai Composite (`000001.SS`)
- BSE Sensex (`^BSESN`)

## Local development

```bash
npm install --no-audit --no-fund
npm run dev
```

Open <http://localhost:3000> to view the dashboard.

## Checks

```bash
npm run build
npm test -- --run tests/lib/indices.test.ts tests/lib/yahoo.test.ts
```

## Deployment

The app is ready for Vercel. Import the repository in Vercel, keep the framework preset as Next.js, and deploy. No API keys or database services are required for the initial version.

## Data notes

Yahoo Finance's chart endpoint is public but unofficial. Responses may be delayed, unavailable outside exchange hours, or subject to rate limits. The wrapper in `src/lib/yahoo.ts` isolates provider-specific parsing so a future data-provider swap can be contained to one layer.
