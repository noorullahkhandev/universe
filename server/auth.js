import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { ApiError } from './errors.js';
import { User } from './models.js';

const COOKIE_NAME = 'universe_session';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function publicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email, role: user.role, createdAt: user.createdAt };
}

export function setSession(res, user) {
  const token = jwt.sign({ v: user.tokenVersion }, config.jwtSecret, {
    algorithm: 'HS256', expiresIn: '7d', issuer: 'universe-api', subject: String(user._id),
  });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true, secure: config.production, sameSite: 'lax', maxAge: WEEK_MS, path: '/api',
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, secure: config.production, sameSite: 'lax', path: '/api' });
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) throw new ApiError(401, 'AUTH_REQUIRED', 'Sign in to continue.');
    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'], issuer: 'universe-api' });
    } catch {
      throw new ApiError(401, 'SESSION_EXPIRED', 'Your session expired. Please sign in again.');
    }
    const user = await User.findById(payload.sub).select('+tokenVersion');
    if (!user || user.tokenVersion !== payload.v) throw new ApiError(401, 'SESSION_EXPIRED', 'Your session expired. Please sign in again.');
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return next(new ApiError(403, 'FORBIDDEN', 'Admin access is required.'));
  next();
}