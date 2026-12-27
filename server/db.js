import './dns-fix.js';
import mongoose from 'mongoose';
import { config } from './config.js';

let intentionalShutdown = false;
let connectionListenersInstalled = false;

export async function connectDatabase() {
  intentionalShutdown = false;
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
  if (!connectionListenersInstalled) {
    mongoose.connection.on('error', (error) => console.error('[MongoDB]', error.message));
    mongoose.connection.on('disconnected', () => {
      if (!intentionalShutdown) console.warn('[MongoDB] Disconnected; waiting to reconnect.');
    });
    connectionListenersInstalled = true;
  }
  return mongoose.connection;
}

export async function disconnectDatabase() {
  intentionalShutdown = true;
  await mongoose.disconnect();
}