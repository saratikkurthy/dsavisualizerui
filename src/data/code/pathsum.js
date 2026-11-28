// Code listings for the Path Sum module (Phase 32) —
// DFS carries the running root-path sum, adding on
// the way down and removing on backtrack; at a leaf
// the path is recorded when the sum equals the
// target. Keys are the PSEUDOCODE subkeys in
// PathSumVisualizer.jsx. lineMapJava / lineMapPython
// map pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE32-DESIGN.md §C3)
// is the tree (0,1),(0,2),(1,3),(1,4),(2,5),(2,6),
// (4,7) with values [5,3,8,2,4,1,6,7] and target 14:
// only 0->2->5 (5+8+1) matches, in 10 steps.
//
// PSEUDOCODE is verbatim from PathSumVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'path-sum(target): DFS down every root path, keeping the running sum; record a path when a leaf hits the target'
//   2 'build the tree (root 0); note the target'
//   3 'visit: add the node value to the running sum; at a leaf, check the sum against the target'
//
export const CODE = {
  pathsum: {
    java: [
      'List<List<Integer>> pathSum(List<int[]> edges, int[] values, int target) {',
      '  List<List<Integer>> children = buildChildren(edges, values.length);',
      '  List<List<Integer>> found = new ArrayList<>();',
      '  dfs(children, values, 0, 0, target, new ArrayList<>(), found);',
      '  return found;',
      '}',
      'void dfs(List<List<Integer>> children, int[] values, int u, int sum,',
      '         int target, List<Integer> path, List<List<Integer>> found) {',
      '  sum += values[u];',
      '  path.add(u);',
      '  if (children.get(u).isEmpty()) {',
      '    if (sum == target) found.add(new ArrayList<>(path));',
      '  } else {',
      '    for (int v : children.get(u))',
      '      dfs(children, values, v, sum, target, path, found);',
      '  }',
      '  path.remove(path.size() - 1);',
      '}',
    ],
    python: [
      'def path_sum(edges, values, target):',
      '    children = build_children(edges, len(values))',
      '    found = []',
      '    dfs(children, values, 0, 0, target, [], found)',
      '    return found',
      '',
      'def dfs(children, values, u, total, target, path, found):',
      '    total += values[u]',
      '    path.append(u)',
      '    if not children[u]:',
      '        if total == target:',
      '            found.append(list(path))',
      '    else:',
      '        for v in children[u]:',
      '            dfs(children, values, v, total, target, path, found)',
      '    path.pop()',
    ],
    lineMapJava: [1, 2, 9],
    lineMapPython: [1, 2, 8],
  },
};
