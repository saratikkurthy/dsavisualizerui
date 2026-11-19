// Cloud sync — Firebase Auth + Firestore. Progress lives in one
// document per user: `progress/{uid}` (see the Firestore rule in the
// Phase 8 design doc: a signed-in user can read/write only their own
// document).
//
// Every function is safe to call when Firebase is not configured:
// auth functions reject with a clear error, loadCloudProgress returns
// null, saveCloudProgress is a no-op, and mergeProgress works on plain
// objects with no Firebase dependency at all.
//
// Phase 10: the Firebase SDK is loaded lazily (see firebase.js) —
// every function below awaits the async getters instead of using
// statically imported Auth/Firestore instances. The only synchronous
// Firebase-backed value is the current user, which is cached in this
// module and updated on every auth-state change and every successful
// sign-in, so `getCurrentUser()` stays synchronous with the same
// meaning it had before (null until the SDK restores the session,
// then the user).

import {
  firebaseReady,
  getAuthAsync,
  getDbAsync,
  getAuthFns,
  getFirestoreFns,
} from './firebase.js';

const SAVE_DEBOUNCE_MS = 1000;

// --- Current user (synchronous cache) ---

// Updated by the auth-state subscription (onAuthChange) and by every
// successful sign-in/up, so it is accurate from the moment a sign-in
// resolves — not only after the subscription fires.
let cachedUser = null;

export function getCurrentUser() {
  return cachedUser;
}

// --- Auth ---

export async function signUp(email, password) {
  if (!firebaseReady) {
    throw new Error('Cloud sync is not set up yet.');
  }
  const auth = await getAuthAsync();
  const fns = await getAuthFns();
  if (!auth || !fns) {
    throw new Error('Cloud sync is not set up yet.');
  }
  const cred = await fns.createUserWithEmailAndPassword(
    auth,
    email,
    password,
  );
  cachedUser = cred.user;
  return cred.user;
}

export async function signIn(email, password) {
  if (!firebaseReady) {
    throw new Error('Cloud sync is not set up yet.');
  }
  const auth = await getAuthAsync();
  const fns = await getAuthFns();
  if (!auth || !fns) {
    throw new Error('Cloud sync is not set up yet.');
  }
  try {
    const cred = await fns.signInWithEmailAndPassword(auth, email, password);
    cachedUser = cred.user;
    return cred.user;
  } catch (err) {
    // The account has MFA enrolled: the password was right, but a
    // second-factor code is still needed. Return the resolver so the
    // caller can show the code prompt instead of an error.
    if (err && err.code === 'auth/multi-factor-auth-required') {
      return { mfaRequired: true, resolver: fns.getMultiFactorResolver(auth, err) };
    }
    throw err;
  }
}

// Google sign-in (Phase 10). Returns the signed-in user on success,
// or { mfaRequired: true, resolver } when the account has MFA
// enrolled — exactly like signIn, so the caller reuses the same
// second-factor prompt. The Google provider must be enabled in the
// Firebase console (Babu's console step); otherwise Firebase throws
// auth/operation-not-allowed, mapped to a plain message below.
export async function signInWithGoogle() {
  if (!firebaseReady) {
    throw new Error('Cloud sync is not set up yet.');
  }
  const auth = await getAuthAsync();
  const fns = await getAuthFns();
  if (!auth || !fns) {
    throw new Error('Cloud sync is not set up yet.');
  }
  try {
    const provider = new fns.GoogleAuthProvider();
    const cred = await fns.signInWithPopup(auth, provider);
    cachedUser = cred.user;
    return cred.user;
  } catch (err) {
    if (err && err.code === 'auth/multi-factor-auth-required') {
      return { mfaRequired: true, resolver: fns.getMultiFactorResolver(auth, err) };
    }
    if (
      err &&
      (err.code === 'auth/popup-blocked' ||
        err.code === 'auth/popup-closed-by-user' ||
        err.code === 'auth/cancelled-popup-request')
    ) {
      throw new Error(
        'The sign-in window was blocked or closed — allow popups for this site and try again.',
      );
    }
    throw err;
  }
}

// Password reset (Phase 10). Firebase sends the email with its
// default template; the link opens Firebase's default reset page.
// Firebase does not reveal whether the email has an account — the
// call succeeds either way, so the caller shows the same
// confirmation for every address (account existence is never
// leaked). Only an invalid email address throws.
export async function sendPasswordReset(email) {
  if (!firebaseReady) {
    throw new Error('Cloud sync is not set up yet.');
  }
  const auth = await getAuthAsync();
  const fns = await getAuthFns();
  if (!auth || !fns) {
    throw new Error('Cloud sync is not set up yet.');
  }
  await fns.sendPasswordResetEmail(auth, email);
}

export async function signOutUser() {
  markSignedOut();
  cachedUser = null;
  if (!firebaseReady) return;
  const auth = await getAuthAsync();
  const fns = await getAuthFns();
  if (!auth || !fns) return;
  await fns.signOut(auth);
}

// Subscribe to auth changes. Calls the callback immediately with the
// current user (or null) and again on every change. Returns an
// unsubscribe function. Safe with no config (callback with null).
// The Firebase SDK loads lazily on first subscribe; if the caller
// unsubscribes before the load finishes, the subscription is never
// created (the `cancelled` flag).
export function onAuthChange(callback) {
  if (!firebaseReady) {
    callback(null);
    return () => {};
  }
  let unsub = null;
  let cancelled = false;
  (async () => {
    const auth = await getAuthAsync();
    if (cancelled || !auth) return;
    const fns = await getAuthFns();
    if (cancelled || !fns) return;
    unsub = fns.onAuthStateChanged(auth, (user) => {
      cachedUser = user;
      callback(user);
    });
  })();
  return () => {
    cancelled = true;
    if (unsub) unsub();
  };
}

// --- TOTP multi-factor authentication (Phase 9) ---
//
// Authenticator-app second factor. Requires the Firebase project to
// have Identity Platform + TOTP enabled (Babu's console steps); the
// code below only runs for a signed-in user when Firebase is
// configured, and every function throws a plain Error with a
// user-facing message (never a raw Firebase error object).

function requireSignedInUser() {
  if (!firebaseReady) {
    throw new Error('Cloud sync is not set up yet.');
  }
  const user = cachedUser;
  if (!user) {
    throw new Error('Sign in first.');
  }
  return user;
}

// Start TOTP enrollment: get the MFA session and generate the
// secret. Returns { secretKey, qrCodeUrl, secret } — secretKey is the
// base32 secret for manual entry, qrCodeUrl is the otpauth:// URL
// (the component turns it into a QR image with the `qrcode` package),
// and `secret` is the TotpSecret object the caller must keep and
// pass back to completeTotpEnrollment (do not re-generate it).
export async function startTotpEnrollment() {
  const user = requireSignedInUser();
  const fns = await getAuthFns();
  if (!fns) {
    throw new Error('Cloud sync is not set up yet.');
  }
  try {
    const session = await fns.multiFactor(user).getSession();
    const secret = await fns.TotpMultiFactorGenerator.generateSecret(session);
    return {
      secretKey: secret.secretKey,
      qrCodeUrl: secret.generateQrCodeUrl(),
      secret,
    };
  } catch (err) {
    throw new Error(friendlyAuthError(err));
  }
}

// Finish TOTP enrollment with the 6-digit code from the
// authenticator app. `secret` is the TotpSecret object returned by
// startTotpEnrollment. Returns the enrolled factor.
export async function completeTotpEnrollment(secret, verificationCode) {
  const user = requireSignedInUser();
  const fns = await getAuthFns();
  if (!fns) {
    throw new Error('Cloud sync is not set up yet.');
  }
  if (!secret) {
    throw new Error('Start the setup again — the enrollment expired.');
  }
  try {
    const assertion = fns.TotpMultiFactorGenerator.assertionForEnrollment(
      secret,
      verificationCode,
    );
    await fns.multiFactor(user).enroll(assertion, 'Authenticator app');
    // Refresh the user so enrolledFactors includes the new factor
    // (the SDK does not guarantee it is updated in place).
    await user.reload();
    const factors = await listTotpFactors();
    return factors[0] ?? null;
  } catch (err) {
    throw new Error(friendlyAuthError(err));
  }
}

// The enrolled TOTP factors for the signed-in user (at most one).
// Empty array when signed out, when Firebase is not configured, or
// when none is enrolled.
//
// Phase 10: this is async (it was synchronous before) because the
// multiFactor API comes from the lazily loaded Firebase SDK. The
// only caller is ProgressVisualizer, which awaits it.
export async function listTotpFactors() {
  try {
    const user = cachedUser;
    if (!user) return [];
    const fns = await getAuthFns();
    if (!fns) return [];
    return fns.multiFactor(user).enrolledFactors.filter(
      (factor) => factor.factorId === fns.TotpMultiFactorGenerator.FACTOR_ID,
    );
  } catch {
    return [];
  }
}

// Remove the enrolled TOTP factor. No-op with a plain message when
// none is enrolled. Returns the removed factor on success.
export async function unenrollTotp() {
  const user = requireSignedInUser();
  const fns = await getAuthFns();
  if (!fns) {
    throw new Error('Cloud sync is not set up yet.');
  }
  const factors = await listTotpFactors();
  if (factors.length === 0) {
    return 'No authenticator app is enrolled.';
  }
  try {
    await fns.multiFactor(user).unenroll(factors[0]);
    // Refresh the user so enrolledFactors no longer lists it.
    await user.reload();
    return factors[0];
  } catch (err) {
    throw new Error(friendlyAuthError(err));
  }
}

// Finish a sign-in that needs a second factor. `resolver` is the one
// returned by signIn / signInWithGoogle as { mfaRequired: true,
// resolver }. Returns the user credential.
export async function resolveMfaSignIn(resolver, verificationCode) {
  if (!resolver) {
    throw new Error('Sign in again, then enter the code.');
  }
  const fns = await getAuthFns();
  if (!fns) {
    throw new Error('Cloud sync is not set up yet.');
  }
  const hint = resolver.hints.find(
    (h) => h.factorId === fns.TotpMultiFactorGenerator.FACTOR_ID,
  );
  if (!hint) {
    throw new Error('No authenticator app is set up on this account.');
  }
  try {
    const assertion = fns.TotpMultiFactorGenerator.assertionForSignIn(
      hint,
      verificationCode,
    );
    const cred = await resolver.resolveSignIn(assertion);
    cachedUser = cred.user;
    return cred;
  } catch (err) {
    throw new Error(friendlyAuthError(err));
  }
}

// --- Cloud progress ---

export async function loadCloudProgress(uid) {
  if (!firebaseReady || !uid) return null;
  const db = await getDbAsync();
  const fns = await getFirestoreFns();
  if (!db || !fns) return null;
  const snap = await fns.getDoc(fns.doc(db, 'progress', uid));
  return snap.exists() ? snap.data() : null;
}

// --- Debounced cloud save + sync status ---

// 'local' = saved in this browser only (signed out, or nothing has
// been synced yet). 'saving' = a cloud write is in flight (debounced).
// 'synced' = the last cloud write succeeded. 'error' = it failed.
let syncStatus = 'local';
let syncError = null;
const statusListeners = new Set();

function setStatus(status, error = null) {
  syncStatus = status;
  syncError = error;
  for (const listener of statusListeners) {
    try {
      listener({ status, error });
    } catch {
      // A failing listener must not break the save.
    }
  }
}

export function getSyncStatus() {
  return { status: syncStatus, error: syncError };
}

// Subscribe to sync-status changes. Called immediately with the
// current status. Returns an unsubscribe function.
export function onSyncStatusChange(callback) {
  statusListeners.add(callback);
  try {
    callback({ status: syncStatus, error: syncError });
  } catch {
    // Ignore listener errors.
  }
  return () => statusListeners.delete(callback);
}

// Back to local-only: cancel any pending cloud write and reset the
// status. Called on sign-out and when the auth state drops to null.
export function markSignedOut() {
  cancelPendingCloudSave();
  setStatus('local');
}

let saveTimer = null;
let pendingSave = null; // { uid, progress }

export function cancelPendingCloudSave() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  pendingSave = null;
}

// Write progress to Firestore, debounced ~1s after the last call so
// rapid saves (flipping through slides, typing a name) collapse into
// one write. Errors are reported via the sync status, never thrown
// from the timer (there is no caller to catch them there).
// The Firestore instance loads lazily inside the timer callback, so
// this keeps its synchronous signature.
export function saveCloudProgress(uid, progress) {
  if (!firebaseReady || !uid) return;
  // Snapshot the progress so later local mutations cannot change
  // what this write sends.
  let snapshot = progress;
  try {
    snapshot = JSON.parse(JSON.stringify(progress));
  } catch {
    snapshot = progress;
  }
  pendingSave = { uid, progress: snapshot };
  if (saveTimer) clearTimeout(saveTimer);
  setStatus('saving');
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    const pending = pendingSave;
    pendingSave = null;
    if (!pending) return;
    try {
      const db = await getDbAsync();
      const fns = await getFirestoreFns();
      if (!db || !fns) {
        throw new Error('Cloud sync is not set up yet.');
      }
      await fns.setDoc(fns.doc(db, 'progress', pending.uid), pending.progress);
      setStatus('synced');
    } catch (err) {
      setStatus('error', err);
    }
  }, SAVE_DEBOUNCE_MS);
}

// Delete the cloud document (used by Reset progress so a reset
// sticks: without this, the next sign-in merge would resurrect the
// old cloud progress). Cancels any pending save first so it cannot
// re-upload the old progress after the delete. Errors are reported
// via the sync status; the local reset is unaffected.
export async function deleteCloudProgress(uid) {
  cancelPendingCloudSave();
  if (!firebaseReady || !uid) return;
  const db = await getDbAsync();
  const fns = await getFirestoreFns();
  if (!db || !fns) return;
  try {
    await fns.deleteDoc(fns.doc(db, 'progress', uid));
  } catch (err) {
    setStatus('error', err);
  }
}

// --- Merge (pure function, no Firebase dependency) ---

// Merge local and cloud progress, best of each. Union of keys on
// both sides; quiz best = max, attempts = max; lecture seen = max,
// total = max, completed = OR; lastModule = the one with the later
// updatedAt; name = cloud's when non-empty, else local's.
export function mergeProgress(local, cloud) {
  const l = local && typeof local === 'object' ? local : {};
  const c = cloud && typeof cloud === 'object' ? cloud : {};
  const merged = {
    name:
      typeof c.name === 'string' && c.name.trim() !== ''
        ? c.name
        : typeof l.name === 'string'
          ? l.name
          : '',
    lastModule: pickLastModule(l, c),
    quiz: {},
    lectures: {},
    updatedAt: pickUpdatedAt(l, c),
  };
  const quizKeys = new Set([
    ...Object.keys(l.quiz && typeof l.quiz === 'object' ? l.quiz : {}),
    ...Object.keys(c.quiz && typeof c.quiz === 'object' ? c.quiz : {}),
  ]);
  for (const key of quizKeys) {
    const le = l.quiz?.[key];
    const ce = c.quiz?.[key];
    merged.quiz[key] = {
      best: Math.max(numOr(le?.best, 0), numOr(ce?.best, 0)),
      attempts: Math.max(numOr(le?.attempts, 0), numOr(ce?.attempts, 0)),
    };
  }
  const lectureKeys = new Set([
    ...Object.keys(
      l.lectures && typeof l.lectures === 'object' ? l.lectures : {},
    ),
    ...Object.keys(
      c.lectures && typeof c.lectures === 'object' ? c.lectures : {},
    ),
  ]);
  for (const key of lectureKeys) {
    const le = l.lectures?.[key];
    const ce = c.lectures?.[key];
    const seen = Math.max(numOr(le?.seen, 0), numOr(ce?.seen, 0));
    const total = Math.max(numOr(le?.total, 0), numOr(ce?.total, 0));
    merged.lectures[key] = {
      seen,
      total,
      completed:
        Boolean(le?.completed) ||
        Boolean(ce?.completed) ||
        (total > 0 && seen >= total),
    };
  }
  return merged;
}

function numOr(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

function pickUpdatedAt(l, c) {
  const lt = typeof l.updatedAt === 'string' ? l.updatedAt : '';
  const ct = typeof c.updatedAt === 'string' ? c.updatedAt : '';
  if (lt && ct) return lt >= ct ? lt : ct;
  return lt || ct || null;
}

function pickLastModule(l, c) {
  const lt = typeof l.updatedAt === 'string' ? l.updatedAt : '';
  const ct = typeof c.updatedAt === 'string' ? c.updatedAt : '';
  const lm = typeof l.lastModule === 'string' ? l.lastModule : null;
  const cm = typeof c.lastModule === 'string' ? c.lastModule : null;
  if (lt && ct) return lt >= ct ? lm : cm;
  if (lt) return lm;
  if (ct) return cm;
  return lm ?? cm;
}

// Friendly message for Firebase auth errors (the raw codes are terse).
export function friendlyAuthError(err) {
  const code = err && typeof err.code === 'string' ? err.code : '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'That email already has an account — try signing in instead.';
    case 'auth/invalid-email':
      return 'That email address does not look right.';
    case 'auth/weak-password':
      return 'The password needs at least 6 characters.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Wrong email or password.';
    case 'auth/too-many-requests':
      return 'Too many tries — please wait a bit and try again.';
    case 'auth/network-request-failed':
      return 'Network error — check your connection and try again.';
    case 'auth/requires-recent-login':
      return 'Please sign out and sign in again, then retry.';
    case 'auth/invalid-verification-code':
      return 'That code is not right — check your authenticator app and try again.';
    case 'auth/operation-not-allowed':
      return 'Google sign-in is not enabled for this project yet.';
    case 'auth/account-exists-with-different-credential':
      return 'That email already has an account — try signing in with email and password instead.';
    case 'auth/popup-blocked':
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'The sign-in window was blocked or closed — allow popups for this site and try again.';
    default:
      return (err && err.message) || 'Something went wrong — please try again.';
  }
}
