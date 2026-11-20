// Code listings for the Search module (Phase 20).
// Keys are the PSEUDOCODE subkeys in ArrayVisualizer.jsx.
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.

export const CODE = {
  linear: {
    java: [
      'int linearSearch(int[] a, int target) {',
      '  for (int i = 0; i < a.length; i++)',
      '    if (a[i] == target) return i;',
      '  return -1;',
      '}',
    ],
    python: [
      'def linear_search(a, target):',
      '    for i, v in enumerate(a):',
      '        if v == target: return i',
      '    return -1',
    ],
    lineMap: [2, 3, 3, 0, 4],
  },
  binary: {
    java: [
      'int binarySearch(int[] a, int target) {',
      '  int lo = 0, hi = a.length - 1;',
      '  while (lo <= hi) {',
      '    int mid = (lo + hi) / 2;',
      '    if (a[mid] == target) return mid;',
      '    if (a[mid] < target) lo = mid + 1;',
      '    else hi = mid - 1;',
      '  }',
      '  return -1;',
      '}',
    ],
    python: [
      'def binary_search(a, target):',
      '    lo, hi = 0, len(a) - 1',
      '    while lo <= hi:',
      '        mid = (lo + hi) // 2',
      '        if a[mid] == target: return mid',
      '        if a[mid] < target: lo = mid + 1',
      '        else: hi = mid - 1',
      '    return -1',
    ],
    lineMap: [2, 3, 4, 5, 6, 7],
  },
};
