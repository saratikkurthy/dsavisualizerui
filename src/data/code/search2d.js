// Code listings for the Search a 2D Matrix module (Phase 29)
// — the rows are sorted end to end, so the whole matrix is one
// flat sorted list and binary search finds the target in
// O(log(m·n)). Keys are the PSEUDOCODE subkeys in
// Search2dVisualizer.jsx. lineMapJava / lineMapPython map
// pseudocode line i+1 to the code line that performs that action
// (1-based), or 0 for a comment-only line. The demo
// (PHASE29-DESIGN.md §A) is the 3x4 matrix
// 1,3,5,7;10,11,16,20;23,30,34,60, target 3: probes
// (lo,hi,mid,value) (0,11,5,11), (0,4,2,5), (0,1,0,1),
// (1,1,1,3) — found at (0,1). Trace: 6 steps (1 build +
// 4 probes + 1 final).

export const CODE = {
  search2d: {
    java: [
      'int searchMatrix(int[][] matrix, int target) {',
      '  int rows = matrix.length;',
      '  int cols = matrix[0].length;',
      '  int lo = 0;',
      '  int hi = rows * cols - 1;',
      '  while (lo <= hi) {',
      '    int mid = lo + (hi - lo) / 2;',
      '    int value = matrix[mid / cols][mid % cols];',
      '    if (value == target) return mid;',
      '    if (value < target) lo = mid + 1;',
      '    else hi = mid - 1;',
      '  }',
      '  return -1;',
      '}',
    ],
    python: [
      'def search_matrix(matrix, target):',
      '    rows, cols = len(matrix), len(matrix[0])',
      '    lo, hi = 0, rows * cols - 1',
      '    while lo <= hi:',
      '        mid = (lo + hi) // 2',
      '        value = matrix[mid // cols][mid % cols]',
      '        if value == target:',
      '            return mid',
      '        if value < target:',
      '            lo = mid + 1',
      '        else:',
      '            hi = mid - 1',
      '    return -1',
    ],
    // PSEUDOCODE in Search2dVisualizer.jsx (3 lines, verbatim):
    //   1 'search a 2D matrix: treat the sorted rows as one flat sorted list and binary search it'
    //   2 'build: lo = 0, hi = m*n − 1 (the flattened range)'
    //   3 'probe mid = (lo+hi)/2 at (mid/C, mid%C): equal → found; less → lo = mid+1; greater → hi = mid−1'
    // Line 1 is the header comment -> 0. Line 2 -> the lo/hi
    // initialisation; line 3 -> the mid computation of the
    // probe loop.
    lineMapJava: [0, 4, 7],
    lineMapPython: [0, 3, 5],
  },
};
