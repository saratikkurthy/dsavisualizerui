// Code listings for the Palindromic Tree (eertree) module (Phase 26).
// Keys are the PSEUDOCODE subkeys in EertreeVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The PSEUDOCODE is the visualizer's verbatim single array
// (4 lines — the design's step line 2 is the character step, line
// 0 is the final step):
//   1 '# palindromic tree: one node per distinct palindrome'
//   2 'add(c): find the longest suffix-palindrome c extends'
//   3 '  new node for the new palindrome; link to its suffix'
//   4 '  the two roots are the empty and the −1 palindromes'
// The demo string (PHASE26-DESIGN.md §A2) is "ababa": nodes 0:
// len −1, link 0, {a:2, b:3}; 1: len 0, link 0, {}; 2: len 1,
// link 1, {b:5}; 3: len 1, link 1, {a:4}; 4: len 3, link 2, {};
// 5: len 3, link 3, {a:6}; 6: len 5, link 4, {}. Palindromes:
// "a", "b", "aba", "bab", "ababa" — 5 distinct palindromic
// substrings; longest "ababa" (len 5). Trace: 5 character steps
// (line 2, one per character) + final (line 0) = 6 steps. The
// index guard (`n - len - 2 < 0`) is the cp-algorithms guard: the
// candidate palindrome can start before the string begins when
// the suffix palindrome is nearly as long as the string so far,
// and that must count as "does not match", not an out-of-bounds
// read (in Python a negative index would silently wrap around
// and pick the wrong character).

export const CODE = {
  eertree: {
    java: [
      'int[] len, link;',
      'int[][] next;',
      'char[] s; int n = 0, last = 1, size = 2;',
      '',
      'int addChar(char c) {',
      '  s[n++] = c;',
      '  int cur = last;',
      '  while (n - len[cur] - 2 < 0 || s[n - len[cur] - 2] != c) cur = link[cur];',
      '  if (next[cur][c] != -1) { last = next[cur][c]; return last; }',
      '  int node = size++;',
      '  len[node] = len[cur] + 2;',
      '  next[cur][c] = node;',
      '  if (len[node] == 1) { link[node] = 1; }',
      '  else {',
      '    int temp = link[cur];',
      '    while (n - len[temp] - 2 < 0 || s[n - len[temp] - 2] != c) temp = link[temp];',
      '    link[node] = next[temp][c];',
      '  }',
      '  last = node;',
      '  return node;',
      '}',
    ],
    python: [
      'len_v, link, next_v = [-1, 0], [0, 0], [{}, {}]',
      's = []',
      'last = [1]',
      'def add_char(c):',
      '    s.append(c)',
      '    n = len(s)',
      '    cur = last[0]',
      '    while n - len_v[cur] - 2 < 0 or s[n - len_v[cur] - 2] != c:',
      '        cur = link[cur]',
      '    if c in next_v[cur]:',
      '        last[0] = next_v[cur][c]',
      '        return last[0]',
      '    node = len(len_v)',
      '    len_v.append(len_v[cur] + 2)',
      '    link.append(0)',
      '    next_v.append({})',
      '    next_v[cur][c] = node',
      '    if len_v[node] == 1:',
      '        link[node] = 1',
      '    else:',
      '        temp = link[cur]',
      '        while n - len_v[temp] - 2 < 0 or s[n - len_v[temp] - 2] != c:',
      '            temp = link[temp]',
      '        link[node] = next_v[temp][c]',
      '    last[0] = node',
      '    return node',
    ],
    lineMapJava: [0, 8, 10, 3],
    lineMapPython: [0, 8, 13, 1],
  },
};
