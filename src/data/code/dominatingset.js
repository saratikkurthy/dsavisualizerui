// Code listings for the Dominating Set module (Phase
// 34) — greedy set cover: repeatedly pick the vertex
// covering the most still-uncovered vertices (itself +
// neighbours), ties by lowest id. Keys are the
// PSEUDOCODE subkeys in DominatingSetVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1
// to the code line that performs that action (1-based),
// or 0 for a comment-only line. The demo
// (PHASE34-DESIGN.md §A4) is the 7-vertex path: picks
// 1, 4, 5; covered [0,1,2] → [0..5] → [0..6]; 5 steps.
//
// PSEUDOCODE is verbatim from DominatingSetVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'dominating set: every vertex is picked or next to a picked vertex'
//   2 'build: nothing covered yet'
//   3 'pick: take the vertex covering the most still-uncovered vertices'
//
export const CODE = {
  dominatingset: {
    java: [
      'List<Integer> dominatingSet(List<Set<Integer>> g, int n) {',
      '  boolean[] covered = new boolean[n];',
      '  List<Integer> picks = new ArrayList<>();',
      '  int left = n;',
      '  while (left > 0) {',
      '    int best = -1, bestGain = -1;',
      '    for (int v = 0; v < n; v++) {',
      '      int gain = 0;',
      '      if (!covered[v]) gain++;',
      '      for (int w : g.get(v)) if (!covered[w]) gain++;',
      '      if (gain > bestGain) { bestGain = gain; best = v; }',
      '    }',
      '    picks.add(best);',
      '    if (!covered[best]) { covered[best] = true; left--; }',
      '    for (int w : g.get(best)) if (!covered[w]) { covered[w] = true; left--; }',
      '  }',
      '  return picks;',
      '}',
    ],
    python: [
      'def dominating_set(g, n):',
      '    covered = set()',
      '    picks = []',
      '    while len(covered) < n:',
      '        best, best_gain = -1, -1',
      '        for v in range(n):',
      '            gain = len((g[v] | {v}) - covered)',
      '            if gain > best_gain:',
      '                best, best_gain = v, gain',
      '        picks.append(best)',
      '        covered |= g[best] | {best}',
      '    return picks',
    ],
    lineMapJava: [1, 2, 13],
    lineMapPython: [1, 2, 10],
  },
};
