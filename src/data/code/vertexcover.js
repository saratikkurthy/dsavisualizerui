// Code listings for the Minimum Vertex Cover module
// (Phase 33) — the maximal-matching 2-approximation:
// scan edges in order and take both endpoints of every
// uncovered edge. Keys are the PSEUDOCODE subkeys in
// VertexCoverVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code line
// that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE33-DESIGN.md §A4)
// is the path (0,1),(1,2),(2,3),(3,4): approximation
// cover [0,1,2,3] (size 4) vs optimal [1,3] (size 2) —
// the 2x bound is tight; 6 steps.
//
// PSEUDOCODE is verbatim from VertexCoverVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 '2-approximation: take both ends of every uncovered edge'
//   2 'build: cover = {}'
//   3 'edge: if neither end is covered, add both ends to the cover'
//
export const CODE = {
  vertexcover: {
    java: [
      'Set<Integer> vertexCover(List<int[]> edges, int n) {',
      '  Set<Integer> cover = new HashSet<>();',
      '  for (int[] e : edges) {',
      '    int u = e[0], v = e[1];',
      '    if (!cover.contains(u) && !cover.contains(v)) {',
      '      cover.add(u);',
      '      cover.add(v);',
      '    }',
      '  }',
      '  return cover;',
      '}',
    ],
    python: [
      'def vertex_cover(edges, n):',
      '    cover = set()',
      '    for u, v in edges:',
      '        if u not in cover and v not in cover:',
      '            cover.add(u)',
      '            cover.add(v)',
      '    return cover',
    ],
    lineMapJava: [1, 2, 5],
    lineMapPython: [1, 2, 4],
  },
};
