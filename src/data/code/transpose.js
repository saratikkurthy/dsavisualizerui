// Code listings for the Transpose Matrix module (Phase 31) —
// flipping the matrix over its main diagonal, rows become
// columns. Keys are the PSEUDOCODE subkeys in
// TransposeVisualizer.jsx. lineMapJava / lineMapPython map
// pseudocode line i+1 to the code line that performs that action
// (1-based), or 0 for a comment-only line. The demo
// (PHASE31-DESIGN.md §D) is the 2x3 matrix "1,2,3;4,5,6" ->
// [[1,4],[2,5],[3,6]] (3x2), copied row-major over the source:
// (0,0)=1, (0,1)=2, (0,2)=3, (1,0)=4, (1,1)=5, (1,2)=6.
// Trace: 8 steps (1 build + 6 copies + 1 final).

export const CODE = {
  transpose: {
    java: [
      'int[][] transpose(int[][] matrix) {',
      '  int rows = matrix.length;',
      '  int cols = matrix[0].length;',
      '  int[][] out = new int[cols][rows];',
      '  for (int r = 0; r < rows; r++) {',
      '    for (int c = 0; c < cols; c++) {',
      '      out[c][r] = matrix[r][c];',
      '    }',
      '  }',
      '  return out;',
      '}',
    ],
    python: [
      'def transpose(matrix):',
      '    rows, cols = len(matrix), len(matrix[0])',
      '    out = [[0] * rows for _ in range(cols)]',
      '    for r in range(rows):',
      '        for c in range(cols):',
      '            out[c][r] = matrix[r][c]',
      '    return out',
    ],
    // PSEUDOCODE in TransposeVisualizer.jsx (3 lines, verbatim):
    //   1 'transpose: flip the matrix over its main diagonal — rows become columns'
    //   2 'build: an empty (cols × rows) target grid'
    //   3 'copy each cell (r,c) to (c,r) in row-major source order'
    // Line 1 is the header comment -> 0. Line 2 -> the target
    // allocation; line 3 -> the copy assignment.
    lineMapJava: [0, 4, 7],
    lineMapPython: [0, 3, 6],
  },
};
