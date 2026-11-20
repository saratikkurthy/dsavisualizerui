// Code listings for the Backtracking module (Phase 20).
// The subkey is the module key 'backtracking' —
// BacktrackingVisualizer has a single pseudocode block.
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// N-Queens, matching the traced backend: queens are placed row
// by row, columns in order; a square is safe when no earlier
// queen shares its column or diagonal; a stuck row backtracks.

export const CODE = {
  backtracking: {
    java: [
      'boolean solve(int n) {',
      '  int[] queens = new int[n];',
      '  return place(queens, 0);',
      '}',
      '',
      'boolean place(int[] queens, int row) {',
      '  if (row == queens.length) return true;',
      '  for (int col = 0; col < queens.length; col++) {',
      '    if (isSafe(queens, row, col)) {',
      '      queens[row] = col;',
      '      if (place(queens, row + 1)) return true;',
      '    }',
      '  }',
      '  return false;',
      '}',
      '',
      'boolean isSafe(int[] queens, int row, int col) {',
      '  for (int r = 0; r < row; r++) {',
      '    int c = queens[r];',
      '    if (c == col || Math.abs(c - col) == row - r) return false;',
      '  }',
      '  return true;',
      '}',
    ],
    python: [
      'def solve(n):',
      '    queens = [-1] * n',
      '    return place(queens, 0)',
      '',
      'def place(queens, row):',
      '    if row == len(queens): return True',
      '    for col in range(len(queens)):',
      '        if is_safe(queens, row, col):',
      '            queens[row] = col',
      '            if place(queens, row + 1): return True',
      '    return False',
      '',
      'def is_safe(queens, row, col):',
      '    for r in range(row):',
      '        c = queens[r]',
      '        if c == col or abs(c - col) == row - r: return False',
      '    return True',
    ],
    lineMapJava: [1, 8, 18, 20, 10, 14, 0],
    lineMapPython: [1, 7, 14, 16, 9, 11, 0],
  },
};
