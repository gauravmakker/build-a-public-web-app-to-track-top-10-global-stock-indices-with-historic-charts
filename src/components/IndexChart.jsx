import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  TimeScale,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import zoomPlugin from 'chartjs-plugin-zoom';
import 'chartjs-adapter-date-fns';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, TimeScale, Tooltip, Legend, Filler, zoomPlugin);

export default function IndexChart({ index }) {
  const history = index.history || [];

  if (!history.length) {
    return <div className="empty-chart">No historical points are cached for {index.name} yet.</div>;
  }

  const data = {
    labels: history.map((point) => point.date),
    datasets: [
      {
        label: `${index.name} close`,
        data: history.map((point) => point.close),
        borderColor: '#7dd3fc',
        backgroundColor: 'rgba(125, 211, 252, 0.18)',
        pointRadius: 0,
        pointHoverRadius: 4,
        tension: 0.22,
        fill: true
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { labels: { color: '#dbeafe' } },
      tooltip: {
        callbacks: {
          label: (context) => `Close: ${context.parsed.y.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${index.currency}`
        }
      },
      zoom: {
        pan: { enabled: true, mode: 'x' },
        zoom: {
          wheel: { enabled: true },
          pinch: { enabled: true },
          mode: 'x'
        }
      }
    },
    scales: {
      x: {
        type: 'time',
        time: { unit: 'month' },
        ticks: { color: '#bfdbfe' },
        grid: { color: 'rgba(148, 163, 184, 0.16)' }
      },
      y: {
        ticks: { color: '#bfdbfe' },
        grid: { color: 'rgba(148, 163, 184, 0.16)' }
      }
    }
  };

  return (
    <div className="chart-box" data-testid="index-chart">
      <Line data={data} options={options} />
      <p className="chart-help">Scroll or pinch to zoom. Drag horizontally to pan.</p>
    </div>
  );
}
