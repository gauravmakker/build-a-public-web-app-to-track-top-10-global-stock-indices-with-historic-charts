export class IndexRepository {
  constructor(db) {
    this.db = db;
  }

  initializeIndices(indices) {
    const upsert = this.db.prepare(`
      INSERT INTO indices (id, symbol, name, region, market, currency)
      VALUES (@id, @symbol, @name, @region, @market, @currency)
      ON CONFLICT(id) DO UPDATE SET
        symbol = excluded.symbol,
        name = excluded.name,
        region = excluded.region,
        market = excluded.market,
        currency = excluded.currency
    `);

    const transaction = this.db.transaction((items) => {
      for (const index of items) upsert.run(index);
    });
    transaction(indices);
  }

  getLastRefreshDate(indexId) {
    const row = this.db.prepare('SELECT refreshed_at FROM refresh_state WHERE index_id = ?').get(indexId);
    return row?.refreshed_at?.slice(0, 10) || null;
  }

  getRefreshState(indexId) {
    return this.db.prepare('SELECT refreshed_at, status, message FROM refresh_state WHERE index_id = ?').get(indexId) || null;
  }

  recordRefresh(indexId, { status = 'ok', message = null, refreshedAt = new Date().toISOString() } = {}) {
    this.db.prepare(`
      INSERT INTO refresh_state (index_id, refreshed_at, status, message)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(index_id) DO UPDATE SET
        refreshed_at = excluded.refreshed_at,
        status = excluded.status,
        message = excluded.message
    `).run(indexId, refreshedAt, status, message);
  }

  upsertDailySeries(indexId, series) {
    const insert = this.db.prepare(`
      INSERT INTO daily_prices (index_id, date, open, high, low, close, volume)
      VALUES (?, @date, @open, @high, @low, @close, @volume)
      ON CONFLICT(index_id, date) DO UPDATE SET
        open = excluded.open,
        high = excluded.high,
        low = excluded.low,
        close = excluded.close,
        volume = excluded.volume
    `);

    const transaction = this.db.transaction((rows) => {
      for (const point of rows) insert.run(indexId, point);
    });
    transaction(series);
  }

  getHistory(indexId, sinceDate) {
    return this.db.prepare(`
      SELECT date, open, high, low, close, volume
      FROM daily_prices
      WHERE index_id = ? AND date >= ?
      ORDER BY date ASC
    `).all(indexId, sinceDate);
  }

  getLatestAndHistory(indexId, sinceDate) {
    const meta = this.db.prepare('SELECT id, symbol, name, region, market, currency FROM indices WHERE id = ?').get(indexId);
    if (!meta) return null;
    return {
      ...meta,
      refresh: this.getRefreshState(indexId),
      history: this.getHistory(indexId, sinceDate)
    };
  }
}
