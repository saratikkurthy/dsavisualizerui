// Code listings for the Kth Smallest in a Sorted
// Matrix module (Phase 33) — binary search on the value
// range, counting elements <= mid with a bottom-left
// staircase walk. Keys are the PSEUDOCODE subkeys in
// KthSmallestVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code line
// that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE33-DESIGN.md §B3)
// is [[1,5,9],[10,11,13],[12,13,15]] with k = 8: answer
// 13 in 4 iterations (1,15,8,2), (9,15,12,6),
// (13,15,14,8), (13,14,13,8); 6 steps.
//
// PSEUDOCODE is verbatim from KthSmallestVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'kth smallest: binary search the value — count cells ≤ mid with a staircase count'
//   2 'build: lo = top-left cell, hi = bottom-right cell'
//   3 'iterate: mid = (lo+hi)/2; count ≤ mid < k → lo = mid+1, else hi = mid'
//
export const CODE = {
  kthsmallest: {
    java: [
      'int kthSmallest(int[][] grid, int k) {',
      '  int lo = grid[0][0], hi = grid[grid.length - 1][grid[0].length - 1];',
      '  while (lo < hi) {',
      '    int mid = lo + (hi - lo) / 2;',
      '    int count = countLE(grid, mid);',
      '    if (count < k) lo = mid + 1;',
      '    else hi = mid;',
      '  }',
      '  return lo;',
      '}',
    ],
    python: [
      'def kth_smallest(grid, k):',
      '    lo, hi = grid[0][0], grid[-1][-1]',
      '    while lo < hi:',
      '        mid = (lo + hi) // 2',
      '        count = count_le(grid, mid)',
      '        if count < k:',
      '            lo = mid + 1',
      '        else:',
      '            hi = mid',
      '    return lo',
    ],
    lineMapJava: [1, 2, 6],
    lineMapPython: [1, 2, 6],
  },
};
