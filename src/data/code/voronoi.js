// Code listings for the Voronoi Diagram module (Phase 24).
// The subkey is the module key 'voronoi'. The pseudocode
// lines below are verbatim from VoronoiVisualizer.jsx's
// PSEUDOCODE (the design carries the algorithm as trace steps
// rather than a verbatim block, so the visualizer's own lines
// are the source of truth). lineMap[i] maps pseudocode line
// i+1 to the code line that performs that action (1-based), or
// 0 for a comment-only line. Variant: half-plane intersection
// — each cell starts as the bounding box and is clipped by the
// perpendicular-bisector half-plane against every other site;
// the cells tile the box (their areas sum to the box area).
//
//   1 '# Voronoi: clip the box by every bisector half-plane'
//   2 'cell(site) = bounding box [0,0,10,10]'
//   3 'for other in sites: cell = clip(cell, bisector(site, other))'
//   4 'keep the side containing the site'
//   5 'the four cells tile the box'

export const CODE = {
  voronoi: {
    java: [
      'List<List<Point>> voronoi(List<Point> sites, Rect box) {',
      '  List<List<Point>> cells = new ArrayList<>();',
      '  for (Point s : sites) {',
      '    List<Point> cell = new ArrayList<>(box.corners());',
      '    for (Point o : sites) {',
      '      if (o == s) continue;',
      '      cell = clip(cell, bisector(s, o));',
      '      if (cell.isEmpty()) break;',
      '    }',
      '    cells.add(cell);',
      '  }',
      '  return cells;',
      '}',
    ],
    python: [
      'def voronoi(sites, box):',
      '    cells = []',
      '    for s in sites:',
      '        cell = list(box)',
      '        for o in sites:',
      '            if o is s:',
      '                continue',
      '            cell = clip(cell, bisector(s, o))',
      '            if not cell:',
      '                break',
      '        cells.append(cell)',
      '    return cells',
    ],
    lineMapJava: [1, 4, 7, 10, 12],
    lineMapPython: [1, 4, 8, 11, 12],
  },
};
