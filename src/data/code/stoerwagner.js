// Code listings for the Stoer-Wagner Min Cut module
// (Phase 31) — the global minimum cut without fixing a source
// and sink: grow a set A by repeatedly adding the most tightly
// connected vertex, take the cut of the last vertex added as a
// candidate, merge it into the previous vertex, and repeat;
// the minimum over all phases is the min cut. Keys are the
// PSEUDOCODE subkeys in StoerWagnerVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the
// code line that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE31-DESIGN.md §B) is the
// undirected graph 0-1:3, 0-2:2, 1-2:4, 1-3:2, 2-3:3:
// Phase 1: A grows 0, 1, 2, 3, cut 5; Phase 2 (merge {2,3}):
// A grows 0, 1, {2,3}, cut 8; Phase 3 (merge {1,2,3}): A
// grows 0, {1,2,3}, cut 5. Min cut 5, best partition
// {3} | {0,1,2}. Ties in the tightest-vertex pick go to the
// smallest node id (the strict > in the argmax scan).
//
// PSEUDOCODE is verbatim from StoerWagnerVisualizer.jsx
// (landed 2026-11-24 — the provisional 4-line draft from the
// design pins was replaced once the file landed):
//   1 'Stoer-Wagner: A = {start}; best cut = ∞'
//   2 'repeat while more than one vertex remains'
//   3 'add to A the vertex with the largest weight to A'
//   4 'the last vertex defines a cut; merge the last two'
//   5 '// the smallest cut over all phases is the answer'
// Line 1 maps to the best-cut initialisation (minCut =
// MAX_VALUE / inf); line 2 to the phase loop; line 3 to the
// add itself (inA[v] = true); line 4 to the min-cut update
// (the merge follows it). Line 5 is a comment-only pseudo
// line, so it maps to 0. The build step is line 1, the
// vertex-add steps line 3, the phase-cut steps line 4, per
// the design.

export const CODE = {
  stoerwagner: {
    java: [
      'int stoerWagner(int[][] w, int n) {',
      '  boolean[] merged = new boolean[n];',
      '  int minCut = Integer.MAX_VALUE;',
      '  for (int phase = 0; phase < n - 1; phase++) {',
      '    boolean[] inA = new boolean[n];',
      '    int[] weight = new int[n];',
      '    int prev = -1;',
      '    int last = -1;',
      '    for (int i = 0; i < n - phase; i++) {',
      '      int v = -1;',
      '      for (int u = 0; u < n; u++) {',
      '        if (!merged[u] && !inA[u] && (v < 0 || weight[u] > weight[v])) v = u;',
      '      }',
      '      inA[v] = true;',
      '      if (i == n - phase - 1) {',
      '        minCut = Math.min(minCut, weight[v]);',
      '        for (int u = 0; u < n; u++) w[prev][u] += w[v][u];',
      '        for (int u = 0; u < n; u++) w[u][prev] += w[u][v];',
      '        merged[v] = true;',
      '      } else {',
      '        for (int u = 0; u < n; u++) {',
      '          if (!merged[u] && !inA[u]) weight[u] += w[v][u];',
      '        }',
      '      }',
      '      prev = last;',
      '      last = v;',
      '    }',
      '  }',
      '  return minCut;',
      '}',
    ],
    python: [
      'def stoer_wagner(w, n):',
      '    merged = [False] * n',
      '    min_cut = float(\'inf\')',
      '    for phase in range(n - 1):',
      '        in_a = [False] * n',
      '        weight = [0] * n',
      '        prev = -1',
      '        last = -1',
      '        for i in range(n - phase):',
      '            v = -1',
      '            for u in range(n):',
      '                if not merged[u] and not in_a[u] and (v < 0 or weight[u] > weight[v]):',
      '                    v = u',
      '            in_a[v] = True',
      '            if i == n - phase - 1:',
      '                min_cut = min(min_cut, weight[v])',
      '                for u in range(n):',
      '                    w[prev][u] += w[v][u]',
      '                for u in range(n):',
      '                    w[u][prev] += w[u][v]',
      '                merged[v] = True',
      '            else:',
      '                for u in range(n):',
      '                    if not merged[u] and not in_a[u]:',
      '                        weight[u] += w[v][u]',
      '            prev, last = last, v',
      '    return min_cut',
    ],
    lineMapJava: [3, 4, 14, 16, 0],
    lineMapPython: [3, 4, 14, 16, 0],
  },
};
