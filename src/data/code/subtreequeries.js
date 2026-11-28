// Code listings for the Subtree Queries module
// (Phase 32) — one post-order DFS precomputes every
// subtree sum (value + children's sums), so each later
// query is a single array lookup. Keys are the
// PSEUDOCODE subkeys in SubtreeQueriesVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1
// to the code line that performs that action (1-based),
// or 0 for a comment-only line. The demo
// (PHASE32-DESIGN.md §C4) is the tree (0,1),(0,2),
// (1,3),(1,4),(2,5),(2,6),(4,7) with values
// [5,3,8,2,4,1,6,7]: subtree sums [36,16,15,2,11,1,6,7],
// post-order [3,7,4,1,5,6,2,0], in 10 steps.
//
// PSEUDOCODE is verbatim from SubtreeQueriesVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'subtree sums: one post-order DFS \u2014 a node\u2019s sum is its value plus its children\u2019s sums'
//   2 'build the tree (root 0)'
//   3 'process: all children done \u2014 finalize this node\u2019s subtree sum'
//
export const CODE = {
  subtreequeries: {
    java: [
      'int[] subtreeSums(List<int[]> edges, int[] values) {',
      '  List<List<Integer>> children = buildChildren(edges, values.length);',
      '  int[] sums = new int[values.length];',
      '  dfs(children, values, 0, sums);',
      '  return sums;',
      '}',
      'int dfs(List<List<Integer>> children, int[] values, int u, int[] sums) {',
      '  int total = values[u];',
      '  for (int v : children.get(u))',
      '    total += dfs(children, values, v, sums);',
      '  sums[u] = total;',
      '  return total;',
      '}',
    ],
    python: [
      'def subtree_sums(edges, values):',
      '    children = build_children(edges, len(values))',
      '    sums = [0] * len(values)',
      '    dfs(children, values, 0, sums)',
      '    return sums',
      '',
      'def dfs(children, values, u, sums):',
      '    total = values[u]',
      '    for v in children[u]:',
      '        total += dfs(children, values, v, sums)',
      '    sums[u] = total',
      '    return total',
    ],
    lineMapJava: [1, 2, 11],
    lineMapPython: [1, 2, 11],
  },
};
