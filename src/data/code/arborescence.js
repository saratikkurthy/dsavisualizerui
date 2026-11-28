// Code listings for the Edmonds' Arborescence module
// (Phase 32) — pick the cheapest incoming edge per
// non-root node; contract any cycle the picks form
// (adjusting entering edges by the selected edge they
// would replace) and recurse, then expand. Keys are
// the PSEUDOCODE subkeys in ArborescenceVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1
// to the code line that performs that action (1-based),
// or 0 for a comment-only line. The demo
// (PHASE32-DESIGN.md §A2) is the directed graph
// 0->1:10, 1->2:1, 2->1:1, 2->3:5, 3->2:4, 0->3:8,
// 1->3:3, root 0: chosen edges [2,4,5] (2->1 w1,
// 3->2 w4, 0->3 w8), total 13, in 9 steps.
//
// PSEUDOCODE is verbatim from ArborescenceVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'minimum arborescence rooted at r'
//   2 'start: no edges chosen'
//   3 'select the cheapest incoming edge per node'
//   4 'cycle found: contract it into one node, recurse'
//   5 'expand: keep the entry edge, drop the replaced one'
//
export const CODE = {
  arborescence: {
    java: [
      'int arborescence(List<Edge> edges, int n, int root) {',
      '  int[] pick = new int[n];',
      '  Arrays.fill(pick, -1);',
      '  for (int v = 0; v < n; v++) {',
      '    if (v == root) continue;',
      '    for (int i = 0; i < edges.size(); i++) {',
      '      Edge e = edges.get(i);',
      '      if (e.to == v && (pick[v] == -1 || e.w < edges.get(pick[v]).w))',
      '        pick[v] = i;',
      '    }',
      '  }',
      '  int cycle = findCycle(edges, pick, root);',
      '  if (cycle != -1) {',
      '    Contracted c = contract(edges, pick, cycle);',
      '    int sub = arborescence(c.edges, c.n, c.root);',
      '    return expand(edges, pick, c, sub);',
      '  }',
      '  int total = 0;',
      '  for (int v = 0; v < n; v++) if (pick[v] != -1) total += edges.get(pick[v]).w;',
      '  return total;',
      '}',
    ],
    python: [
      'def arborescence(edges, n, root):',
      '    pick = [-1] * n',
      '    for v in range(n):',
      '        if v == root:',
      '            continue',
      '        for i, (u, w, wt) in enumerate(edges):',
      '            if w == v and (pick[v] == -1 or wt < edges[pick[v]][2]):',
      '                pick[v] = i',
      '    cycle = find_cycle(edges, pick, root)',
      '    if cycle is not None:',
      '        c = contract(edges, pick, cycle)',
      '        sub = arborescence(c.edges, c.n, c.root)',
      '        return expand(edges, pick, c, sub)',
      '    return sum(edges[pick[v]][2] for v in range(n) if pick[v] != -1)',
    ],
    lineMapJava: [1, 2, 8, 14, 16],
    lineMapPython: [1, 2, 7, 11, 13],
  },
};
