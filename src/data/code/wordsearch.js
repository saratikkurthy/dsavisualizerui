// Code listings for the Word Search module (Phase 29) —
// backtracking DFS from each cell matching the first letter,
// neighbours in up, right, down, left order. Keys are the
// PSEUDOCODE subkeys in WordSearchVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// The demo (PHASE29-DESIGN.md §A) is the board
// A,B,C,E;S,F,C,S;A,D,E,E with the word "ABCCED": found along
// (0,0),(0,1),(0,2),(1,2),(2,2),(2,1), with 3 dead ends
// (0,3), (1,3), (2,3). Trace: 11 steps (1 build +
// 9 examinations + 1 final).

export const CODE = {
  wordsearch: {
    java: [
      'boolean exist(char[][] board, String word) {',
      '  int rows = board.length;',
      '  int cols = board[0].length;',
      '  for (int r = 0; r < rows; r++) {',
      '    for (int c = 0; c < cols; c++) {',
      '      if (dfs(board, word, 0, r, c)) return true;',
      '    }',
      '  }',
      '  return false;',
      '}',
      '',
      'boolean dfs(char[][] board, String word, int k, int r, int c) {',
      '  if (k == word.length()) return true;',
      '  if (r < 0 || r >= board.length || c < 0 || c >= board[0].length) return false;',
      '  if (board[r][c] != word.charAt(k)) return false;',
      '  char saved = board[r][c];',
      "  board[r][c] = '#';",
      '  int[][] dirs = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};',
      '  for (int[] d : dirs) {',
      '    if (dfs(board, word, k + 1, r + d[0], c + d[1])) return true;',
      '  }',
      '  board[r][c] = saved;',
      '  return false;',
      '}',
    ],
    python: [
      'def exist(board, word):',
      '    rows, cols = len(board), len(board[0])',
      '    def dfs(k, r, c):',
      '        if k == len(word):',
      '            return True',
      '        if r < 0 or r >= rows or c < 0 or c >= cols:',
      '            return False',
      '        if board[r][c] != word[k]:',
      '            return False',
      '        saved = board[r][c]',
      "        board[r][c] = '#'",
      '        for dr, dc in ((-1, 0), (0, 1), (1, 0), (0, -1)):',
      '            if dfs(k + 1, r + dr, c + dc):',
      '                return True',
      '        board[r][c] = saved',
      '        return False',
      '    for r in range(rows):',
      '        for c in range(cols):',
      '            if dfs(0, r, c):',
      '                return True',
      '    return False',
    ],
    // PSEUDOCODE in WordSearchVisualizer.jsx (3 lines, verbatim):
    //   1 'word search: DFS from the first letter, trying neighbours up, right, down, left'
    //   2 'build: start at every cell matching the first letter (the demo starts at (0,0))'
    //   3 'examine the neighbour: match → step in and continue; no match → dead end, backtrack'
    // Line 1 is the header comment -> 0. Line 2 -> the dfs
    // call that starts the search from a matching cell; line 3
    // -> the recursive neighbour examination inside dfs.
    lineMapJava: [0, 6, 20],
    lineMapPython: [0, 19, 13],
  },
};
