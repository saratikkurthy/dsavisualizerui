// Code listings for the Sqrt Decomposition v2 module (Phase 27)
// — range add with per-block lazy tags, range minimum queries.
// Keys are the PSEUDOCODE subkeys in SqrtDecomp2Visualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The lineMaps are filled in once the visualizer's real
// PSEUDOCODE lands (Phase 26 lesson: the A/B pseudocode line
// counts differ from first drafts) — see the coordinator note.
// The demo (PHASE27-DESIGN.md §A1) is array [3,1,4,1,5,9,2,6],
// add +2 to [1,7], queries min [0,7] and min [4,7]. Block size
// 3, block mins [1,1,2]. Update: block 0 partial, block 1 FULLY
// covered -> lazy[1] = 2, block 2 partial. Block mins after:
// [3,3,4]; lazy [0,2,0]. Stored array [3,3,6,1,5,9,4,8];
// true array [3,3,6,3,7,11,4,8]. Queries: min [0,7] = 3,
// min [4,7] = 4. Trace: 7 steps.

export const CODE = {
  sqrtdecomp2: {
    java: [
      'int[] a, blockMin, lazy;',
      'int B, nb;',
      '',
      'void build(int[] arr) {',
      '  a = arr.clone();',
      '  B = (int) Math.ceil(Math.sqrt(a.length));',
      '  nb = (a.length + B - 1) / B;',
      '  blockMin = new int[nb];',
      '  lazy = new int[nb];',
      '  for (int b = 0; b < nb; b++) recompute(b);',
      '}',
      '',
      'void recompute(int b) {',
      '  int m = Integer.MAX_VALUE;',
      '  for (int i = b * B; i < Math.min((b + 1) * B, a.length); i++) {',
      '    m = Math.min(m, a[i]);',
      '  }',
      '  blockMin[b] = m;',
      '}',
      '',
      'void rangeAdd(int l, int r, int val) {',
      '  int bl = l / B, br = r / B;',
      '  if (bl == br) {',
      '    for (int i = l; i <= r; i++) a[i] += val;',
      '    recompute(bl);',
      '    return;',
      '  }',
      '  for (int i = l; i < (bl + 1) * B; i++) a[i] += val;',
      '  recompute(bl);',
      '  for (int b = bl + 1; b < br; b++) {',
      '    lazy[b] += val;',
      '    blockMin[b] += val;',
      '  }',
      '  for (int i = br * B; i <= r; i++) a[i] += val;',
      '  recompute(br);',
      '}',
      '',
      'int rangeMin(int l, int r) {',
      '  int bl = l / B, br = r / B;',
      '  int ans = Integer.MAX_VALUE;',
      '  if (bl == br) {',
      '    for (int i = l; i <= r; i++) ans = Math.min(ans, a[i] + lazy[bl]);',
      '    return ans;',
      '  }',
      '  for (int i = l; i < (bl + 1) * B; i++) ans = Math.min(ans, a[i] + lazy[bl]);',
      '  for (int b = bl + 1; b < br; b++) ans = Math.min(ans, blockMin[b]);',
      '  for (int i = br * B; i <= r; i++) ans = Math.min(ans, a[i] + lazy[br]);',
      '  return ans;',
      '}',
    ],
    python: [
      'a, block_min, lazy, B, nb = [], [], [], 0, 0',
      '',
      'def recompute(b):',
      '    block_min[b] = min(a[b * B:min((b + 1) * B, len(a))])',
      '',
      'def build(arr):',
      '    global a, block_min, lazy, B, nb',
      '    a = list(arr)',
      '    import math',
      '    B = math.ceil(math.sqrt(len(a)))',
      '    nb = (len(a) + B - 1) // B',
      '    block_min = [0] * nb',
      '    lazy = [0] * nb',
      '    for b in range(nb):',
      '        recompute(b)',
      '',
      'def range_add(l, r, val):',
      '    bl, br = l // B, r // B',
      '    if bl == br:',
      '        for i in range(l, r + 1):',
      '            a[i] += val',
      '        recompute(bl)',
      '        return',
      '    for i in range(l, (bl + 1) * B):',
      '        a[i] += val',
      '    recompute(bl)',
      '    for b in range(bl + 1, br):',
      '        lazy[b] += val',
      '        block_min[b] += val',
      '    for i in range(br * B, r + 1):',
      '        a[i] += val',
      '    recompute(br)',
      '',
      'def range_min(l, r):',
      '    bl, br = l // B, r // B',
      '    ans = None',
      '    if bl == br:',
      '        return min(a[i] + lazy[bl] for i in range(l, r + 1))',
      '    ans = min(a[i] + lazy[bl] for i in range(l, (bl + 1) * B))',
      '    for b in range(bl + 1, br):',
      '        ans = min(ans, block_min[b])',
      '    ans = min(ans, min(a[i] + lazy[br] for i in range(br * B, r + 1)))',
      '    return ans',
    ],
    // PSEUDOCODE in SqrtDecomp2Visualizer.jsx (3 lines, verbatim):
    //   1 'build: split into blocks of ⌈√n⌉; blockMin[b] = min of block b; lazy[b] = 0'
    //   2 'rangeAdd(l, r, x): partial blocks element by element; whole blocks get lazy[b] += x, blockMin[b] += x'
    //   3 'rangeMin(l, r): min of partial elements + lazy, and whole-block blockMin'
    // Line 1 -> the blockMin[b] assignment in recompute; line 2
    // -> the whole-block lazy[b] += val; line 3 -> the
    // whole-block blockMin[b] read.
    lineMapJava: [18, 31, 46],
    lineMapPython: [4, 28, 41],
  },
};
