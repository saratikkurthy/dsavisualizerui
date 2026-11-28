// Code listings for the Number of Islands module
// (Phase 32) — scan the grid; every unvisited land
// cell starts a new island and a DFS floods it,
// marking cells visited (neighbours up, right, down,
// left). Keys are the PSEUDOCODE subkeys in
// IslandsVisualizer.jsx. lineMapJava / lineMapPython
// map pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE32-DESIGN.md §B1)
// is the 4x5 grid "1,1,0,0,0;1,1,0,0,1;0,0,0,1,1;
// 0,0,0,0,0": 2 islands, 7 land cells, visit ids
// 0,1,6,5 then 9,14,13, in 9 steps.
//
// PSEUDOCODE is verbatim from IslandsVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'number of islands: scan the grid; each unvisited land cell starts a new island'
//   2 'build: mark every cell unvisited; islands = 0'
//   3 'visit: DFS from a land cell (neighbours up, right, down, left), marking its whole island'
//
export const CODE = {
  islands: {
    java: [
      'int countIslands(int[][] grid) {',
      '  int rows = grid.length, cols = grid[0].length;',
      '  boolean[][] visited = new boolean[rows][cols];',
      '  int count = 0;',
      '  for (int r = 0; r < rows; r++) {',
      '    for (int c = 0; c < cols; c++) {',
      '      if (grid[r][c] == 1 && !visited[r][c]) {',
      '        count++;',
      '        dfs(grid, visited, r, c);',
      '      }',
      '    }',
      '  }',
      '  return count;',
      '}',
      'void dfs(int[][] grid, boolean[][] visited, int r, int c) {',
      '  visited[r][c] = true;',
      '  for (int[] d : DIRS) {',
      '    int nr = r + d[0], nc = c + d[1];',
      '    if (inBounds(grid, nr, nc) && grid[nr][nc] == 1 && !visited[nr][nc])',
      '      dfs(grid, visited, nr, nc);',
      '  }',
      '}',
    ],
    python: [
      'def count_islands(grid):',
      '    rows, cols = len(grid), len(grid[0])',
      '    visited = [[False] * cols for _ in range(rows)]',
      '    count = 0',
      '    for r in range(rows):',
      '        for c in range(cols):',
      '            if grid[r][c] == 1 and not visited[r][c]:',
      '                count += 1',
      '                dfs(grid, visited, r, c)',
      '    return count',
      '',
      'def dfs(grid, visited, r, c):',
      '    visited[r][c] = True',
      '    for dr, dc in DIRS:',
      '        nr, nc = r + dr, c + dc',
      '        if in_bounds(grid, nr, nc) and grid[nr][nc] == 1 and not visited[nr][nc]:',
      '            dfs(grid, visited, nr, nc)',
    ],
    lineMapJava: [1, 3, 16],
    lineMapPython: [1, 3, 13],
  },
};
