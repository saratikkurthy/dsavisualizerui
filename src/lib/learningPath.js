// Learning Path order + done rule — single source of truth
// (Phase 13). Imported by LearningPathVisualizer and by the
// product agent's certificate check (ProgressVisualizer) and
// Analytics view — the exports here are the shared contract.
//
// Keys are the APP nav keys (the same keys App.jsx uses for its
// modules and progress.js uses for quiz/lecture records) — NOT
// the lecture keys: Linked List is 'list' here, while its
// lecture module is 'linkedlist' (see lectureData.js).
// The design doc's draft listed 'linkedlist'; that would break
// both the Go button (no such nav module) and the done check
// (progress is recorded under 'list').

export const LEARNING_PATH_MODULES = [
  { key: 'sorting', label: 'Sorting' },
  { key: 'search', label: 'Search' },
  { key: 'stack', label: 'Stack' },
  { key: 'queue', label: 'Queue' },
  { key: 'list', label: 'Linked List' },
  { key: 'bst', label: 'BST' },
  { key: 'heap', label: 'Heap' },
  { key: 'segmenttree', label: 'Segment Tree' },
  { key: 'hash', label: 'Hash Table' },
  { key: 'graph', label: 'Graph' },
  { key: 'pathfinding', label: 'Pathfinding' },
  { key: 'avl', label: 'AVL' },
  { key: 'rbt', label: 'Red-Black' },
  { key: 'trie', label: 'Trie' },
  { key: 'string', label: 'String Matching' },
  { key: 'dp', label: 'DP' },
  { key: 'backtracking', label: 'Backtracking' },
];

// Phase 31, Study v6: the Learning Path in weakest-first
// order — the 17 steps sorted by mastery level (New first,
// then Learning, then Practiced, then Mastered), stable
// within a level (canonical LEARNING_PATH_MODULES order).
// Display only: LEARNING_PATH_MODULES keeps its canonical
// order (the certificate check + Analytics use it), and done
// steps stay done — only the display order changes.
// Mastery per step comes from masteryLevelForModule with
// the module's quiz bank length (the same call Study v5
// uses); a step with no quiz bank is treated as New (none
// exist in the path — every step has a PROGRESS row with a
// quizKey, verified). `bankLengths` maps quiz bank keys to
// their QUIZ_DATA lengths (the visualizer passes them, as
// the Study Dashboard does for masterySummary); when it is
// omitted every bank is treated as length 5 — today every
// bank holds at least 5 questions, so the levels are
// identical, and the parameter exists so the caller can pass
// the real lengths and stay correct if a shorter bank ever
// appears. Returns [{ key, label, level }] in display order.
//
// NOTE on the import below: progress.js -> badges.js ->
// learningPath.js -> progress.js is a cycle, but a safe one —
// none of the three modules touches another's bindings at
// module-evaluation time (badges uses LEARNING_PATH_MODULES
// only inside `check` closures; this file uses the progress
// bindings only inside orderLearningPath), so evaluation
// order cannot observe an uninitialised binding. The cycle
// is verified by the product harness (importing this module
// and calling orderLearningPath headlessly).
import { PROGRESS_MODULES, masteryLevelForModule } from './progress.js';

// Weakest first: the MASTERY_LEVELS order (Mastered,
// Practiced, Learning, New) reversed for weakness.
const WEAKNESS_ORDER = ['New', 'Learning', 'Practiced', 'Mastered'];

export function orderLearningPath(progress, bankLengths) {
  const withIndex = LEARNING_PATH_MODULES.map((mod, i) => {
    const row = PROGRESS_MODULES.find((r) => r.key === mod.key);
    const level = row
      ? masteryLevelForModule(
          progress,
          row,
          row.quizKey
            ? (bankLengths?.[row.quizKey] ?? 5)
            : null,
        )
      : 'New';
    return { key: mod.key, label: mod.label, level, order: i };
  });
  // Array.prototype.sort is stable, but the explicit order
  // tiebreaker keeps the canonical order even on an engine
  // where it is not.
  withIndex.sort((a, b) => {
    const wa = WEAKNESS_ORDER.indexOf(a.level);
    const wb = WEAKNESS_ORDER.indexOf(b.level);
    return wa - wb || a.order - b.order;
  });
  return withIndex.map(({ key, label, level }) => ({
    key,
    label,
    level,
  }));
}

// A step is DONE when its lecture is complete AND its quiz best
// is at least 4/5 — the same rule as Phase 12, unchanged.
const QUIZ_PASS = 4;

export function isStepDone(progress, key) {
  if (!progress || typeof progress !== 'object') return false;
  const lecture =
    progress.lectures && typeof progress.lectures === 'object'
      ? progress.lectures[key]
      : null;
  const quiz =
    progress.quiz && typeof progress.quiz === 'object'
      ? progress.quiz[key]
      : null;
  return (
    !!lecture?.completed && (quiz?.best ?? 0) >= QUIZ_PASS
  );
}
