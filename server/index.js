import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './db/sqlite.js';
import { createIndicesRouter } from './routes/indices.js';
import { AlphaVantageClient } from './services/alphaVantageClient.js';
import { IndexRepository } from './services/indexRepository.js';
import { IndexService } from './services/indexService.js';
import { startDailyUpdate } from './scheduler/dailyUpdate.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

export function createApp({ service, logger = console } = {}) {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/api/indices', createIndicesRouter(service));

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(projectRoot, 'dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  app.use((error, _req, res, _next) => {
    logger.error?.(error);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

export function createDefaultService() {
  const db = openDatabase();
  const repository = new IndexRepository(db);
  const client = new AlphaVantageClient();
  return new IndexService({ repository, client });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  const service = createDefaultService();
  const app = createApp({ service });
  startDailyUpdate({ service });
  app.listen(port, () => {
    console.log(`Global index dashboard listening on ${port}`);
  });
}
