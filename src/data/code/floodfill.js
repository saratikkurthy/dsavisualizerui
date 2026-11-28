// Code listings for the Flood Fill module (Phase 32)
// — BFS from the start cell recolors the connected
// region of cells with the start cell's original
// color; recolored cells stop matching, so no separate
// visited set is needed. Keys are the PSEUDOCODE
// subkeys in FloodFillVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE32-DESIGN.md §B2)
// is the 3x4 grid "1,1,1,1;1,1,0,1;1,0,1,1", start
// (1,1), new color 2: 10 fills in 12 steps, only the
// two 0s survive.
//
// PSEUDOCODE is verbatim from FloodFillVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'flood fill: repaint the connected region around the start cell with the new colour'
//   2 'build: note the start cell colour; queue the start cell'
//   3 'fill: repaint the cell, queue its same-colour neighbours (up, right, down, left)'
//
export const CODE = {
  floodfill: {
    java: [
      'int[][] floodFill(int[][] grid, int sr, int sc, int newColor) {',
      '  int oldColor = grid[sr][sc];',
      '  if (oldColor == newColor) return grid;',
      '  Queue<int[]> queue = new ArrayDeque<>();',
      '  queue.add(new int[]{sr, sc});',
      '  grid[sr][sc] = newColor;',
      '  while (!queue.isEmpty()) {',
      '    int[] cell = queue.poll();',
      '    for (int[] d : DIRS) {',
      '      int nr = cell[0] + d[0], nc = cell[1] + d[1];',
      '      if (inBounds(grid, nr, nc) && grid[nr][nc] == oldColor) {',
      '        grid[nr][nc] = newColor;',
      '        queue.add(new int[]{nr, nc});',
      '      }',
      '    }',
      '  }',
      '  return grid;',
      '}',
    ],
    python: [
      'def flood_fill(grid, sr, sc, new_color):',
      '    old_color = grid[sr][sc]',
      '    if old_color == new_color:',
      '        return grid',
      '    queue = deque([(sr, sc)])',
      '    grid[sr][sc] = new_color',
      '    while queue:',
      '        r, c = queue.popleft()',
      '        for dr, dc in DIRS:',
      '            nr, nc = r + dr, c + dc',
      '            if in_bounds(grid, nr, nc) and grid[nr][nc] == old_color:',
      '                grid[nr][nc] = new_color',
      '                queue.append((nr, nc))',
      '    return grid',
    ],
    lineMapJava: [1, 5, 12],
    lineMapPython: [1, 5, 12],
  },
};
