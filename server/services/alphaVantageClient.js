const BASE_URL = 'https://www.alphavantage.co/query';

function requireNumber(value, fieldName) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw new Error(`Invalid Alpha Vantage ${fieldName}: ${value}`);
  }
  return number;
}

function findDailySeries(payload) {
  return payload['Time Series (Daily)'] || payload['Time Series (Daily) adjusted'];
}

function providerErrorMessage(payload) {
  return payload['Error Message'] || payload.Note || payload.Information || null;
}

export function normalizeDailySeries(payload) {
  const error = providerErrorMessage(payload);
  if (error) {
    throw new Error(error);
  }

  const series = findDailySeries(payload);
  if (!series || typeof series !== 'object') {
    throw new Error('Alpha Vantage response did not include a daily time series');
  }

  return Object.entries(series)
    .map(([date, values]) => ({
      date,
      open: requireNumber(values['1. open'], 'open'),
      high: requireNumber(values['2. high'], 'high'),
      low: requireNumber(values['3. low'], 'low'),
      close: requireNumber(values['4. close'], 'close'),
      volume: Number.parseInt(values['6. volume'] ?? values['5. volume'] ?? '0', 10) || 0
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export class AlphaVantageClient {
  constructor({ apiKey = process.env.ALPHA_VANTAGE_API_KEY, fetchImpl = globalThis.fetch } = {}) {
    this.apiKey = apiKey;
    this.fetchImpl = fetchImpl;
  }

  async fetchDailySeries(symbol) {
    if (!this.apiKey) {
      throw new Error('ALPHA_VANTAGE_API_KEY is required for live refreshes');
    }

    const url = new URL(BASE_URL);
    url.searchParams.set('function', 'TIME_SERIES_DAILY');
    url.searchParams.set('symbol', symbol);
    url.searchParams.set('outputsize', 'full');
    url.searchParams.set('apikey', this.apiKey);

    const response = await this.fetchImpl(url);
    if (!response.ok) {
      throw new Error(`Alpha Vantage request failed with HTTP ${response.status}`);
    }

    return normalizeDailySeries(await response.json());
  }
}
