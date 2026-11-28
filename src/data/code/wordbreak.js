// Code listings for the Word Break module (Phase 33) —
// prefix DP: dp[i] = the prefix s[0..i) can be
// segmented into dictionary words. Keys are the
// PSEUDOCODE subkeys in WordBreakVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1
// to the code line that performs that action (1-based),
// or 0 for a comment-only line. The demo
// (PHASE33-DESIGN.md §C3) is s = "catsanddog" with dict
// [cat, cats, and, sand, dog]: true, dp =
// [T,F,F,T,T,F,F,T,F,F,T], first-hit splits i=3<-0,
// i=4<-0, i=7<-3, i=10<-7; 12 steps.
//
// PSEUDOCODE is verbatim from WordBreakVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'word break: dp[i] = true when the prefix s[0..i) can be segmented'
//   2 'build: dp[0] = true — the empty prefix always segments'
//   3 'position: dp[i] = true when dp[j] and s[j..i) is a dictionary word (first split wins)'
//
export const CODE = {
  wordbreak: {
    java: [
      'boolean wordBreak(String s, Set<String> dict) {',
      '  int n = s.length();',
      '  boolean[] dp = new boolean[n + 1];',
      '  dp[0] = true;',
      '  for (int i = 1; i <= n; i++) {',
      '    for (int j = 0; j < i; j++) {',
      '      if (dp[j] && dict.contains(s.substring(j, i))) {',
      '        dp[i] = true;',
      '        break;',
      '      }',
      '    }',
      '  }',
      '  return dp[n];',
      '}',
    ],
    python: [
      'def word_break(s, words):',
      '    n = len(s)',
      '    dp = [False] * (n + 1)',
      '    dp[0] = True',
      '    for i in range(1, n + 1):',
      '        for j in range(i):',
      '            if dp[j] and s[j:i] in words:',
      '                dp[i] = True',
      '                break',
      '    return dp[n]',
    ],
    lineMapJava: [1, 4, 7],
    lineMapPython: [1, 4, 7],
  },
};
