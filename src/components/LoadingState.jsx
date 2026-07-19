export default function LoadingState({ title, message, variant = 'neutral' }) {
  return (
    <main className={`state-shell ${variant}`}>
      <div className="state-card">
        <div className="spinner" aria-hidden="true" />
        <h1>{title}</h1>
        <p>{message}</p>
      </div>
    </main>
  );
}
