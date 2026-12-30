


import 'dotenv/config';

const production = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT || 4000);

const origins = (
  process.env.CLIENT_ORIGINS ||
  'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4000'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const config = {
  port,

  // Production must explicitly provide the MongoDB Atlas connection string.
  mongoUri: process.env.MONGO_URI?.trim() ||
    (production ? '' : 'mongodb://127.0.0.1:27017/universe'),

  jwtSecret: process.env.JWT_SECRET || '',
  origins,
  nasaApiKey: process.env.NASA_API_KEY || 'DEMO_KEY',
  production,
  trustProxy: process.env.TRUST_PROXY === '1',
};

export function validateConfig() {
  if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
    throw new Error('PORT must be a valid TCP port.');
  }

  if (!/^mongodb(\+srv)?:\/\//.test(config.mongoUri)) {
    throw new Error('Set MONGO_URI to a valid MongoDB connection string.');
  }

  if (config.jwtSecret.length < 32 || config.jwtSecret.startsWith('replace-with')) {
    throw new Error('Set JWT_SECRET to a random secret of at least 32 characters.');
  }

  if (
    config.production &&
    !config.origins.some((origin) => origin.startsWith('https://'))
  ) {
    throw new Error('Set CLIENT_ORIGINS to your HTTPS website origin for production.');
  }
}
