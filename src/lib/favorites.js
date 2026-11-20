// Favorite visualizers, one list of module keys.
// Local-first: localStorage key 'dsa-favorites'. Firestore sync
// (Phase 21) mirrors lib/savedInputs.js: when a user is signed in
// (and Firebase is configured) the favorites live in Firestore at
// `favorites/{uid}` with a debounced (~1s) save; when signed out
// they live in localStorage on this device only. Every exported
// function keeps its signature; the sync is additive and every
// function is safe to call when Firebase is not configured.
//
// Shape: { modules: [<moduleKey>, ...] }, in the order they were
// favorited (most recent last). Module keys are the App.jsx nav
// keys of algorithm visualizers.

import {
  firebaseReady,
  getDbAsync,
  getFirestoreFns,
} from './firebase.js';
import { getCurrentUser, onAuthChange } from './sync.js';

const KEY = 'dsa-favorites';
const SAVE_DEBOUNCE_MS = 1000;

// Keep only well-formed entries so a hand-edited or half-written
// stored value (local or cloud) can never crash the nav filter.
function sanitizeFavorites(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { modules: [] };
  }
  const list = parsed.modules;
  if (!Array.isArray(list)) return { modules: [] };
  const seen = new Set();
  const clean = [];
  for (const key of list) {
    if (typeof key !== 'string' || key.length === 0) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    clean.push(key);
  }
  return { modules: clean };
}

function readAll() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { modules: [] };
    return sanitizeFavorites(JSON.parse(raw));
  } catch {
    return { modules: [] };
  }
}

function writeAll(all) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Storage full or unavailable — favorites are a convenience, never fatal.
  }
}

// --- Firestore sync (Phase 21) ---
//
// Same lazy-Firebase, debounced-save pattern as lib/savedInputs.js.
// Every write goes to localStorage immediately (never lost) and
// schedules a cloud write ~1s later when signed in. The merge on
// sign-in is the union of both lists (cloud first, then local-only
// keys) — so favorites starred while signed out survive the first
// sign-in instead of being clobbered.

let saveTimer = null;
let pendingSave = null; // favorites object snapshot

function scheduleCloudSave() {
  const user = getCurrentUser();
  if (!firebaseReady || !user) return;
  let snapshot;
  try {
    snapshot = JSON.parse(JSON.stringify(readAll()));
  } catch {
    snapshot = readAll();
  }
  pendingSave = snapshot;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    const pending = pendingSave;
    pendingSave = null;
    try {
      const db = await getDbAsync();
      const fns = await getFirestoreFns();
      if (db && fns && pending) {
        await fns.setDoc(fns.doc(db, 'favorites', user.uid), pending);
      }
    } catch {
      // Cloud save failed — the local copy still has the favorites.
    }
  }, SAVE_DEBOUNCE_MS);
}

// Load the cloud copy, merge it with the local copy, and save the
// merged result locally (which also schedules the debounced cloud
// save, so the merged list ends up in the cloud too). When there
// is no cloud copy yet, upload the local list so the account
// starts with what this browser already has. Safe to call when
// Firebase is not configured or no user is signed in — it just
// returns the local favorites. Returns the merged favorites.
export async function syncFavorites() {
  const local = sanitizeFavorites(readAll());
  const user = getCurrentUser();
  if (!firebaseReady || !user) return local;
  try {
    const db = await getDbAsync();
    const fns = await getFirestoreFns();
    if (!db || !fns) return local;
    const snap = await fns.getDoc(fns.doc(db, 'favorites', user.uid));
    if (!snap.exists()) {
      scheduleCloudSave();
      return local;
    }
    const cloud = sanitizeFavorites(snap.data());
    const merged = { modules: [...cloud.modules] };
    for (const key of local.modules) {
      if (!merged.modules.includes(key)) merged.modules.push(key);
    }
    writeAll(merged);
    scheduleCloudSave();
    return merged;
  } catch {
    return local;
  }
}

// The sync listener must be active app-wide — not just on a page
// that shows the star — so a returning signed-in user's cloud
// favorites are merged before any local save can overwrite them.
// This module is imported by FavoriteButton and App, so this runs
// at app start. With no Firebase config, onAuthChange is a no-op
// and nothing happens.
let cloudSyncStarted = false;

function initCloudSync() {
  if (cloudSyncStarted) return;
  cloudSyncStarted = true;
  onAuthChange((user) => {
    if (!user) return;
    syncFavorites().catch(() => {});
  });
}

initCloudSync();

export function loadFavorites() {
  return readAll();
}

export function getFavorites() {
  return readAll().modules;
}

export function isFavorite(moduleKey) {
  if (typeof moduleKey !== 'string') return false;
  return readAll().modules.includes(moduleKey);
}

// Toggle one module's favorite state. Returns the new state
// (true = now favorited, false = removed). A non-string key is a
// no-op returning false.
export function toggleFavorite(moduleKey) {
  if (typeof moduleKey !== 'string' || moduleKey.length === 0) {
    return false;
  }
  const all = readAll();
  const at = all.modules.indexOf(moduleKey);
  let next;
  if (at === -1) {
    all.modules.push(moduleKey);
    next = true;
  } else {
    all.modules.splice(at, 1);
    next = false;
  }
  writeAll(all);
  scheduleCloudSave();
  return next;
}

// Replace the whole favorites list (progress import parity with
// replaceSavedInputs): the incoming object is sanitized to the
// shape this lib reads, then written locally and scheduled for
// cloud save. Returns the sanitized favorites that were stored.
export function replaceFavorites(favs) {
  const clean = sanitizeFavorites(favs);
  writeAll(clean);
  scheduleCloudSave();
  return clean;
}
