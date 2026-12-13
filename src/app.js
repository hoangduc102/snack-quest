import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { getSnacksPayload } from './data/snacks.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '../public');

/**
 * Creates the Express application with immutable GET /get data endpoint
 * and static asset serving from public/.
 */
export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/get', (req, res) => {
    const rawCategory = req.query.category;
    if (Array.isArray(rawCategory)) {
      return res.status(400).json({
        error: 'Invalid category parameter. Provide a single category value.',
      });
    }

    const result = getSnacksPayload(rawCategory);
    if (!result.ok) {
      return res.status(400).json({ error: result.error });
    }

    res.set('Cache-Control', 'no-store');
    return res.status(200).json(result.data);
  });

  app.all('/get', (_req, res) => {
    res.set('Allow', 'GET');
    return res.status(405).json({
      error: 'Method Not Allowed. Snack Quest data is immutable and read-only.',
    });
  });

  app.use(express.static(PUBLIC_DIR));

  app.use((req, res) => {
    if (req.path.startsWith('/get')) {
      return res.status(404).json({ error: 'Endpoint not found.' });
    }
    return res.status(404).send('Not Found');
  });

  app.use((_err, _req, res, _next) => {
    return res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}

