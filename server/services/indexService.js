import { INDICES } from '../config/indices.js';

const ONE_YEAR_DAYS = 365;
const DEFAULT_REFRESH_DELAY_MS = 12000;

function isoDate(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function daysAgo(days, now = new Date()) {
  const date = new Date(now);
  date.setUTCDate(date.getUTCDate() - days);
  return isoDate(date);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function latestTwo(history) {
  if (!history.length) return [null, null];
  return [history[history.length - 1], history[history.length - 2] || null];
}

function formatIndexPayload(row, providerError = null) {
  const history = row?.history || [];
  const [latest, previous] = latestTwo(history);
  const priorClose = previous?.close ?? null;
  const change = latest && priorClose !== null ? latest.close - priorClose : null;
  const percentChange = change !== null && priorClose ? (change / priorClose) * 100 : null;
  const refresh = row?.refresh || null;

  return {
    id: row.id,
    symbol: row.symbol,
    name: row.name,
    region: row.region,
    market: row.market,
    currency: row.currency,
    current: latest ? {
      date: latest.date,
      value: latest.close,
      priorClose,
      change,
      percentChange
    } : null,
    history,
    refresh: refresh ? {
      refreshedAt: refresh.refreshed_at,
      status: refresh.status,
      message: refresh.message
    } : null,
    error: providerError
  };
}

export class IndexService {
  constructor({ repository, client, indices = INDICES, refreshDelayMs = DEFAULT_REFRESH_DELAY_MS, now = () => new Date() }) {
    this.repository = repository;
    this.client = client;
    this.indices = indices;
    this.refreshDelayMs = refreshDelayMs;
    this.now = now;
    this.repository.initializeIndices(this.indices);
  }

  sinceDate() {
    return daysAgo(ONE_YEAR_DAYS, this.now());
  }

  isFreshToday(indexId) {
    return this.repository.getLastRefreshDate(indexId) === isoDate(this.now());
  }

  async getDashboardData() {
    const errors = new Map();
    const stale = this.indices.filter((index) => !this.isFreshToday(index.id));

    if (stale.length) {
      const refreshResult = await this.refreshAllIndices(stale);
      for (const item of refreshResult.results) {
        if (item.status === 'error') errors.set(item.id, item.message);
      }
    }

    const sinceDate = this.sinceDate();
    return {
      generatedAt: this.now().toISOString(),
      range: { preset: '1y', since: sinceDate },
      indices: this.indices.map((index) => {
        const row = this.repository.getLatestAndHistory(index.id, sinceDate) || { ...index, history: [], refresh: null };
        return formatIndexPayload(row, errors.get(index.id) || null);
      })
    };
  }

  async refreshAllIndices(indices = this.indices) {
    const results = [];

    for (const [position, index] of indices.entries()) {
      try {
        const series = await this.client.fetchDailySeries(index.symbol);
        const cutoff = this.sinceDate();
        const recentSeries = series.filter((point) => point.date >= cutoff);
        this.repository.upsertDailySeries(index.id, recentSeries);
        this.repository.recordRefresh(index.id, { status: 'ok', message: null });
        results.push({ id: index.id, status: 'ok', count: recentSeries.length });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.repository.recordRefresh(index.id, { status: 'error', message });
        results.push({ id: index.id, status: 'error', message });
      }

      if (position < indices.length - 1 && this.refreshDelayMs > 0) {
        await sleep(this.refreshDelayMs);
      }
    }

    return { refreshedAt: this.now().toISOString(), results };
  }
}
