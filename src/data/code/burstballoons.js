// Code listings for the Burst Balloons module (Phase
// 33) — interval DP over the LAST balloon burst in
// (i, j), with the array padded by imaginary 1s. Keys
// are the PSEUDOCODE subkeys in
// BurstBalloonsVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code line
// that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE33-DESIGN.md §C2)
// is [3,1,5,8] padded to [1,3,1,5,8,1]: maximum 167
// coins over 10 interval cells, balloon 8 bursting
// last; 12 steps.
//
// PSEUDOCODE is verbatim from BurstBalloonsVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'burst balloons: dp[i][j] = max coins from bursting every balloon strictly between i and j'
//   2 'build: pad with 1s — a = [1, ...balloons, 1]; every interval starts at 0'
//   3 'cell: dp[i][j] = max over k of a[i]*a[k]*a[j] + dp[i][k] + dp[k][j] (k bursts last)'
//
export const CODE = {
  burstballoons: {
    java: [
      'int maxCoins(int[] nums) {',
      '  int n = nums.length;',
      '  int[] a = new int[n + 2];',
      '  a[0] = 1; a[n + 1] = 1;',
      '  for (int i = 0; i < n; i++) a[i + 1] = nums[i];',
      '  int[][] dp = new int[n + 2][n + 2];',
      '  for (int len = 2; len <= n + 1; len++) {',
      '    for (int i = 0; i + len <= n + 1; i++) {',
      '      int j = i + len;',
      '      for (int k = i + 1; k < j; k++) {',
      '        int gain = a[i] * a[k] * a[j] + dp[i][k] + dp[k][j];',
      '        if (gain > dp[i][j]) dp[i][j] = gain;',
      '      }',
      '    }',
      '  }',
      '  return dp[0][n + 1];',
      '}',
    ],
    python: [
      'def max_coins(nums):',
      '    a = [1] + nums + [1]',
      '    n = len(a)',
      '    dp = [[0] * n for _ in range(n)]',
      '    for length in range(2, n):',
      '        for i in range(n - length):',
      '            j = i + length',
      '            for k in range(i + 1, j):',
      '                gain = a[i] * a[k] * a[j] + dp[i][k] + dp[k][j]',
      '                dp[i][j] = max(dp[i][j], gain)',
      '    return dp[0][n - 1]',
    ],
    lineMapJava: [1, 4, 11],
    lineMapPython: [1, 2, 9],
  },
};
