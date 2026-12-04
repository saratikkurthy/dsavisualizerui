// Code listings for the Spiral Generation module
// (Phase 34) — fill 1..n² clockwise: four boundary
// passes per ring (top, right, bottom, left), shrinking
// each boundary after its pass; the bottom/left passes
// are guarded so a collapsed ring is not written
// twice. Keys are the PSEUDOCODE subkeys in
// SpiralGenVisualizer.jsx. lineMapJava / lineMapPython
// map pseudocode line i+1 to the code line that performs
// that action (1-based), or 0 for a comment-only line.
// The demo (PHASE34-DESIGN.md §C2) is n = 4: grid
// [[1,2,3,4],[12,13,14,5],[11,16,15,6],[10,9,8,7]],
// last cell 16 at (2,1); 18 steps.
//
// PSEUDOCODE is verbatim from SpiralGenVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'spiral generation: fill an n×n grid with 1..n² in spiral order'
//   2 'build: empty grid, start at the top-left corner heading right'
//   3 'place: write the next number, then turn when the next cell is blocked'
//
export const CODE = {
  spiralgen: {
    java: [
      'int[][] generateSpiral(int n) {',
      '  int[][] grid = new int[n][n];',
      '  int top = 0, bottom = n - 1, left = 0, right = n - 1;',
      '  int val = 1;',
      '  while (val <= n * n) {',
      '    for (int c = left; c <= right; c++) grid[top][c] = val++;',
      '    top++;',
      '    for (int r = top; r <= bottom; r++) grid[r][right] = val++;',
      '    right--;',
      '    if (top <= bottom) {',
      '      for (int c = right; c >= left; c--) grid[bottom][c] = val++;',
      '      bottom--;',
      '    }',
      '    if (left <= right) {',
      '      for (int r = bottom; r >= top; r--) grid[r][left] = val++;',
      '      left++;',
      '    }',
      '  }',
      '  return grid;',
      '}',
    ],
    python: [
      'def generate_spiral(n):',
      '    grid = [[0] * n for _ in range(n)]',
      '    top, bottom, left, right = 0, n - 1, 0, n - 1',
      '    val = 1',
      '    while val <= n * n:',
      '        for c in range(left, right + 1):',
      '            grid[top][c] = val; val += 1',
      '        top += 1',
      '        for r in range(top, bottom + 1):',
      '            grid[r][right] = val; val += 1',
      '        right -= 1',
      '        if top <= bottom:',
      '            for c in range(right, left - 1, -1):',
      '                grid[bottom][c] = val; val += 1',
      '            bottom -= 1',
      '        if left <= right:',
      '            for r in range(bottom, top - 1, -1):',
      '                grid[r][left] = val; val += 1',
      '            left += 1',
      '    return grid',
    ],
    lineMapJava: [1, 2, 6],
    lineMapPython: [1, 2, 7],
  },
};
