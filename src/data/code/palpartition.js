// Code listings for the Palindrome Partitioning
// module (Phase 34) — palindrome table by increasing
// length (pal[i][j] = ends match and pal[i+1][j-1]),
// then DFS over cut positions, recursing only on
// palindromic pieces. Keys are the PSEUDOCODE subkeys
// in PalPartitionVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE34-DESIGN.md §B3)
// is s = "aab" → 2 partitions ([a,a,b], [aa,b]); 7 cut
// checks; 9 steps.
//
// PSEUDOCODE is verbatim from PalPartitionVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'palindrome partitioning: cut s so every piece reads the same backwards'
//   2 'build: pal[i][j] = true when s[i..j] is a palindrome'
//   3 'cut: try every end; a palindrome piece recurses on the rest of the string'
//
export const CODE = {
  palpartition: {
    java: [
      'List<List<String>> partition(String s) {',
      '  int n = s.length();',
      '  boolean[][] pal = new boolean[n][n];',
      '  for (int i = 0; i < n; i++) pal[i][i] = true;',
      '  for (int len = 2; len <= n; len++) {',
      '    for (int i = 0; i + len <= n; i++) {',
      '      int j = i + len - 1;',
      '      pal[i][j] = s.charAt(i) == s.charAt(j) && (len == 2 || pal[i + 1][j - 1]);',
      '    }',
      '  }',
      '  List<List<String>> out = new ArrayList<>();',
      '  dfs(s, pal, 0, new ArrayList<>(), out);',
      '  return out;',
      '}',
      'void dfs(String s, boolean[][] pal, int start, List<String> path, List<List<String>> out) {',
      '  if (start == s.length()) { out.add(new ArrayList<>(path)); return; }',
      '  for (int end = start; end < s.length(); end++) {',
      '    if (pal[start][end]) {',
      '      path.add(s.substring(start, end + 1));',
      '      dfs(s, pal, end + 1, path, out);',
      '      path.remove(path.size() - 1);',
      '    }',
      '  }',
      '}',
    ],
    python: [
      'def partition(s):',
      '    n = len(s)',
      '    pal = [[False] * n for _ in range(n)]',
      '    for i in range(n): pal[i][i] = True',
      '    for length in range(2, n + 1):',
      '        for i in range(n - length + 1):',
      '            j = i + length - 1',
      '            pal[i][j] = s[i] == s[j] and (length == 2 or pal[i + 1][j - 1])',
      '    out = []',
      '    def dfs(start, path):',
      '        if start == n:',
      '            out.append(list(path)); return',
      '        for end in range(start, n):',
      '            if pal[start][end]:',
      '                path.append(s[start:end + 1])',
      '                dfs(end + 1, path)',
      '                path.pop()',
      '    dfs(0, [])',
      '    return out',
    ],
    lineMapJava: [1, 8, 18],
    lineMapPython: [1, 8, 14],
  },
};
