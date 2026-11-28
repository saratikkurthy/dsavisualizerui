// Code listings for the Maximum Clique module (Phase
// 33) — plain Bron-Kerbosch (no pivot) enumerating
// maximal cliques with the (R, P, X) recursion and
// keeping the largest. Keys are the PSEUDOCODE subkeys
// in MaxCliqueVisualizer.jsx. lineMapJava /
// lineMapPython map pseudocode line i+1 to the code line
// that performs that action (1-based), or 0 for a
// comment-only line. The demo (PHASE33-DESIGN.md §A2)
// is K4 on {0,1,2,3} plus pendants (3,4),(4,5): max
// clique [0,1,2,3] (size 4), 20 recursive calls, 22
// steps.
//
// PSEUDOCODE is verbatim from MaxCliqueVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'Bron-Kerbosch: extend R from P, never revisit X'
//   2 'build: R = {}, P = all vertices, X = {}'
//   3 'call: R grows by one vertex from P; P and X shrink to its neighbours'
//
export const CODE = {
  maxclique: {
    java: [
      'void bronKerbosch(Set<Integer> r, Set<Integer> p,',
      '                  Set<Integer> x, List<Set<Integer>> g) {',
      '  if (p.isEmpty() && x.isEmpty()) {',
      '    if (r.size() > best.size()) best = new HashSet<>(r);',
      '    return;',
      '  }',
      '  for (int v : new ArrayList<>(p)) {',
      '    Set<Integer> nr = union(r, v);',
      '    bronKerbosch(nr, intersect(p, g.get(v)),',
      '                 intersect(x, g.get(v)), g);',
      '    p.remove(v);',
      '    x.add(v);',
      '  }',
      '}',
    ],
    python: [
      'def bron_kerbosch(r, p, x, g, best):',
      '    if not p and not x:',
      '        if len(r) > len(best[0]):',
      '            best[0] = set(r)',
      '        return',
      '    for v in list(p):',
      '        bron_kerbosch(r | {v}, p & g[v], x & g[v], g, best)',
      '        p.remove(v)',
      '        x.add(v)',
    ],
    lineMapJava: [1, 1, 9],
    lineMapPython: [1, 1, 7],
  },
};
