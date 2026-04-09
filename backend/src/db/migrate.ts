import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { getDb } from './connection';
import path from 'node:path';

export function runMigrations() {
  const db = getDb();
  migrate(db, { migrationsFolder: path.join(__dirname, 'migrations') });
}
