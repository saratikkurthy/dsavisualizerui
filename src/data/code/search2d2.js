// Code listings for the Search a 2D Matrix II module
// (Phase 33) — staircase search from the top-right
// corner of a row- and column-sorted matrix: too big
// moves left, too small moves down. Keys are the
// PSEUDOCODE subkeys in Search2d2Visualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1
// to the code line that performs that action (1-based),
// or 0 for a comment-only line. The demo
// (PHASE33-DESIGN.md §B2) is [[1,4,7,11],[2,5,8,12],
// [3,6,9,16],[10,13,14,17]] with target 9: path
// (0,3)=11 -> (0,2)=7 -> (1,2)=8 -> (2,2)=9, found in
// 4 checks, 6 steps.
//
// PSEUDOCODE is verbatim from Search2d2Visualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'search a 2D matrix II: rows and columns sorted — walk a staircase from the top-right corner'
//   2 'build: start at the top-right corner (0, C−1)'
//   3 'check: cell > target → move left; cell < target → move down; equal → found'
//
export const CODE = {
  search2d2: {
    java: [
      'int[] searchMatrix(int[][] grid, int target) {',
      '  int r = 0, c = grid[0].length - 1;',
      '  while (r < grid.length && c >= 0) {',
      '    if (grid[r][c] == target) return new int[]{r, c};',
      '    if (grid[r][c] > target) c--;',
      '    else r++;',
      '  }',
      '  return new int[]{-1, -1};',
      '}',
    ],
    python: [
      'def search_matrix(grid, target):',
      '    r, c = 0, len(grid[0]) - 1',
      '    while r < len(grid) and c >= 0:',
      '        if grid[r][c] == target:',
      '            return [r, c]',
      '        if grid[r][c] > target:',
      '            c -= 1',
      '        else:',
      '            r += 1',
      '    return [-1, -1]',
    ],
    lineMapJava: [1, 2, 4],
    lineMapPython: [1, 2, 4],
  },
};
