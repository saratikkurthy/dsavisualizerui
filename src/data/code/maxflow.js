// Code listings for the Max Flow module (Phase 20).
// The subkey is the module key 'maxflow' — the pseudocode is the
// verbatim block from PHASE20-DESIGN.md §A1 (the algorithms agent
// builds MaxFlowVisualizer in parallel; this file does not wait
// for it). lineMap[i] maps pseudocode line i+1 to the code line
// that performs that action (1-based), or 0 for a comment-only
// line. Edmonds-Karp: BFS finds the shortest augmenting path in
// the residual graph; the bottleneck is the minimum residual on
// the path; forward residual drops, reverse residual grows.

export const CODE = {
  maxflow: {
    java: [
      'int maxFlow(List<Edge> edges, int s, int t) {',
      '  int flow = 0;',
      '  int[] residual = capacities(edges);',
      '  int[] parent;',
      '  while ((parent = bfs(edges, residual, s, t)) != null) {',
      '    int bottleneck = Integer.MAX_VALUE;',
      '    for (int v = t; v != s; v = parent[v])',
      '      bottleneck = Math.min(bottleneck, residualOf(edges, residual, parent[v], v));',
      '    for (int v = t; v != s; v = parent[v])',
      '      addFlow(edges, residual, parent[v], v, bottleneck);',
      '    flow += bottleneck;',
      '  }',
      '  return flow;',
      '}',
    ],
    python: [
      'def max_flow(edges, s, t):',
      '    flow = 0',
      '    residual = capacities(edges)',
      '    while True:',
      '        parent = bfs(edges, residual, s, t)',
      '        if parent is None: break',
      '        bottleneck = float("inf")',
      '        v = t',
      '        while v != s:',
      '            bottleneck = min(bottleneck, residual_of(edges, residual, parent[v], v))',
      '            v = parent[v]',
      '        v = t',
      '        while v != s:',
      '            add_flow(edges, residual, parent[v], v, bottleneck)',
      '            v = parent[v]',
      '        flow += bottleneck',
      '    return flow',
    ],
    lineMapJava: [2, 5, 8, 9, 10, 13],
    lineMapPython: [2, 5, 10, 13, 14, 17],
  },
};
