import { sql } from 'drizzle-orm';
import app from './app';
import { config } from './config';
import { getDb, closeDb } from './db/connection';
import { logger } from './logger';

// Initialize database
getDb();
logger.info(`Database initialized at ${config.databasePath}`);

// Ensure todos table exists using Drizzle push (for development)
// In production, migrations would be used instead
const db = getDb();
db.run(sql`CREATE TABLE IF NOT EXISTS todos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)`);

const server = app.listen(config.port, () => {
  logger.info(`Server running on port ${config.port}`);
});

function gracefulShutdown() {
  logger.info('Shutting down gracefully...');
  server.close(() => {
    closeDb();
    logger.info('Server closed');
    process.exit(0);
  });
}

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
