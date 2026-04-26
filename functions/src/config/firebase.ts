import * as admin from 'firebase-admin';

let initialized = false;

export function initializeFirebase(): admin.app.App {
  if (!initialized) {
    if (!admin.apps.length) {
      admin.initializeApp();
    }
    initialized = true;
  }
  return admin.app();
}

export function getFirestore(): admin.firestore.Firestore {
  initializeFirebase();
  return admin.firestore();
}

export function getAuth(): admin.auth.Auth {
  initializeFirebase();
  return admin.auth();
}
