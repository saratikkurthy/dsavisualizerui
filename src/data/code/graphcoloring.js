// Code listings for the Graph Coloring module (Phase
// 33) — Welsh-Powell: color vertices in descending
// degree order, each with the smallest color none of
// its neighbours use. Keys are the PSEUDOCODE subkeys
// in GraphColoringVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code line
// that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE33-DESIGN.md §A3)
// is two triangles with bridge (1,3): order
// [1,3,0,2,4,5], colors by node [2,1,3,2,1,3] — 3
// colors, 8 steps.
//
// PSEUDOCODE is verbatim from GraphColoringVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'Welsh-Powell: colour in descending-degree order'
//   2 'build: order the vertices by degree (ties: lower id first)'
//   3 'colour: give the vertex the smallest colour its neighbours do not use'
//
export const CODE = {
  graphcoloring: {
    java: [
      'int[] welshPowell(List<List<Integer>> g, int n) {',
      '  Integer[] order = new Integer[n];',
      '  for (int i = 0; i < n; i++) order[i] = i;',
      '  Arrays.sort(order, (a, b) -> g.get(b).size() - g.get(a).size());',
      '  int[] color = new int[n];',
      '  for (int v : order) {',
      '    boolean[] used = new boolean[n + 1];',
      '    for (int u : g.get(v)) if (color[u] > 0) used[color[u]] = true;',
      '    int c = 1;',
      '    while (used[c]) c++;',
      '    color[v] = c;',
      '  }',
      '  return color;',
      '}',
    ],
    python: [
      'def welsh_powell(g, n):',
      '    order = sorted(range(n), key=lambda v: -len(g[v]))',
      '    color = [0] * n',
      '    for v in order:',
      '        used = {color[u] for u in g[v] if color[u] > 0}',
      '        c = 1',
      '        while c in used:',
      '            c += 1',
      '        color[v] = c',
      '    return color',
    ],
    lineMapJava: [1, 4, 11],
    lineMapPython: [1, 2, 9],
  },
};
