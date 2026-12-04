// Code listings for the Toeplitz Check module (Phase
// 34) — a matrix is Toeplitz iff every cell equals its
// upper-left neighbour, so compare (r,c) with (r-1,c-1)
// for all r,c ≥ 1; equality chains along each
// descending diagonal. Keys are the PSEUDOCODE subkeys
// in ToeplitzVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE34-DESIGN.md §C4)
// is "1,2,3;4,1,2;5,4,1" → true; 4 comparisons;
// 6 steps.
//
// PSEUDOCODE is verbatim from ToeplitzVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'toeplitz check: every descending diagonal must be constant'
//   2 'build: start comparing from cell (1,1)'
//   3 'check: cell (r,c) must equal its upper-left neighbour (r−1,c−1)'
//
export const CODE = {
  toeplitz: {
    java: [
      'boolean isToeplitz(int[][] mat) {',
      '  int rows = mat.length, cols = mat[0].length;',
      '  for (int r = 1; r < rows; r++) {',
      '    for (int c = 1; c < cols; c++) {',
      '      if (mat[r][c] != mat[r - 1][c - 1]) return false;',
      '    }',
      '  }',
      '  return true;',
      '}',
    ],
    python: [
      'def is_toeplitz(mat):',
      '    rows, cols = len(mat), len(mat[0])',
      '    for r in range(1, rows):',
      '        for c in range(1, cols):',
      '            if mat[r][c] != mat[r - 1][c - 1]:',
      '                return False',
      '    return True',
    ],
    lineMapJava: [1, 3, 5],
    lineMapPython: [1, 3, 5],
  },
};
