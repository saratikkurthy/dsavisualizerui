// Code listings for the Min-Cost Max-Flow module (Phase 25).
// Keys are the PSEUDOCODE subkeys in MinCostFlowVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The PSEUDOCODE is the visualizer's verbatim single array
// (3 lines — the design's augment steps are line 2, which is the
// SPFA call; the push itself is line 3):
//   1 'flow = 0, cost = 0; residual = capacities'
//   2 'SPFA: shortest s→t path in residual (negative reverse costs)'
//   3 'push bottleneck; cost += bottleneck × path cost'
// The demo (PHASE25-DESIGN.md §A5): s=0, a=1, b=2, t=3; edges
// 0->1 cap 2 cost 1, 0->2 cap 2 cost 3, 1->3 cap 2 cost 1,
// 2->3 cap 2 cost 1, 1->2 cap 1 cost 1. Successive shortest
// paths: augment 0->1->3 (bottleneck 2, cost 4), then 0->2->3
// (bottleneck 2, cost 12). Max flow 4, min cost 12 — the 1->2
// shortcut is never used (3 a unit beats 2 via 0->1->3).

export const CODE = {
  mincostflow: {
    java: [
      'int minCostMaxFlow(int s, int t, int maxFlow) {',
      '  int flow = 0, cost = 0;',
      '  int[][] cap = capacities; // residual; reverse edges start at 0',
      '  while (flow < maxFlow) {',
      '    int[] dist = spfa(s, t, cap); // shortest path, negative reverse costs',
      '    if (dist[t] == INF) break;',
      '    int add = bottleneck(s, t, cap, parent);',
      '    augment(s, t, add, cap, parent);',
      '    flow += add;',
      '    cost += add * dist[t];',
      '  }',
      '  return cost;',
      '}',
    ],
    python: [
      'def min_cost_max_flow(s, t, max_flow):',
      '    flow = 0',
      '    cost = 0',
      '    cap = [row[:] for row in capacities]  # residual',
      '    while flow < max_flow:',
      '        dist = spfa(s, t, cap)  # negative reverse costs',
      '        if dist[t] == INF:',
      '            break',
      '        add = bottleneck(s, t, cap, parent)',
      '        augment(s, t, add, cap, parent)',
      '        flow += add',
      '        cost += add * dist[t]',
      '    return cost',
    ],
    lineMapJava: [2, 5, 8],
    lineMapPython: [2, 6, 10],
  },
};
