import { allComplexities } from '../data/complexityData.js';

// Complexity cheat sheet (Phase 14) — read-only reference module.
// Renders every algorithm's time + space as grouped tables, one
// group per module in the app's nav order. No inputs, no playback.
// The group order is explicit here (App.jsx nav order for the
// algorithm modules) so it does not depend on the insertion order
// of COMPLEXITY_DATA.

const MODULE_ORDER = [
  'sorting',
  'stack',
  'queue',
  'list',
  'bst',
  'heap',
  'segmenttree',
  'hash',
  'graph',
  'pathfinding',
  'avl',
  'rbt',
  'trie',
  'string',
  'matrix',
  'dp',
  'backtracking',
  'search',
];

const MODULE_LABELS = {
  sorting: 'Sorting',
  stack: 'Stack',
  queue: 'Queue',
  list: 'Linked List',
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
  matrix: 'Matrices',
  dp: 'Dynamic Programming',
  backtracking: 'Backtracking',
  search: 'Searching',
};

// One line for a time value: a plain string stays as-is; an object
// becomes "Best … · Average … · Worst …" with only the keys present.
function formatTime(time) {
  if (typeof time === 'string') return time;
  return ['Best', 'Average', 'Worst']
    .filter((key) => time[key.toLowerCase()])
    .map((key) => `${key} ${time[key.toLowerCase()]}`)
    .join(' · ');
}

export default function ComplexityVisualizer() {
  const entries = allComplexities();
  const groups = MODULE_ORDER.map((module) => ({
    module,
    label: MODULE_LABELS[module] || module,
    rows: entries.filter((entry) => entry.module === module),
  })).filter((group) => group.rows.length > 0);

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
      <div className="complexity-groups">
      {groups.map((group) => (
        <section key={group.module}>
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
                        <div className="complexity-algo-note">{entry.note}</div>
                      ) : null}
                    </td>
                    <td>
                      <span className="complexity-value">{formatTime(entry.time)}</span>
                    </td>
                    <td>
                      <span className="complexity-value">{entry.space}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      </div>
    </div>
  );
}
