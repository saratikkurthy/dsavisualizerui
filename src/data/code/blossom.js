// Code listings for the Edmonds' Blossom Matching module
// (Phase 33) — maximum-cardinality matching in a general
// graph: alternating trees from free vertices, with odd
// cycles (blossoms) contracted to their base. Keys are
// the PSEUDOCODE subkeys in BlossomVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to
// the code line that performs that action (1-based), or
// 0 for a comment-only line. The demo
// (PHASE33-DESIGN.md §A1) is the triangle 0-1-2 with a
// tail 0-3-4-5: maximum matching size 3 (edges 1-2,
// 0-3, 4-5), blossom {0,1,2} contracted, 6 steps.
//
// PSEUDOCODE is verbatim from BlossomVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'maximum matching: grow alternating trees from free vertices'
//   2 'build: no edges matched yet'
//   3 'augment: flip matched/unmatched along the tree path to a free vertex'
//   4 'contract: an odd cycle (blossom) becomes one supernode'
//   5 'repeat until no augmenting path exists'
//
export const CODE = {
  blossom: {
    java: [
      'int maxMatching(List<List<Integer>> g, int n) {',
      '  int[] match = new int[n];',
      '  Arrays.fill(match, -1);',
      '  for (int v = 0; v < n; v++) {',
      '    if (match[v] == -1) {',
      '      int[] p = bfsTree(g, match, v, n);',
      '      if (p != null) augmentPath(match, p, v);',
      '    }',
      '  }',
      '  int size = 0;',
      '  for (int v = 0; v < n; v++) if (match[v] != -1) size++;',
      '  return size / 2;',
      '}',
    ],
    python: [
      'def max_matching(g, n):',
      '    match = [-1] * n',
      '    for v in range(n):',
      '        if match[v] == -1:',
      '            p = bfs_tree(g, match, v, n)',
      '            if p is not None:',
      '                augment_path(match, p, v)',
      '    return sum(1 for v in range(n) if match[v] != -1) // 2',
    ],
    lineMapJava: [1, 3, 7, 6, 4],
    lineMapPython: [1, 2, 7, 5, 3],
  },
};
