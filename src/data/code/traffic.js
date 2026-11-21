// Code listings for the Traffic-Aware Dijkstra module (Phase 23).
// The subkey is the module key 'traffic' — the pseudocode is
// the verbatim block from PHASE23-DESIGN.md §A5. lineMap[i] maps
// pseudocode line i+1 to the code line that performs that action
// (1-based), or 0 for a comment-only line. Variant: snapshot
// model — each edge's weight is fixed for the whole trip, looked
// up once from the departure hour: base x its rush factor when
// 7 <= hour <= 9 (rush hour), otherwise base x 1. The rush
// factors arrive parallel to the edge list.

export const CODE = {
  traffic: {
    java: [
      'int[] trafficDijkstra(int[][] edges, double[] rush, int n, int s, int t, int hour) {',
      '  double[] eff = new double[edges.length];',
      '  boolean rushHour = hour >= 7 && hour <= 9;',
      '  for (int i = 0; i < edges.length; i++) eff[i] = edges[i][2] * (rushHour ? rush[i] : 1);',
      '  double[] dist = new double[n];',
      '  Arrays.fill(dist, Double.MAX_VALUE);',
      '  int[] par = new int[n];',
      '  Arrays.fill(par, -1);',
      '  dist[s] = 0;',
      '  PriorityQueue<double[]> pq = new PriorityQueue<>(Comparator.comparingDouble((double[] a) -> a[0]).thenComparingDouble(a -> a[1]));',
      '  pq.offer(new double[] { 0, s });',
      '  while (!pq.isEmpty()) {',
      '    int u = (int) pq.poll()[1];',
      '    for (int i = 0; i < edges.length; i++) {',
      '      int v = -1;',
      '      if (edges[i][0] == u) v = edges[i][1];',
      '      else if (edges[i][1] == u) v = edges[i][0];',
      '      else continue;',
      '      if (dist[u] + eff[i] < dist[v]) { dist[v] = dist[u] + eff[i]; par[v] = u; pq.offer(new double[] { dist[v], v }); }',
      '    }',
      '  }',
      '  List<Integer> path = new ArrayList<>();',
      '  for (int x = t; x != -1; x = par[x]) path.add(0, x);',
      '  return path.stream().mapToInt(i -> i).toArray();',
      '}',
    ],
    python: [
      'import heapq',
      '',
      'def traffic_dijkstra(edges, rush, n, s, t, hour):',
      '    rush_hour = 7 <= hour <= 9',
      '    eff = [w * (rush[i] if rush_hour else 1) for i, (_, _, w) in enumerate(edges)]',
      '    INF = float("inf")',
      '    dist = [INF] * n',
      '    par = [-1] * n',
      '    dist[s] = 0',
      '    pq = [(0, s)]',
      '    while pq:',
      '        _, u = heapq.heappop(pq)',
      '        for i, (a, b, _) in enumerate(edges):',
      '            v = b if a == u else a if b == u else -1',
      '            if v == -1:',
      '                continue',
      '            if dist[u] + eff[i] < dist[v]:',
      '                dist[v] = dist[u] + eff[i]',
      '                par[v] = u',
      '                heapq.heappush(pq, (dist[v], v))',
      '    path = []',
      '    x = t',
      '    while x != -1:',
      '        path.insert(0, x)',
      '        x = par[x]',
      '    return path',
    ],
    lineMapJava: [1, 13, 19, 24],
    lineMapPython: [3, 12, 17, 26],
  },
};
