// Code listings for the Pathfinding module (Phase 20).
// The subkey is the module key 'pathfinding' —
// PathfindingVisualizer has a single pseudocode block.
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// A* with 4-directional movement, cost 1 per step and the
// Manhattan distance heuristic, matching the traced backend.

export const CODE = {
  pathfinding: {
    java: [
      'List<Cell> aStar(Cell start, Cell goal) {',
      '  PriorityQueue<Node> open = new PriorityQueue<>(comparingInt(n -> n.f));',
      '  Map<Cell, Integer> g = new HashMap<>();',
      '  Map<Cell, Cell> cameFrom = new HashMap<>();',
      '  g.put(start, 0);',
      '  open.add(new Node(start, manhattan(start, goal)));',
      '  Set<Cell> closed = new HashSet<>();',
      '  while (!open.isEmpty()) {',
      '    Cell cur = open.remove().cell;',
      '    if (cur.equals(goal)) return path(cameFrom, goal);',
      '    closed.add(cur);',
      '    for (Cell nb : neighbours(cur)) {',
      '      if (closed.contains(nb) || isWall(nb)) continue;',
      '      int ng = g.get(cur) + 1;',
      '      if (ng < g.getOrDefault(nb, Integer.MAX_VALUE)) {',
      '        g.put(nb, ng);',
      '        cameFrom.put(nb, cur);',
      '        open.add(new Node(nb, ng + manhattan(nb, goal)));',
      '      }',
      '    }',
      '  }',
      '  return List.of();',
      '}',
    ],
    python: [
      'def a_star(start, goal):',
      '    open_heap = [(manhattan(start, goal), start)]',
      '    g = {start: 0}',
      '    came_from, closed = {}, set()',
      '    while open_heap:',
      '        _, cur = heapq.heappop(open_heap)',
      '        if cur == goal: return path(came_from, goal)',
      '        closed.add(cur)',
      '        for nb in neighbours(cur):',
      '            if nb in closed or is_wall(nb): continue',
      '            ng = g[cur] + 1',
      '            if ng < g.get(nb, float("inf")):',
      '                g[nb] = ng',
      '                came_from[nb] = cur',
      '                heapq.heappush(open_heap, (ng + manhattan(nb, goal), nb))',
      '    return []',
    ],
    lineMapJava: [1, 5, 6, 9, 10, 11],
    lineMapPython: [1, 3, 2, 6, 7, 8],
  },
};
