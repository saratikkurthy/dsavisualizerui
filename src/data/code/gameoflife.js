// Code listings for the Game of Life module (Phase 33)
// — one generation of Conway's cellular automaton:
// live cells survive with 2-3 live neighbours, dead
// cells are born with exactly 3; all decisions read the
// current grid. Keys are the PSEUDOCODE subkeys in
// GameOfLifeVisualizer.jsx. lineMapJava / lineMapPython
// map pseudocode line i+1 to the code line that performs
// that action (1-based), or 0 for a comment-only line.
// The demo (PHASE33-DESIGN.md §B1) is a vertical blinker
// on a 4x4 grid: births (1,0),(1,2), deaths (0,1),(2,1),
// 3 live cells in both generations, 18 steps.
//
// PSEUDOCODE is verbatim from GameOfLifeVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'game of life: one generation — every cell counts its 8 neighbours, then all cells update together'
//   2 'build: count the live cells in the current generation'
//   3 'cell: live with 2–3 neighbours survives; dead with exactly 3 is born; otherwise dead'
//
export const CODE = {
  gameoflife: {
    java: [
      'int[][] nextGeneration(int[][] grid) {',
      '  int rows = grid.length, cols = grid[0].length;',
      '  int liveCells = countLive(grid);',
      '  int[][] next = new int[rows][cols];',
      '  for (int r = 0; r < rows; r++) {',
      '    for (int c = 0; c < cols; c++) {',
      '      int live = countNeighbours(grid, r, c);',
      '      if (grid[r][c] == 1)',
      '        next[r][c] = (live == 2 || live == 3) ? 1 : 0;',
      '      else',
      '        next[r][c] = (live == 3) ? 1 : 0;',
      '    }',
      '  }',
      '  return next;',
      '}',
    ],
    python: [
      'def next_generation(grid):',
      '    rows, cols = len(grid), len(grid[0])',
      '    live_cells = sum(sum(row) for row in grid)',
      '    nxt = [[0] * cols for _ in range(rows)]',
      '    for r in range(rows):',
      '        for c in range(cols):',
      '            live = count_neighbours(grid, r, c)',
      '            if grid[r][c] == 1:',
      '                nxt[r][c] = 1 if live in (2, 3) else 0',
      '            else:',
      '                nxt[r][c] = 1 if live == 3 else 0',
      '    return nxt',
    ],
    lineMapJava: [1, 3, 9],
    lineMapPython: [1, 3, 9],
  },
};
