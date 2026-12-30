import { validateConfig } from '../server/config.js';
import { connectDatabase } from '../server/db.js';
import { seedContent } from '../server/seed.js';
import app from '../server/app.js';

let initializationPromise;

async function initialize() {
  validateConfig();
  await connectDatabase();
  await seedContent();
}

export default async function handler(req, res) {
  try {
    if (!initializationPromise) {
      initializationPromise = initialize().catch((error) => {
        initializationPromise = null;
        throw error;
      });
    }

    await initializationPromise;
    return app(req, res);
  } catch (error) {
    console.error('[UNIVERSE API] Request initialization failed:', error.message);

    return res.status(503).json({
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'The API is temporarily unavailable.',
      },
    });
  }
}