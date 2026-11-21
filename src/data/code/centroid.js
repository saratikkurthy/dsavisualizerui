// Code listings for the Centroid Decomposition module (Phase 25).
// Keys are the PSEUDOCODE subkeys in CentroidVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The PSEUDOCODE is the visualizer's verbatim single array
// (4 lines — the design's pick steps are line 2, the centroid
// choice, so line 1 is the header comment, line 3 the recursion,
// line 4 the level rule):
//   1 '# centroid decomposition: recurse on the middle of the tree'
//   2 'centroid = the node whose removal leaves the smallest largest piece'
//   3 'recurse on each remaining component; the centroid becomes their parent'
//   4 'levels grow by 1 per recursion — a query climbs at most log n centroids'
// The demo tree (PHASE25-DESIGN.md §A2, same 8 nodes as HLD):
// centroid picks in order 1, 2, 0, 5, 3, 4, 6, 7 with levels
// {1:0, 2:1, 3:1, 4:1, 0:2, 5:2, 6:2, 7:2} and centroid parents
// {2:1, 3:1, 4:1, 0:2, 5:2, 6:4, 7:4}.

export const CODE = {
  centroid: {
    java: [
      'boolean[] removed;',
      'int[] centroidParent, level, size;',
      '',
      'int dfsSize(int u, int p) {',
      '  size[u] = 1;',
      '  for (int v : adj[u]) if (v != p && !removed[v]) size[u] += dfsSize(v, u);',
      '  return size[u];',
      '}',
      '',
      'int findCentroid(int entry) {',
      '  int n = dfsSize(entry, -1);',
      '  int c = entry, p = -1;',
      '  while (true) {',
      '    boolean found = true;',
      '    for (int v : adj[c]) {',
      '      if (v == p || removed[v]) continue;',
      '      if (size[v] > n / 2) { p = c; c = v; found = false; break; }',
      '    }',
      '    if (found) return c;',
      '  }',
      '}',
      '',
      'void decompose(int entry, int parent, int depth) {',
      '  int c = findCentroid(entry);',
      '  centroidParent[c] = parent;',
      '  level[c] = depth;',
      '  removed[c] = true;',
      '  for (int v : adj[c]) if (!removed[v]) decompose(v, c, depth + 1);',
      '}',
    ],
    python: [
      'removed = set()',
      'centroid_parent, level, size = {}, {}, {}',
      '',
      'def dfs_size(u, p):',
      '    size[u] = 1',
      '    for v in adj[u]:',
      '        if v != p and v not in removed:',
      '            size[u] += dfs_size(v, u)',
      '    return size[u]',
      '',
      'def find_centroid(entry):',
      '    n = dfs_size(entry, -1)',
      '    c, p = entry, -1',
      '    while True:',
      '        moved = False',
      '        for v in adj[c]:',
      '            if v == p or v in removed:',
      '                continue',
      '            if size[v] > n // 2:',
      '                p, c, moved = c, v, True',
      '                break',
      '        if not moved:',
      '            return c',
      '',
      'def decompose(entry, parent, depth):',
      '    c = find_centroid(entry)',
      '    centroid_parent[c] = parent',
      '    level[c] = depth',
      '    removed.add(c)',
      '    for v in adj[c]:',
      '        if v not in removed:',
      '            decompose(v, c, depth + 1)',
    ],
    lineMapJava: [1, 10, 23, 26],
    lineMapPython: [1, 11, 25, 28],
  },
};
