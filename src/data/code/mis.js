// Code listings for the Max Independent Set module
// (Phase 34) — tree DP in post-order: include[v] =
// 1 + Σ exclude[children], exclude[v] = Σ max(include,
// exclude)[children]; reconstruct by taking v when its
// parent is out and include ≥ exclude. Keys are the
// PSEUDOCODE subkeys in MisVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code line
// that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE34-DESIGN.md §A3)
// is the tree (0,1),(0,2),(1,3),(1,4),(2,5): chosen
// {0,3,4,5}, size 4; node 1 is (1,2); 8 steps.
//
// PSEUDOCODE is verbatim from MisVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'max independent set on a tree: DP over include/exclude per node'
//   2 'build: root the tree at 0, order nodes children-first (post-order)'
//   3 'node: include = 1 + Σ exclude[children]; exclude = Σ max(include, exclude)[children]'
//
export const CODE = {
  mis: {
    java: [
      'int maxIndependentSet(List<List<Integer>> g, int n) {',
      '  int[] parent = new int[n];',
      '  List<Integer> order = preorder(g, n, parent);',
      '  int[] inc = new int[n], exc = new int[n];',
      '  for (int i = n - 1; i >= 0; i--) {',
      '    int v = order.get(i);',
      '    inc[v] = 1;',
      '    for (int w : g.get(v)) if (parent[w] == v) {',
      '      inc[v] += exc[w];',
      '      exc[v] += Math.max(inc[w], exc[w]);',
      '    }',
      '  }',
      '  return Math.max(inc[0], exc[0]);',
      '}',
    ],
    python: [
      'def max_independent_set(g, n):',
      '    parent = [-1] * n',
      '    order = []',
      '    stack = [0]; parent[0] = 0',
      '    while stack:',
      '        v = stack.pop()',
      '        order.append(v)',
      '        for w in g[v]:',
      '            if parent[w] == -1:',
      '                parent[w] = v; stack.append(w)',
      '    inc = [0] * n; exc = [0] * n',
      '    for v in reversed(order):',
      '        inc[v] = 1 + sum(exc[w] for w in g[v] if parent[w] == v)',
      '        exc[v] = sum(max(inc[w], exc[w]) for w in g[v] if parent[w] == v)',
      '    return max(inc[0], exc[0])',
    ],
    lineMapJava: [1, 3, 9],
    lineMapPython: [1, 4, 13],
  },
};
