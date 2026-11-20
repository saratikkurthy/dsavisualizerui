// Saved custom inputs, one list per module.
// Local-first: localStorage key 'dsa-saved-inputs'. Firestore sync
// (Phase 19) mirrors lib/notes.js: when a user is signed in (and
// Firebase is configured) the lists live in Firestore at
// `savedInputs/{uid}` with a debounced (~1s) save; when signed out
// they live in localStorage on this device only. Every exported
// function keeps its Phase 19 signature; the sync is additive and
// every function is safe to call when Firebase is not configured.
//
// Shape: { <moduleKey>: [{ name, input, date }] }, newest first, max 5 per module.

import {
  firebaseReady,
  getDbAsync,
  getFirestoreFns,
} from './firebase.js';
import { getCurrentUser, onAuthChange } from './sync.js';

const KEY = 'dsa-saved-inputs';
export const MAX_SAVED_PER_MODULE = 5;
const SAVE_DEBOUNCE_MS = 1000;

// Keep only well-formed entries so a hand-edited or half-written
// stored value (local or cloud) can never crash the bar.
function sanitizeSavedInputs(parsed) {
  const out = {};
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return out;
  }
  for (const [moduleKey, list] of Object.entries(parsed)) {
    if (typeof moduleKey !== 'string' || !Array.isArray(list)) continue;
    const clean = [];
    for (const entry of list) {
      if (
        entry &&
        typeof entry === 'object' &&
        typeof entry.input === 'string' &&
        entry.input.trim().length > 0 &&
        typeof entry.name === 'string' &&
        typeof entry.date === 'string'
      ) {
        clean.push({
          name: entry.name,
          input: entry.input,
          date: entry.date,
        });
      }
      if (clean.length >= MAX_SAVED_PER_MODULE) break;
    }
    if (clean.length > 0) out[moduleKey] = clean;
  }
  return out;
}

function readAll() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed;
  } catch {
    return {};
  }
}

function writeAll(all) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Storage full or unavailable — saved inputs are a convenience, never fatal.
  }
}

// --- Firestore sync (Phase 19) ---
//
// Same lazy-Firebase, debounced-save pattern as lib/notes.js.
// Every write goes to localStorage immediately (never lost) and
// schedules a cloud write ~1s later when signed in. The merge on
// sign-in keeps local-only modules and, per module, puts the cloud
// entries first and appends local entries whose input is not
// already there (capped at 5) — so inputs saved while signed out
// survive the first sign-in instead of being clobbered.

let saveTimer = null;
let pendingSave = null; // saved-inputs object snapshot
let pendingResolvers = [];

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
        await fns.setDoc(fns.doc(db, 'savedInputs', user.uid), pending);
      }
    } catch {
      // Cloud save failed — the local copy still has the inputs.
    }
  }, SAVE_DEBOUNCE_MS);
}

// Load the cloud copy, merge it with the local copy, and save the
// merged result locally (which also schedules the debounced cloud
// save, so the merged list ends up in the cloud too). When there
// is no cloud copy yet, upload the local lists so the account
// starts with what this browser already has. Safe to call when
// Firebase is not configured or no user is signed in — it just
// returns the local lists. Returns the merged lists.
export async function syncSavedInputs() {
  const local = sanitizeSavedInputs(readAll());
  const user = getCurrentUser();
  if (!firebaseReady || !user) return local;
  try {
    const db = await getDbAsync();
    const fns = await getFirestoreFns();
    if (!db || !fns) return local;
    const snap = await fns.getDoc(fns.doc(db, 'savedInputs', user.uid));
    if (!snap.exists()) {
      scheduleCloudSave();
      return local;
    }
    const cloud = sanitizeSavedInputs(snap.data());
    const merged = { ...local };
    for (const [moduleKey, cloudList] of Object.entries(cloud)) {
      if (cloudList.length === 0) continue;
      const seen = new Set(cloudList.map((e) => e.input));
      const extra = (local[moduleKey] || []).filter(
        (e) => !seen.has(e.input),
      );
      merged[moduleKey] = [...cloudList, ...extra].slice(
        0,
        MAX_SAVED_PER_MODULE,
      );
    }
    writeAll(merged);
    scheduleCloudSave();
    return merged;
  } catch {
    return local;
  }
}

// The sync listener must be active app-wide — not just on a page
// that shows the bar — so a returning signed-in user's cloud lists
// are merged before any local save can overwrite them. This module
// is imported by SavedInputsBar, so this runs at app start. With
// no Firebase config, onAuthChange is a no-op and nothing happens.
let cloudSyncStarted = false;

function initCloudSync() {
  if (cloudSyncStarted) return;
  cloudSyncStarted = true;
  onAuthChange((user) => {
    if (!user) return;
    syncSavedInputs().catch(() => {});
  });
}

initCloudSync();

export function loadSavedInputs() {
  return readAll();
}

export function getSavedInputs(moduleKey) {
  const all = readAll();
  const list = all[moduleKey];
  return Array.isArray(list) ? list : [];
}

export function saveInput(moduleKey, input) {
  const text = (input ?? '').trim();
  if (!text) return null;
  const all = readAll();
  const list = Array.isArray(all[moduleKey]) ? all[moduleKey] : [];
  const entry = {
    name: `Saved ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    input: text,
    date: new Date().toISOString(),
  };
  all[moduleKey] = [entry, ...list].slice(0, MAX_SAVED_PER_MODULE);
  writeAll(all);
  scheduleCloudSave();
  return entry;
}

export function deleteSavedInput(moduleKey, index) {
  const all = readAll();
  const list = Array.isArray(all[moduleKey]) ? all[moduleKey] : [];
  if (index < 0 || index >= list.length) return;
  list.splice(index, 1);
  all[moduleKey] = list;
  writeAll(all);
  scheduleCloudSave();
}

// Replace the whole local list (Phase 19, progress import): the
// incoming object is sanitized to the shape this lib reads, then
// written locally and scheduled for cloud save. Returns the
// sanitized lists that were stored.
export function replaceSavedInputs(all) {
  const clean = sanitizeSavedInputs(all);
  writeAll(clean);
  scheduleCloudSave();
  return clean;
}
