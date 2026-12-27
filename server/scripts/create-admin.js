import bcrypt from 'bcryptjs';
import { validateConfig } from '../config.js';
import { connectDatabase, disconnectDatabase } from '../db.js';
import { User } from '../models.js';

async function run() {
  validateConfig();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || 'UNIVERSE Admin';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72 || password.startsWith('replace-with')) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) in your environment.');
  }
  await connectDatabase();
  const user = await User.findOne({ email }).select('+passwordHash +tokenVersion');
  if (user) {
    user.role = 'admin';
    user.passwordHash = await bcrypt.hash(password, 12);
    user.tokenVersion += 1;
    await user.save();
  } else {
    await User.create({ email, name, role: 'admin', passwordHash: await bcrypt.hash(password, 12) });
  }
  console.info(`Admin account ready: ${email}`);
  await disconnectDatabase();
}

run().catch((error) => {
  console.error('Could not create admin:', error.message);
  process.exitCode = 1;
});