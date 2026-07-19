function formatNumber(value, currency) {
  if (value === null || value === undefined) return 'No data';
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value) + ` ${currency}`;
}

function formatPercent(value) {
  if (value === null || value === undefined) return '—';
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

export default function IndexCard({ index, selected, onSelect }) {
  const change = index.current?.change;
  const direction = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';

  return (
    <button className={`index-card ${selected ? 'selected' : ''}`} type="button" onClick={onSelect}>
      <span className="card-topline">{index.region}</span>
      <strong>{index.name}</strong>
      <span className="card-symbol">{index.symbol} · {index.market}</span>
      <span className="card-value">{formatNumber(index.current?.value, index.currency)}</span>
      <span className={`card-change ${direction}`}>
        {change === null || change === undefined ? 'No prior close' : `${change >= 0 ? '+' : ''}${change.toFixed(2)} (${formatPercent(index.current?.percentChange)})`}
      </span>
      {index.error ? <span className="card-warning">Using cache: {index.error}</span> : null}
    </button>
  );
}
