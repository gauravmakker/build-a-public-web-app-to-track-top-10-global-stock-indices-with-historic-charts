"use client";

import { useEffect, useRef } from "react";
import {
  ColorType,
  createChart,
  type CandlestickData,
  type IChartApi,
  type UTCTimestamp
} from "lightweight-charts";
import type { IndexQuote } from "@/lib/types";
import { formatDateTime, formatNumber } from "@/lib/format";

type HistoricalChartProps = {
  quote: IndexQuote;
};

export function HistoricalChart({ quote }: HistoricalChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    if (!containerRef.current || quote.candles.length === 0) {
      return;
    }

    const container = containerRef.current;
    const chart = createChart(container, {
      height: 420,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#cbd5e1"
      },
      grid: {
        vertLines: { color: "rgba(148, 163, 184, 0.12)" },
        horzLines: { color: "rgba(148, 163, 184, 0.12)" }
      },
      rightPriceScale: {
        borderColor: "rgba(148, 163, 184, 0.2)"
      },
      timeScale: {
        borderColor: "rgba(148, 163, 184, 0.2)",
        timeVisible: false
      },
      handleScroll: true,
      handleScale: true,
      width: container.clientWidth
    });

    chartRef.current = chart;
    const candleSeries = chart.addCandlestickSeries({
      upColor: "#34d399",
      borderUpColor: "#34d399",
      wickUpColor: "#34d399",
      downColor: "#fb7185",
      borderDownColor: "#fb7185",
      wickDownColor: "#fb7185"
    });

    const data: CandlestickData<UTCTimestamp>[] = quote.candles.map((candle) => ({
      time: Math.floor(new Date(candle.time).getTime() / 1000) as UTCTimestamp,
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close
    }));

    candleSeries.setData(data);
    chart.timeScale().fitContent();

    const resizeObserver = new ResizeObserver(([entry]) => {
      chart.applyOptions({ width: Math.floor(entry.contentRect.width) });
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [quote]);

  if (quote.error || quote.candles.length === 0) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-3xl border border-amber-300/30 bg-amber-400/10 p-8 text-center text-amber-100">
        <div>
          <p className="text-lg font-semibold">Historical chart unavailable</p>
          <p className="mt-2 text-sm text-amber-100/80">{quote.error ?? "No valid candle data was returned."}</p>
        </div>
      </div>
    );
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-slate-950/60 p-4 shadow-soft sm:p-6">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-400">One-year history</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{quote.name}</h2>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-2xl font-bold text-white">{formatNumber(quote.price)}</p>
          <p className="text-xs text-slate-400">Last updated {formatDateTime(quote.lastUpdated)}</p>
        </div>
      </div>
      <div ref={containerRef} className="h-[420px] w-full" aria-label={`${quote.name} historical candlestick chart`} />
      <p className="mt-4 text-xs text-slate-400">Use drag, pinch, mouse wheel, or trackpad gestures to pan and zoom the chart.</p>
    </section>
  );
}
