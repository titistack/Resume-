import 'dotenv/config';
import { ensureDatabase, initDb, closePool } from './db.js';
import { seedIfEmpty } from './seed.js';

try {
  await ensureDatabase();
  await initDb();
  await seedIfEmpty();
  console.log('Database is ready.');
  await closePool();
  process.exit(0);
} catch (error) {
  console.error('\nDatabase setup failed.');
  console.error(error.message);
  process.exit(1);
}
