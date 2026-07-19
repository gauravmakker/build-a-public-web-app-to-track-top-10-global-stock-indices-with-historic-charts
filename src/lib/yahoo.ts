import type { FetchIndexOptions, IndexCandle, IndexDefinition, IndexQuote } from "./types";

const YAHOO_CHART_BASE_URL = "https://query1.finance.yahoo.com/v8/finance/chart";
const DEFAULT_RANGE = "1y";
const DEFAULT_INTERVAL = "1d";

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const toIsoDate = (seconds: number) => new Date(seconds * 1000).toISOString();

const errorQuote = (definition: IndexDefinition, message: string): IndexQuote => ({
  ...definition,
  price: null,
  previousClose: null,
  change: null,
  changePercent: null,
  lastUpdated: null,
  candles: [],
  error: message
});

type YahooQuoteSeries = {
  open?: Array<number | null>;
  high?: Array<number | null>;
  low?: Array<number | null>;
  close?: Array<number | null>;
  volume?: Array<number | null>;
};

type YahooChartResult = {
  meta?: Record<string, unknown>;
  timestamp?: number[];
  indicators?: {
    quote?: YahooQuoteSeries[];
  };
};

type YahooChartPayload = {
  chart?: {
    result?: YahooChartResult[] | null;
    error?: { description?: string } | null;
  };
};

export function normalizeYahooChartResult(
  definition: IndexDefinition,
  payload: YahooChartPayload
): IndexQuote {
  const providerError = payload.chart?.error?.description;
  if (providerError) {
    return errorQuote(definition, providerError);
  }

  const result = payload.chart?.result?.[0];
  const timestamps = result?.timestamp ?? [];
  const quote = result?.indicators?.quote?.[0];

  if (!result || !quote || timestamps.length === 0) {
    return errorQuote(definition, "Yahoo response did not include chart data.");
  }

  const candles: IndexCandle[] = timestamps.reduce<IndexCandle[]>((acc, timestamp, index) => {
    const close = quote.close?.[index];
    if (!isFiniteNumber(timestamp) || !isFiniteNumber(close)) {
      return acc;
    }

    const open = quote.open?.[index];
    const high = quote.high?.[index];
    const low = quote.low?.[index];
    const volume = quote.volume?.[index];

    acc.push({
      time: toIsoDate(timestamp),
      open: isFiniteNumber(open) ? open : close,
      high: isFiniteNumber(high) ? high : close,
      low: isFiniteNumber(low) ? low : close,
      close,
      ...(isFiniteNumber(volume) ? { volume } : {})
    });

    return acc;
  }, []);

  if (candles.length === 0) {
    return errorQuote(definition, "Yahoo response did not include valid candles.");
  }

  const meta = result.meta ?? {};
  const latestCandle = candles[candles.length - 1];
  const previousCandle = candles.length > 1 ? candles[candles.length - 2] : undefined;
  const metaPrice = meta.regularMarketPrice;
  const price = isFiniteNumber(metaPrice) ? metaPrice : latestCandle.close;

  const metaPreviousClose = meta.chartPreviousClose ?? meta.previousClose ?? meta.regularMarketPreviousClose;
  const previousClose = isFiniteNumber(metaPreviousClose)
    ? metaPreviousClose
    : previousCandle?.close ?? null;

  const metaChange = meta.regularMarketChange;
  const change = isFiniteNumber(metaChange)
    ? metaChange
    : previousClose !== null
      ? price - previousClose
      : null;

  const metaChangePercent = meta.regularMarketChangePercent;
  const changePercent = isFiniteNumber(metaChangePercent)
    ? metaChangePercent
    : previousClose !== null && previousClose !== 0 && change !== null
      ? (change / previousClose) * 100
      : null;

  const regularMarketTime = meta.regularMarketTime;
  const lastUpdated = isFiniteNumber(regularMarketTime) ? toIsoDate(regularMarketTime) : latestCandle.time;

  return {
    ...definition,
    price,
    previousClose,
    change,
    changePercent,
    lastUpdated,
    candles
  };
}

export async function fetchIndexSeries(
  definition: IndexDefinition,
  options: FetchIndexOptions = {}
): Promise<IndexQuote> {
  const range = options.range ?? DEFAULT_RANGE;
  const interval = options.interval ?? DEFAULT_INTERVAL;
  const url = new URL(`${YAHOO_CHART_BASE_URL}/${encodeURIComponent(definition.symbol)}`);
  url.searchParams.set("range", range);
  url.searchParams.set("interval", interval);
  url.searchParams.set("includePrePost", "false");
  url.searchParams.set("events", "history");

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "global-indices-dashboard/0.1"
      },
      next: { revalidate: 60 }
    } as RequestInit & { next: { revalidate: number } });

    if (!response.ok) {
      return errorQuote(definition, `Yahoo request failed with status ${response.status}.`);
    }

    const payload = (await response.json()) as YahooChartPayload;
    return normalizeYahooChartResult(definition, payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown Yahoo request failure.";
    return errorQuote(definition, message);
  }
}
