// Code listings for the Set Matrix Zeroes module (Phase 29)
// — the first row and column record which rows and columns hold
// a zero, so the whole matrix is zeroed in O(1) extra space.
// Keys are the PSEUDOCODE subkeys in SetZeroesVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the
// code line that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE29-DESIGN.md §A) is
// 1,1,1;1,0,1;1,1,1 — the zero at (1,1) marks (0,1) and (1,0),
// then zeroes row 1 and column 1, giving
// [[1,0,1],[0,0,0],[1,0,1]]. Trace: 5 steps (1 build + 1 mark
// + 2 zero + 1 final).

export const CODE = {
  setzeroes: {
    java: [
      'void setZeroes(int[][] matrix) {',
      '  int rows = matrix.length;',
      '  int cols = matrix[0].length;',
      '  boolean firstRowZero = false;',
      '  boolean firstColZero = false;',
      '  for (int i = 0; i < rows; i++) {',
      '    if (matrix[i][0] == 0) firstColZero = true;',
      '  }',
      '  for (int j = 0; j < cols; j++) {',
      '    if (matrix[0][j] == 0) firstRowZero = true;',
      '  }',
      '  for (int i = 1; i < rows; i++) {',
      '    for (int j = 1; j < cols; j++) {',
      '      if (matrix[i][j] == 0) {',
      '        matrix[i][0] = 0;',
      '        matrix[0][j] = 0;',
      '      }',
      '    }',
      '  }',
      '  for (int i = 1; i < rows; i++) {',
      '    if (matrix[i][0] == 0) {',
      '      for (int j = 1; j < cols; j++) matrix[i][j] = 0;',
      '    }',
      '  }',
      '  for (int j = 1; j < cols; j++) {',
      '    if (matrix[0][j] == 0) {',
      '      for (int i = 1; i < rows; i++) matrix[i][j] = 0;',
      '    }',
      '  }',
      '  if (firstRowZero) {',
      '    for (int j = 0; j < cols; j++) matrix[0][j] = 0;',
      '  }',
      '  if (firstColZero) {',
      '    for (int i = 0; i < rows; i++) matrix[i][0] = 0;',
      '  }',
      '}',
    ],
    python: [
      'def set_zeroes(matrix):',
      '    rows, cols = len(matrix), len(matrix[0])',
      '    first_row_zero = any(matrix[0][j] == 0 for j in range(cols))',
      '    first_col_zero = any(matrix[i][0] == 0 for i in range(rows))',
      '    for i in range(1, rows):',
      '        for j in range(1, cols):',
      '            if matrix[i][j] == 0:',
      '                matrix[i][0] = 0',
      '                matrix[0][j] = 0',
      '    for i in range(1, rows):',
      '        if matrix[i][0] == 0:',
      '            for j in range(1, cols):',
      '                matrix[i][j] = 0',
      '    for j in range(1, cols):',
      '        if matrix[0][j] == 0:',
      '            for i in range(1, rows):',
      '                matrix[i][j] = 0',
      '    if first_row_zero:',
      '        for j in range(cols):',
      '            matrix[0][j] = 0',
      '    if first_col_zero:',
      '        for i in range(rows):',
      '            matrix[i][0] = 0',
    ],
    // PSEUDOCODE in SetZeroesVisualizer.jsx (3 lines, verbatim):
    //   1 'set matrix zeroes: use the first row and column as markers — O(1) extra space'
    //   2 'mark: scan for zeroes; record each zero row in the first column and each zero column in the first row'
    //   3 'zero: walk the rows, then the columns, writing 0 wherever a marker says so'
    // Line 1 is the header comment -> 0. Line 2 -> the marker
    // write (matrix[i][0] / matrix[0][j] = 0); line 3 -> the
    // zeroing loops (rows first, then columns).
    lineMapJava: [0, 15, 20],
    lineMapPython: [0, 8, 10],
  },
};
