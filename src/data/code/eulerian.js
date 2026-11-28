// Code listings for the Eulerian Path module (Phase
// 32) — Hierholzer's algorithm: walk along unused
// edges, and when stuck pop the vertex onto the
// circuit, splicing detours in on the way back. Keys
// are the PSEUDOCODE subkeys in EulerianVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1
// to the code line that performs that action (1-based),
// or 0 for a comment-only line. The demo
// (PHASE32-DESIGN.md §A4) is the undirected graph
// 0-1, 1-2, 2-0, 2-3, 3-4, 4-2: degrees 2,2,4,2,2,
// circuit [0,1,2,3,4,2,0] in 8 steps.
//
// PSEUDOCODE is verbatim from EulerianVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'Hierholzer: walk unused edges, backtrack when stuck'
//   2 'check degrees: 0 or 2 odd-degree nodes'
//   3 'traverse an unused edge; push the next node'
//   4 'when stuck, pop the node into the circuit'
//   5 'reverse the popped nodes for the trail'
//
export const CODE = {
  eulerian: {
    java: [
      'List<Integer> eulerian(List<int[]> edges, int n) {',
      '  List<List<int[]>> adj = buildAdj(edges, n);',
      '  int[] degree = degrees(edges, n);',
      '  int start = startVertex(degree);',
      '  Deque<Integer> stack = new ArrayDeque<>();',
      '  List<Integer> circuit = new ArrayList<>();',
      '  stack.push(start);',
      '  while (!stack.isEmpty()) {',
      '    int u = stack.peek();',
      '    int[] e = nextUnused(adj, u);',
      '    if (e == null) {',
      '      circuit.add(stack.pop());',
      '    } else {',
      '      markUsed(e);',
      '      stack.push(e[0]);',
      '    }',
      '  }',
      '  Collections.reverse(circuit);',
      '  return circuit;',
      '}',
    ],
    python: [
      'def eulerian(edges, n):',
      '    adj = build_adj(edges, n)',
      '    degree = degrees(edges, n)',
      '    start = start_vertex(degree)',
      '    stack = [start]',
      '    circuit = []',
      '    while stack:',
      '        u = stack[-1]',
      '        e = next_unused(adj, u)',
      '        if e is None:',
      '            circuit.append(stack.pop())',
      '        else:',
      '            mark_used(e)',
      '            stack.append(e[0])',
      '    return circuit[::-1]',
    ],
    lineMapJava: [1, 3, 15, 12, 18],
    lineMapPython: [1, 3, 14, 11, 15],
  },
};
