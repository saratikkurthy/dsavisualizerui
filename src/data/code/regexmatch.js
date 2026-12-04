// Code listings for the Regex Matching module (Phase
// 34) — prefix DP: dp[i][j] = s[0..i) matches p[0..j);
// a letter or "." takes the diagonal, "*" either skips
// the pair (dp[i][j-2]) or consumes s[i-1] in the same
// column. Keys are the PSEUDOCODE subkeys in
// RegexMatchVisualizer.jsx. lineMapJava / lineMapPython
// map pseudocode line i+1 to the code line that performs
// that action (1-based), or 0 for a comment-only line.
// The demo (PHASE34-DESIGN.md §B1) is s = "aab",
// p = "c*a*b" → true; dp[3][5] = 1; 17 steps.
//
// PSEUDOCODE is verbatim from RegexMatchVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'regex match: dp[i][j] = true when s[0..i) matches p[0..j)'
//   2 'build: dp[0][0] = true; a * in the pattern can erase the element before it'
//   3 'cell: * uses its element zero or more times; . matches any single character'
//
export const CODE = {
  regexmatch: {
    java: [
      'boolean isMatch(String s, String p) {',
      '  int n = s.length(), m = p.length();',
      '  boolean[][] dp = new boolean[n + 1][m + 1];',
      '  dp[0][0] = true;',
      '  for (int j = 2; j <= m; j++)',
      "    if (p.charAt(j - 1) == '*') dp[0][j] = dp[0][j - 2];",
      '  for (int i = 1; i <= n; i++) {',
      '    for (int j = 1; j <= m; j++) {',
      "      if (p.charAt(j - 1) == '*') {",
      '        dp[i][j] = dp[i][j - 2] || (dp[i - 1][j] &&',
      "            (p.charAt(j - 2) == '.' || p.charAt(j - 2) == s.charAt(i - 1)));",
      '      } else {',
      '        dp[i][j] = dp[i - 1][j - 1] &&',
      "            (p.charAt(j - 1) == '.' || p.charAt(j - 1) == s.charAt(i - 1));",
      '      }',
      '    }',
      '  }',
      '  return dp[n][m];',
      '}',
    ],
    python: [
      'def is_match(s, p):',
      '    n, m = len(s), len(p)',
      '    dp = [[False] * (m + 1) for _ in range(n + 1)]',
      '    dp[0][0] = True',
      '    for j in range(2, m + 1):',
      "        if p[j - 1] == '*': dp[0][j] = dp[0][j - 2]",
      '    for i in range(1, n + 1):',
      '        for j in range(1, m + 1):',
      "            if p[j - 1] == '*':",
      '                dp[i][j] = dp[i][j - 2] or (dp[i - 1][j] and',
      "                    (p[j - 2] == '.' or p[j - 2] == s[i - 1]))",
      '            else:',
      '                dp[i][j] = (dp[i - 1][j - 1] and',
      "                    (p[j - 1] == '.' or p[j - 1] == s[i - 1]))",
      '    return dp[n][m]',
    ],
    lineMapJava: [1, 4, 10],
    lineMapPython: [1, 4, 10],
  },
};
