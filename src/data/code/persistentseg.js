// Code listings for the Persistent Segment Tree module (Phase 25).
// Keys are the PSEUDOCODE subkeys in PersistentSegmentTreeVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The PSEUDOCODE is the visualizer's verbatim single array
// (4 lines — line 1 is the header comment; the design's build /
// update / query steps are lines 2 / 3 / 4):
//   1 '# persistent segment tree: every update keeps the old version'
//   2 'build: 2n−1 nodes; each node stores its interval sum'
//   3 'update: copy only the nodes on the path to the changed leaf'
//   4 'query(version, l, r): walk that version's root — old versions never change'
// Nodes live in parallel arrays (left/right/sum) indexed by a
// global id, so an old version's root keeps answering old queries
// — nothing is ever mutated in place. The demo
// (PHASE25-DESIGN.md §A3): a = [3,1,4,1,5], build makes 9 nodes
// (v0 sum 14); update index 2 to 9 makes 3 new nodes (v1 sum 19);
// update index 0 to 7 makes 4 new nodes (v2 sum 23); 16 nodes
// total; query [1,3] gives 6 / 11 / 11 across v0/v1/v2.

export const CODE = {
  persistentseg: {
    java: [
      'int[] left, right, sum;',
      'int nodes = 0;',
      '',
      'int build(int l, int r) {',
      '  int id = nodes++;',
      '  if (l == r) { sum[id] = a[l]; return id; }',
      '  int m = (l + r) / 2;',
      '  left[id] = build(l, m);',
      '  right[id] = build(m + 1, r);',
      '  sum[id] = sum[left[id]] + sum[right[id]];',
      '  return id;',
      '}',
      '',
      'int update(int prev, int l, int r, int idx, int val) {',
      '  int id = nodes++;',
      '  left[id] = left[prev];',
      '  right[id] = right[prev];',
      '  if (l == r) { sum[id] = val; return id; }',
      '  int m = (l + r) / 2;',
      '  if (idx <= m) left[id] = update(left[prev], l, m, idx, val);',
      '  else right[id] = update(right[prev], m + 1, r, idx, val);',
      '  sum[id] = sum[left[id]] + sum[right[id]];',
      '  return id;',
      '}',
      '',
      'int query(int node, int l, int r, int ql, int qr) {',
      '  if (qr < l || r < ql) return 0;',
      '  if (ql <= l && r <= qr) return sum[node];',
      '  int m = (l + r) / 2;',
      '  return query(left[node], l, m, ql, qr)',
      '      + query(right[node], m + 1, r, ql, qr);',
      '}',
    ],
    python: [
      'left, right, total = [], [], []',
      '',
      'def new_node():',
      '    left.append(-1); right.append(-1); total.append(0)',
      '    return len(total) - 1',
      '',
      'def build(l, r):',
      '    node = new_node()',
      '    if l == r:',
      '        total[node] = a[l]',
      '        return node',
      '    m = (l + r) // 2',
      '    left[node] = build(l, m)',
      '    right[node] = build(m + 1, r)',
      '    total[node] = total[left[node]] + total[right[node]]',
      '    return node',
      '',
      'def update(prev, l, r, idx, val):',
      '    node = new_node()',
      '    left[node], right[node] = left[prev], right[prev]',
      '    if l == r:',
      '        total[node] = val',
      '        return node',
      '    m = (l + r) // 2',
      '    if idx <= m:',
      '        left[node] = update(left[prev], l, m, idx, val)',
      '    else:',
      '        right[node] = update(right[prev], m + 1, r, idx, val)',
      '    total[node] = total[left[node]] + total[right[node]]',
      '    return node',
      '',
      'def query(node, l, r, ql, qr):',
      '    if qr < l or r < ql:',
      '        return 0',
      '    if ql <= l and r <= qr:',
      '        return total[node]',
      '    m = (l + r) // 2',
      '    return query(left[node], l, m, ql, qr) + query(right[node], m + 1, r, ql, qr)',
    ],
    lineMapJava: [1, 4, 14, 26],
    lineMapPython: [1, 7, 18, 32],
  },
};
