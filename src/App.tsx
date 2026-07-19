import './App.css';
import { stockIndices, type StockIndex } from './data/indices';

const numberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
});

function formatClose(index: StockIndex) {
  return `${numberFormatter.format(index.close)} ${index.currency}`;
}

function App() {
  const regionCount = new Set(stockIndices.map((index) => index.region)).size;
  const advancingCount = stockIndices.filter((index) => index.changePercent >= 0).length;
  const bestPerformer = stockIndices.reduce((best, index) =>
    index.changePercent > best.changePercent ? index : best,
  );

  return (
    <main className="app-shell">
      <section className="hero" aria-labelledby="dashboard-title">
        <p className="eyebrow">Public deploy preview</p>
        <div className="hero__layout">
          <div>
            <h1 id="dashboard-title">Global stock indices dashboard</h1>
            <p className="hero__copy">
              Track a deterministic snapshot of the top 10 global stock indices with responsive cards,
              regional coverage, and bundled historical trends for a Vercel-ready public preview.
            </p>
          </div>
          <dl className="market-summary" aria-label="Market coverage summary">
            <div>
              <dt>Indices</dt>
              <dd>{stockIndices.length}</dd>
            </div>
            <div>
              <dt>Regions</dt>
              <dd>{regionCount}</dd>
            </div>
            <div>
              <dt>Advancing</dt>
              <dd>{advancingCount}</dd>
            </div>
            <div>
              <dt>Top mover</dt>
              <dd>{bestPerformer.name}</dd>
            </div>
          </dl>
        </div>
      </section>

      <IndexDashboard indices={stockIndices} />
    </main>
  );
}

function IndexDashboard({ indices }: { indices: StockIndex[] }) {
  return (
    <section className="dashboard" aria-label="Top 10 global stock indices">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Top 10 global indices</p>
          <h2>Market snapshot</h2>
        </div>
        <p className="accessibility-note">
          Cards stack into a single column on small screens. Swipe or scroll to review each index,
          then use the historical trend comparison chart for month-by-month context.
        </p>
      </div>

      <div className="index-grid">
        {indices.map((index) => (
          <IndexCard key={index.symbol} index={index} />
        ))}
      </div>

      <HistoryChart indices={indices} />
    </section>
  );
}

function IndexCard({ index }: { index: StockIndex }) {
  const changeDirection = index.changePercent >= 0 ? 'up' : 'down';
  const signedChange = `${index.changePercent >= 0 ? '+' : ''}${index.changePercent.toFixed(2)}%`;

  return (
    <article className="index-card" aria-labelledby={`${index.symbol}-title`}>
      <div className="index-card__header">
        <div>
          <p className="symbol">{index.symbol}</p>
          <h3 id={`${index.symbol}-title`}>{index.name}</h3>
        </div>
        <span className={`change-pill change-pill--${changeDirection}`} aria-label={`${index.name} daily change ${signedChange}`}>
          {signedChange}
        </span>
      </div>
      <p className="index-card__meta">
        {index.region} · {index.country}
      </p>
      <p className="index-card__close" aria-label={`${index.name} latest close ${formatClose(index)}`}>
        {formatClose(index)}
      </p>
      <p className="index-card__summary">{index.summary}</p>
    </article>
  );
}

function HistoryChart({ indices }: { indices: StockIndex[] }) {
  const chartWidth = 920;
  const rowHeight = 48;
  const leftPadding = 150;
  const rightPadding = 28;
  const chartHeight = indices.length * rowHeight + 40;
  const allValues = indices.flatMap((index) => index.history.map((point) => point.close));
  const minValue = Math.min(...allValues);
  const maxValue = Math.max(...allValues);
  const valueRange = maxValue - minValue || 1;

  const xForValue = (value: number) =>
    leftPadding + ((value - minValue) / valueRange) * (chartWidth - leftPadding - rightPadding);

  return (
    <section className="chart-panel" aria-labelledby="history-chart-title">
      <div className="section-heading section-heading--compact">
        <div>
          <p className="eyebrow">Bundled historical data</p>
          <h2 id="history-chart-title">Historical trend comparison</h2>
        </div>
        <p className="accessibility-note">
          Each line shows seven monthly closing points from January through July 2024 using seed data.
        </p>
      </div>

      <div className="chart-scroll" role="region" aria-label="Scrollable historical chart area">
        <svg
          className="history-chart"
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-labelledby="history-chart-title history-chart-description"
        >
          <desc id="history-chart-description">
            Historical chart comparing seven monthly closing values for all 10 global stock indices.
          </desc>
          {indices.map((index, indexPosition) => {
            const y = 28 + indexPosition * rowHeight;
            const points = index.history
              .map((point) => `${xForValue(point.close).toFixed(1)},${y}`)
              .join(' ');
            const firstPoint = index.history[0];
            const lastPoint = index.history[index.history.length - 1];

            return (
              <g key={index.symbol} className="chart-row">
                <text x="0" y={y + 4} className="chart-label">
                  {index.name}
                </text>
                <line x1={leftPadding} x2={chartWidth - rightPadding} y1={y} y2={y} className="chart-gridline" />
                <polyline points={points} className="chart-line" />
                {index.history.map((point) => (
                  <circle key={point.date} cx={xForValue(point.close)} cy={y} r="4" className="chart-dot">
                    <title>{`${index.name} ${point.date}: ${numberFormatter.format(point.close)} ${index.currency}`}</title>
                  </circle>
                ))}
                {firstPoint && lastPoint ? (
                  <text x={chartWidth - rightPadding} y={y + 4} textAnchor="end" className="chart-value">
                    {firstPoint.date} → {lastPoint.date}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}

export default App;
