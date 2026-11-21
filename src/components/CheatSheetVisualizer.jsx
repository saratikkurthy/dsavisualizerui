import { COMPLEXITY_DATA, allComplexities } from '../data/complexityData.js';

// Cheat Sheet page (Phase 24) — the printable reference: EVERY
// complexity entry, grouped by its top-level group, with time +
// space + the one-line note, in a dense print-friendly layout.
// It renders from COMPLEXITY_DATA directly (via
// allComplexities), so it stays correct as entries grow — no
// hardcoded list, no per-module order to maintain. No quiz, no
// lecture, no progress row, no tryIt. The Print button calls
// window.print(); the @media print rules in product.css hide the
// header/footer/button and force black on white, with a page
// break between groups.

const GROUP_LABELS = {
  sorting: 'Sorting',
  search: 'Searching',
  stack: 'Stack',
  queue: 'Queue',
  list: 'Linked List',
  skiplist: 'Skip List',
  bst: 'BST',
  heap: 'Heap',
  segmenttree: 'Segment Tree',
  hash: 'Hash Table',
  graph: 'Graph',
  pathfinding: 'Pathfinding',
  avl: 'AVL Tree',
  rbt: 'Red-Black Tree',
  trie: 'Trie',
  string: 'String Matching',
  dp: 'Dynamic Programming',
  backtracking: 'Backtracking',
  lru: 'LRU Cache',
  lfu: 'LFU Cache',
  btree: 'B-Tree',
  spatial: 'Spatial Indexes',
  geometry: 'Computational Geometry',
};

// One line for a time value: a plain string stays as-is; an object
// becomes "Best … · Average … · Worst …" with only the keys present
// (the ComplexityVisualizer precedent).
function formatTime(time) {
  if (typeof time === 'string') return time;
  return ['Best', 'Average', 'Worst']
    .filter((key) => time[key.toLowerCase()])
    .map((key) => `${key} ${time[key.toLowerCase()]}`)
    .join(' · ');
}

export default function CheatSheetVisualizer() {
  const entries = allComplexities();
  const groups = Object.keys(COMPLEXITY_DATA)
    .map((group) => ({
      group,
      label: GROUP_LABELS[group] || group,
      rows: entries.filter((entry) => entry.module === group),
    }))
    .filter((group) => group.rows.length > 0);

  return (
    // `print-area` (Phase 15): the @media print rules in
    // product.css hide everything else on the page, so only this
    // wrapper prints. The button itself is hidden in print.
    <div className="print-area">
      <div className="complexity-print-bar">
        <button type="button" onClick={() => window.print()}>
          Print cheat sheet
        </button>
      </div>
      <section className="visualizer">
        <h2>Cheat Sheet</h2>
        <p className="note">
          {entries.length} algorithms across {groups.length} groups —
          time and space complexity for every algorithm in the app.
        </p>
        <div className="complexity-groups">
          {groups.map((group) => (
            <section key={group.group} className="cheatsheet-group">
              <h3>{group.label}</h3>
              <div className="complexity-table-wrap">
                <table className="complexity-table">
                  <thead>
                    <tr>
                      <th>Algorithm</th>
                      <th>Time</th>
                      <th>Space</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.rows.map((entry) => (
                      <tr key={entry.algo}>
                        <td>
                          {entry.label}
                          {entry.note ? (
                            <div className="complexity-algo-note">
                              {entry.note}
                            </div>
                          ) : null}
                        </td>
                        <td>
                          <span className="complexity-value">
                            {formatTime(entry.time)}
                          </span>
                        </td>
                        <td>
                          <span className="complexity-value">
                            {entry.space}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
