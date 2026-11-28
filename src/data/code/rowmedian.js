// Code listings for the Median in a Row-Wise Sorted
// Matrix module (Phase 33) — binary search on the value
// for the smallest v with count(v) >= R*C/2 + 1,
// counting per row with an upper-bound binary search.
// Keys are the PSEUDOCODE subkeys in
// RowMedianVisualizer.jsx. lineMapJava / lineMapPython
// map pseudocode line i+1 to the code line that performs
// that action (1-based), or 0 for a comment-only line.
// The demo (PHASE33-DESIGN.md §B4) is [[1,3,5],[2,6,9],
// [3,6,9]]: median 5 (need = 5) in 3 iterations
// (1,9,5,5), (1,5,3,4), (4,5,4,4); 5 steps.
//
// PSEUDOCODE is verbatim from RowMedianVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'row-wise median: binary search the value — count cells ≤ mid row by row'
//   2 'build: lo = smallest first element, hi = largest last element'
//   3 'iterate: mid = (lo+hi)/2; count ≤ mid < need → lo = mid+1, else hi = mid'
//
export const CODE = {
  rowmedian: {
    java: [
      'int rowMedian(int[][] grid) {',
      '  int rows = grid.length, cols = grid[0].length;',
      '  int need = rows * cols / 2 + 1;',
      '  int lo = Integer.MAX_VALUE, hi = Integer.MIN_VALUE;',
      '  for (int r = 0; r < rows; r++) {',
      '    lo = Math.min(lo, grid[r][0]);',
      '    hi = Math.max(hi, grid[r][cols - 1]);',
      '  }',
      '  while (lo < hi) {',
      '    int mid = lo + (hi - lo) / 2;',
      '    int count = 0;',
      '    for (int r = 0; r < rows; r++) count += upperBound(grid[r], mid);',
      '    if (count < need) lo = mid + 1;',
      '    else hi = mid;',
      '  }',
      '  return lo;',
      '}',
    ],
    python: [
      'def row_median(grid):',
      '    rows, cols = len(grid), len(grid[0])',
      '    need = rows * cols // 2 + 1',
      '    lo = min(row[0] for row in grid)',
      '    hi = max(row[-1] for row in grid)',
      '    while lo < hi:',
      '        mid = (lo + hi) // 2',
      '        count = sum(upper_bound(row, mid) for row in grid)',
      '        if count < need:',
      '            lo = mid + 1',
      '        else:',
      '            hi = mid',
      '    return lo',
    ],
    lineMapJava: [1, 6, 13],
    lineMapPython: [1, 4, 9],
  },
};
