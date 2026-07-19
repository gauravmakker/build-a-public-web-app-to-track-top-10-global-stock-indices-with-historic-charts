import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import { indices } from './data/indices.js';

describe('Global stock indices dashboard', () => {
  it('renders the dashboard heading and all ten index names', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /global stock indices dashboard/i }),
    ).toBeInTheDocument();

    for (const index of indices) {
      expect(screen.getAllByText(index.name).length).toBeGreaterThan(0);
    }
    expect(indices).toHaveLength(10);
  });

  it('shows the default selected index detail and chart', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: indices[0].name, level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getByText(indices[0].description)).toBeInTheDocument();
    expect(
      screen.getByLabelText(`${indices[0].name} historic chart`),
    ).toBeInTheDocument();
  });

  it('updates the selected detail when another index is chosen', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nextIndex = indices[6];
    await user.selectOptions(screen.getByLabelText(/select an index/i), nextIndex.id);

    expect(
      screen.getByRole('heading', { name: nextIndex.name, level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getByText(nextIndex.description)).toBeInTheDocument();
    expect(
      screen.getByLabelText(`${nextIndex.name} historic chart`),
    ).toBeInTheDocument();
  });
});
