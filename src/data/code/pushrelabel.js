// Code listings for the Push-Relabel Max Flow module
// (Phase 32) — flow pools as excess at intermediate
// nodes and is pushed downhill by height labels instead
// of along augmenting paths. Keys are the PSEUDOCODE
// subkeys in PushRelabelVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code line
// that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE32-DESIGN.md §A1) is
// the Dinic network 0->1:10, 0->2:10, 1->2:2, 1->3:4,
// 1->4:8, 2->4:9, 3->5:10, 4->3:6, 4->5:10, source 0,
// sink 5: max flow 19 in 22 steps (12 pushes, 8
// relabels); final flow [10,9,0,4,6,9,9,5,10], final
// heights [6,3,7,1,2,0].
//
// PSEUDOCODE is verbatim from PushRelabelVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'height[source] = n; all other heights 0'
//   2 'saturate every source edge (preflow)'
//   3 'push: send flow downhill where h[u] = h[v] + 1'
//   4 'relabel: h[u] = 1 + min height of residual neighbours'
//   5 'discharge active nodes until no excess remains'
//
export const CODE = {
  pushrelabel: {
    java: [
      'int pushRelabel(List<Edge> edges, int n, int s, int t) {',
      '  int[] h = new int[n];',
      '  int[] excess = new int[n];',
      '  int[] flow = new int[edges.size()];',
      '  h[s] = n;',
      '  for (int i = 0; i < edges.size(); i++) {',
      '    Edge e = edges.get(i);',
      '    if (e.from == s) { flow[i] = e.cap; excess[e.to] += e.cap; }',
      '  }',
      '  Queue<Integer> queue = new ArrayDeque<>();',
      '  for (int v = 0; v < n; v++)',
      '    if (v != s && v != t && excess[v] > 0) queue.add(v);',
      '  while (!queue.isEmpty()) {',
      '    int u = queue.poll();',
      '    while (excess[u] > 0) {',
      '      int pushed = tryPush(edges, flow, h, excess, u);',
      '      if (pushed == 0) h[u] = 1 + minResidualHeight(edges, flow, h, u);',
      '      else enqueueNewExcess(queue, excess, s, t);',
      '    }',
      '  }',
      '  return excess[t];',
      '}',
    ],
    python: [
      'def push_relabel(edges, n, s, t):',
      '    h = [0] * n',
      '    excess = [0] * n',
      '    flow = [0] * len(edges)',
      '    h[s] = n',
      '    for i, (u, v, cap) in enumerate(edges):',
      '        if u == s:',
      '            flow[i] = cap',
      '            excess[v] += cap',
      '    queue = deque(v for v in range(n) if v != s and v != t and excess[v] > 0)',
      '    while queue:',
      '        u = queue.popleft()',
      '        while excess[u] > 0:',
      '            pushed = try_push(edges, flow, h, excess, u)',
      '            if pushed == 0:',
      '                h[u] = 1 + min_residual_height(edges, flow, h, u)',
      '            else:',
      '                enqueue_new_excess(queue, excess, s, t)',
      '    return excess[t]',
    ],
    lineMapJava: [5, 8, 16, 17, 13],
    lineMapPython: [5, 8, 14, 16, 11],
  },
};
