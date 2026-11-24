// Code listings for the Matrix Multiplication module
// (Phase 28) — C[i][j] is the dot product of row i of A and
// column j of B. Keys are the PSEUDOCODE subkeys in
// MatrixMultVisualizer.jsx. lineMapJava / lineMapPython map
// pseudocode line i+1 to the code line that performs that action
// (1-based), or 0 for a comment-only line. The demo
// (PHASE28-DESIGN.md §A) is A(2x3) [[1,2,3],[4,5,6]] times
// B(3x2) [[1,2],[3,4],[5,6]] = [[22,28],[49,64]]:
// C[0][0]=1*1+2*3+3*5=22, C[0][1]=1*2+2*4+3*6=28,
// C[1][0]=4*1+5*3+6*5=49, C[1][1]=4*2+5*4+6*6=64. Trace:
// 5 steps (4 cells + 1 final).

export const CODE = {
  matrixmult: {
    java: [
      'int[][] multiply(int[][] a, int[][] b) {',
      '  int rows = a.length;',
      '  int cols = b[0].length;',
      '  int shared = b.length;',
      '  int[][] c = new int[rows][cols];',
      '  for (int i = 0; i < rows; i++) {',
      '    for (int j = 0; j < cols; j++) {',
      '      int sum = 0;',
      '      for (int k = 0; k < shared; k++) {',
      '        sum += a[i][k] * b[k][j];',
      '      }',
      '      c[i][j] = sum;',
      '    }',
      '  }',
      '  return c;',
      '}',
    ],
    python: [
      'def multiply(a, b):',
      '    rows, cols, shared = len(a), len(b[0]), len(b)',
      '    c = [[0] * cols for _ in range(rows)]',
      '    for i in range(rows):',
      '        for j in range(cols):',
      '            total = 0',
      '            for k in range(shared):',
      '                total += a[i][k] * b[k][j]',
      '            c[i][j] = total',
      '    return c',
    ],
    // PSEUDOCODE in MatrixMultVisualizer.jsx (3 lines, verbatim):
    //   1 '# matrix multiplication: C[i][j] = the dot product of row i of A and column j of B'
    //   2 'compute one cell per step: multiply the pairs and add them'
    //   3 'C has A rows × B columns; each cell needs one product per shared dimension'
    // Line 1 is the header comment -> 0. Line 2 -> the dot
    // product accumulation; line 3 -> the cell loops that give
    // C its A-rows × B-columns shape.
    lineMapJava: [0, 10, 6],
    lineMapPython: [0, 8, 4],
  },
};
