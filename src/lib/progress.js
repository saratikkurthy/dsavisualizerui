// Saved progress — stored in the browser (localStorage), no backend,
// no login. The data model is the same one a server account would
// store (quiz best scores, lecture completion, last module, display
// name), so a real account later is a storage swap, not a rebuild.
// Progress is per-device: it does not sync to other devices.
// Robust against a corrupt stored value (bad JSON -> empty progress)
// and against localStorage being unavailable (private mode, SSR) —
// every function degrades to a no-op / empty progress instead of
// throwing.
//
// Phase 8 adds cloud sync (Firebase): every save stamps `updatedAt`
// and, when a user is signed in, also triggers a debounced cloud
// write (see sync.js). With no Firebase config the cloud path is a
// no-op and the local-only behaviour is exactly as before.

import {
  getCurrentUser,
  loadCloudProgress,
  saveCloudProgress,
  deleteCloudProgress,
  mergeProgress,
  onAuthChange,
  markSignedOut,
} from './sync.js';
import { BADGES, evaluateBadges } from './badges.js';

const STORAGE_KEY = 'dsa-visualizer-progress-v1';

// Canonical module list (app module keys) for the progress view.
// quizKey = the key the static quiz bank uses for the module;
// lectureKey = the key the lecture data uses. 'trace' is the
// trace-quiz mode, which has no lecture.
export const PROGRESS_MODULES = [
  { key: 'sorting', label: 'Sorting', quizKey: 'Sorting', lectureKey: 'sorting' },
  { key: 'stack', label: 'Stack', quizKey: 'Stack', lectureKey: 'stack' },
  { key: 'queue', label: 'Queue', quizKey: 'Queue', lectureKey: 'queue' },
  { key: 'list', label: 'Linked List', quizKey: 'Linked List', lectureKey: 'linkedlist' },
  { key: 'bst', label: 'BST', quizKey: 'BST', lectureKey: 'bst' },
  { key: 'heap', label: 'Heap', quizKey: 'Heap', lectureKey: 'heap' },
  { key: 'hash', label: 'Hash Table', quizKey: 'Hash Table', lectureKey: 'hash' },
  { key: 'graph', label: 'Graph', quizKey: 'Graph', lectureKey: 'graph' },
  { key: 'pathfinding', label: 'Pathfinding', quizKey: 'Pathfinding', lectureKey: 'pathfinding' },
  { key: 'avl', label: 'AVL', quizKey: 'AVL', lectureKey: 'avl' },
  { key: 'rbt', label: 'Red-Black', quizKey: 'RBT', lectureKey: 'rbt' },
  { key: 'trie', label: 'Trie', quizKey: 'Trie', lectureKey: 'trie' },
  { key: 'dp', label: 'DP', quizKey: 'DP', lectureKey: 'dp' },
  { key: 'search', label: 'Search', quizKey: 'Search', lectureKey: 'search' },
  { key: 'trace', label: 'Trace Quiz', quizKey: null, lectureKey: null },
  // Phase 13 modules: bank/lecture names per PHASE13-DESIGN.md §4.2.
  // Added here (not by the algorithms agent) because quiz and
  // lecture scores are recorded under app keys looked up in this
  // list — without these entries the new modules could never
  // record a score and their Learning Path steps could never
  // complete.
  { key: 'segmenttree', label: 'Segment Tree', quizKey: 'Segment Tree', lectureKey: 'segmenttree' },
  { key: 'string', label: 'String Matching', quizKey: 'String Matching', lectureKey: 'string' },
  { key: 'backtracking', label: 'Backtracking', quizKey: 'Backtracking', lectureKey: 'backtracking' },
  { key: 'complexity', label: 'Complexity', quizKey: 'Complexity', lectureKey: 'complexity' },
];

export function emptyProgress() {
  return {
    name: '',
    lastModule: null,
    quiz: {},
    lectures: {},
    // Challenge mode (Phase 11): best sprint score (/10), best
    // streak in a sprint, and mock interviews completed.
    // Speed Drill (Phase 15): best score per quiz bank.
    challenge: { bestSprint: 0, bestStreak: 0, mocksDone: 0, bestDrill: {} },
    // Daily streak (Phase 12): current run of days with activity,
    // best run, and the last active day (local YYYY-MM-DD string).
    streak: { current: 0, best: 0, lastDate: null },
    // Achievement badges (Phase 15): badge id -> date earned
    // (local YYYY-MM-DD string). See lib/badges.js for the rules.
    badges: { earned: {} },
    // Missed questions (Phase 13): bankKey -> array of question
    // indices (into QUIZ_DATA[bankKey]) answered wrong. Review
    // mode re-quizzes these; answering one correctly clears it.
    missed: {},
    updatedAt: null,
  };
}

// --- Daily streak (Phase 12) ---
//
// Any activity counts: a quiz attempt, a lecture slide read, or a
// challenge round — the record* functions below all call
// recordActivity(). The update rule: lastDate is today →
// unchanged; yesterday → current + 1 (best = max(best, current));
// otherwise → current = 1. Dates are local (the user's) days.

// Local YYYY-MM-DD string for a Date (defaults to now).
export function todayString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Pure: the next streak value for an activity on `today`.
// Exported so the rule can be tested headlessly.
export function updateStreak(streak, today) {
  const prev =
    streak && typeof streak === 'object'
      ? streak
      : { current: 0, best: 0, lastDate: null };
  const current = Number.isFinite(prev.current)
    ? Math.max(0, Math.floor(prev.current))
    : 0;
  const best = Number.isFinite(prev.best)
    ? Math.max(0, Math.floor(prev.best))
    : 0;
  const lastDate = typeof prev.lastDate === 'string' ? prev.lastDate : null;
  if (lastDate === today) return { current, best, lastDate };
  // Yesterday, computed at noon so a daylight-saving change
  // cannot move it by a day.
  const y = new Date(`${today}T12:00:00`);
  y.setDate(y.getDate() - 1);
  if (lastDate === todayString(y)) {
    const next = current + 1;
    return { current: next, best: Math.max(best, next), lastDate: today };
  }
  return { current: 1, best: Math.max(best, 1), lastDate: today };
}

// Pure merge for the streak (Phase 12): the entry with the later
// lastDate wins; if the dates are equal, max current and max best.
// Exported for headless testing.
export function mergeStreak(a, b) {
  const sa =
    a && typeof a === 'object'
      ? a
      : { current: 0, best: 0, lastDate: null };
  const sb =
    b && typeof b === 'object'
      ? b
      : { current: 0, best: 0, lastDate: null };
  const da = typeof sa.lastDate === 'string' ? sa.lastDate : '';
  const db = typeof sb.lastDate === 'string' ? sb.lastDate : '';
  if (da === db) {
    return {
      current: Math.max(sa.current || 0, sb.current || 0),
      best: Math.max(sa.best || 0, sb.best || 0),
      lastDate: da || null,
    };
  }
  return da > db
    ? {
        current: sa.current || 0,
        best: sa.best || 0,
        lastDate: sa.lastDate,
      }
    : {
        current: sb.current || 0,
        best: sb.best || 0,
        lastDate: sb.lastDate,
      };
}

// Record one day of activity on the progress object (mutates and
// returns it). Called by the record* functions below.
function recordActivity(progress) {
  progress.streak = updateStreak(progress.streak, todayString());
  return progress;
}

// Achievement badges (Phase 15): evaluate the badge rules after
// any mutation and stamp newly earned ones with today's date.
// Called by recordQuizScore, recordLectureSlide and
// recordChallengeResult — one helper, so no record path can forget
// it. A badge is only ever stamped once (evaluateBadges skips ids
// already in earned).
function awardBadges(progress) {
  if (
    !progress.badges ||
    typeof progress.badges !== 'object' ||
    Array.isArray(progress.badges)
  ) {
    progress.badges = { earned: {} };
  }
  if (
    !progress.badges.earned ||
    typeof progress.badges.earned !== 'object' ||
    Array.isArray(progress.badges.earned)
  ) {
    progress.badges.earned = {};
  }
  const newly = evaluateBadges(progress);
  if (newly.length === 0) return progress;
  const today = todayString();
  for (const id of newly) progress.badges.earned[id] = today;
  return progress;
}

function storage() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

// Keep only well-formed entries so a hand-edited or half-written
// stored value can never crash the progress view.
function sanitize(parsed) {
  const out = emptyProgress();
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return out;
  }
  if (typeof parsed.name === 'string') out.name = parsed.name;
  if (typeof parsed.lastModule === 'string') out.lastModule = parsed.lastModule;
  if (typeof parsed.updatedAt === 'string') out.updatedAt = parsed.updatedAt;
  if (parsed.quiz && typeof parsed.quiz === 'object') {
    for (const [key, entry] of Object.entries(parsed.quiz)) {
      if (
        entry &&
        typeof entry === 'object' &&
        Number.isFinite(entry.best) &&
        Number.isFinite(entry.attempts)
      ) {
        out.quiz[key] = { best: entry.best, attempts: entry.attempts };
      }
    }
  }
  if (parsed.lectures && typeof parsed.lectures === 'object') {
    for (const [key, entry] of Object.entries(parsed.lectures)) {
      if (
        entry &&
        typeof entry === 'object' &&
        Number.isFinite(entry.seen) &&
        Number.isFinite(entry.total) &&
        typeof entry.completed === 'boolean'
      ) {
        out.lectures[key] = {
          seen: entry.seen,
          total: entry.total,
          completed: entry.completed,
        };
      }
    }
  }
  // Challenge mode (Phase 11): best-of-each numbers; a stored
  // value from before Phase 11 simply has none and stays 0.
  // Speed Drill (Phase 15): best score per quiz bank — non-negative
  // integers only; anything else is dropped.
  if (parsed.challenge && typeof parsed.challenge === 'object') {
    const c = parsed.challenge;
    out.challenge = {
      bestSprint: Number.isFinite(c.bestSprint)
        ? Math.max(0, c.bestSprint)
        : 0,
      bestStreak: Number.isFinite(c.bestStreak)
        ? Math.max(0, c.bestStreak)
        : 0,
      mocksDone: Number.isFinite(c.mocksDone) ? Math.max(0, c.mocksDone) : 0,
      bestDrill: {},
    };
    if (c.bestDrill && typeof c.bestDrill === 'object') {
      for (const [key, value] of Object.entries(c.bestDrill)) {
        if (Number.isInteger(value) && value >= 0) {
          out.challenge.bestDrill[key] = value;
        }
      }
    }
  }
  // Achievement badges (Phase 15): earned must be an object of
  // known badge ids -> YYYY-MM-DD date strings; anything else is
  // dropped, so a corrupt or hand-edited value can never crash the
  // Achievements card.
  if (parsed.badges && typeof parsed.badges === 'object') {
    const earned = parsed.badges.earned;
    if (earned && typeof earned === 'object') {
      for (const [id, date] of Object.entries(earned)) {
        if (
          BADGES.some((badge) => badge.id === id) &&
          typeof date === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(date)
        ) {
          out.badges.earned[id] = date;
        }
      }
    }
  }
  // Daily streak (Phase 12): a stored value from before Phase 12
  // simply has none and stays 0 / null.
  if (parsed.streak && typeof parsed.streak === 'object') {
    const s = parsed.streak;
    out.streak = {
      current: Number.isFinite(s.current)
        ? Math.max(0, Math.floor(s.current))
        : 0,
      best: Number.isFinite(s.best) ? Math.max(0, Math.floor(s.best)) : 0,
      lastDate:
        typeof s.lastDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(s.lastDate)
          ? s.lastDate
          : null,
    };
  }
  // Missed questions (Phase 13): bankKey -> array of non-negative
  // integer indices, order preserved, de-duplicated. Anything else
  // is dropped, so a corrupt value can never crash Review mode.
  if (parsed.missed && typeof parsed.missed === 'object') {
    for (const [key, list] of Object.entries(parsed.missed)) {
      if (Array.isArray(list)) {
        const clean = [
          ...new Set(
            list.filter((n) => Number.isInteger(n) && n >= 0),
          ),
        ];
        if (clean.length > 0) out.missed[key] = clean;
      }
    }
  }
  return out;
}

export function loadProgress() {
  const store = storage();
  if (!store) return emptyProgress();
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    return sanitize(JSON.parse(raw));
  } catch {
    // Corrupt stored value (bad JSON, wrong shape) -> empty progress.
    return emptyProgress();
  }
}

export function saveProgress(progress) {
  // Stamp every save so cloud merges can tell which copy is newer.
  progress.updatedAt = new Date().toISOString();
  const store = storage();
  if (store) {
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage full / unavailable — progress just does not persist.
    }
  }
  // Cloud save (debounced, ~1s) when a user is signed in; a no-op
  // when Firebase is not configured or no user is signed in.
  const user = getCurrentUser();
  if (user) {
    saveCloudProgress(user.uid, progress);
  }
}

// --- Cloud sync (Phase 8) ---
//
// The auth listener must be active app-wide — not just on the My
// Progress page — so a returning signed-in user's cloud progress is
// merged before any local save can overwrite it. This module is
// imported by App.jsx, so this runs at app start. With no Firebase
// config, onAuthChange is a no-op and nothing happens.

let cloudSyncStarted = false;

function initCloudSync() {
  if (cloudSyncStarted) return;
  cloudSyncStarted = true;
  onAuthChange((user) => {
    if (!user) {
      markSignedOut();
      return;
    }
    // Signed in: merge the cloud progress with the local progress and
    // save the merged result locally and to the cloud. A failed merge
    // must not break the app (the error is surfaced via sync status).
    mergeCloudProgress(user.uid).catch(() => {});
  });
}

// Load the cloud copy, merge it best-of-each with the local copy, and
// save the merged result locally (which also triggers the debounced
// cloud save). When there is no cloud copy yet, upload the local
// progress so the account starts with what this browser already has.
// Returns the merged progress.
export async function mergeCloudProgress(uid) {
  let cloud = null;
  try {
    cloud = await loadCloudProgress(uid);
  } catch {
    cloud = null;
  }
  const local = loadProgress();
  if (!cloud) {
    saveCloudProgress(uid, local);
    return local;
  }
  const merged = mergeProgress(local, sanitize(cloud));
  // Challenge mode (Phase 11): mergeProgress (sync.js) only knows
  // the Phase 8 fields, so the challenge section is merged here —
  // best-of-each, like the quiz scores. Both copies are sanitized
  // by now, so the fields are always well-formed numbers.
  const localChallenge = local.challenge || emptyProgress().challenge;
  const cloudChallenge = sanitize(cloud).challenge;
  // Speed Drill (Phase 15): best-of-each per bank, like the sprint
  // best — a bank missing from one copy keeps the other's value.
  const mergedDrill = { ...(localChallenge.bestDrill || {}) };
  for (const [key, value] of Object.entries(
    cloudChallenge.bestDrill || {},
  )) {
    mergedDrill[key] = Math.max(mergedDrill[key] || 0, value);
  }
  merged.challenge = {
    bestSprint: Math.max(localChallenge.bestSprint, cloudChallenge.bestSprint),
    bestStreak: Math.max(localChallenge.bestStreak, cloudChallenge.bestStreak),
    mocksDone: Math.max(localChallenge.mocksDone, cloudChallenge.mocksDone),
    bestDrill: mergedDrill,
  };
  // Daily streak (Phase 12): same pattern as challenge — merged
  // here, not in sync.js. The entry with the later lastDate wins;
  // equal dates → max current and max best.
  const localStreak = local.streak || emptyProgress().streak;
  const cloudStreak = sanitize(cloud).streak;
  merged.streak = mergeStreak(localStreak, cloudStreak);
  // Missed questions (Phase 13): union per bank, order preserved
  // (local first, then cloud entries not already present).
  const localMissed = local.missed || {};
  const cloudMissed = sanitize(cloud).missed || {};
  const mergedMissed = {};
  for (const key of new Set([
    ...Object.keys(localMissed),
    ...Object.keys(cloudMissed),
  ])) {
    const union = [...(localMissed[key] || [])];
    for (const n of cloudMissed[key] || []) {
      if (!union.includes(n)) union.push(n);
    }
    if (union.length > 0) mergedMissed[key] = union;
  }
  merged.missed = mergedMissed;
  // Achievement badges (Phase 15): union of earned badges; when
  // both copies earned the same badge, the earliest date wins.
  const localBadges = (local.badges && local.badges.earned) || {};
  const cloudBadges = (sanitize(cloud).badges &&
    sanitize(cloud).badges.earned) || {};
  const mergedBadges = { ...localBadges };
  for (const [id, date] of Object.entries(cloudBadges)) {
    if (!mergedBadges[id] || date < mergedBadges[id]) {
      mergedBadges[id] = date;
    }
  }
  merged.badges = { earned: mergedBadges };
  saveProgress(merged);
  return merged;
}

initCloudSync();

// Record a finished quiz round. Keeps the BEST score per module and
// counts attempts. Also counts as one day of activity for the
// daily streak (Phase 12). Returns the updated progress.
export function recordQuizScore(moduleId, score, total) {
  const progress = loadProgress();
  const safeScore = Number.isFinite(score) ? score : 0;
  const safeTotal = Number.isFinite(total) && total > 0 ? total : 5;
  const clamped = Math.max(0, Math.min(safeScore, safeTotal));
  const prev = progress.quiz[moduleId] || { best: 0, attempts: 0 };
  progress.quiz[moduleId] = {
    best: Math.max(prev.best, clamped),
    attempts: prev.attempts + 1,
  };
  awardBadges(progress);
  recordActivity(progress);
  saveProgress(progress);
  return progress;
}

// Record a finished Challenge round (Phase 11). Sprint keeps the
// BEST score (/10) and the BEST streak; a mock interview just
// counts as one more completed. Speed Drill (Phase 15) keeps the
// BEST score per quiz bank (bankKey). Also counts as one day of
// activity for the daily streak (Phase 12). Returns the updated
// progress.
export function recordChallengeResult({ mode, score = 0, streak = 0, bankKey }) {
  const progress = loadProgress();
  const challenge = progress.challenge || {
    bestSprint: 0,
    bestStreak: 0,
    mocksDone: 0,
    bestDrill: {},
  };
  if (mode === 'sprint') {
    challenge.bestSprint = Math.max(
      challenge.bestSprint,
      Number.isFinite(score) ? Math.max(0, score) : 0,
    );
    challenge.bestStreak = Math.max(
      challenge.bestStreak,
      Number.isFinite(streak) ? Math.max(0, streak) : 0,
    );
  } else if (mode === 'mock') {
    challenge.mocksDone = challenge.mocksDone + 1;
  } else if (mode === 'drill') {
    // A drill without a bank key records nothing — the caller
    // always passes one; this guard keeps a bad call from writing
    // a score under `undefined`.
    if (typeof bankKey === 'string') {
      const bestDrill = { ...(challenge.bestDrill || {}) };
      bestDrill[bankKey] = Math.max(
        bestDrill[bankKey] || 0,
        Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0,
      );
      challenge.bestDrill = bestDrill;
    }
  }
  progress.challenge = challenge;
  awardBadges(progress);
  recordActivity(progress);
  saveProgress(progress);
  return progress;
}

// Record missed questions (Phase 13, Review mode). `indices` are
// positions into QUIZ_DATA[bankKey]. Unioned into the stored list
// with order preserved — an index already recorded stays where it
// was. Called by QuizVisualizer when a round finishes, alongside
// recordQuizScore (which already counts the round as a streak day,
// so this does not call recordActivity). Returns the updated
// progress.
export function recordMissedQuestions(bankKey, indices) {
  const progress = loadProgress();
  if (typeof bankKey !== 'string' || !Array.isArray(indices)) {
    return progress;
  }
  const clean = indices.filter((n) => Number.isInteger(n) && n >= 0);
  if (clean.length === 0) return progress;
  const merged = [...(progress.missed[bankKey] || [])];
  for (const n of clean) {
    if (!merged.includes(n)) merged.push(n);
  }
  progress.missed[bankKey] = merged;
  saveProgress(progress);
  return progress;
}

// Clear one missed question (Phase 13): called by Review mode the
// moment the user answers that question correctly. An empty list
// drops the bank key. A review session counts as a day of activity
// for the streak (a quiz attempt by any other name). Returns the
// updated progress.
export function clearMissedQuestion(bankKey, index) {
  const progress = loadProgress();
  const list = progress.missed[bankKey];
  if (!Array.isArray(list)) return progress;
  const next = list.filter((n) => n !== index);
  if (next.length === 0) {
    delete progress.missed[bankKey];
  } else {
    progress.missed[bankKey] = next;
  }
  recordActivity(progress);
  saveProgress(progress);
  return progress;
}

// Record that a lecture slide was seen. `seen` is the furthest slide
// reached, as a count (slide index + 1), so "Y/Z slides" reads
// naturally. The module is complete once the last slide is reached.
// Also counts as one day of activity for the daily streak
// (Phase 12). Returns the updated progress.
export function recordLectureSlide(moduleId, slideIndex, totalSlides) {
  const progress = loadProgress();
  const safeTotal =
    Number.isFinite(totalSlides) && totalSlides > 0 ? totalSlides : 0;
  if (safeTotal === 0) return progress;
  const safeIndex = Number.isFinite(slideIndex)
    ? Math.max(0, Math.min(slideIndex, safeTotal - 1))
    : 0;
  const prev = progress.lectures[moduleId] || {
    seen: 0,
    total: safeTotal,
    completed: false,
  };
  const seen = Math.max(prev.seen, safeIndex + 1);
  progress.lectures[moduleId] = {
    seen,
    total: safeTotal,
    completed: seen >= safeTotal,
  };
  awardBadges(progress);
  recordActivity(progress);
  saveProgress(progress);
  return progress;
}

export function setName(name) {
  const progress = loadProgress();
  progress.name = typeof name === 'string' ? name : '';
  saveProgress(progress);
  return progress;
}

export function getName() {
  return loadProgress().name || '';
}

export function setLastModule(moduleId) {
  const progress = loadProgress();
  progress.lastModule = typeof moduleId === 'string' ? moduleId : null;
  saveProgress(progress);
  return progress;
}

export function getLastModule() {
  return loadProgress().lastModule || null;
}

export function resetProgress() {
  const store = storage();
  if (store) {
    try {
      store.removeItem(STORAGE_KEY);
    } catch {
      // Ignore — the in-memory fallback is empty anyway.
    }
  }
  // When signed in, also delete the cloud copy — otherwise the next
  // sign-in merge would resurrect the old progress and the reset
  // would not stick. No-op when no user is signed in.
  const user = getCurrentUser();
  if (user) {
    deleteCloudProgress(user.uid).catch(() => {});
  }
  return emptyProgress();
}

// Map a quiz-bank module name (e.g. 'Linked List') to the app key
// ('list'); returns null when there is no match.
export function appKeyForQuizModule(quizKey) {
  const found = PROGRESS_MODULES.find((m) => m.quizKey === quizKey);
  return found ? found.key : null;
}

// Map a lecture module key (e.g. 'linkedlist') to the app key
// ('list'); returns null when there is no match.
export function appKeyForLectureModule(lectureKey) {
  const found = PROGRESS_MODULES.find((m) => m.lectureKey === lectureKey);
  return found ? found.key : null;
}
