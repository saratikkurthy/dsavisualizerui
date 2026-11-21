// Code listings for the Longest Common Substring module
// (Phase 27) — SAM of S1, walk S2 through it.
// Keys are the PSEUDOCODE subkeys in SamLcsVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The lineMaps are filled in once the visualizer's real
// PSEUDOCODE lands (Phase 26 lesson: the A/B pseudocode line
// counts differ from first drafts) — see the coordinator note.
// The demo (PHASE27-DESIGN.md §A1) is S1 "ababc", S2 "babc":
// the SAM of S1 has 6 states, 0 clones; the walk of S2 matches
// all 4 chars in sequence; LCS "babc", length 4. Trace:
// 5 build steps + 4 walk steps + final = 10 steps.

export const CODE = {
  samlcs: {
    java: [
      'int[] len, link;',
      'int[][] next;',
      'int last = 0, size = 1, clones = 0;',
      '',
      'int extend(int c) {',
      '  int cur = size++;',
      '  len[cur] = len[last] + 1;',
      '  int p = last;',
      '  while (p != -1 && next[p][c] == -1) { next[p][c] = cur; p = link[p]; }',
      '  if (p == -1) { link[cur] = 0; }',
      '  else {',
      '    int q = next[p][c];',
      '    if (len[p] + 1 == len[q]) { link[cur] = q; }',
      '    else {',
      '      int clone = size++;',
      '      clones++;',
      '      len[clone] = len[p] + 1;',
      '      next[clone] = next[q].clone();',
      '      link[clone] = link[q];',
      '      while (p != -1 && next[p][c] == q) { next[p][c] = clone; p = link[p]; }',
      '      link[q] = link[cur] = clone;',
      '    }',
      '  }',
      '  last = cur;',
      '  return cur;',
      '}',
      '',
      'String longestCommon(String s1, String s2) {',
      '  for (int i = 0; i < s1.length(); i++) extend(s1.charAt(i) - \'a\');',
      '  int v = 0, l = 0, best = 0, bestEnd = 0;',
      '  for (int i = 0; i < s2.length(); i++) {',
      '    int c = s2.charAt(i) - \'a\';',
      '    if (next[v][c] != -1) { v = next[v][c]; l++; }',
      '    else {',
      '      while (v != -1 && next[v][c] == -1) v = link[v];',
      '      if (v == -1) { v = 0; l = 0; continue; }',
      '      l = len[v] + 1;',
      '      v = next[v][c];',
      '    }',
      '    if (l > best) { best = l; bestEnd = i; }',
      '  }',
      '  return s2.substring(bestEnd - best + 1, bestEnd + 1);',
      '}',
    ],
    python: [
      'len_v, link, next_v = [0], [-1], [{}]',
      'last, clones = [0], [0]',
      '',
      'def extend(c):',
      '    cur = len(len_v)',
      '    len_v.append(len_v[last[0]] + 1)',
      '    link.append(0)',
      '    next_v.append({})',
      '    p = last[0]',
      '    while p != -1 and c not in next_v[p]:',
      '        next_v[p][c] = cur',
      '        p = link[p]',
      '    if p == -1:',
      '        link[cur] = 0',
      '    else:',
      '        q = next_v[p][c]',
      '        if len_v[p] + 1 == len_v[q]:',
      '            link[cur] = q',
      '        else:',
      '            clone = len(len_v)',
      '            clones[0] += 1',
      '            len_v.append(len_v[p] + 1)',
      '            link.append(link[q])',
      '            next_v.append(dict(next_v[q]))',
      '            while p != -1 and next_v[p].get(c) == q:',
      '                next_v[p][c] = clone',
      '                p = link[p]',
      '            link[q] = link[cur] = clone',
      '    last[0] = cur',
      '    return cur',
      '',
      'def longest_common(s1, s2):',
      '    for c in s1:',
      '        extend(c)',
      '    v, l, best, best_end = 0, 0, 0, 0',
      '    for i, c in enumerate(s2):',
      '        if c in next_v[v]:',
      '            v = next_v[v][c]',
      '            l += 1',
      '        else:',
      '            while v != -1 and c not in next_v[v]:',
      '                v = link[v]',
      '            if v == -1:',
      '                v, l = 0, 0',
      '                continue',
      '            l = len_v[v] + 1',
      '            v = next_v[v][c]',
      '        if l > best:',
      '            best, best_end = l, i',
      '    return s2[best_end - best + 1:best_end + 1]',
    ],
    // PSEUDOCODE in SamLcsVisualizer.jsx (4 lines, verbatim):
    //   1 '# longest common substring: build the SAM of S1, walk S2'
    //   2 'extend(c): add a state for the new prefix of S1'
    //   3 'walk S2: follow transitions; on a miss, take suffix links'
    //   4 'the longest match seen is the LCS'
    // Line 1 is a comment (0). Line 2 -> the new state; line 3
    // -> the suffix-link fallback while; line 4 -> the best
    // update.
    lineMapJava: [0, 6, 35, 40],
    lineMapPython: [0, 5, 41, 48],
  },
};
