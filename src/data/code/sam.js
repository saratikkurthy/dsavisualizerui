// Code listings for the Suffix Automaton module (Phase 26).
// Keys are the PSEUDOCODE subkeys in SamVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The PSEUDOCODE is the visualizer's verbatim single array
// (4 lines — the design's step line 2 is the extension step, line
// 0 is the final step):
//   1 '# suffix automaton: one state per set of end positions'
//   2 'extend(c): add a new state for the whole prefix'
//   3 '  if the split needs it, clone the state q'
//   4 '  suffix links point to the longest proper suffix state'
// The demo string (PHASE26-DESIGN.md §A1) is "baaba": states
// 0: len 0, link −1, {b:1, a:4}; 1: len 1, link 0, {a:2};
// 2: len 2, link 4, {a:3}; 3: len 3, link 4, {b:5}; 4: len 1,
// link 0, {a:3, b:5} (the clone, of q=2, at the 3rd character
// 'a'); 5: len 4, link 1, {a:6}; 6: len 5, link 2, {}. Distinct
// substrings 11 (brute force over all 15 substrings confirms).
// Trace: 5 extension steps (line 2, one per character) + final
// (line 0) = 6 steps.

export const CODE = {
  sam: {
    java: [
      'int[] len, link;',
      'int[][] next;',
      'int last = 0, size = 1, distinct = 0;',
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
      '      len[clone] = len[p] + 1;',
      '      next[clone] = next[q].clone();',
      '      link[clone] = link[q];',
      '      while (p != -1 && next[p][c] == q) { next[p][c] = clone; p = link[p]; }',
      '      link[q] = link[cur] = clone;',
      '    }',
      '  }',
      '  distinct += len[cur] - len[link[cur]];',
      '  last = cur;',
      '  return cur;',
      '}',
    ],
    python: [
      'len_v, link, next_v = [0], [-1], [{}]',
      'last, distinct = [0], [0]',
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
      '            len_v.append(len_v[p] + 1)',
      '            link.append(link[q])',
      '            next_v.append(dict(next_v[q]))',
      '            while p != -1 and next_v[p].get(c) == q:',
      '                next_v[p][c] = clone',
      '                p = link[p]',
      '            link[q] = link[cur] = clone',
      '    distinct[0] += len_v[cur] - len_v[link[cur]]',
      '    last[0] = cur',
      '    return cur',
    ],
    lineMapJava: [0, 6, 15, 10],
    lineMapPython: [0, 4, 19, 13],
  },
};
