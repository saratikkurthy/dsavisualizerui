// Code listings for the Convex Hull module (Phase 24).
// The subkey is the module key 'convexhull'. The pseudocode
// lines below are verbatim from ConvexHullVisualizer.jsx's
// PSEUDOCODE (the design carries the algorithm as trace steps
// rather than a verbatim block, so the visualizer's own lines
// are the source of truth). lineMap[i] maps pseudocode line
// i+1 to the code line that performs that action (1-based), or
// 0 for a comment-only line. Variant: Graham scan — sort by
// polar angle around the lowest point (ties by distance), then
// scan keeping only left turns; a right turn (cross <= 0) pops
// the middle point, so collinear boundary points are dropped.
//
//   1 '# Graham scan: sort by angle, keep only left turns'
//   2 'sort points by polar angle around the lowest point'
//   3 'for p in sorted order: while cross(hull[-2], hull[-1], p) <= 0: pop hull'
//   4 'push p — a left turn keeps it on the hull'
//   5 'the hull is the closed polygon through the kept points'

export const CODE = {
  convexhull: {
    java: [
      'List<Point> grahamScan(List<Point> pts) {',
      '  Point p0 = lowest(pts);',
      '  List<Point> order = sortByAngle(pts, p0);',
      '  List<Point> hull = new ArrayList<>();',
      '  hull.add(p0);',
      '  hull.add(order.get(0));',
      '  for (int i = 1; i < order.size(); i++) {',
      '    Point p = order.get(i);',
      '    while (hull.size() >= 2 && cross(hull.get(hull.size() - 2), hull.get(hull.size() - 1), p) <= 0) {',
      '      hull.remove(hull.size() - 1);',
      '    }',
      '    hull.add(p);',
      '  }',
      '  return hull;',
      '}',
      'long cross(Point a, Point b, Point c) {',
      '  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);',
      '}',
    ],
    python: [
      'def graham_scan(pts):',
      '    p0 = min(pts, key=lambda p: (p[1], p[0]))',
      '    order = sorted(pts, key=lambda p: (angle(p0, p), dist(p0, p)))',
      '    hull = [p0, order[0]]',
      '    for p in order[1:]:',
      '        while len(hull) >= 2 and cross(hull[-2], hull[-1], p) <= 0:',
      '            hull.pop()',
      '        hull.append(p)',
      '    return hull',
      '',
      '',
      'def cross(a, b, c):',
      '    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])',
    ],
    lineMapJava: [1, 3, 10, 12, 14],
    lineMapPython: [1, 3, 7, 8, 9],
  },
};
