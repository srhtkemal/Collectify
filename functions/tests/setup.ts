process.env.GCLOUD_PROJECT = process.env.GCLOUD_PROJECT ?? 'collectify-test';
process.env.FIRESTORE_EMULATOR_HOST =
  process.env.FIRESTORE_EMULATOR_HOST ?? 'localhost:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST =
  process.env.FIREBASE_AUTH_EMULATOR_HOST ?? 'localhost:9099';
process.env.NODE_ENV = 'test';
