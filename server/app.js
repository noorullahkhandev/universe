import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { ApiError, errorHandler } from './errors.js';
import authRoutes from './routes/auth.js';
import contentRoutes from './routes/content.js';
import libraryRoutes from './routes/library.js';
import communityRoutes from './routes/community.js';
import adminRoutes from './routes/admin.js';
import integrationRoutes from './routes/integrations.js';
import liveRoutes from './routes/live.js';

const app = express();
if (config.trustProxy) app.set('trust proxy', 1);

// The existing Vite single-file build contains inline JS/CSS, so its CSP must be set by a deployment-specific nonce policy.
app.use(helmet({ contentSecurityPolicy: false, hsts: config.production ? undefined : false }));
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || config.origins.includes(origin)) return callback(null, true);
    return callback(new ApiError(403, 'ORIGIN_NOT_ALLOWED', 'This website origin is not allowed.'));
  },
}));
app.use(express.json({ limit: '64kb' }));
app.use(cookieParser());
app.use('/api', (req, res, next) => {
  const origin = req.get('origin');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && origin && !config.origins.includes(origin)) {
    return next(new ApiError(403, 'ORIGIN_NOT_ALLOWED', 'This website origin is not allowed.'));
  }
  next();
});

const limitOptions = {
  standardHeaders: 'draft-7', legacyHeaders: false,
  handler: (req, res) => res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again later.' } }),
};
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, ...limitOptions });
const contactLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, ...limitOptions });
const commentLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 20, ...limitOptions });
const liveLimit = rateLimit({ windowMs: 60 * 1000, limit: 120, ...limitOptions });
app.use(['/api/auth/register', '/api/auth/login'], authLimit);
app.use('/api/contact', contactLimit);
app.use('/api/comments', (req, res, next) => req.method === 'POST' ? commentLimit(req, res, next) : next());
app.use('/api/live', liveLimit);

app.get('/api/health', (req, res) => res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({
  status: mongoose.connection.readyState === 1 ? 'ok' : 'database-unavailable',
  service: 'universe-api',
  liveTracking: true,
}));
app.use('/api/auth', authRoutes);
app.use('/api/me', libraryRoutes);
app.use('/api/admin', adminRoutes);
// Register live routes before general content/integration routes so this namespace stays unambiguous.
app.use('/api/live', liveRoutes);
app.use('/api', contentRoutes, communityRoutes, integrationRoutes);
app.use('/api', (req, res, next) => next(new ApiError(404, 'ROUTE_NOT_FOUND', 'API route not found.')));

const distDir = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');

if (process.env.VERCEL !== '1') {
  app.use(express.static(distDir, {
    index: false,
    maxAge: config.production ? '1h' : 0,
  }));

  app.use((req, res, next) => {
    if (
      req.method === 'GET' &&
      req.accepts('html') &&
      existsSync(join(distDir, 'index.html'))
    ) {
      return res.sendFile(join(distDir, 'index.html'));
    }

    next(new ApiError(404, 'NOT_FOUND', 'Page not found.'));
  });
}

app.use(errorHandler);

export default app;