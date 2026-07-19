import type { IndexQuote } from "@/lib/types";
import { formatDateTime, formatNumber, formatPercent, formatSignedNumber } from "@/lib/format";

type IndexSummaryCardProps = {
  quote: IndexQuote;
  selected: boolean;
  onSelect: () => void;
};

export function IndexSummaryCard({ quote, selected, onSelect }: IndexSummaryCardProps) {
  const isPositive = (quote.change ?? 0) >= 0;
  const hasError = Boolean(quote.error);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex min-h-44 flex-col rounded-3xl border p-5 text-left shadow-soft transition focus:outline-none focus:ring-2 focus:ring-sky-300 ${
        selected
          ? "border-sky-300/80 bg-sky-400/15"
          : "border-white/10 bg-white/10 hover:border-white/25 hover:bg-white/15"
      }`}
      aria-pressed={selected}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-slate-300">{quote.region}</p>
          <h2 className="mt-2 text-xl font-semibold text-white">{quote.shortName}</h2>
        </div>
        <span className="rounded-full border border-white/10 bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-200">
          {quote.currency}
        </span>
      </div>

      <div className="mt-6">
        <p className="text-3xl font-bold tracking-tight text-white">{formatNumber(quote.price)}</p>
        {hasError ? (
          <p className="mt-3 line-clamp-2 text-sm text-amber-200">{quote.error}</p>
        ) : (
          <p className={`mt-3 text-sm font-semibold ${isPositive ? "text-emerald-300" : "text-rose-300"}`}>
            {formatSignedNumber(quote.change)} ({formatPercent(quote.changePercent)}) today
          </p>
        )}
      </div>

      <p className="mt-auto pt-5 text-xs text-slate-400">Updated {formatDateTime(quote.lastUpdated)}</p>
    </button>
  );
}
