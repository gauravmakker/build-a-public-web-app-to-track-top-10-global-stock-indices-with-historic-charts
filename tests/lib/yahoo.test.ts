import { afterEach, describe, expect, it, vi } from "vitest";
import type { IndexDefinition } from "../../src/lib/types";
import { fetchIndexSeries, normalizeYahooChartResult } from "../../src/lib/yahoo";

const definition: IndexDefinition = {
  symbol: "^GSPC",
  name: "S&P 500",
  shortName: "S&P 500",
  region: "United States",
  currency: "USD",
  exchange: "SNP"
};

const yahooPayload = {
  chart: {
    result: [
      {
        meta: {
          regularMarketPrice: 5020,
          chartPreviousClose: 4980,
          regularMarketChange: 40,
          regularMarketChangePercent: 0.8032128514,
          regularMarketTime: 1710288000
        },
        timestamp: [1710115200, 1710201600, 1710288000],
        indicators: {
          quote: [
            {
              open: [4950, 4990, 5000],
              high: [5010, 5030, 5040],
              low: [4920, 4975, 4995],
              close: [4980, 5005, 5020],
              volume: [100, 200, 300]
            }
          ]
        }
      }
    ],
    error: null
  }
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("normalizeYahooChartResult", () => {
  it("normalizes Yahoo chart metadata and candles into an index quote", () => {
    const quote = normalizeYahooChartResult(definition, yahooPayload);

    expect(quote.symbol).toBe("^GSPC");
    expect(quote.price).toBe(5020);
    expect(quote.previousClose).toBe(4980);
    expect(quote.change).toBe(40);
    expect(quote.changePercent).toBeCloseTo(0.8032, 4);
    expect(quote.lastUpdated).toBe("2024-03-13T00:00:00.000Z");
    expect(quote.candles).toEqual([
      {
        time: "2024-03-11T00:00:00.000Z",
        open: 4950,
        high: 5010,
        low: 4920,
        close: 4980,
        volume: 100
      },
      {
        time: "2024-03-12T00:00:00.000Z",
        open: 4990,
        high: 5030,
        low: 4975,
        close: 5005,
        volume: 200
      },
      {
        time: "2024-03-13T00:00:00.000Z",
        open: 5000,
        high: 5040,
        low: 4995,
        close: 5020,
        volume: 300
      }
    ]);
  });

  it("falls back to the latest two closes when change metadata is absent", () => {
    const quote = normalizeYahooChartResult(definition, {
      chart: {
        result: [
          {
            meta: {},
            timestamp: [1710115200, 1710201600],
            indicators: {
              quote: [
                {
                  close: [100, 110]
                }
              ]
            }
          }
        ],
        error: null
      }
    });

    expect(quote.price).toBe(110);
    expect(quote.previousClose).toBe(100);
    expect(quote.change).toBe(10);
    expect(quote.changePercent).toBe(10);
  });

  it("returns a per-symbol error quote when Yahoo has no valid candles", () => {
    const quote = normalizeYahooChartResult(definition, {
      chart: {
        result: [
          {
            meta: {},
            timestamp: [1710115200],
            indicators: {
              quote: [
                {
                  close: [null]
                }
              ]
            }
          }
        ],
        error: null
      }
    });

    expect(quote.error).toMatch(/valid candles/i);
    expect(quote.candles).toEqual([]);
    expect(quote.price).toBeNull();
  });
});

describe("fetchIndexSeries", () => {
  it("fetches Yahoo chart data without live network access in tests", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(yahooPayload)
    });
    vi.stubGlobal("fetch", fetchMock);

    const quote = await fetchIndexSeries(definition, { range: "1y", interval: "1d" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const requestedUrl = fetchMock.mock.calls[0]?.[0] as URL;
    expect(requestedUrl.toString()).toContain("%5EGSPC");
    expect(requestedUrl.searchParams.get("range")).toBe("1y");
    expect(requestedUrl.searchParams.get("interval")).toBe("1d");
    expect(quote.price).toBe(5020);
  });

  it("keeps a failed symbol as an error quote instead of throwing", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 429
      })
    );

    const quote = await fetchIndexSeries(definition);

    expect(quote.symbol).toBe("^GSPC");
    expect(quote.error).toBe("Yahoo request failed with status 429.");
    expect(quote.candles).toEqual([]);
  });
});
