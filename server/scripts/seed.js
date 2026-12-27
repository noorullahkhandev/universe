import { validateConfig } from '../config.js';
import { connectDatabase, disconnectDatabase } from '../db.js';
import { seedContent } from '../seed.js';

async function run() {
  validateConfig();
  await connectDatabase();
  console.info((await seedContent()) ? 'Initial content seeded.' : 'Content already initialized; existing changes were preserved.');
  await disconnectDatabase();
}

run().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
});