// Code listings for the Tree Diameter module (Phase
// 32) — two BFS passes: the farthest node from the
// root is one diameter endpoint; the farthest node
// from it gives the diameter and, via BFS parents,
// the path. Keys are the PSEUDOCODE subkeys in
// DiameterVisualizer.jsx. lineMapJava / lineMapPython
// map pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE32-DESIGN.md §C2)
// is the tree (0,1),(0,2),(1,3),(1,4),(2,5),(2,6),
// (4,7): diameter 5 along [7,4,1,0,2,5], in 18 steps.
//
// PSEUDOCODE is verbatim from DiameterVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'diameter: BFS from the root to the farthest node A, then BFS from A \u2014 the farthest distance is the diameter'
//   2 'build the tree (root 0)'
//   3 'visit: dequeue the node, record its distance from the phase source'
//
export const CODE = {
  diameter: {
    java: [
      'int diameter(List<int[]> edges, int n) {',
      '  List<List<Integer>> adj = buildAdj(edges, n);',
      '  int a = farthest(adj, 0, null)[0];',
      '  int[] parent = new int[n];',
      '  int[] far = farthest(adj, a, parent);',
      '  int b = far[0], dist = far[1];',
      '  List<Integer> path = new ArrayList<>();',
      '  for (int x = b; x != -1; x = parent[x]) path.add(x);',
      '  Collections.reverse(path);',
      '  return dist;',
      '}',
    ],
    python: [
      'def diameter(edges, n):',
      '    adj = build_adj(edges, n)',
      '    a = farthest(adj, 0)[0]',
      '    b, dist, parent = farthest(adj, a)',
      '    path = []',
      '    x = b',
      '    while x != -1:',
      '        path.append(x)',
      '        x = parent[x]',
      '    path.reverse()',
      '    return dist',
    ],
    lineMapJava: [1, 2, 3],
    lineMapPython: [1, 2, 3],
  },
};
