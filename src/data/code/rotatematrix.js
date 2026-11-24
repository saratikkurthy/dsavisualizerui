// Code listings for the Rotate Matrix module (Phase 28) —
// rotate a square matrix 90 degrees clockwise in place, one
// layer at a time, each layer in 4-cycles.
// Keys are the PSEUDOCODE subkeys in RotateMatrixVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The demo (PHASE28-DESIGN.md §A) is the 4x4 matrix 1..16:
// 4 cycles [(0,0),(0,3),(3,3),(3,0)], [(0,1),(1,3),(3,2),(2,0)],
// [(0,2),(2,3),(3,1),(1,0)], [(1,1),(1,2),(2,2),(2,1)]; result
// [[13,9,5,1],[14,10,6,2],[15,11,7,3],[16,12,8,4]]. Trace:
// 5 steps (4 cycles + 1 final).

export const CODE = {
  rotatematrix: {
    java: [
      'void rotate(int[][] a) {',
      '  int n = a.length;',
      '  for (int layer = 0; layer < n / 2; layer++) {',
      '    int first = layer;',
      '    int last = n - 1 - layer;',
      '    for (int i = first; i < last; i++) {',
      '      int offset = i - first;',
      '      int top = a[first][i];',
      '      a[first][i] = a[last - offset][first];',
      '      a[last - offset][first] = a[last][last - offset];',
      '      a[last][last - offset] = a[i][last];',
      '      a[i][last] = top;',
      '    }',
      '  }',
      '}',
    ],
    python: [
      'def rotate(a):',
      '    n = len(a)',
      '    for layer in range(n // 2):',
      '        first, last = layer, n - 1 - layer',
      '        for i in range(first, last):',
      '            offset = i - first',
      '            top = a[first][i]',
      '            a[first][i] = a[last - offset][first]',
      '            a[last - offset][first] = a[last][last - offset]',
      '            a[last][last - offset] = a[i][last]',
      '            a[i][last] = top',
    ],
    // PSEUDOCODE in RotateMatrixVisualizer.jsx (3 lines, verbatim):
    //   1 '# rotate a square matrix 90° clockwise, one layer at a time'
    //   2 'rotate each 4-cycle of a layer: top → right → bottom → left → top'
    //   3 'outer layers first, then inner; a 4×4 matrix has 4 cycles'
    // Line 1 is the header comment -> 0. Line 2 -> the 4-cycle
    // swap (the top save); line 3 -> the layer loop.
    lineMapJava: [0, 8, 3],
    lineMapPython: [0, 7, 3],
  },
};
