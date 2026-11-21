// Code listings for the Sparse Table RMQ module (Phase 26).
// Keys are the PSEUDOCODE subkeys in SparseTableVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The PSEUDOCODE is the visualizer's verbatim single array
// (2 lines — the design's step line 1 is a build step, line 2 a
// query step, line 0 the final step):
//   1 'build: st[0] = the array; st[k][i] = min(st[k−1][i], st[k−1][i + 2^(k−1)])'
//   2 'query(l, r): k = ⌊log2(len)⌋; min(st[k][l], st[k][r − 2^k + 1])'
// The demo array (PHASE26-DESIGN.md §A6) is [3, 1, 4, 1, 5, 9,
// 2, 6] (same as §A4, for the comparison). st[k][i] = min over
// [i, i+2^k): st[0] = [3, 1, 4, 1, 5, 9, 2, 6]; st[1] = [1, 1,
// 1, 1, 5, 2, 2]; st[2] = [1, 1, 1, 1, 2]; st[3] = [1]. Demo
// query [2, 6] (len 5, k=2): intervals [2, 5] and [3, 6] → min
// 1. Second demo query [0, 7] (len 8, k=3): the two intervals
// coincide ([0, 7] and [0, 7]) → min 1 — the edge case where the
// overlap is total. Trace: 4 build steps (line 1, one per k =
// 0..3) + 2 query steps per query (line 2, one per interval) × 2
// queries + final (line 0) = 9 steps.

export const CODE = {
  sparsetable: {
    java: [
      'int[][] st;',
      '',
      'int[][] build(int[] a) {',
      '  int n = a.length;',
      '  int K = 32 - Integer.numberOfLeadingZeros(n);',
      '  st = new int[K][n];',
      '  for (int i = 0; i < n; i++) st[0][i] = a[i];',
      '  for (int k = 1; k < K; k++)',
      '    for (int i = 0; i + (1 << k) <= n; i++)',
      '      st[k][i] = Math.min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);',
      '  return st;',
      '}',
      '',
      'int query(int l, int r) {',
      '  int len = r - l + 1;',
      '  int k = 31 - Integer.numberOfLeadingZeros(len);',
      '  return Math.min(st[k][l], st[k][r - (1 << k) + 1]);',
      '}',
    ],
    python: [
      'st = []',
      'def build(a):',
      '    global st',
      '    n = len(a)',
      '    K = n.bit_length()',
      '    st = [list(a)]',
      '    for k in range(1, K):',
      '        prev = st[k - 1]',
      '        step = 1 << (k - 1)',
      '        st.append([min(prev[i], prev[i + step]) for i in range(n - (1 << k) + 1)])',
      '    return st',
      'def query(l, r):',
      '    length = r - l + 1',
      '    k = length.bit_length() - 1',
      '    return min(st[k][l], st[k][r - (1 << k) + 1])',
    ],
    lineMapJava: [10, 17],
    lineMapPython: [10, 15],
  },
};
