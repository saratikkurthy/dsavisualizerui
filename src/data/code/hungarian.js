// Code listings for the Hungarian Algorithm module (Phase 25).
// Keys are the PSEUDOCODE subkeys in HungarianVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The PSEUDOCODE is the visualizer's verbatim single array
// (6 lines — the design's step lines 2/3/4/5/6 are row reduce,
// column reduce, cover, adjust, assign; line 1 is the setup):
//   1 'cost matrix, one worker per row'
//   2 'subtract each row minimum'
//   3 'subtract each column minimum'
//   4 'cover all zeros with fewest lines'
//   5 'adjust: min uncovered −1, double-covered +1'
//   6 'assign one zero per row and column'
// The demo (PHASE25-DESIGN.md §A6): [[4,1,3],[2,0,5],[3,2,2]];
// row reduction [[3,0,2],[2,0,5],[1,0,0]], column reduction
// [[2,0,2],[1,0,5],[0,0,0]]; minimum cover is 2 lines (column 1
// + row 2) < 3, so adjust by the minimum uncovered (1) to
// [[1,0,1],[0,0,4],[0,1,0]]; the assignment (0,1),(1,0),(2,2)
// costs 1+2+2 = 5, the optimum (brute force over 6 permutations
// confirms it).

export const CODE = {
  hungarian: {
    java: [
      'int[][] a = copy(cost); // working copy',
      'int n = cost.length;',
      '',
      'for (int r = 0; r < n; r++) { // row reduce',
      '  int min = minOf(a[r]);',
      '  for (int c = 0; c < n; c++) a[r][c] -= min;',
      '}',
      '',
      'for (int c = 0; c < n; c++) { // column reduce',
      '  int min = minOfColumn(a, c);',
      '  for (int r = 0; r < n; r++) a[r][c] -= min;',
      '}',
      '',
      'int[] assign = new int[n];',
      'while (true) {',
      '  boolean[] rowCover = new boolean[n];',
      '  boolean[] colCover = new boolean[n];',
      '  int lines = minCover(a, rowCover, colCover);',
      '  if (lines == n) break;',
      '  int delta = minUncovered(a, rowCover, colCover);',
      '  for (int r = 0; r < n; r++) for (int c = 0; c < n; c++) {',
      '    if (!rowCover[r] && !colCover[c]) a[r][c] -= delta;',
      '    else if (rowCover[r] && colCover[c]) a[r][c] += delta;',
      '  }',
      '}',
      '',
      'assignZeros(a, assign);',
      'int total = 0;',
      'for (int r = 0; r < n; r++) total += cost[r][assign[r]];',
    ],
    python: [
      'a = [row[:] for row in cost]  # working copy',
      'n = len(cost)',
      '',
      'for r in range(n):  # row reduce',
      '    m = min(a[r])',
      '    a[r] = [x - m for x in a[r]]',
      '',
      'for c in range(n):  # column reduce',
      '    m = min(a[r][c] for r in range(n))',
      '    for r in range(n):',
      '        a[r][c] -= m',
      '',
      'assign = [-1] * n',
      'while True:',
      '    row_cover = [False] * n',
      '    col_cover = [False] * n',
      '    lines = min_cover(a, row_cover, col_cover)',
      '    if lines == n:',
      '        break',
      '    delta = min_uncovered(a, row_cover, col_cover)',
      '    for r in range(n):',
      '        for c in range(n):',
      '            if not row_cover[r] and not col_cover[c]:',
      '                a[r][c] -= delta',
      '            elif row_cover[r] and col_cover[c]:',
      '                a[r][c] += delta',
      '',
      'assign_zeros(a, assign)',
      'total = 0',
      'for r in range(n):',
      '    total += cost[r][assign[r]]',
    ],
    lineMapJava: [1, 4, 9, 18, 20, 27],
    lineMapPython: [1, 4, 8, 17, 20, 28],
  },
};
