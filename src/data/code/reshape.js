// Code listings for the Reshape Matrix module (Phase
// 34) — flatten row-major, refill the new shape
// row-major: flat index k goes to (k // newCols,
// k % newCols); invalid shapes return the original.
// Keys are the PSEUDOCODE subkeys in
// ReshapeVisualizer.jsx. lineMapJava / lineMapPython
// map pseudocode line i+1 to the code line that performs
// that action (1-based), or 0 for a comment-only line.
// The demo (PHASE34-DESIGN.md §C3) is "1,2;3,4;5,6"
// (3×2) reshaped to 2×3 → [[1,2,3],[4,5,6]]; 8 steps.
//
// PSEUDOCODE is verbatim from ReshapeVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'reshape: flatten the matrix row by row, then refill the new shape row by row'
//   2 'build: new grid starts empty'
//   3 'move: take the next flattened element into the next new cell'
//
export const CODE = {
  reshape: {
    java: [
      'int[][] reshape(int[][] mat, int newRows, int newCols) {',
      '  int rows = mat.length, cols = mat[0].length;',
      '  if (rows * cols != newRows * newCols) return mat;',
      '  int[][] out = new int[newRows][newCols];',
      '  int k = 0;',
      '  for (int r = 0; r < rows; r++) {',
      '    for (int c = 0; c < cols; c++) {',
      '      out[k / newCols][k % newCols] = mat[r][c];',
      '      k++;',
      '    }',
      '  }',
      '  return out;',
      '}',
    ],
    python: [
      'def reshape(mat, new_rows, new_cols):',
      '    flat = [x for row in mat for x in row]',
      '    if len(flat) != new_rows * new_cols:',
      '        return mat',
      '    out = [[0] * new_cols for _ in range(new_rows)]',
      '    for k, x in enumerate(flat):',
      '        out[k // new_cols][k % new_cols] = x',
      '    return out',
    ],
    lineMapJava: [1, 4, 8],
    lineMapPython: [1, 5, 7],
  },
};
