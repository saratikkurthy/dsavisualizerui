// Code listings for the Diagonal Traverse module (Phase 31) —
// LeetCode 498: walk the matrix in diagonals, alternating
// up-right and down-left and bouncing off the edges. Keys are
// the PSEUDOCODE subkeys in DiagonalTraverseVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the
// code line that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE31-DESIGN.md §D) is the
// 3x3 matrix "1,2,3;4,5,6;7,8,9": traversal order
// [1, 2, 4, 7, 5, 3, 6, 8, 9]. The edge rule, going
// up-right: at the last column go down, at the first row go
// right, else step up-right; going down-left: at the last
// row go right, at the first column go down, else step
// down-left. Trace: 11 steps (1 build + 9 visits + 1 final).

export const CODE = {
  diagonaltraverse: {
    java: [
      'int[] findDiagonalOrder(int[][] matrix) {',
      '  int rows = matrix.length;',
      '  int cols = matrix[0].length;',
      '  int[] out = new int[rows * cols];',
      '  int r = 0, c = 0;',
      '  boolean up = true;',
      '  for (int i = 0; i < rows * cols; i++) {',
      '    out[i] = matrix[r][c];',
      '    if (up) {',
      '      if (c == cols - 1) { r++; up = false; }',
      '      else if (r == 0) { c++; up = false; }',
      '      else { r--; c++; }',
      '    } else {',
      '      if (r == rows - 1) { c++; up = true; }',
      '      else if (c == 0) { r++; up = true; }',
      '      else { r++; c--; }',
      '    }',
      '  }',
      '  return out;',
      '}',
    ],
    python: [
      'def find_diagonal_order(matrix):',
      '    rows, cols = len(matrix), len(matrix[0])',
      '    out = []',
      '    r, c, up = 0, 0, True',
      '    for _ in range(rows * cols):',
      '        out.append(matrix[r][c])',
      '        if up:',
      '            if c == cols - 1:',
      '                r += 1; up = False',
      '            elif r == 0:',
      '                c += 1; up = False',
      '            else:',
      '                r -= 1; c += 1',
      '        else:',
      '            if r == rows - 1:',
      '                c += 1; up = True',
      '            elif c == 0:',
      '                r += 1; up = True',
      '            else:',
      '                r += 1; c -= 1',
      '    return out',
    ],
    // PSEUDOCODE in DiagonalTraverseVisualizer.jsx (3 lines, verbatim):
    //   1 'diagonal traverse: walk the matrix in diagonals, alternating up-right and down-left'
    //   2 'build: start at (0,0) going up-right'
    //   3 'visit the next cell: bounce off the edges, flip direction at each edge'
    // Line 1 is the header comment -> 0. Line 2 -> the start
    // position and direction; line 3 -> the visit itself.
    lineMapJava: [0, 5, 8],
    lineMapPython: [0, 4, 6],
  },
};
