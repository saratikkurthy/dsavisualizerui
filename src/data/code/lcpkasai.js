// Code listings for the Suffix Array + LCP (Kasai) module (Phase 26).
// Keys are the PSEUDOCODE subkeys in LcpKasaiVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The PSEUDOCODE is the visualizer's verbatim single array
// (4 lines — the design's step line 2 is the SA step, line 3 is a
// Kasai step, line 0 is the final step):
//   1 '# suffix array + LCP: sort the suffixes, then walk them'
//   2 'build the suffix array (sorted suffix starts)'
//   3 'Kasai: walk i = 0..n−1, compare suffix i with its rank neighbour'
//   4 '  h never decreases by more than 1 — the walk is linear'
// The demo string (PHASE26-DESIGN.md §A3) is "banana": suffix
// array [5, 3, 1, 0, 4, 2] (suffixes a, ana, anana, banana, na,
// nana); LCP array [0, 1, 3, 0, 0, 2]; longest repeated
// substring "ana" (len 3, from LCP 3 at rank 2). Kasai h values,
// in i order 0..5: i=0 rank 3 lcp 0 (h 0→0); i=1 rank 2 lcp 3
// (h 0→3); i=2 rank 5 lcp 2 (h 2→2 — the decrement after i=1);
// i=3 rank 1 lcp 1 (h 1→1); i=4 rank 4 lcp 0 (h 0→0); i=5 rank
// 0 lcp 0 (h 0→0). Trace: 1 SA step (line 2) + 6 Kasai steps
// (line 3, one per i in 0..5) + final (line 0) = 8 steps.

export const CODE = {
  lcpkasai: {
    java: [
      'int[] suffixArray(String s) {',
      '  int n = s.length();',
      '  Integer[] sa = new Integer[n];',
      '  for (int i = 0; i < n; i++) sa[i] = i;',
      '  Arrays.sort(sa, (a, b) -> s.substring(a).compareTo(s.substring(b)));',
      '  return Arrays.stream(sa).mapToInt(i -> i).toArray();',
      '}',
      '',
      'int[] kasai(String s, int[] sa) {',
      '  int n = s.length();',
      '  int[] rank = new int[n], lcp = new int[n];',
      '  for (int i = 0; i < n; i++) rank[sa[i]] = i;',
      '  int h = 0;',
      '  for (int i = 0; i < n; i++) {',
      '    int r = rank[i];',
      '    if (r == 0) { lcp[r] = 0; continue; }',
      '    int j = sa[r - 1];',
      '    while (i + h < n && j + h < n && s.charAt(i + h) == s.charAt(j + h)) h++;',
      '    lcp[r] = h;',
      '    if (h > 0) h--;',
      '  }',
      '  return lcp;',
      '}',
    ],
    python: [
      'def suffix_array(s):',
      '    return sorted(range(len(s)), key=lambda i: s[i:])',
      '',
      'def kasai(s, sa):',
      '    n = len(s)',
      '    rank = [0] * n',
      '    for i, pos in enumerate(sa):',
      '        rank[pos] = i',
      '    lcp = [0] * n',
      '    h = 0',
      '    for i in range(n):',
      '        r = rank[i]',
      '        if r == 0:',
      '            continue',
      '        j = sa[r - 1]',
      '        while i + h < n and j + h < n and s[i + h] == s[j + h]:',
      '            h += 1',
      '        lcp[r] = h',
      '        if h > 0:',
      '            h -= 1',
      '    return lcp',
    ],
    lineMapJava: [0, 5, 18, 20],
    lineMapPython: [0, 2, 16, 19],
  },
};
