type ErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
};

export function ErrorState({ title = "Data unavailable", message, onRetry }: ErrorStateProps) {
  return (
    <div className="rounded-3xl border border-rose-300/30 bg-rose-500/10 p-6 text-rose-50" role="alert">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-rose-100/80">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-full bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-950 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-rose-200"
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}
