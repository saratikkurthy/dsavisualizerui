// Code listings for the Hamiltonian Cycle module
// (Phase 34) — backtracking search from vertex 0,
// neighbours ascending; a full path whose last vertex
// has an edge back to 0 is a cycle. Keys are the
// PSEUDOCODE subkeys in HamiltonianVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1
// to the code line that performs that action (1-based),
// or 0 for a comment-only line. The demo
// (PHASE34-DESIGN.md §A2) is edges (0,1),(0,2),(1,3),
// (2,3),(3,4),(1,4): cycle [0,1,4,3,2,0], 3
// backtracks, 13 steps.
//
// PSEUDOCODE is verbatim from HamiltonianVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'Hamiltonian cycle: backtracking search from vertex 0'
//   2 'build: start the path at vertex 0'
//   3 'place: extend the path to the smallest unvisited neighbour'
//   4 'backtrack: no neighbour works — remove the last vertex and retry'
//
export const CODE = {
  hamiltonian: {
    java: [
      'boolean hamiltonianCycle(List<List<Integer>> g, int n) {',
      '  List<Integer> path = new ArrayList<>(List.of(0));',
      '  boolean[] used = new boolean[n];',
      '  used[0] = true;',
      '  return dfs(g, n, path, used);',
      '}',
      'boolean dfs(List<List<Integer>> g, int n, List<Integer> path, boolean[] used) {',
      '  if (path.size() == n) return g.get(path.get(n - 1)).contains(0);',
      '  for (int w : g.get(path.get(path.size() - 1))) {',
      '    if (!used[w]) {',
      '      path.add(w); used[w] = true;',
      '      if (dfs(g, n, path, used)) return true;',
      '      path.remove(path.size() - 1); used[w] = false;',
      '    }',
      '  }',
      '  return false;',
      '}',
    ],
    python: [
      'def hamiltonian_cycle(g, n):',
      '    path = [0]',
      '    used = {0}',
      '    def dfs():',
      '        if len(path) == n:',
      '            return 0 in g[path[-1]]',
      '        for w in g[path[-1]]:',
      '            if w not in used:',
      '                path.append(w); used.add(w)',
      '                if dfs(): return True',
      '                path.pop(); used.remove(w)',
      '        return False',
      '    return path + [0] if dfs() else []',
    ],
    lineMapJava: [1, 2, 11, 13],
    lineMapPython: [1, 2, 9, 11],
  },
};
