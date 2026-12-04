// Code listings for the Wildcard Matching module
// (Phase 34) — prefix DP: dp[i][j] = s[0..i) matches
// p[0..j); "?" or a letter takes the diagonal, "*"
// either matches nothing (dp[i][j-1]) or absorbs
// s[i-1] and stays (dp[i-1][j]). Keys are the
// PSEUDOCODE subkeys in WildcardMatchVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1
// to the code line that performs that action (1-based),
// or 0 for a comment-only line. The demo
// (PHASE34-DESIGN.md §B2) is s = "adceb", p = "*a*b"
// → true; 22 steps.
//
// PSEUDOCODE is verbatim from WildcardMatchVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'wildcard match: dp[i][j] = true when s[0..i) matches p[0..j)'
//   2 'build: dp[0][0] = true; a leading * matches the empty string'
//   3 'cell: * matches any run of characters; ? matches exactly one'
//
export const CODE = {
  wildcardmatch: {
    java: [
      'boolean isMatch(String s, String p) {',
      '  int n = s.length(), m = p.length();',
      '  boolean[][] dp = new boolean[n + 1][m + 1];',
      '  dp[0][0] = true;',
      '  for (int j = 1; j <= m; j++)',
      "    if (p.charAt(j - 1) == '*') dp[0][j] = dp[0][j - 1];",
      '  for (int i = 1; i <= n; i++) {',
      '    for (int j = 1; j <= m; j++) {',
      "      if (p.charAt(j - 1) == '*') {",
      '        dp[i][j] = dp[i][j - 1] || dp[i - 1][j];',
      "      } else if (p.charAt(j - 1) == '?' || p.charAt(j - 1) == s.charAt(i - 1)) {",
      '        dp[i][j] = dp[i - 1][j - 1];',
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
      '    for j in range(1, m + 1):',
      "        if p[j - 1] == '*': dp[0][j] = dp[0][j - 1]",
      '    for i in range(1, n + 1):',
      '        for j in range(1, m + 1):',
      "            if p[j - 1] == '*':",
      '                dp[i][j] = dp[i][j - 1] or dp[i - 1][j]',
      "            elif p[j - 1] == '?' or p[j - 1] == s[i - 1]:",
      '                dp[i][j] = dp[i - 1][j - 1]',
      '    return dp[n][m]',
    ],
    lineMapJava: [1, 4, 10],
    lineMapPython: [1, 4, 10],
  },
};
