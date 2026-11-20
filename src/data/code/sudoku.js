// Code listings for the Sudoku Solver module (Phase 20).
// The subkey is the module key 'sudoku' — the pseudocode is the
// verbatim block from PHASE20-DESIGN.md §A3 (the algorithms agent
// builds SudokuVisualizer in parallel; this file does not wait
// for it). lineMap[i] maps pseudocode line i+1 to the code line
// that performs that action (1-based), or 0 for a comment-only
// line. Solver rule: MRV — pick the empty cell with the fewest
// candidates (ties row-major), try digits 1..9 in order, stop at
// the first solution.

export const CODE = {
  sudoku: {
    java: [
      'boolean solve(int[][] grid) {',
      '  int[] cell = mrvCell(grid);',
      '  if (cell == null) return true;',
      '  for (int d = 1; d <= 9; d++) {',
      '    if (fits(grid, cell[0], cell[1], d)) {',
      '      grid[cell[0]][cell[1]] = d;',
      '      if (solve(grid)) return true;',
      '      grid[cell[0]][cell[1]] = 0;',
      '    }',
      '  }',
      '  return false;',
      '}',
    ],
    python: [
      'def solve(grid):',
      '    cell = mrv_cell(grid)',
      '    if cell is None: return True',
      '    r, c = cell',
      '    for d in range(1, 10):',
      '        if fits(grid, r, c, d):',
      '            grid[r][c] = d',
      '            if solve(grid): return True',
      '            grid[r][c] = 0',
      '    return False',
    ],
    lineMapJava: [2, 5, 6, 8, 3],
    lineMapPython: [2, 6, 7, 9, 3],
  },
};
