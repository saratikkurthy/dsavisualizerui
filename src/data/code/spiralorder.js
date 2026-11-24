// Code listings for the Spiral Order module (Phase 28) —
// walk the boundaries top, right, bottom, left, then shrink
// them, until the edges cross. Keys are the PSEUDOCODE subkeys
// in SpiralOrderVisualizer.jsx. lineMapJava / lineMapPython map
// pseudocode line i+1 to the code line that performs that action
// (1-based), or 0 for a comment-only line. The demo
// (PHASE28-DESIGN.md §A) is the 3x4 matrix 1..12: spiral
// [1,2,3,4,8,12,11,10,9,5,6,7]; boundaries in order top, right,
// bottom, left, top. Trace: 6 steps (5 boundaries + 1 final).
// The boundary walks use explicit index ranges, never slices —
// a slice for the bottom row would silently return nothing
// when the range is empty.

export const CODE = {
  spiralorder: {
    java: [
      'List<Integer> spiral(int[][] a) {',
      '  List<Integer> out = new ArrayList<>();',
      '  int top = 0, bottom = a.length - 1;',
      '  int left = 0, right = a[0].length - 1;',
      '  while (top <= bottom && left <= right) {',
      '    for (int c = left; c <= right; c++) out.add(a[top][c]);',
      '    top++;',
      '    for (int r = top; r <= bottom; r++) out.add(a[r][right]);',
      '    right--;',
      '    if (top <= bottom) {',
      '      for (int c = right; c >= left; c--) out.add(a[bottom][c]);',
      '      bottom--;',
      '    }',
      '    if (left <= right) {',
      '      for (int r = bottom; r >= top; r--) out.add(a[r][left]);',
      '      left++;',
      '    }',
      '  }',
      '  return out;',
      '}',
    ],
    python: [
      'def spiral(a):',
      '    out = []',
      '    top, bottom = 0, len(a) - 1',
      '    left, right = 0, len(a[0]) - 1',
      '    while top <= bottom and left <= right:',
      '        for c in range(left, right + 1):',
      '            out.append(a[top][c])',
      '        top += 1',
      '        for r in range(top, bottom + 1):',
      '            out.append(a[r][right])',
      '        right -= 1',
      '        if top <= bottom:',
      '            for c in range(right, left - 1, -1):',
      '                out.append(a[bottom][c])',
      '            bottom -= 1',
      '        if left <= right:',
      '            for r in range(bottom, top - 1, -1):',
      '                out.append(a[r][left])',
      '            left += 1',
      '    return out',
    ],
    // PSEUDOCODE in SpiralOrderVisualizer.jsx (3 lines, verbatim):
    //   1 '# spiral order: walk the boundaries — top, right, bottom, left — then shrink'
    //   2 'walk one boundary per step, collecting the cells in visit order'
    //   3 'after each boundary, move its edge inward; stop when the edges cross'
    // Line 1 is the header comment -> 0. Line 2 -> the top-row
    // walk (the first boundary); line 3 -> the edge shrink
    // after a boundary (the loop condition stops the walk when
    // the edges cross).
    lineMapJava: [0, 6, 7],
    lineMapPython: [0, 6, 8],
  },
};
