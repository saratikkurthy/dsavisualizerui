// Code listings for the Segment Tree module (Phase 20).
// Keys are the PSEUDOCODE subkeys in SegmentTreeVisualizer.jsx.
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// The segment tree is the iterative 2n array form from the
// pseudocode; the Fenwick tree is 1-based (BIT[0] unused),
// matching the traced backend.

export const CODE = {
  build: {
    java: [
      'int[] build(int[] values) {',
      '  int n = values.length;',
      '  int[] tree = new int[2 * n];',
      '  for (int i = 0; i < n; i++) tree[n + i] = values[i];',
      '  for (int i = n - 1; i >= 1; i--) tree[i] = tree[2 * i] + tree[2 * i + 1];',
      '  return tree;',
      '}',
    ],
    python: [
      'def build(values):',
      '    n = len(values)',
      '    tree = [0] * (2 * n)',
      '    for i, v in enumerate(values): tree[n + i] = v',
      '    for i in range(n - 1, 0, -1): tree[i] = tree[2 * i] + tree[2 * i + 1]',
      '    return tree',
    ],
    lineMap: [1, 4, 5, 5, 0],
  },
  query: {
    java: [
      'int rangeSum(int l, int r) {',
      '  l += n; r += n;',
      '  int sum = 0;',
      '  while (l <= r) {',
      '    if (l % 2 == 1) { sum += tree[l]; l++; }',
      '    if (r % 2 == 0) { sum += tree[r]; r--; }',
      '    l /= 2; r /= 2;',
      '  }',
      '  return sum;',
      '}',
    ],
    python: [
      'def range_sum(l, r):',
      '    l, r, sum_v = l + n, r + n, 0',
      '    while l <= r:',
      '        if l % 2 == 1: sum_v += tree[l]; l += 1',
      '        if r % 2 == 0: sum_v += tree[r]; r -= 1',
      '        l //= 2; r //= 2',
      '    return sum_v',
    ],
    lineMapJava: [1, 2, 4, 5, 6, 7],
    lineMapPython: [1, 2, 3, 4, 5, 6],
  },
  update: {
    java: [
      'void update(int pos, int value) {',
      '  int i = pos + n;',
      '  tree[i] = value;',
      '  for (i /= 2; i >= 1; i /= 2) tree[i] = tree[2 * i] + tree[2 * i + 1];',
      '}',
    ],
    python: [
      'def update(pos, value):',
      '    i = pos + n',
      '    tree[i] = value',
      '    i //= 2',
      '    while i >= 1:',
      '        tree[i] = tree[2 * i] + tree[2 * i + 1]',
      '        i //= 2',
    ],
    lineMapJava: [1, 2, 4, 4, 0],
    lineMapPython: [1, 2, 4, 5, 0],
  },
  fenwick: {
    java: [
      'int prefixSum(int i) {',
      '  int sum = 0;',
      '  while (i > 0) {',
      '    sum += bit[i];',
      '    i -= i & -i;',
      '  }',
      '  return sum;',
      '}',
      '',
      'void add(int i, int delta) {',
      '  while (i < bit.length) {',
      '    bit[i] += delta;',
      '    i += i & -i;',
      '  }',
      '}',
    ],
    python: [
      'def prefix_sum(i):',
      '    total = 0',
      '    while i > 0:',
      '        total += bit[i]',
      '        i -= i & -i',
      '    return total',
      '',
      'def add(i, delta):',
      '    while i < len(bit):',
      '        bit[i] += delta',
      '        i += i & -i',
    ],
    lineMapJava: [0, 5, 4, 12],
    lineMapPython: [0, 5, 4, 10],
  },
};
