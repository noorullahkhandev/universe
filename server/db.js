

import './dns-fix.js';
import mongoose from 'mongoose';
import { config } from './config.js';

let intentionalShutdown = false;
let connectionListenersInstalled = false;
let connectionPromise = null;

function installConnectionListeners() {
  if (connectionListenersInstalled) return;

  mongoose.connection.on('error', (error) => {
    console.error('[MongoDB]', error.message);
  });

  mongoose.connection.on('disconnected', () => {
    if (!intentionalShutdown) {
      console.warn('[MongoDB] Disconnected; waiting to reconnect.');
    }
  });

  connectionListenersInstalled = true;
}

export async function connectDatabase() {
  intentionalShutdown = false;

  if (mongoose.connection.readyState === 1) {
    installConnectionListeners();
    return mongoose.connection;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(config.mongoUri, {
  serverSelectionTimeoutMS: 20000,
  connectTimeoutMS: 15000,
  heartbeatFrequencyMS: 10000,
})



      .then(() => {
        installConnectionListeners();
        return mongoose.connection;
      })
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  return connectionPromise;
}

export async function disconnectDatabase() {
  intentionalShutdown = true;
  connectionPromise = null;
  await mongoose.disconnect();
}
