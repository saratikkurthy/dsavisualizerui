// Code listings for the Maximal Square module (Phase 31) —
// LeetCode 221: dp[i][j] = 1 + min of the three neighbours
// above, left and diagonal when the cell is 1, else 0. Keys
// are the PSEUDOCODE subkeys in MaximalSquareVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the
// code line that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE31-DESIGN.md §D) is the
// 4x5 matrix "1,0,1,0,0;1,0,1,1,1;1,1,1,1,1;1,0,0,1,0":
// dp rows [1,0,1,0,0], [1,0,1,1,1], [1,1,1,2,2],
// [1,0,0,1,0]; max side 2, area 4, best square top-left
// (1,2), bottom-right (2,3). Trace: 22 steps (1 build +
// 20 cell steps + 1 final).

export const CODE = {
  maximalsquare: {
    java: [
      'int maximalSquare(int[][] matrix) {',
      '  int rows = matrix.length;',
      '  int cols = matrix[0].length;',
      '  int[][] dp = new int[rows][cols];',
      '  int maxSide = 0;',
      '  for (int r = 0; r < rows; r++) {',
      '    for (int c = 0; c < cols; c++) {',
      '      if (matrix[r][c] == 1) {',
      '        if (r == 0 || c == 0) dp[r][c] = 1;',
      '        else dp[r][c] = 1 + Math.min(dp[r - 1][c], Math.min(dp[r][c - 1], dp[r - 1][c - 1]));',
      '        maxSide = Math.max(maxSide, dp[r][c]);',
      '      }',
      '    }',
      '  }',
      '  return maxSide * maxSide;',
      '}',
    ],
    python: [
      'def maximal_square(matrix):',
      '    rows, cols = len(matrix), len(matrix[0])',
      '    dp = [[0] * cols for _ in range(rows)]',
      '    max_side = 0',
      '    for r in range(rows):',
      '        for c in range(cols):',
      '            if matrix[r][c] == 1:',
      '                if r == 0 or c == 0:',
      '                    dp[r][c] = 1',
      '                else:',
      '                    dp[r][c] = 1 + min(dp[r-1][c], dp[r][c-1], dp[r-1][c-1])',
      '                max_side = max(max_side, dp[r][c])',
      '    return max_side * max_side',
    ],
    // PSEUDOCODE in MaximalSquareVisualizer.jsx (3 lines, verbatim):
    //   1 'maximal square: dp[i][j] = 1 + min of the three neighbours above, left, and diagonal'
    //   2 'build: a dp table of zeroes, same shape as the input'
    //   3 'scan row-major: cell 1 → dp = 1 + min(above, left, diagonal); cell 0 → dp = 0; track the largest dp'
    // Line 1 is the header comment -> 0. Line 2 -> the dp
    // allocation; line 3 -> the general-case dp assignment
    // (the first-row/column case is the same action with
    // no neighbours to look at).
    lineMapJava: [0, 4, 10],
    lineMapPython: [0, 3, 11],
  },
};
