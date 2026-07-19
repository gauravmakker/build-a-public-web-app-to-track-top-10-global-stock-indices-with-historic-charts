import { useEffect, useMemo, useState } from 'react';
import { fetchIndices } from './api.js';
import IndexCard from './components/IndexCard.jsx';
import IndexChart from './components/IndexChart.jsx';
import LoadingState from './components/LoadingState.jsx';

export default function App() {
  const [dashboard, setDashboard] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    fetchIndices()
      .then((data) => {
        if (!active) return;
        setDashboard(data);
        setSelectedId(data.indices?.[0]?.id || null);
        setStatus('ready');
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.message);
        setStatus('error');
      });

    return () => {
      active = false;
    };
  }, []);

  const indices = dashboard?.indices || [];
  const selected = useMemo(
    () => indices.find((index) => index.id === selectedId) || indices[0] || null,
    [indices, selectedId]
  );

  if (status === 'loading') {
    return <LoadingState title="Loading global indices" message="Reading cached market data." />;
  }

  if (status === 'error') {
    return <LoadingState title="Unable to load dashboard" message={error} variant="error" />;
  }

  if (!indices.length) {
    return <LoadingState title="No index data yet" message="The first provider sync has not completed. Try again after the server refreshes its cache." />;
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <p className="eyebrow">Public markets dashboard</p>
        <div>
          <h1>Global stock indices</h1>
          <p>One-year cached history, server-side provider refreshes, and interactive charts.</p>
        </div>
        <span className="updated-at">Updated {formatDateTime(dashboard.generatedAt)}</span>
      </header>

      <section className="cards-grid" aria-label="Index list">
        {indices.map((index) => (
          <IndexCard
            key={index.id}
            index={index}
            selected={selected?.id === index.id}
            onSelect={() => setSelectedId(index.id)}
          />
        ))}
      </section>

      <section className="chart-panel" aria-label="Selected index history">
        <div className="chart-heading">
          <div>
            <p className="eyebrow">One-year history</p>
            <h2>{selected.name}</h2>
          </div>
          <p>{selected.region} · {selected.currency}</p>
        </div>
        <IndexChart index={selected} />
      </section>
    </main>
  );
}

function formatDateTime(value) {
  if (!value) return 'now';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}
