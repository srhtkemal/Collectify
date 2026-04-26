import 'reflect-metadata';
import { setGlobalOptions } from 'firebase-functions/v2';
import { onRequest } from 'firebase-functions/v2/https';
import { initializeFirebase } from './config/firebase';
import { createApp } from './app';

initializeFirebase();

setGlobalOptions({
  region: 'us-central1',
  maxInstances: 10,
  memory: '256MiB',
  timeoutSeconds: 30,
});

const app = createApp();

export const api = onRequest(app);
