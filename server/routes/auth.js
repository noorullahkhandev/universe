import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models.js';
import { registerSchema, loginSchema, profileSchema, passwordSchema } from '../validation.js';
import { ApiError } from '../errors.js';
import { publicUser, setSession, clearSession, requireAuth } from '../auth.js';
import { config } from '../config.js';

const router = Router();

router.post('/register', async (req, res) => {
  const { name, email, password } = registerSchema.parse(req.body);
  if (await User.exists({ email })) throw new ApiError(409, 'EMAIL_IN_USE', 'An account with this email already exists.');
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash, role: 'user' });
  setSession(res, user);
  res.status(201).json({ user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email }).select('+passwordHash +tokenVersion');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  }
  setSession(res, user);
  res.json({ user: publicUser(user) });
});

router.post('/logout', async (req, res) => {
  const token = req.cookies?.universe_session;
  if (token) {
    try {
      const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'], issuer: 'universe-api' });
      await User.updateOne({ _id: payload.sub, tokenVersion: payload.v }, { $inc: { tokenVersion: 1 } });
    } catch { /* Clearing a missing or expired cookie is still a successful logout. */ }
  }
  clearSession(res);
  res.json({ message: 'Signed out.' });
});

router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

router.patch('/me', requireAuth, async (req, res) => {
  const { name } = profileSchema.parse(req.body);
  req.user.name = name;
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

router.patch('/password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = passwordSchema.parse(req.body);
  const user = await User.findById(req.user._id).select('+passwordHash +tokenVersion');
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new ApiError(400, 'INVALID_PASSWORD', 'Current password is incorrect.');
  }
  if (currentPassword === newPassword) throw new ApiError(400, 'SAME_PASSWORD', 'Choose a different new password.');
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.tokenVersion += 1;
  await user.save();
  setSession(res, user);
  res.json({ message: 'Password updated. Other sessions have been signed out.' });
});

export default router;