import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';
import { stockIndices } from './data/indices';

describe('App', () => {
  it('renders all 10 stock index cards', () => {
    render(<App />);

    const dashboard = screen.getByRole('region', { name: /top 10 global stock indices/i });

    for (const index of stockIndices) {
      expect(within(dashboard).getByRole('heading', { name: index.name })).toBeInTheDocument();
      expect(within(dashboard).getByText(index.symbol)).toBeInTheDocument();
    }
  });

  it('exposes historical chart content for the bundled seed data', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /historical trend comparison/i })).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: /historical trend comparison historical chart comparing seven monthly closing values/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/january through july 2024/i)).toBeInTheDocument();
  });

  it('includes mobile and accessibility-friendly guidance labels', () => {
    render(<App />);

    expect(screen.getByLabelText(/market coverage summary/i)).toBeInTheDocument();
    expect(screen.getByText(/cards stack into a single column on small screens/i)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /scrollable historical chart area/i })).toBeInTheDocument();
  });
});
