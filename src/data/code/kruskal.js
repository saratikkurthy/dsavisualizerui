// Code listings for the Kruskal's MST module (Phase 29) —
// cheapest edge first, skip any edge that forms a cycle
// (union-find). Keys are the PSEUDOCODE subkeys in
// KruskalVisualizer.jsx. lineMapJava / lineMapPython map
// pseudocode line i+1 to the code line that performs that action
// (1-based), or 0 for a comment-only line. The demo
// (PHASE29-DESIGN.md §A) is the graph
// 0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3:
// MST edges [[1,2],[0,2],[3,4],[4,5],[1,3]], total 13; the
// loop stops after 5 edges, so 3-5, 2-3 and 2-4 are never
// considered. Trace: 13 steps (6 consider+act pairs + 1 final).

export const CODE = {
  kruskal: {
    java: [
      'int kruskal(int[][] edges, int n) {',
      '  Arrays.sort(edges, (a, b) -> a[2] - b[2]);',
      '  int[] parent = new int[n];',
      '  for (int i = 0; i < n; i++) parent[i] = i;',
      '  int total = 0;',
      '  int added = 0;',
      '  for (int[] e : edges) {',
      '    int u = find(parent, e[0]);',
      '    int v = find(parent, e[1]);',
      '    if (u != v) {',
      '      parent[u] = v;',
      '      total += e[2];',
      '      added++;',
      '      if (added == n - 1) break;',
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
      'def kruskal(edges, n):',
      '    parent = list(range(n))',
      '    def find(x):',
      '        while parent[x] != x:',
      '            x = parent[x]',
      '        return x',
      '    total = 0',
      '    added = 0',
      '    for u, v, w in sorted(edges, key=lambda e: e[2]):',
      '        ru, rv = find(u), find(v)',
      '        if ru != rv:',
      '            parent[ru] = rv',
      '            total += w',
      '            added += 1',
      '            if added == n - 1:',
      '                break',
      '    return total',
    ],
    // PSEUDOCODE in KruskalVisualizer.jsx (4 lines, verbatim):
    //   1 "# Kruskal's MST: cheapest edge first, skip cycles"
    //   2 'consider the next cheapest edge'
    //   3 'add it unless it forms a cycle'
    //   4 '// stop when the MST has n - 1 edges'
    // Lines 1 and 4 are comment-only -> 0. Line 2 -> the
    // edge loop (edges are pre-sorted, so the next edge is
    // the next cheapest); line 3 -> the union.
    lineMapJava: [0, 7, 11, 0],
    lineMapPython: [0, 9, 12, 0],
  },
};
