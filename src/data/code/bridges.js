// Code listings for the Bridges & Articulation module
// (Phase 21). The subkey is the module key 'bridges' — the
// pseudocode is the verbatim block from PHASE21-DESIGN.md §A2.
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// Variant: recursive DFS, neighbours in ascending order, disc
// and low initialised together at discovery; a tree edge (u, v)
// is a bridge when low[v] > disc[u]; u is an articulation point
// when some child v has low[v] >= disc[u] (root: more than one
// child).

export const CODE = {
  bridges: {
    java: [
      'void dfs(int u, int parent) {',
      '  disc[u] = low[u] = ++time;',
      '  int children = 0;',
      '  for (int v : neighbours(u)) {',
      '    if (disc[v] == -1) {',
      '      children++;',
      '      dfs(v, u);',
      '      low[u] = Math.min(low[u], low[v]);',
      '      if (low[v] > disc[u]) bridges.add(new int[]{u, v});',
      '      if (parent != -1 && low[v] >= disc[u]) articulation.add(u);',
      '    } else if (v != parent) {',
      '      low[u] = Math.min(low[u], disc[v]);',
      '    }',
      '  }',
      '  if (parent == -1 && children > 1) articulation.add(u);',
      '}',
    ],
    python: [
      'def dfs(u, parent):',
      '    disc[u] = low[u] = next_time()',
      '    children = 0',
      '    for v in neighbours(u):',
      '        if disc[v] == -1:',
      '            children += 1',
      '            dfs(v, u)',
      '            low[u] = min(low[u], low[v])',
      '            if low[v] > disc[u]:',
      '                bridges.append((u, v))',
      '            if parent != -1 and low[v] >= disc[u]:',
      '                articulation.add(u)',
      '        elif v != parent:',
      '            low[u] = min(low[u], disc[v])',
      '    if parent == -1 and children > 1:',
      '        articulation.add(u)',
    ],
    lineMapJava: [2, 4, 5, 7, 8, 9, 11, 12, 10],
    lineMapPython: [2, 4, 5, 7, 8, 9, 13, 14, 11],
  },
};
