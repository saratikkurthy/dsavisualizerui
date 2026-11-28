// Code listings for the Decode Ways module (Phase 33)
// — linear DP counting decodings of a digit string
// (A=1 ... Z=26): a single digit 1-9 adds dp[i-1], a
// pair 10-26 adds dp[i-2]. Keys are the PSEUDOCODE
// subkeys in DecodeWaysVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code line
// that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE33-DESIGN.md §C4)
// is s = "1226": 5 ways, dp = [1,1,2,3,5], per-position
// (one-digit, two-digit) ways (1,0), (1,1), (2,1),
// (3,2); 6 steps.
//
// PSEUDOCODE is verbatim from DecodeWaysVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'decode ways: dp[i] = number of decodings of the prefix s[0..i)'
//   2 'build: dp[0] = 1 — the empty prefix has one (empty) decoding'
//   3 'position: dp[i] = (s[i-1] != 0 ? dp[i-1] : 0) + (10 <= s[i-2..i) <= 26 ? dp[i-2] : 0)'
//
export const CODE = {
  decodeways: {
    java: [
      'int numDecodings(String s) {',
      '  int n = s.length();',
      '  int[] dp = new int[n + 1];',
      '  dp[0] = 1;',
      '  for (int i = 1; i <= n; i++) {',
      "    if (s.charAt(i - 1) != '0') dp[i] += dp[i - 1];",
      '    if (i >= 2) {',
      '      int two = Integer.parseInt(s.substring(i - 2, i));',
      '      if (two >= 10 && two <= 26) dp[i] += dp[i - 2];',
      '    }',
      '  }',
      '  return dp[n];',
      '}',
    ],
    python: [
      'def num_decodings(s):',
      '    n = len(s)',
      '    dp = [0] * (n + 1)',
      '    dp[0] = 1',
      '    for i in range(1, n + 1):',
      "        if s[i - 1] != '0':",
      '            dp[i] += dp[i - 1]',
      '        if i >= 2 and 10 <= int(s[i - 2:i]) <= 26:',
      '            dp[i] += dp[i - 2]',
      '    return dp[n]',
    ],
    lineMapJava: [1, 4, 6],
    lineMapPython: [1, 4, 6],
  },
};
