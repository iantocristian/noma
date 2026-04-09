import { Router } from 'express';
import { getDb } from '../db/connection';
import { sql } from 'drizzle-orm';

const router = Router();

router.get('/api/health', (_req, res) => {
  try {
    const db = getDb();
    db.run(sql`SELECT 1`);
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'error', timestamp: new Date().toISOString() });
  }
});

export default router;
