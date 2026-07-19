export function LoadingState() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-label="Loading index data">
      {Array.from({ length: 10 }).map((_, index) => (
        <div
          key={index}
          className="h-44 animate-pulse rounded-3xl border border-white/10 bg-white/10 shadow-soft"
        >
          <div className="m-5 h-4 w-24 rounded-full bg-white/15" />
          <div className="mx-5 mt-8 h-8 w-32 rounded-full bg-white/20" />
          <div className="mx-5 mt-8 h-4 w-40 rounded-full bg-white/10" />
        </div>
      ))}
    </div>
  );
}
