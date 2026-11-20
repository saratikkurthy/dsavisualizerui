// Code listings for the Manacher's Algorithm module (Phase 21).
// The subkey is the module key 'manacher' — the pseudocode is
// the verbatim block from PHASE21-DESIGN.md §A3. lineMap[i] maps
// pseudocode line i+1 to the code line that performs that action
// (1-based), or 0 for a comment-only line. Variant: d1 (odd) and
// d2 (even) radius arrays, both computed with the (l, r) mirror
// shortcut — start from the mirrored radius when the centre is
// inside the current rightmost palindrome, then expand.

export const CODE = {
  manacher: {
    java: [
      'String manacher(String s) {',
      '  int n = s.length();',
      '  int[] d1 = new int[n];',
      '  int l = 0, r = -1;',
      '  for (int i = 0; i < n; i++) {',
      '    int k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);',
      '    while (i - k >= 0 && i + k < n && s.charAt(i - k) == s.charAt(i + k)) k++;',
      '    d1[i] = k;',
      '    if (i + k - 1 > r) { l = i - k + 1; r = i + k - 1; }',
      '  }',
      '  int[] d2 = new int[n];',
      '  l = 0; r = -1;',
      '  for (int i = 0; i < n; i++) {',
      '    int k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);',
      '    while (i - k - 1 >= 0 && i + k < n && s.charAt(i - k - 1) == s.charAt(i + k)) k++;',
      '    d2[i] = k;',
      '    if (i + k - 1 > r) { l = i - k; r = i + k - 1; }',
      '  }',
      '  int bestLen = 0, bestStart = 0;',
      '  for (int i = 0; i < n; i++) {',
      '    if (2 * d1[i] - 1 > bestLen) { bestLen = 2 * d1[i] - 1; bestStart = i - d1[i] + 1; }',
      '    if (2 * d2[i] > bestLen) { bestLen = 2 * d2[i]; bestStart = i - d2[i]; }',
      '  }',
      '  return s.substring(bestStart, bestStart + bestLen);',
      '}',
    ],
    python: [
      'def manacher(s):',
      '    n = len(s)',
      '    d1 = [0] * n',
      '    l, r = 0, -1',
      '    for i in range(n):',
      '        k = 1 if i > r else min(d1[l + r - i], r - i + 1)',
      '        while i - k >= 0 and i + k < n and s[i - k] == s[i + k]:',
      '            k += 1',
      '        d1[i] = k',
      '        if i + k - 1 > r:',
      '            l, r = i - k + 1, i + k - 1',
      '    d2 = [0] * n',
      '    l, r = 0, -1',
      '    for i in range(n):',
      '        k = 0 if i > r else min(d2[l + r - i + 1], r - i + 1)',
      '        while i - k - 1 >= 0 and i + k < n and s[i - k - 1] == s[i + k]:',
      '            k += 1',
      '        d2[i] = k',
      '        if i + k - 1 > r:',
      '            l, r = i - k, i + k - 1',
      '    best_len, best_start = 0, 0',
      '    for i in range(n):',
      '        if 2 * d1[i] - 1 > best_len:',
      '            best_len, best_start = 2 * d1[i] - 1, i - d1[i] + 1',
      '        if 2 * d2[i] > best_len:',
      '            best_len, best_start = 2 * d2[i], i - d2[i]',
      '    return s[best_start:best_start + best_len]',
    ],
    lineMapJava: [3, 6, 7, 11, 14, 20],
    lineMapPython: [3, 6, 7, 12, 15, 22],
  },
};
