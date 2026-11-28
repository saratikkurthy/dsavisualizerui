// Code listings for the Lowest Common Ancestor
// module (Phase 32) — mark every ancestor of a up to
// the root, then climb from b until a marked node is
// met; that node is the LCA. Keys are the PSEUDOCODE
// subkeys in LcaVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE32-DESIGN.md §C1)
// is the tree (0,1),(0,2),(1,3),(1,4),(2,5),(2,6),
// (4,7) rooted at 0, with a=7, b=3: LCA = 1, marked
// [7,4,1,0], climb [3,1], in 8 steps.
//
// PSEUDOCODE is verbatim from LcaVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'lca(a, b): mark every ancestor of a, then climb from b to the first marked node'
//   2 'build the tree (root 0); note depth(a) and depth(b)'
//   3 'mark: walk from a up to the root, marking each ancestor'
//   4 'climb: walk from b up until a marked node \u2014 that node is the LCA'
//
export const CODE = {
  lca: {
    java: [
      'int lca(List<int[]> edges, int n, int a, int b) {',
      '  int[] parent = new int[n];',
      '  int[] depth = new int[n];',
      '  buildTree(edges, n, parent, depth);',
      '  boolean[] marked = new boolean[n];',
      '  for (int x = a; ; x = parent[x]) {',
      '    marked[x] = true;',
      '    if (x == 0) break;',
      '  }',
      '  int y = b;',
      '  while (!marked[y]) y = parent[y];',
      '  return y;',
      '}',
    ],
    python: [
      'def lca(edges, n, a, b):',
      '    parent, depth = build_tree(edges, n)',
      '    marked = [False] * n',
      '    x = a',
      '    while True:',
      '        marked[x] = True',
      '        if x == 0:',
      '            break',
      '        x = parent[x]',
      '    y = b',
      '    while not marked[y]:',
      '        y = parent[y]',
      '    return y',
    ],
    lineMapJava: [1, 4, 7, 11],
    lineMapPython: [1, 2, 6, 11],
  },
};
