import { useMemo, useState } from 'react';
import { indices } from './data/indices.js';

const formatIndexValue = (value, currency) =>
  new Intl.NumberFormat('en-US', {
    maximumFractionDigits: value >= 10000 ? 0 : 2,
  }).format(value) + ` ${currency}`;

const formatPercent = (value) => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;

function IndexSummaryCards({ selectedId, onSelect }) {
  return (
    <section aria-labelledby="indices-heading" className="card-grid">
      <div className="section-heading">
        <p className="eyebrow">Market snapshot</p>
        <h2 id="indices-heading">Top 10 global indices</h2>
      </div>
      <div className="cards" role="list">
        {indices.map((index) => (
          <button
            aria-pressed={selectedId === index.id}
            className="index-card"
            key={index.id}
            onClick={() => onSelect(index.id)}
            type="button"
          >
            <span className="card-region">{index.region}</span>
            <strong>{index.name}</strong>
            <span className="card-value">
              {formatIndexValue(index.value, index.currency)}
            </span>
            <span
              className={`change ${index.changePercent >= 0 ? 'positive' : 'negative'}`}
            >
              {formatPercent(index.changePercent)} today
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function IndexSelector({ selectedId, onSelect }) {
  return (
    <label className="selector">
      Compare another index
      <select
        aria-label="Select an index"
        onChange={(event) => onSelect(event.target.value)}
        value={selectedId}
      >
        {indices.map((index) => (
          <option key={index.id} value={index.id}>
            {index.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function HistoryChart({ history, name }) {
  const { max, min, points } = useMemo(() => {
    const values = history.map((point) => point.value);
    const highest = Math.max(...values);
    const lowest = Math.min(...values);
    const spread = highest - lowest || 1;
    const coordinates = history
      .map((point, index) => {
        const x = (index / (history.length - 1)) * 100;
        const y = 88 - ((point.value - lowest) / spread) * 72;
        return `${x},${y}`;
      })
      .join(' ');

    return { max: highest, min: lowest, points: coordinates };
  }, [history]);

  return (
    <div className="chart-card" aria-label={`${name} historic chart`}>
      <div className="chart-header">
        <div>
          <p className="eyebrow">Historic chart</p>
          <h3>{name} 8-month trend</h3>
        </div>
        <span className="chart-range">
          {Math.round(min).toLocaleString()} - {Math.round(max).toLocaleString()}
        </span>
      </div>
      <svg className="history-chart" viewBox="0 0 100 100" role="img">
        <title>{name} historic chart data</title>
        <polyline points={points} fill="none" stroke="currentColor" strokeWidth="3" />
        {history.map((point, index) => {
          const [x, y] = points.split(' ')[index].split(',');
          return <circle cx={x} cy={y} key={point.month} r="2.7" />;
        })}
      </svg>
      <div className="chart-labels" aria-hidden="true">
        {history.map((point) => (
          <span key={point.month}>{point.month}</span>
        ))}
      </div>
    </div>
  );
}

function SelectedIndexDetail({ index }) {
  return (
    <section className="detail-panel" aria-labelledby="selected-index-heading">
      <div className="detail-copy">
        <p className="eyebrow">Selected index</p>
        <h2 id="selected-index-heading">{index.name}</h2>
        <p>{index.description}</p>
        <dl className="facts">
          <div>
            <dt>Region</dt>
            <dd>{index.region}</dd>
          </div>
          <div>
            <dt>Exchange</dt>
            <dd>{index.exchange}</dd>
          </div>
          <div>
            <dt>Latest level</dt>
            <dd>{formatIndexValue(index.value, index.currency)}</dd>
          </div>
          <div>
            <dt>Daily move</dt>
            <dd className={index.changePercent >= 0 ? 'positive' : 'negative'}>
              {formatPercent(index.changePercent)}
            </dd>
          </div>
        </dl>
      </div>
      <HistoryChart history={index.history} name={index.name} />
    </section>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(indices[0].id);
  const selectedIndex = indices.find((index) => index.id === selectedId) ?? indices[0];

  return (
    <main className="dashboard-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Static deployment-ready dashboard</p>
          <h1>Global Stock Indices Dashboard</h1>
          <p className="hero-copy">
            Track headline levels and recent historic movement for the most watched
            equity benchmarks across North America, Europe, and Asia-Pacific.
          </p>
        </div>
        <IndexSelector selectedId={selectedId} onSelect={setSelectedId} />
      </section>

      <IndexSummaryCards selectedId={selectedId} onSelect={setSelectedId} />
      <SelectedIndexDetail index={selectedIndex} />
    </main>
  );
}
