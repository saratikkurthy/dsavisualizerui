// Code listings for the Lazy Segment Tree module (Phase 27).
// Keys are the PSEUDOCODE subkeys in LazySegVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The lineMaps are filled in once the visualizer's real
// PSEUDOCODE lands (Phase 26 lesson: the A/B pseudocode line
// counts differ from first drafts) — see the coordinator note.
// The demo (PHASE27-DESIGN.md §A1) is array [1,2,3,4,5,6,7,8],
// add +10 to [2,5], queries sum [0,7] and sum [2,5]. Build sums:
// root 36, [0,3] = 10, [4,7] = 26. The update touches FULL
// nodes 5 (sum 7 -> 27, lazy 10) and 6 (11 -> 31, lazy 10);
// pulls: node 2 -> 30, node 3 -> 46, root -> 76. Lazy tags are
// left only on nodes 5, 6. Queries: sum [0,7] = 76,
// sum [2,5] = 58. The array is now [1,2,13,14,15,16,7,8].
// Trace: 11 steps. Node ids are heap layout, 1..15.

export const CODE = {
  lazyseg: {
    java: [
      'int[] tree = new int[64];',
      'int[] lazy = new int[64];',
      'int n;',
      '',
      'void build(int node, int l, int r, int[] a) {',
      '  if (l == r) { tree[node] = a[l]; return; }',
      '  int mid = (l + r) / 2;',
      '  build(node * 2, l, mid, a);',
      '  build(node * 2 + 1, mid + 1, r, a);',
      '  tree[node] = tree[node * 2] + tree[node * 2 + 1];',
      '}',
      '',
      'void push(int node, int l, int r) {',
      '  if (lazy[node] != 0 && l != r) {',
      '    int mid = (l + r) / 2;',
      '    apply(node * 2, l, mid, lazy[node]);',
      '    apply(node * 2 + 1, mid + 1, r, lazy[node]);',
      '    lazy[node] = 0;',
      '  }',
      '}',
      '',
      'void apply(int node, int l, int r, int val) {',
      '  tree[node] += val * (r - l + 1);',
      '  lazy[node] += val;',
      '}',
      '',
      'void update(int node, int l, int r, int ql, int qr, int val) {',
      '  if (qr < l || r < ql) return;',
      '  if (ql <= l && r <= qr) { apply(node, l, r, val); return; }',
      '  push(node, l, r);',
      '  int mid = (l + r) / 2;',
      '  update(node * 2, l, mid, ql, qr, val);',
      '  update(node * 2 + 1, mid + 1, r, ql, qr, val);',
      '  tree[node] = tree[node * 2] + tree[node * 2 + 1];',
      '}',
      '',
      'int query(int node, int l, int r, int ql, int qr) {',
      '  if (qr < l || r < ql) return 0;',
      '  if (ql <= l && r <= qr) return tree[node];',
      '  push(node, l, r);',
      '  int mid = (l + r) / 2;',
      '  return query(node * 2, l, mid, ql, qr)',
      '      + query(node * 2 + 1, mid + 1, r, ql, qr);',
      '}',
    ],
    python: [
      'tree = [0] * 64',
      'lazy = [0] * 64',
      '',
      'def build(node, l, r, a):',
      '    if l == r:',
      '        tree[node] = a[l]',
      '        return',
      '    mid = (l + r) // 2',
      '    build(node * 2, l, mid, a)',
      '    build(node * 2 + 1, mid + 1, r, a)',
      '    tree[node] = tree[node * 2] + tree[node * 2 + 1]',
      '',
      'def apply(node, l, r, val):',
      '    tree[node] += val * (r - l + 1)',
      '    lazy[node] += val',
      '',
      'def push(node, l, r):',
      '    if lazy[node] != 0 and l != r:',
      '        mid = (l + r) // 2',
      '        apply(node * 2, l, mid, lazy[node])',
      '        apply(node * 2 + 1, mid + 1, r, lazy[node])',
      '        lazy[node] = 0',
      '',
      'def update(node, l, r, ql, qr, val):',
      '    if qr < l or r < ql:',
      '        return',
      '    if ql <= l and r <= qr:',
      '        apply(node, l, r, val)',
      '        return',
      '    push(node, l, r)',
      '    mid = (l + r) // 2',
      '    update(node * 2, l, mid, ql, qr, val)',
      '    update(node * 2 + 1, mid + 1, r, ql, qr, val)',
      '    tree[node] = tree[node * 2] + tree[node * 2 + 1]',
      '',
      'def query(node, l, r, ql, qr):',
      '    if qr < l or r < ql:',
      '        return 0',
      '    if ql <= l and r <= qr:',
      '        return tree[node]',
      '    push(node, l, r)',
      '    mid = (l + r) // 2',
      '    return (query(node * 2, l, mid, ql, qr)',
      '            + query(node * 2 + 1, mid + 1, r, ql, qr))',
    ],
    // PSEUDOCODE in LazySegVisualizer.jsx (3 lines, verbatim):
    //   1 'build: tree[1] is the total; tree[i] = tree[2i] + tree[2i+1]'
    //   2 'update(node, l, r, add): if fully covered, add to tree[node] and lazy[node]; else push, recurse, pull'
    //   3 'query(node, l, r): if fully covered, return tree[node]; else push and add the children'
    // Line 1 -> the build pull; line 2 -> the fully-covered
    // apply; line 3 -> the fully-covered return.
    lineMapJava: [10, 29, 39],
    lineMapPython: [11, 28, 40],
  },
};
