// Code listings for the Closest Pair module (Phase 24).
// The subkey is the module key 'closestpair'. The pseudocode
// lines below are verbatim from ClosestPairVisualizer.jsx's
// PSEUDOCODE (the design carries the algorithm as trace steps
// rather than a verbatim block, so the visualizer's own lines
// are the source of truth). lineMap[i] maps pseudocode line
// i+1 to the code line that performs that action (1-based), or
// 0 for a comment-only line. Variant: divide & conquer — split
// by x at the median, recurse, then check the strip
// (|x - mid| < best) in y-order; each point compares with at
// most 7 following points, so the merge stays linear.
//
//   1 '# closest pair: split, recurse, then check the strip'
//   2 'sort by x; split at the median x'
//   3 'best = min(closest(left), closest(right))'
//   4 'strip: check pairs with |x - split| < best, neighbours only'
//   5 'return the best pair'

export const CODE = {
  closestpair: {
    java: [
      'Pair closest(List<Point> pts) {',
      '  List<Point> byX = new ArrayList<>(pts);',
      '  byX.sort(Comparator.comparingInt(p -> p.x));',
      '  return closestRec(byX, 0, byX.size());',
      '}',
      'Pair closestRec(List<Point> px, int lo, int hi) {',
      '  if (hi - lo <= 3) return bruteForce(px, lo, hi);',
      '  int mid = (lo + hi) / 2;',
      '  int midX = px.get(mid).x;',
      '  Pair best = minPair(closestRec(px, lo, mid), closestRec(px, mid, hi));',
      '  List<Point> strip = new ArrayList<>();',
      '  for (int i = lo; i < hi; i++) {',
      '    if (Math.abs(px.get(i).x - midX) < best.dist) strip.add(px.get(i));',
      '  }',
      '  strip.sort(Comparator.comparingInt(p -> p.y));',
      '  for (int i = 0; i < strip.size(); i++) {',
      '    for (int j = i + 1; j < strip.size() && j <= i + 7; j++) {',
      '      best = minPair(best, pair(strip.get(i), strip.get(j)));',
      '    }',
      '  }',
      '  return best;',
      '}',
    ],
    python: [
      'def closest_pair(pts):',
      '    by_x = sorted(pts, key=lambda p: p[0])',
      '    return closest_rec(by_x)',
      '',
      '',
      'def closest_rec(px):',
      '    if len(px) <= 3:',
      '        return brute_force(px)',
      '    mid = len(px) // 2',
      '    mid_x = px[mid][0]',
      '    best = min_pair(closest_rec(px[:mid]), closest_rec(px[mid:]))',
      '    strip = [p for p in px if abs(p[0] - mid_x) < best[2]]',
      '    strip.sort(key=lambda p: p[1])',
      '    for i in range(len(strip)):',
      '        for j in range(i + 1, min(i + 8, len(strip))):',
      '            best = min_pair(best, (strip[i], strip[j], dist(strip[i], strip[j])))',
      '    return best',
    ],
    lineMapJava: [1, 8, 10, 18, 21],
    lineMapPython: [1, 9, 11, 16, 17],
  },
};
