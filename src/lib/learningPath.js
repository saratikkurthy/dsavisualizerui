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
