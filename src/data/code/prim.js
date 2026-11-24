// Code listings for the Prim's MST module (Phase 29) — grow
// the tree one cheapest edge at a time, tracking each node's
// cheapest connecting edge (its key, NOT a distance). Keys are
// the PSEUDOCODE subkeys in PrimVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// The demo (PHASE29-DESIGN.md §A) is the graph
// 0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3
// from node 0: MST edges [[0,2],[2,1],[1,3],[3,4],[4,5]],
// total 13; final keys [0,1,2,5,2,3]. Trace: 16 steps
// (9 relax + 6 add + 1 final).

export const CODE = {
  prim: {
    java: [
      'int prim(int[][] graph, int start) {',
      '  int n = graph.length;',
      '  int[] key = new int[n];',
      '  boolean[] inMst = new boolean[n];',
      '  Arrays.fill(key, Integer.MAX_VALUE);',
      '  key[start] = 0;',
      '  int total = 0;',
      '  for (int count = 0; count < n; count++) {',
      '    int u = -1;',
      '    for (int v = 0; v < n; v++) {',
      '      if (!inMst[v] && (u == -1 || key[v] < key[u])) u = v;',
      '    }',
      '    inMst[u] = true;',
      '    total += key[u];',
      '    for (int v = 0; v < n; v++) {',
      '      if (graph[u][v] > 0 && !inMst[v] && graph[u][v] < key[v]) {',
      '        key[v] = graph[u][v];',
      '      }',
      '    }',
      '  }',
      '  return total;',
      '}',
    ],
    python: [
      'def prim(graph, start):',
      '    n = len(graph)',
      "    key = [float('inf')] * n",
      '    in_mst = [False] * n',
      '    key[start] = 0',
      '    total = 0',
      '    for _ in range(n):',
      '        u = min((v for v in range(n) if not in_mst[v]), key=lambda v: key[v])',
      '        in_mst[u] = True',
      '        total += key[u]',
      '        for v in range(n):',
      '            w = graph[u][v]',
      '            if w > 0 and not in_mst[v] and w < key[v]:',
      '                key[v] = w',
      '    return total',
    ],
    // PSEUDOCODE in PrimVisualizer.jsx (4 lines, verbatim):
    //   1 "# Prim's MST: grow the tree one cheapest edge at a time"
    //   2 'add the unsettled node with the smallest key'
    //   3 'relax its edges: key[v] = min(key[v], w)'
    //   4 '// repeat until every node is in the MST'
    // Lines 1 and 4 are comment-only -> 0. Line 2 -> the
    // smallest-key pick; line 3 -> the key update.
    lineMapJava: [0, 11, 17, 0],
    lineMapPython: [0, 8, 14, 0],
  },
};
