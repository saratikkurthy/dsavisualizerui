// Code listings for the Dinic's Max Flow module (Phase 31) —
// BFS builds a level graph, then DFS pushes a blocking flow
// along level edges, repeating until the sink is unreachable.
// Keys are the PSEUDOCODE subkeys in DinicVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the
// code line that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE31-DESIGN.md §B) is the
// directed graph 0->1:10, 0->2:10, 1->2:2, 1->3:4, 1->4:8,
// 2->4:9, 3->5:10, 4->3:6, 4->5:10, source 0, sink 5: 2
// phases, max flow 19. Phase 1 (levels [0,1,1,2,2,3]):
// 0->1->3->5 bottleneck 4; 0->1->4->5 bottleneck 6;
// 0->2->4->5 bottleneck 4. Phase 2 (levels [0,-1,1,3,2,4]):
// 0->2->4->3->5 bottleneck 5. Final flow per edge (input
// order): [10, 9, 0, 4, 6, 9, 9, 5, 10].
//
// PSEUDOCODE is verbatim from DinicVisualizer.jsx (landed
// 2026-11-24 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'flow = 0; residual = capacities'
//   2 'while BFS builds levels from s and reaches t:'
//   3 '  DFS finds a blocking flow (level[u] + 1 edges only)'
//   4 '  push the bottleneck along each augmenting path'
//   5 '  (repeat DFS until no path is left in this level graph)'
//   6 'return flow'
// Line 1 maps to the flow initialisation (residual follows
// on line 3); line 5 maps back to the DFS call, which repeats
// until no path is left; line 2 is the BFS-visit step line
// and line 4 the augmentation step line, per the design.

export const CODE = {
  dinic: {
    java: [
      'int dinic(List<Edge> edges, int n, int s, int t) {',
      '  int flow = 0;',
      '  int[] residual = capacities(edges);',
      '  int[] level = new int[n];',
      '  while (bfsLevel(edges, residual, level, s, t)) {',
      '    int pushed;',
      '    while ((pushed = dfs(edges, residual, level, s, t, Integer.MAX_VALUE)) > 0) {',
      '      flow += pushed;',
      '    }',
      '  }',
      '  return flow;',
      '}',
    ],
    python: [
      'def dinic(edges, n, s, t):',
      '    flow = 0',
      '    residual = capacities(edges)',
      '    level = [0] * n',
      '    while bfs_level(edges, residual, level, s, t):',
      '        while True:',
      '            pushed = dfs(edges, residual, level, s, t, float(\'inf\'))',
      '            if pushed == 0:',
      '                break',
      '            flow += pushed',
      '    return flow',
    ],
    lineMapJava: [2, 5, 7, 8, 7, 11],
    lineMapPython: [2, 5, 7, 10, 7, 11],
  },
};
