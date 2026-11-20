// Code listings for the SCC module (Phase 20).
// The subkey is the module key 'scc' — SccVisualizer has a single
// pseudocode block (an array, not a map).
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// Kosaraju's algorithm, matching the traced backend: DFS pass 1
// records finish times, every edge is reversed, DFS pass 2 runs
// in reverse finish order and each tree is one SCC.

export const CODE = {
  scc: {
    java: [
      'List<List<Integer>> kosaraju(List<List<Integer>> adj) {',
      '  boolean[] seen = new boolean[n];',
      '  List<Integer> finish = new ArrayList<>();',
      '  for (int v = 0; v < n; v++) if (!seen[v]) dfs1(v, adj, seen, finish);',
      '  List<List<Integer>> rev = reverse(adj);',
      '  Arrays.fill(seen, false);',
      '  List<List<Integer>> sccs = new ArrayList<>();',
      '  for (int i = finish.size() - 1; i >= 0; i--) {',
      '    int v = finish.get(i);',
      '    if (!seen[v]) { List<Integer> comp = new ArrayList<>(); dfs2(v, rev, seen, comp); sccs.add(comp); }',
      '  }',
      '  return sccs;',
      '}',
    ],
    python: [
      'def kosaraju(adj):',
      '    seen, finish = [False] * n, []',
      '    for v in range(n):',
      '        if not seen[v]: dfs1(v, adj, seen, finish)',
      '    rev = reverse(adj)',
      '    seen = [False] * n',
      '    sccs = []',
      '    for v in reversed(finish):',
      '        if not seen[v]:',
      '            comp = []',
      '            dfs2(v, rev, seen, comp)',
      '            sccs.append(comp)',
      '    return sccs',
    ],
    lineMapJava: [1, 4, 5, 10],
    lineMapPython: [1, 4, 5, 11],
  },
};
