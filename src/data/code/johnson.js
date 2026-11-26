// Code listings for the Johnson's Algorithm module
// (Phase 31) — all-pairs shortest paths with negative edges
// (no negative cycle): Bellman-Ford once from a new source
// gives potentials h, every edge is reweighted to
// w + h[u] − h[v] (all non-negative), then Dijkstra runs from
// each vertex and the reweighting is undone. Keys are the
// PSEUDOCODE subkeys in JohnsonVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the
// code line that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE31-DESIGN.md §B) is the
// directed graph 0->1:1, 0->2:4, 1->2:-2, 1->3:2, 2->3:3,
// 3->0:1: h = [0, 0, -2, 0]; reweighted edges 0->1:1,
// 0->2:6, 1->2:0, 1->3:2, 2->3:1, 3->0:1; true all-pairs
// matrix rows [0, 1, -1, 2], [2, 0, -2, 1], [4, 5, 0, 3],
// [1, 2, 0, 0].
//
// PSEUDOCODE is verbatim from JohnsonVisualizer.jsx (landed
// 2026-11-24 — the provisional 3-line draft from the design
// pins was replaced once the file landed):
//   1 'add a source q with 0-edges to all nodes; h = 0'
//   2 'Bellman-Ford from q; reweight w′ = w + h[u] − h[v]'
//   3 'Dijkstra from each source; one node settled per visit'
//   4 'dist = dist′ − h[source] + h[v]'
//   5 'return the all-pairs matrix'
// Line 2 maps to the relaxation (the core of building h; the
// reweight itself happens inside the dijkstra call on line
// 3's code line). The build step (h initial [0,0,0,0]) is
// line 1, the Bellman-Ford rounds line 2, the reweight step
// line 2, the Dijkstra visits line 3, per the design.

export const CODE = {
  johnson: {
    java: [
      'int[][] johnson(List<Edge> edges, int n) {',
      '  int[] h = new int[n];',
      '  for (int r = 0; r < n; r++) {',
      '    for (Edge e : edges) {',
      '      if (h[e.to] > h[e.from] + e.w) h[e.to] = h[e.from] + e.w;',
      '    }',
      '  }',
      '  int[][] dist = new int[n][n];',
      '  for (int s = 0; s < n; s++) {',
      '    int[] d = dijkstra(reweight(edges, h), s);',
      '    for (int v = 0; v < n; v++) {',
      '      dist[s][v] = d[v] - h[s] + h[v];',
      '    }',
      '  }',
      '  return dist;',
      '}',
    ],
    python: [
      'def johnson(edges, n):',
      '    h = [0] * n',
      '    for _ in range(n):',
      '        for u, v, w in edges:',
      '            if h[v] > h[u] + w:',
      '                h[v] = h[u] + w',
      '    dist = [[0] * n for _ in range(n)]',
      '    for s in range(n):',
      '        d = dijkstra(reweight(edges, h), s)',
      '        for v in range(n):',
      '            dist[s][v] = d[v] - h[s] + h[v]',
      '    return dist',
    ],
    lineMapJava: [2, 5, 10, 12, 15],
    lineMapPython: [2, 5, 9, 11, 12],
  },
};
