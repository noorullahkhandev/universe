import { config, validateConfig } from './config.js';
import { connectDatabase, disconnectDatabase } from './db.js';
import { seedContent } from './seed.js';
import app from './app.js';

async function start() {
  validateConfig();
  await connectDatabase();
  const seeded = await seedContent();
  if (seeded) console.info('[UNIVERSE API] Initial astronomy content seeded.');
  const server = app.listen(config.port, () => console.info(`[UNIVERSE API] Listening on http://localhost:${config.port}`));

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch(async (error) => {
  console.error('[UNIVERSE API] Startup failed:', error.message);
  try { await disconnectDatabase(); } catch { /* The initial connection may never have opened. */ }
  process.exitCode = 1;
});