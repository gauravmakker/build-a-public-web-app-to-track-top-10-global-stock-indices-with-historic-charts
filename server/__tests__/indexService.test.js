import { describe, expect, it, vi } from 'vitest';
import { IndexService } from '../services/indexService.js';

const TEST_INDICES = [
  { id: 'sp500', name: 'S&P 500', region: 'United States', market: 'Large-cap equities', currency: 'USD', symbol: 'SPY' }
];
const NOW = new Date('2025-03-02T12:00:00.000Z');

class FakeRepository {
  constructor() {
    this.meta = new Map();
    this.history = new Map();
    this.refresh = new Map();
  }

  initializeIndices(indices) {
    for (const index of indices) this.meta.set(index.id, index);
  }

  getLastRefreshDate(indexId) {
    return this.refresh.get(indexId)?.refreshed_at?.slice(0, 10) || null;
  }

  getRefreshState(indexId) {
    return this.refresh.get(indexId) || null;
  }

  recordRefresh(indexId, { status = 'ok', message = null, refreshedAt = NOW.toISOString() } = {}) {
    this.refresh.set(indexId, { refreshed_at: refreshedAt, status, message });
  }

  upsertDailySeries(indexId, series) {
    const existing = new Map((this.history.get(indexId) || []).map((point) => [point.date, point]));
    for (const point of series) existing.set(point.date, point);
    this.history.set(indexId, [...existing.values()].sort((a, b) => a.date.localeCompare(b.date)));
  }

  getLatestAndHistory(indexId, sinceDate) {
    return {
      ...this.meta.get(indexId),
      refresh: this.getRefreshState(indexId),
      history: (this.history.get(indexId) || []).filter((point) => point.date >= sinceDate)
    };
  }
}

function createService({ repository = new FakeRepository(), client } = {}) {
  return new IndexService({
    repository,
    client,
    indices: TEST_INDICES,
    refreshDelayMs: 0,
    now: () => NOW
  });
}

function price(date, close) {
  return { date, open: close - 1, high: close + 1, low: close - 2, close, volume: 1000 };
}

describe('IndexService', () => {
  it('returns fresh cached data without calling the provider', async () => {
    const repository = new FakeRepository();
    repository.initializeIndices(TEST_INDICES);
    repository.upsertDailySeries('sp500', [price('2025-02-28', 100), price('2025-03-01', 102)]);
    repository.recordRefresh('sp500', { status: 'ok', refreshedAt: NOW.toISOString() });
    const client = { fetchDailySeries: vi.fn() };
    const service = createService({ repository, client });

    const dashboard = await service.getDashboardData();

    expect(client.fetchDailySeries).not.toHaveBeenCalled();
    expect(dashboard.indices[0].current).toMatchObject({ value: 102, priorClose: 100, change: 2, percentChange: 2 });
    expect(dashboard.range).toMatchObject({ preset: '1y', since: '2024-03-02' });
  });

  it('refreshes stale data and keeps only the fixed one-year history', async () => {
    const client = {
      fetchDailySeries: vi.fn().mockResolvedValue([
        price('2024-02-01', 80),
        price('2024-03-03', 90),
        price('2025-03-01', 100)
      ])
    };
    const service = createService({ client });

    const dashboard = await service.getDashboardData();

    expect(client.fetchDailySeries).toHaveBeenCalledWith('SPY');
    expect(dashboard.indices[0].history.map((point) => point.date)).toEqual(['2024-03-03', '2025-03-01']);
    expect(dashboard.indices[0].refresh.status).toBe('ok');
    expect(dashboard.indices[0].current.value).toBe(100);
  });

  it('degrades gracefully to cached data when the provider fails', async () => {
    const repository = new FakeRepository();
    repository.initializeIndices(TEST_INDICES);
    repository.upsertDailySeries('sp500', [price('2025-02-28', 100), price('2025-03-01', 99)]);
    const client = { fetchDailySeries: vi.fn().mockRejectedValue(new Error('rate limit reached')) };
    const service = createService({ repository, client });

    const dashboard = await service.getDashboardData();

    expect(dashboard.indices[0].error).toBe('rate limit reached');
    expect(dashboard.indices[0].current.value).toBe(99);
    expect(dashboard.indices[0].refresh).toMatchObject({ status: 'error', message: 'rate limit reached' });
  });
});
