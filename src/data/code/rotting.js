// Code listings for the Rotting Oranges module
// (Phase 32) — multi-source BFS from every rotten
// orange, processed level by level so BFS layers are
// minutes; -1 if a fresh orange can never rot. Keys
// are the PSEUDOCODE subkeys in RottingVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1
// to the code line that performs that action (1-based),
// or 0 for a comment-only line. The demo
// (PHASE32-DESIGN.md §B4) is the 3x3 grid
// "2,1,1;1,1,0;0,1,1": 4 minutes, rot order (0,1),
// (1,0) @1, (0,2), (1,1) @2, (2,1) @3, (2,2) @4, in
// 8 steps.
//
// PSEUDOCODE is verbatim from RottingVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'rotting oranges: multi-source BFS — each minute, rot spreads to fresh neighbours'
//   2 'build: queue every rotten orange (2) at minute 0'
//   3 'rot: a fresh orange (1) next to rot turns rotten; its minute is its BFS layer'
//
export const CODE = {
  rotting: {
    java: [
      'int orangesRotting(int[][] grid) {',
      '  int rows = grid.length, cols = grid[0].length;',
      '  Queue<int[]> queue = new ArrayDeque<>();',
      '  int fresh = 0;',
      '  for (int r = 0; r < rows; r++)',
      '    for (int c = 0; c < cols; c++) {',
      '      if (grid[r][c] == 2) queue.add(new int[]{r, c});',
      '      else if (grid[r][c] == 1) fresh++;',
      '    }',
      '  int minutes = 0;',
      '  while (!queue.isEmpty() && fresh > 0) {',
      '    minutes++;',
      '    for (int i = queue.size(); i > 0; i--) {',
      '      int[] cell = queue.poll();',
      '      for (int[] d : DIRS) {',
      '        int nr = cell[0] + d[0], nc = cell[1] + d[1];',
      '        if (inBounds(grid, nr, nc) && grid[nr][nc] == 1) {',
      '          grid[nr][nc] = 2;',
      '          fresh--;',
      '          queue.add(new int[]{nr, nc});',
      '        }',
      '      }',
      '    }',
      '  }',
      '  return fresh == 0 ? minutes : -1;',
      '}',
    ],
    python: [
      'def oranges_rotting(grid):',
      '    rows, cols = len(grid), len(grid[0])',
      '    queue = deque()',
      '    fresh = 0',
      '    for r in range(rows):',
      '        for c in range(cols):',
      '            if grid[r][c] == 2:',
      '                queue.append((r, c))',
      '            elif grid[r][c] == 1:',
      '                fresh += 1',
      '    minutes = 0',
      '    while queue and fresh > 0:',
      '        minutes += 1',
      '        for _ in range(len(queue)):',
      '            r, c = queue.popleft()',
      '            for dr, dc in DIRS:',
      '                nr, nc = r + dr, c + dc',
      '                if in_bounds(grid, nr, nc) and grid[nr][nc] == 1:',
      '                    grid[nr][nc] = 2',
      '                    fresh -= 1',
      '                    queue.append((nr, nc))',
      '    return minutes if fresh == 0 else -1',
    ],
    lineMapJava: [1, 7, 18],
    lineMapPython: [1, 8, 19],
  },
};
