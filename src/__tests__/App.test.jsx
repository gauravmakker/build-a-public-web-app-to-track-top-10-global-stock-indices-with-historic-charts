import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';
import { fetchIndices } from '../api.js';

vi.mock('../api.js', () => ({
  fetchIndices: vi.fn()
}));

vi.mock('../components/IndexChart.jsx', () => ({
  default: ({ index }) => <div data-testid="index-chart">Chart for {index.name}</div>
}));

const dashboard = {
  generatedAt: '2025-03-02T12:00:00.000Z',
  range: { preset: '1y', since: '2024-03-02' },
  indices: [
    {
      id: 'sp500',
      symbol: 'SPY',
      name: 'S&P 500',
      region: 'United States',
      market: 'Large-cap equities',
      currency: 'USD',
      current: { date: '2025-03-01', value: 102, priorClose: 100, change: 2, percentChange: 2 },
      history: [{ date: '2025-03-01', close: 102 }],
      refresh: null,
      error: null
    },
    {
      id: 'nifty50',
      symbol: 'NSE:NIFTY',
      name: 'Nifty 50',
      region: 'India',
      market: 'Large-cap equities',
      currency: 'INR',
      current: { date: '2025-03-01', value: 22000, priorClose: 21800, change: 200, percentChange: 0.92 },
      history: [{ date: '2025-03-01', close: 22000 }],
      refresh: null,
      error: null
    }
  ]
};

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders index cards and the chart from API data', async () => {
    fetchIndices.mockResolvedValue(dashboard);

    render(<App />);

    expect(screen.getByText(/loading global indices/i)).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: /global stock indices/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /S&P 500/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nifty 50/i })).toBeInTheDocument();
    expect(screen.getByTestId('index-chart')).toHaveTextContent('Chart for S&P 500');
  });

  it('shows a clear error state when the API request fails', async () => {
    fetchIndices.mockRejectedValue(new Error('network failed'));

    render(<App />);

    await waitFor(() => expect(screen.getByText(/unable to load dashboard/i)).toBeInTheDocument());
    expect(screen.getByText('network failed')).toBeInTheDocument();
  });
});
