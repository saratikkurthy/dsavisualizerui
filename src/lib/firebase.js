// Firebase setup — Auth + Firestore for cloud-synced progress.
// The config comes ONLY from Vite env vars (Vercel Environment
// Variables in production, a git-ignored local .env in development).
// Never hard-code or commit real config values — see .env.example
// for the variable names.
//
// Phase 10: the Firebase SDK is loaded LAZILY (dynamic import), so
// it is not part of the initial JS chunk — the site loads fast and
// Firebase only downloads when an account feature is actually used
// (sign-in, sync, MFA). `firebaseReady` stays a synchronous boolean
// (based on the env vars, as before); the Auth/Firestore instances
// and their function namespaces are only available through the async
// getters below. When the config is missing, the getters return null
// without importing anything, and the app keeps working with
// progress local-only. Nothing here throws when the config is
// missing.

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

export const firebaseReady = hasAllConfig;

// The loaded Firebase modules, cached after the first load so the
// app is initialised exactly once. loadPromise is shared so
// concurrent callers all wait on the same single import.
let cached = null;
let loadPromise = null;

async function loadFirebase() {
  if (cached) return cached;
  if (!loadPromise) {
    loadPromise = (async () => {
      const [appMod, authFns, firestoreFns] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ]);
      const app = appMod.initializeApp(config);
      const auth = authFns.getAuth(app);
      const db = firestoreFns.getFirestore(app);
      cached = { app, auth, db, authFns, firestoreFns };
      return cached;
    })();
  }
  return loadPromise;
}

// The Auth instance, or null when Firebase is not configured.
// Loads the SDK on first call.
export async function getAuthAsync() {
  if (!firebaseReady) return null;
  return (await loadFirebase()).auth;
}

// The Firestore instance, or null when Firebase is not configured.
// Loads the SDK on first call.
export async function getDbAsync() {
  if (!firebaseReady) return null;
  return (await loadFirebase()).db;
}

// The `firebase/auth` function namespace (createUserWithEmailAndPassword,
// signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider,
// sendPasswordResetEmail, onAuthStateChanged, multiFactor, ...), or
// null when Firebase is not configured. Loads the SDK on first call.
export async function getAuthFns() {
  if (!firebaseReady) return null;
  return (await loadFirebase()).authFns;
}

// The `firebase/firestore` function namespace (doc, getDoc, setDoc,
// deleteDoc), or null when Firebase is not configured. Loads the SDK
// on first call.
export async function getFirestoreFns() {
  if (!firebaseReady) return null;
  return (await loadFirebase()).firestoreFns;
}
