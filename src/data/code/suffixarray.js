// Code listings for the Suffix Array module (Phase 20).
// The subkey is the module key 'suffixarray' —
// SuffixArrayVisualizer has a single pseudocode block.
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// The suffix array lists every suffix and sorts them
// alphabetically; LCP is the shared prefix of two neighbouring
// suffixes, matching the traced backend.

export const CODE = {
  suffixarray: {
    java: [
      'int[] suffixArray(String w) {',
      '  Integer[] sa = new Integer[w.length()];',
      '  for (int i = 0; i < w.length(); i++) sa[i] = i;',
      '  Arrays.sort(sa, (a, b) -> w.substring(a).compareTo(w.substring(b)));',
      '  return Arrays.stream(sa).mapToInt(Integer::intValue).toArray();',
      '}',
      '',
      'int lcp(String w, int a, int b) {',
      '  int n = 0;',
      '  while (a + n < w.length() && b + n < w.length() && w.charAt(a + n) == w.charAt(b + n)) n++;',
      '  return n;',
      '}',
    ],
    python: [
      'def suffix_array(w):',
      '    sa = list(range(len(w)))',
      '    sa.sort(key=lambda i: w[i:])',
      '    return sa',
      '',
      'def lcp(w, a, b):',
      '    n = 0',
      '    while a + n < len(w) and b + n < len(w) and w[a + n] == w[b + n]: n += 1',
      '    return n',
    ],
    lineMapJava: [1, 3, 4, 10],
    lineMapPython: [1, 2, 3, 8],
  },
};
