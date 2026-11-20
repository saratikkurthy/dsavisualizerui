// Personal notes (Phase 18) — one note per lecture module plus a
// general note. Storage mirrors sync.js: when a user is signed in
// (and Firebase is configured) the notes live in Firestore at
// `notes/{uid}` with a debounced (~1s) save; when signed out they
// live in localStorage ('dsa-notes') on this device only. Every
// function is safe to call when Firebase is not configured: loads
// fall back to localStorage and saves are local-only.
//
// Shape: { modules: { <lectureModuleKey>: text }, general: text }.
// `loadNotes()` is async (Firestore reads are async); `getNote()`
// reads the in-memory cache synchronously, falling back to a
// localStorage read when nothing has been loaded yet. `saveNote()`
// writes localStorage immediately (so a note is never lost) and
// returns a promise that resolves when the debounced cloud write
// has flushed (or immediately when signed out / unconfigured).

import {
  firebaseReady,
  getDbAsync,
  getFirestoreFns,
} from './firebase.js';
import { getCurrentUser } from './sync.js';

const STORAGE_KEY = 'dsa-notes';
const SAVE_DEBOUNCE_MS = 1000;

export function emptyNotes() {
  return { modules: {}, general: '' };
}

// Keep only well-formed entries so a hand-edited or half-written
// stored value can never crash the notes view.
function sanitizeNotes(parsed) {
  const out = emptyNotes();
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return out;
  }
  if (typeof parsed.general === 'string') out.general = parsed.general;
  if (parsed.modules && typeof parsed.modules === 'object') {
    for (const [key, text] of Object.entries(parsed.modules)) {
      if (typeof key === 'string' && typeof text === 'string') {
        out.modules[key] = text;
      }
    }
  }
  return out;
}

function storage() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

// Synchronous localStorage read (the fallback and the backup).
function readLocalSync() {
  const store = storage();
  if (!store) return emptyNotes();
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return emptyNotes();
    return sanitizeNotes(JSON.parse(raw));
  } catch {
    return emptyNotes();
  }
}

// In-memory cache, populated by loadNotes() (and lazily by
// saveNote()/getNote() from localStorage when nothing loaded yet).
let notesCache = null;

let saveTimer = null;
let pendingSave = null; // notes object snapshot
let pendingResolvers = [];

export async function loadNotes() {
  // Local copy first: always available, the fallback when signed
  // out, and the backup of the merged notes when signed in.
  const local = readLocalSync();
  const user = getCurrentUser();
  if (!firebaseReady || !user) {
    notesCache = local;
    return notesCache;
  }
  try {
    const db = await getDbAsync();
    const fns = await getFirestoreFns();
    if (!db || !fns) {
      notesCache = local;
      return notesCache;
    }
    const snap = await fns.getDoc(fns.doc(db, 'notes', user.uid));
    if (!snap.exists()) {
      notesCache = local;
      return notesCache;
    }
    const cloud = sanitizeNotes(snap.data());
    // Merge: cloud wins where it has text; local fills the gaps
    // (notes written while signed out survive the first sign-in
    // instead of being clobbered by an older cloud copy).
    const merged = { modules: { ...local.modules }, general: local.general };
    for (const [key, text] of Object.entries(cloud.modules)) {
      if (text) merged.modules[key] = text;
    }
    if (cloud.general) merged.general = cloud.general;
    notesCache = merged;
    const store = storage();
    if (store) {
      try {
        store.setItem(STORAGE_KEY, JSON.stringify(merged));
      } catch {
        // Storage full / unavailable — the cloud copy still has it.
      }
    }
    return notesCache;
  } catch {
    notesCache = local;
    return notesCache;
  }
}

export function getNote(moduleKey) {
  if (!notesCache) notesCache = readLocalSync();
  if (moduleKey === 'general') return notesCache.general || '';
  return notesCache.modules?.[moduleKey] || '';
}

// Save one note. Writes localStorage immediately, then debounces
// the Firestore write (~1s, same as sync.js) when signed in.
// Returns a promise that resolves when the save has landed — the
// cloud write flushed, or the local write when signed out /
// unconfigured. A rejected cloud write still resolves (the local
// copy already has the text); it never throws from the timer.
export function saveNote(moduleKey, text) {
  if (!notesCache) notesCache = readLocalSync();
  const clean = typeof text === 'string' ? text : '';
  if (moduleKey === 'general') {
    notesCache.general = clean;
  } else {
    notesCache.modules[moduleKey] = clean;
  }
  const store = storage();
  if (store) {
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(notesCache));
    } catch {
      // Storage full / unavailable — the cloud save below still runs.
    }
  }
  const user = getCurrentUser();
  if (!firebaseReady || !user) return Promise.resolve();
  let snapshot;
  try {
    snapshot = JSON.parse(JSON.stringify(notesCache));
  } catch {
    snapshot = notesCache;
  }
  pendingSave = snapshot;
  return new Promise((resolve) => {
    pendingResolvers.push(resolve);
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      saveTimer = null;
      const pending = pendingSave;
      pendingSave = null;
      const resolvers = pendingResolvers;
      pendingResolvers = [];
      try {
        const db = await getDbAsync();
        const fns = await getFirestoreFns();
        if (db && fns && pending) {
          await fns.setDoc(fns.doc(db, 'notes', user.uid), pending);
        }
      } catch {
        // Cloud save failed — the local copy still has the text.
      }
      for (const r of resolvers) {
        try {
          r();
        } catch {
          // A failing listener must not break the save.
        }
      }
    }, SAVE_DEBOUNCE_MS);
  });
}
