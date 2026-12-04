// Code listings for the Distinct Subsequences module
// (Phase 34) — counting DP: dp[i][j] = ways for t[0..j)
// to appear in s[0..i); skip s[i-1] (dp[i-1][j]) and,
// on a character match, also use it (dp[i-1][j-1]).
// Keys are the PSEUDOCODE subkeys in
// DistinctSubseqVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE34-DESIGN.md §B4)
// is s = "babgbag", t = "bag" → 5; 23 steps.
//
// PSEUDOCODE is verbatim from DistinctSubseqVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'distinct subsequences: dp[i][j] = ways to form t[0..j) from s[0..i)'
//   2 'build: dp[i][0] = 1 — the empty target is formed exactly one way'
//   3 'cell: dp[i][j] = dp[i-1][j] + (s[i-1] == t[j-1] ? dp[i-1][j-1] : 0)'
//
export const CODE = {
  distinctsubseq: {
    java: [
      'int numDistinct(String s, String t) {',
      '  int n = s.length(), m = t.length();',
      '  int[][] dp = new int[n + 1][m + 1];',
      '  for (int i = 0; i <= n; i++) dp[i][0] = 1;',
      '  for (int i = 1; i <= n; i++) {',
      '    for (int j = 1; j <= m; j++) {',
      '      dp[i][j] = dp[i - 1][j];',
      '      if (s.charAt(i - 1) == t.charAt(j - 1))',
      '        dp[i][j] += dp[i - 1][j - 1];',
      '    }',
      '  }',
      '  return dp[n][m];',
      '}',
    ],
    python: [
      'def num_distinct(s, t):',
      '    n, m = len(s), len(t)',
      '    dp = [[0] * (m + 1) for _ in range(n + 1)]',
      '    for i in range(n + 1): dp[i][0] = 1',
      '    for i in range(1, n + 1):',
      '        for j in range(1, m + 1):',
      '            dp[i][j] = dp[i - 1][j]',
      '            if s[i - 1] == t[j - 1]:',
      '                dp[i][j] += dp[i - 1][j - 1]',
      '    return dp[n][m]',
    ],
    lineMapJava: [1, 4, 7],
    lineMapPython: [1, 4, 7],
  },
};
