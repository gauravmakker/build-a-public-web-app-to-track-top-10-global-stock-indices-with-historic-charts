"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { IndicesApiResponse, IndexQuote } from "@/lib/types";
import { formatDateTime } from "@/lib/format";
import { ErrorState } from "./ErrorState";
import { HistoricalChart } from "./HistoricalChart";
import { IndexSummaryCard } from "./IndexSummaryCard";
import { LoadingState } from "./LoadingState";

export function IndexDashboard() {
  const [data, setData] = useState<IndicesApiResponse | null>(null);
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const response = await fetch("/api/indices", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Dashboard request failed with status ${response.status}.`);
      }

      const nextData = (await response.json()) as IndicesApiResponse;
      setData(nextData);
      setSelectedSymbol((current) => current ?? nextData.indices.find((quote) => quote.candles.length > 0)?.symbol ?? nextData.indices[0]?.symbol ?? null);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to load market data.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadData(false);
  }, [loadData]);

  const selectedQuote: IndexQuote | null = useMemo(() => {
    if (!data) {
      return null;
    }

    return data.indices.find((quote) => quote.symbol === selectedSymbol) ?? data.indices[0] ?? null;
  }, [data, selectedSymbol]);

  const erroredCount = data?.indices.filter((quote) => quote.error).length ?? 0;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col justify-between gap-6 rounded-[2rem] border border-white/10 bg-white/10 p-6 shadow-soft backdrop-blur md:flex-row md:items-end lg:p-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-300">Global markets</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">Major equity indices dashboard</h1>
          <p className="mt-4 text-base leading-7 text-slate-300 sm:text-lg">
            Follow current levels, daily moves, and one year of historical candles for 10 widely watched indices across the Americas, Europe, and Asia-Pacific.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row md:flex-col md:items-end">
          <p className="text-sm text-slate-300">Last refreshed {formatDateTime(data?.updatedAt)}</p>
          <button
            type="button"
            onClick={() => void loadData(true)}
            disabled={isRefreshing || isLoading}
            className="rounded-full bg-sky-300 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-sky-100"
          >
            {isRefreshing ? "Refreshing…" : "Refresh data"}
          </button>
        </div>
      </header>

      {error ? <ErrorState message={error} onRetry={() => void loadData(false)} /> : null}

      {isLoading ? <LoadingState /> : null}

      {data && !isLoading ? (
        <>
          {erroredCount > 0 ? (
            <div className="rounded-3xl border border-amber-300/30 bg-amber-400/10 p-4 text-sm text-amber-100">
              {erroredCount} {erroredCount === 1 ? "index has" : "indices have"} a provider error. Available markets remain visible.
            </div>
          ) : null}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-label="Global index summaries">
            {data.indices.map((quote) => (
              <IndexSummaryCard
                key={quote.symbol}
                quote={quote}
                selected={quote.symbol === selectedQuote?.symbol}
                onSelect={() => setSelectedSymbol(quote.symbol)}
              />
            ))}
          </section>

          {selectedQuote ? <HistoricalChart quote={selectedQuote} /> : null}
        </>
      ) : null}
    </main>
  );
}
