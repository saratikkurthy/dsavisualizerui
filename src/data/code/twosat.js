// Code listings for the 2-SAT module (Phase 34) —
// implication graph (two nodes per variable) +
// Kosaraju SCC: unsatisfiable iff x and ¬x share an
// SCC, else x is true when comp[x] > comp[¬x]. Keys
// are the PSEUDOCODE subkeys in TwoSatVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1
// to the code line that performs that action (1-based),
// or 0 for a comment-only line. The demo
// (PHASE34-DESIGN.md §A1) is clauses "1,2;-1,3;-2,-3;2,3":
// SCCs {1,2,5} and {0,3,4}, assignment x1=F, x2=T,
// x3=F, 8 steps.
//
// PSEUDOCODE is verbatim from TwoSatVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 '2-SAT: build the implication graph, then find its SCCs'
//   2 'build: one node per literal — x and ¬x for every variable'
//   3 'clause (a ∨ b): add edges ¬a → b and ¬b → a'
//   4 'SCCs (Kosaraju): a variable and its negation in one SCC means unsatisfiable'
//
export const CODE = {
  twosat: {
    java: [
      'int[] twoSat(int n, int[][] clauses) {',
      '  int N = 2 * n;',
      '  List<List<Integer>> g = new ArrayList<>(), rg = new ArrayList<>();',
      '  for (int i = 0; i < N; i++) { g.add(new ArrayList<>()); rg.add(new ArrayList<>()); }',
      '  for (int[] c : clauses) {',
      '    int a = lit(c[0]), b = lit(c[1]);',
      '    g.get(a ^ 1).add(b); rg.get(b).add(a ^ 1);',
      '    g.get(b ^ 1).add(a); rg.get(a).add(b ^ 1);',
      '  }',
      '  boolean[] seen = new boolean[N];',
      '  List<Integer> order = new ArrayList<>();',
      '  for (int v = 0; v < N; v++) if (!seen[v]) dfs1(g, v, seen, order);',
      '  int[] comp = new int[N];',
      '  Arrays.fill(comp, -1);',
      '  int cid = 0;',
      '  for (int i = N - 1; i >= 0; i--) {',
      '    int v = order.get(i);',
      '    if (comp[v] == -1) dfs2(rg, v, cid++, comp);',
      '  }',
      '  int[] assign = new int[n];',
      '  for (int i = 0; i < n; i++) {',
      '    if (comp[2 * i] == comp[2 * i + 1]) return null;',
      '    assign[i] = comp[2 * i + 1] > comp[2 * i] ? 1 : 0;',
      '  }',
      '  return assign;',
      '}',
    ],
    python: [
      'def two_sat(n, clauses):',
      '    N = 2 * n',
      '    g = [[] for _ in range(N)]',
      '    rg = [[] for _ in range(N)]',
      '    def lit(x):',
      '        return 2 * (abs(x) - 1) + (1 if x > 0 else 0)',
      '    for a, b in clauses:',
      '        pa, pb = lit(a), lit(b)',
      '        g[pa ^ 1].append(pb); rg[pb].append(pa ^ 1)',
      '        g[pb ^ 1].append(pa); rg[pa].append(pb ^ 1)',
      '    seen = [False] * N',
      '    order = []',
      '    def dfs1(v):',
      '        seen[v] = True',
      '        for w in g[v]:',
      '            if not seen[w]: dfs1(w)',
      '        order.append(v)',
      '    for v in range(N):',
      '        if not seen[v]: dfs1(v)',
      '    comp = [-1] * N',
      '    def dfs2(v, c):',
      '        comp[v] = c',
      '        for w in rg[v]:',
      '            if comp[w] == -1: dfs2(w, c)',
      '    cid = 0',
      '    for v in reversed(order):',
      '        if comp[v] == -1:',
      '            dfs2(v, cid); cid += 1',
      '    assign = []',
      '    for i in range(n):',
      '        if comp[2 * i] == comp[2 * i + 1]:',
      '            return None',
      '        assign.append(1 if comp[2 * i + 1] > comp[2 * i] else 0)',
      '    return assign',
    ],
    lineMapJava: [1, 2, 7, 18],
    lineMapPython: [1, 2, 9, 28],
  },
};
