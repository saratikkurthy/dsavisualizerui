// Code listings for the Sqrt Decomposition module (Phase 26).
// Keys are the PSEUDOCODE subkeys in SqrtDecompVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The PSEUDOCODE is the visualizer's verbatim single array
// (3 lines — the design's step line 1 is the build step, line 2
// a query step, line 3 the update step, line 0 the final step):
//   1 'build: split into blocks of ⌈√n⌉; blockSum[b] = sum of block b'
//   2 'query(l, r): add the partial blocks element by element, whole blocks by blockSum'
//   3 'update(i, v): a[i] = v; blockSum[block(i)] += v − old'
// The demo array (PHASE26-DESIGN.md §A4) is [3, 1, 4, 1, 5, 9,
// 2, 6] (n=8, block size 3 = ceil(sqrt(8))). Block sums:
// [8, 15, 8]. Demo query [2, 6]: a[2]=4 + block 1=15 + a[6]=2
// = 21. Demo update: a[3] = 7 (was 1) → block sums [8, 21, 8];
// the same query [2, 6] then gives 27. Trace: 1 build step
// (line 1) + 3 query steps (line 2: a[2], block 1, a[6]) + 1
// update step (line 3) + 3 query steps (line 2 again,
// post-update) + final (line 0) = 9 steps.

export const CODE = {
  sqrtdecomp: {
    java: [
      'int[] a, block; int B;',
      '',
      'void build(int[] values) {',
      '  a = values;',
      '  B = (int) Math.ceil(Math.sqrt(a.length));',
      '  block = new int[(a.length + B - 1) / B];',
      '  for (int i = 0; i < a.length; i++) block[i / B] += a[i];',
      '}',
      '',
      'int query(int l, int r) {',
      '  int sum = 0;',
      '  while (l <= r && l % B != 0) sum += a[l++];',
      '  while (l + B - 1 <= r) { sum += block[l / B]; l += B; }',
      '  while (l <= r) sum += a[l++];',
      '  return sum;',
      '}',
      '',
      'void update(int pos, int value) {',
      '  block[pos / B] += value - a[pos];',
      '  a[pos] = value;',
      '}',
    ],
    python: [
      'import math',
      'B = [0]',
      'a, block = [], []',
      'def build(values):',
      '    global a, block',
      '    a = list(values)',
      '    B[0] = math.ceil(math.sqrt(len(a)))',
      '    block = [0] * math.ceil(len(a) / B[0])',
      '    for i, v in enumerate(a):',
      '        block[i // B[0]] += v',
      'def query(l, r):',
      '    total = 0',
      '    while l <= r and l % B[0] != 0:',
      '        total += a[l]',
      '        l += 1',
      '    while l + B[0] - 1 <= r:',
      '        total += block[l // B[0]]',
      '        l += B[0]',
      '    while l <= r:',
      '        total += a[l]',
      '        l += 1',
      '    return total',
      'def update(pos, value):',
      '    block[pos // B[0]] += value - a[pos]',
      '    a[pos] = value',
    ],
    lineMapJava: [7, 12, 19],
    lineMapPython: [9, 13, 24],
  },
};
