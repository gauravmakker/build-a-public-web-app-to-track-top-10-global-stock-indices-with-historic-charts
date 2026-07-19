import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { INDICES } from '../config/indices.js';
import { createApp } from '../index.js';

describe('indices routes', () => {
  it('returns the public dashboard payload with all configured indices', async () => {
    const service = {
      getDashboardData: vi.fn().mockResolvedValue({
        generatedAt: '2025-03-02T12:00:00.000Z',
        range: { preset: '1y', since: '2024-03-02' },
        indices: INDICES.map((index) => ({ ...index, current: null, history: [], refresh: null, error: null }))
      })
    };
    const app = createApp({ service, logger: { error: vi.fn() } });

    const response = await request(app).get('/api/indices').expect(200);

    expect(response.body.indices).toHaveLength(10);
    expect(response.body.indices.map((index) => index.id)).toContain('nifty50');
    expect(response.body.range).toEqual({ preset: '1y', since: '2024-03-02' });
  });

  it('returns a stable error shape when the service fails', async () => {
    const service = { getDashboardData: vi.fn().mockRejectedValue(new Error('database unavailable')) };
    const app = createApp({ service, logger: { error: vi.fn() } });

    const response = await request(app).get('/api/indices').expect(500);

    expect(response.body).toEqual({ error: 'Internal server error' });
  });
});
