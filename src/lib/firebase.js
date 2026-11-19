// Firebase setup — Auth + Firestore for cloud-synced progress.
// The config comes ONLY from Vite env vars (Vercel Environment
// Variables in production, a git-ignored local .env in development).
// There is no Firebase project yet, so all 6 values are normally
// absent: in that case firebaseReady is false, auth/db are null, and
// the app keeps working with progress local-only. Nothing here throws
// when the config is missing. Never hard-code or commit real config
// values — see .env.example for the variable names.

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// import.meta.env is undefined under plain Node (headless tests), so
// optional chaining keeps this module importable outside Vite too.
const config = {
  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY ?? '',
  authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: import.meta.env?.VITE_FIREBASE_APP_ID ?? '',
};

const hasAllConfig = Object.values(config).every(
  (value) => typeof value === 'string' && value.trim() !== '',
);

let app = null;
let auth = null;
let db = null;

if (hasAllConfig) {
  app = initializeApp(config);
  auth = getAuth(app);
  db = getFirestore(app);
}

export const firebaseReady = hasAllConfig;
export { app, auth, db };
