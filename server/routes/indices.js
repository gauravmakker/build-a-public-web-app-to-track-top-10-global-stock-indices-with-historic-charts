import { Router } from 'express';

export function createIndicesRouter(service, { nodeEnv = process.env.NODE_ENV } = {}) {
  const router = Router();

  router.get('/', async (_req, res, next) => {
    try {
      res.json(await service.getDashboardData());
    } catch (error) {
      next(error);
    }
  });

  if (nodeEnv !== 'production') {
    router.post('/refresh', async (_req, res, next) => {
      try {
        res.json(await service.refreshAllIndices());
      } catch (error) {
        next(error);
      }
    });
  }

  return router;
}
