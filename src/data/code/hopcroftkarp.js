// Code listings for the Hopcroft-Karp module (Phase 25).
// Keys are the PSEUDOCODE subkeys in HopcroftKarpVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The PSEUDOCODE is the visualizer's verbatim single array
// (3 lines — the design's BFS steps are line 2, DFS steps line 3):
//   1 'pairU = {}, pairV = {}  # every vertex free'
//   2 'BFS from free left vertices: layer by distance'
//   3 'DFS: follow layers to augment shortest paths'
// The demo (PHASE25-DESIGN.md §A4): left L1..L3 (ids 0,1,2),
// right R1..R3 (ids 3,4,5), edges 0-3, 0-4, 1-4, 1-5, 2-3;
// matching {0:4, 1:5, 2:3}, size 3, in 2 phases (phase 1 finds
// 0->4 and 1->5, phase 2 finds 2->3).

export const CODE = {
  hopcroftkarp: {
    java: [
      'int[] pairU = new int[nLeft];',
      'int[] pairV = new int[nRight];',
      'Arrays.fill(pairU, -1);',
      'Arrays.fill(pairV, -1);',
      '',
      'boolean bfs() {',
      '  Queue<Integer> q = new ArrayDeque<>();',
      '  for (int u = 0; u < nLeft; u++) {',
      '    if (pairU[u] == -1) { dist[u] = 0; q.add(u); }',
      '    else dist[u] = -1;',
      '  }',
      '  boolean found = false;',
      '  while (!q.isEmpty()) {',
      '    int u = q.remove();',
      '    for (int v : adj[u]) {',
      '      int pu = pairV[v];',
      '      if (pu == -1) found = true;',
      '      else if (dist[pu] == -1) { dist[pu] = dist[u] + 1; q.add(pu); }',
      '    }',
      '  }',
      '  return found;',
      '}',
      '',
      'boolean dfs(int u) {',
      '  for (int v : adj[u]) {',
      '    int pu = pairV[v];',
      '    if (pu == -1 || (dist[pu] == dist[u] + 1 && dfs(pu))) {',
      '      pairU[u] = v;',
      '      pairV[v] = u;',
      '      return true;',
      '    }',
      '  }',
      '  dist[u] = -1;',
      '  return false;',
      '}',
    ],
    python: [
      'pair_u = [-1] * n_left',
      'pair_v = [-1] * n_right',
      'dist = [0] * n_left',
      '',
      'def bfs():',
      '    q = deque()',
      '    for u in range(n_left):',
      '        if pair_u[u] == -1:',
      '            dist[u] = 0',
      '            q.append(u)',
      '        else:',
      '            dist[u] = -1',
      '    found = False',
      '    while q:',
      '        u = q.popleft()',
      '        for v in adj[u]:',
      '            pu = pair_v[v]',
      '            if pu == -1:',
      '                found = True',
      '            elif dist[pu] == -1:',
      '                dist[pu] = dist[u] + 1',
      '                q.append(pu)',
      '    return found',
      '',
      'def dfs(u):',
      '    for v in adj[u]:',
      '        pu = pair_v[v]',
      '        if pu == -1 or (dist[pu] == dist[u] + 1 and dfs(pu)):',
      '            pair_u[u] = v',
      '            pair_v[v] = u',
      '            return True',
      '    dist[u] = -1',
      '    return False',
    ],
    lineMapJava: [1, 6, 24],
    lineMapPython: [1, 5, 25],
  },
};
