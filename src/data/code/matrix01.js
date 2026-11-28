// Code listings for the 01 Matrix module (Phase 32)
// — multi-source BFS seeded with every 0 cell at
// distance 0, so the first wave to reach a 1 comes
// from its nearest 0. Keys are the PSEUDOCODE subkeys
// in Matrix01Visualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE32-DESIGN.md §B3)
// is the 3x3 grid "0,0,0;0,1,0;1,1,1": distances
// [[0,0,0],[0,1,0],[1,2,1]], settle order (1,1),
// (2,0), (2,2), (2,1), in 6 steps.
//
// PSEUDOCODE is verbatim from Matrix01Visualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 '01 matrix: multi-source BFS from every 0 — each 1 gets the distance to its nearest 0'
//   2 'build: queue every 0 cell at distance 0'
//   3 'settle: the first BFS reach fixes a cell distance (neighbours up, right, down, left)'
//
export const CODE = {
  matrix01: {
    java: [
      'int[][] updateMatrix(int[][] grid) {',
      '  int rows = grid.length, cols = grid[0].length;',
      '  int[][] dist = new int[rows][cols];',
      '  Queue<int[]> queue = new ArrayDeque<>();',
      '  for (int r = 0; r < rows; r++)',
      '    for (int c = 0; c < cols; c++)',
      '      if (grid[r][c] == 0) queue.add(new int[]{r, c});',
      '      else dist[r][c] = -1;',
      '  while (!queue.isEmpty()) {',
      '    int[] cell = queue.poll();',
      '    for (int[] d : DIRS) {',
      '      int nr = cell[0] + d[0], nc = cell[1] + d[1];',
      '      if (inBounds(grid, nr, nc) && dist[nr][nc] == -1) {',
      '        dist[nr][nc] = dist[cell[0]][cell[1]] + 1;',
      '        queue.add(new int[]{nr, nc});',
      '      }',
      '    }',
      '  }',
      '  return dist;',
      '}',
    ],
    python: [
      'def update_matrix(grid):',
      '    rows, cols = len(grid), len(grid[0])',
      '    dist = [[0] * cols for _ in range(rows)]',
      '    queue = deque()',
      '    for r in range(rows):',
      '        for c in range(cols):',
      '            if grid[r][c] == 0:',
      '                queue.append((r, c))',
      '            else:',
      '                dist[r][c] = -1',
      '    while queue:',
      '        r, c = queue.popleft()',
      '        for dr, dc in DIRS:',
      '            nr, nc = r + dr, c + dc',
      '            if in_bounds(grid, nr, nc) and dist[nr][nc] == -1:',
      '                dist[nr][nc] = dist[r][c] + 1',
      '                queue.append((nr, nc))',
      '    return dist',
    ],
    lineMapJava: [1, 7, 14],
    lineMapPython: [1, 8, 16],
  },
};
