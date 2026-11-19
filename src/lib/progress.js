// Saved progress — stored in the browser (localStorage), no backend,
// no login. The data model is the same one a server account would
// store (quiz best scores, lecture completion, last module, display
// name), so a real account later is a storage swap, not a rebuild.
// Progress is per-device: it does not sync to other devices.
// Robust against a corrupt stored value (bad JSON -> empty progress)
// and against localStorage being unavailable (private mode, SSR) —
// every function degrades to a no-op / empty progress instead of
// throwing.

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
  { key: 'avl', label: 'AVL', quizKey: 'AVL', lectureKey: 'avl' },
  { key: 'search', label: 'Search', quizKey: 'Search', lectureKey: 'search' },
  { key: 'trace', label: 'Trace Quiz', quizKey: null, lectureKey: null },
];

export function emptyProgress() {
  return { name: '', lastModule: null, quiz: {}, lectures: {} };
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
  const store = storage();
  if (!store) return;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage full / unavailable — progress just does not persist.
  }
}

// Record a finished quiz round. Keeps the BEST score per module and
// counts attempts. Returns the updated progress.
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
  saveProgress(progress);
  return progress;
}

// Record that a lecture slide was seen. `seen` is the furthest slide
// reached, as a count (slide index + 1), so "Y/Z slides" reads
// naturally. The module is complete once the last slide is reached.
// Returns the updated progress.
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
