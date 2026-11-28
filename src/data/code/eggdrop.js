// Code listings for the Egg Drop module (Phase 33) —
// the inverted DP: dp[k] = most floors testable with
// the current number of moves and k eggs, filled row by
// row until dp[K] reaches N. Keys are the PSEUDOCODE
// subkeys in EggDropVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code line
// that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE33-DESIGN.md §C1)
// is K = 2 eggs, N = 6 floors: 3 moves; rows m=1
// [0,1,1], m=2 [0,2,3], m=3 [0,3,6]; 5 steps.
//
// PSEUDOCODE is verbatim from EggDropVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'egg drop: dp[m][k] = max floors testable with m moves and k eggs'
//   2 'build: dp[0][k] = 0 — with no moves you test no floors'
//   3 'row: dp[m][k] = dp[m-1][k-1] + dp[m-1][k] + 1; stop when dp[m][K] >= N'
//
export const CODE = {
  eggdrop: {
    java: [
      'int eggDrop(int eggs, int floors) {',
      '  int[] dp = new int[eggs + 1];',
      '  int moves = 0;',
      '  while (dp[eggs] < floors) {',
      '    moves++;',
      '    for (int k = eggs; k >= 1; k--)',
      '      dp[k] = dp[k - 1] + dp[k] + 1;',
      '  }',
      '  return moves;',
      '}',
    ],
    python: [
      'def egg_drop(eggs, floors):',
      '    dp = [0] * (eggs + 1)',
      '    moves = 0',
      '    while dp[eggs] < floors:',
      '        moves += 1',
      '        for k in range(eggs, 0, -1):',
      '            dp[k] = dp[k - 1] + dp[k] + 1',
      '    return moves',
    ],
    lineMapJava: [1, 2, 7],
    lineMapPython: [1, 2, 7],
  },
};
