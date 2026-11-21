// Code listings for the Mo's Algorithm module (Phase 26).
// Keys are the PSEUDOCODE subkeys in MosVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The PSEUDOCODE is the visualizer's verbatim single array
// (2 lines — the design's step line 1 is the sort step, line 2 a
// move step, line 0 the final step):
//   1 'sort queries by block of l (odd blocks: r descending)'
//   2 'slide the window: add/remove at either end; keep a frequency map'
// The demo array (PHASE26-DESIGN.md §A5) is [1, 2, 1, 3, 2, 1,
// 4, 2], distinct-count queries in INPUT order: [(4,7), (0,3),
// (1,6), (2,5)] (deliberately unsorted so the sort does visible
// work). Block size 3. Sorted order (odd-even: even blocks r
// ascending, odd blocks r descending): [1, 3, 2, 0] — i.e.
// (0,3), (2,5), (1,6), (4,7). Answers in input order:
// [3, 3, 4, 3] (brute force confirms). Total moves 14 (each move
// is one add or remove at either end). Trace: 1 sort step (line
// 1) + 14 move steps (line 2, one per add/remove) + final (line
// 0) = 16 steps.

export const CODE = {
  mos: {
    java: [
      'int[] a, freq, ans; int distinct = 0;',
      '',
      'void add(int i) { if (freq[a[i]]++ == 0) distinct++; }',
      'void remove(int i) { if (--freq[a[i]] == 0) distinct--; }',
      '',
      'int[] solve(int[] values, int[][] queries) {',
      '  a = values;',
      '  int block = (int) Math.sqrt(a.length);',
      '  Arrays.sort(queries, (x, y) -> {',
      '    int bx = x[0] / block, by = y[0] / block;',
      '    if (bx != by) return bx - by;',
      '    return (bx % 2 == 0) ? x[1] - y[1] : y[1] - x[1];',
      '  });',
      '  ans = new int[queries.length];',
      '  int l = 0, r = -1;',
      '  for (int[] q : queries) {',
      '    while (l > q[0]) add(--l);',
      '    while (r < q[1]) add(++r);',
      '    while (l < q[0]) remove(l++);',
      '    while (r > q[1]) remove(r--);',
      '    ans[q[2]] = distinct;',
      '  }',
      '  return ans;',
      '}',
    ],
    python: [
      'freq = {}',
      'distinct = [0]',
      'def add(a, i):',
      '    freq[a[i]] = freq.get(a[i], 0) + 1',
      '    if freq[a[i]] == 1:',
      '        distinct[0] += 1',
      'def remove(a, i):',
      '    freq[a[i]] -= 1',
      '    if freq[a[i]] == 0:',
      '        distinct[0] -= 1',
      'def solve(a, queries):',
      '    block = int(len(a) ** 0.5)',
      '    order = sorted(range(len(queries)), key=lambda k: (queries[k][0] // block, queries[k][1] if (queries[k][0] // block) % 2 == 0 else -queries[k][1]))',
      '    ans = [0] * len(queries)',
      '    l, r = 0, -1',
      '    for k in order:',
      '        ql, qr = queries[k]',
      '        while l > ql:',
      '            l -= 1',
      '            add(a, l)',
      '        while r < qr:',
      '            r += 1',
      '            add(a, r)',
      '        while l < ql:',
      '            remove(a, l)',
      '            l += 1',
      '        while r > qr:',
      '            remove(a, r)',
      '            r -= 1',
      '        ans[k] = distinct[0]',
      '    return ans',
    ],
    lineMapJava: [9, 17],
    lineMapPython: [13, 18],
  },
};
