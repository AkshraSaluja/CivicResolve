import { Router } from 'express';
import { checkDbConnection } from '../config/db.js';

const router = Router();

/**
 * GET /api/health
 * Reports service health, including live database connectivity.
 * Returns 200 if the database check passes, 503 if it fails.
 */
router.get('/health', async (req, res) => {
  const isDbHealthy = await checkDbConnection();

  const payload = {
    status: isDbHealthy ? 'ok' : 'error',
    database: isDbHealthy,
    timestamp: new Date().toISOString(),
  };

  res.status(isDbHealthy ? 200 : 503).json(payload);
});

export default router;