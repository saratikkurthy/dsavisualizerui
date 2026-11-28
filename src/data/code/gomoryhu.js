// Code listings for the Gomory-Hu Tree module (Phase
// 32) — repeatedly split one component by a minimum
// s-t cut (max flow, other components contracted) and
// join the halves with a tree edge weighted by the cut
// value; n-1 cuts answer every pairwise min cut. Keys
// are the PSEUDOCODE subkeys in GomoryHuVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1
// to the code line that performs that action (1-based),
// or 0 for a comment-only line. The demo
// (PHASE32-DESIGN.md §A3) is the Stoer-Wagner graph
// 0-1:3, 0-2:2, 1-2:4, 1-3:2, 2-3:3: tree (0,1,5),
// (1,2,8), (2,3,5) from cuts (0,1)=5, (1,2)=8,
// (2,3)=5, in 5 steps.
//
// PSEUDOCODE is verbatim from GomoryHuVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'components = { all vertices }'
//   2 'start: one component, empty tree'
//   3 'split a component along its min s–t cut; add a tree edge'
//   4 'repeat until every component is a single vertex'
//   5 '// min cut(u, v) = smallest edge on the tree path'
//
export const CODE = {
  gomoryhu: {
    java: [
      'List<Edge> gomoryHu(List<Edge> edges, int n) {',
      '  List<Set<Integer>> comps = new ArrayList<>();',
      '  comps.add(allVertices(n));',
      '  List<Edge> tree = new ArrayList<>();',
      '  while (true) {',
      '    Set<Integer> comp = firstBig(comps);',
      '    if (comp == null) break;',
      '    int s = smallest(comp), t = secondSmallest(comp);',
      '    Cut cut = minCut(edges, comps, comp, s, t);',
      '    comps.remove(comp);',
      '    comps.add(cut.sideS);',
      '    comps.add(cut.sideT);',
      '    tree.add(new Edge(rep(cut.sideS), rep(cut.sideT), cut.value));',
      '    rewire(tree, comps, comp, cut);',
      '  }',
      '  return tree;',
      '}',
    ],
    python: [
      'def gomory_hu(edges, n):',
      '    comps = [set(range(n))]',
      '    tree = []',
      '    while True:',
      '        comp = first_big(comps)',
      '        if comp is None:',
      '            break',
      '        s, t = two_smallest(comp)',
      '        cut = min_cut(edges, comps, comp, s, t)',
      '        comps.remove(comp)',
      '        comps.append(cut.side_s)',
      '        comps.append(cut.side_t)',
      '        tree.append((rep(cut.side_s), rep(cut.side_t), cut.value))',
      '        rewire(tree, comps, comp, cut)',
      '    return tree',
    ],
    lineMapJava: [3, 4, 9, 5, 0],
    lineMapPython: [2, 3, 9, 4, 0],
  },
};
