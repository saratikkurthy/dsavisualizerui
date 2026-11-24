// Code listings for the Boruvka's MST module (Phase 29) —
// every component picks its cheapest outgoing edge at the same
// time, then all the picks are merged; each phase at least
// halves the components. Keys are the PSEUDOCODE subkeys in
// BoruvkaVisualizer.jsx. lineMapJava / lineMapPython map
// pseudocode line i+1 to the code line that performs that action
// (1-based), or 0 for a comment-only line. The demo
// (PHASE29-DESIGN.md §A) is the graph
// 0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3:
// MST edges [[0,2],[1,2],[3,4],[4,5],[1,3]], total 13, in
// 2 phases; duplicate picks in a phase are skipped. Trace:
// 18 steps (1 build + 8 consider+act pairs + 1 final).

export const CODE = {
  boruvka: {
    java: [
      'int boruvka(int[][] edges, int n) {',
      '  int[] parent = new int[n];',
      '  for (int i = 0; i < n; i++) parent[i] = i;',
      '  int total = 0;',
      '  int components = n;',
      '  while (components > 1) {',
      '    int[][] cheapest = new int[n][];',
      '    for (int[] e : edges) {',
      '      int u = find(parent, e[0]);',
      '      int v = find(parent, e[1]);',
      '      if (u == v) continue;',
      '      if (cheapest[u] == null || e[2] < cheapest[u][2]) cheapest[u] = e;',
      '      if (cheapest[v] == null || e[2] < cheapest[v][2]) cheapest[v] = e;',
      '    }',
      '    for (int i = 0; i < n; i++) {',
      '      int[] e = cheapest[i];',
      '      if (e == null) continue;',
      '      int u = find(parent, e[0]);',
      '      int v = find(parent, e[1]);',
      '      if (u == v) continue;',
      '      parent[u] = v;',
      '      total += e[2];',
      '      components--;',
      '    }',
      '  }',
      '  return total;',
      '}',
      '',
      'int find(int[] parent, int x) {',
      '  while (parent[x] != x) x = parent[x];',
      '  return x;',
      '}',
    ],
    python: [
      'def boruvka(edges, n):',
      '    parent = list(range(n))',
      '    def find(x):',
      '        while parent[x] != x:',
      '            x = parent[x]',
      '        return x',
      '    total = 0',
      '    components = n',
      '    while components > 1:',
      '        cheapest = [None] * n',
      '        for u, v, w in edges:',
      '            ru, rv = find(u), find(v)',
      '            if ru == rv:',
      '                continue',
      '            if cheapest[ru] is None or w < cheapest[ru][2]:',
      '                cheapest[ru] = (u, v, w)',
      '            if cheapest[rv] is None or w < cheapest[rv][2]:',
      '                cheapest[rv] = (u, v, w)',
      '        for e in cheapest:',
      '            if e is None:',
      '                continue',
      '            u, v, w = e',
      '            ru, rv = find(u), find(v)',
      '            if ru == rv:',
      '                continue',
      '            parent[ru] = rv',
      '            total += w',
      '            components -= 1',
      '    return total',
    ],
    // PSEUDOCODE in BoruvkaVisualizer.jsx (4 lines, verbatim):
    //   1 "# Boruvka's MST: every component picks its cheapest edge"
    //   2 'each component picks its cheapest outgoing edge'
    //   3 'add it unless it is already in the MST'
    //   4 '// repeat until one component remains'
    // Lines 1 and 4 are comment-only -> 0. Line 2 -> the
    // cheapest-edge pick for a component; line 3 -> the
    // union that adds the picked edge.
    lineMapJava: [0, 12, 21, 0],
    lineMapPython: [0, 16, 26, 0],
  },
};
