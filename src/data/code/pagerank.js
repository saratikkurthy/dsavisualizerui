// Code listings for the PageRank module (Phase 24).
// The subkey is the module key 'pagerank'. The pseudocode
// lines below are verbatim from PageRankVisualizer.jsx's
// PSEUDOCODE (the design carries the algorithm as trace steps
// rather than a verbatim block, so the visualizer's own lines
// are the source of truth). lineMap[i] maps pseudocode line
// i+1 to the code line that performs that action (1-based), or
// 0 for a comment-only line. Variant: power iteration with
// damping d = 0.85, fixed; a dangling page (no out-links)
// teleports its rank uniformly to every page, so the ranks
// always sum to 1.
//
//   1 '# start uniform, then iterate'
//   2 'r = (1-d)/N + d × (link share + dangling/N)  # one iteration'
//   3 'repeat 10 times; rank by final r'

export const CODE = {
  pagerank: {
    java: [
      'double[] pageRank(List<List<Integer>> links, int n, int iters, double d) {',
      '  double[] rank = new double[n];',
      '  Arrays.fill(rank, 1.0 / n);',
      '  for (int it = 0; it < iters; it++) {',
      '    double[] next = new double[n];',
      '    Arrays.fill(next, (1 - d) / n);',
      '    for (int u = 0; u < n; u++) {',
      '      if (links.get(u).isEmpty()) {',
      '        for (int v = 0; v < n; v++) next[v] += d * rank[u] / n;',
      '      } else {',
      '        for (int v : links.get(u)) next[v] += d * rank[u] / links.get(u).size();',
      '      }',
      '    }',
      '    rank = next;',
      '  }',
      '  return rank;',
      '}',
    ],
    python: [
      'def page_rank(links, n, iters=10, d=0.85):',
      '    rank = [1.0 / n] * n',
      '    for _ in range(iters):',
      '        nxt = [(1 - d) / n] * n',
      '        for u in range(n):',
      '            if not links[u]:',
      '                for v in range(n):',
      '                    nxt[v] += d * rank[u] / n',
      '            else:',
      '                for v in links[u]:',
      "                    nxt[v] += d * rank[u] / len(links[u])",
      '        rank = nxt',
      '    return rank',
    ],
    lineMapJava: [1, 11, 16],
    lineMapPython: [1, 11, 13],
  },
};
