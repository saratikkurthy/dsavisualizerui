// Code listings for the Line Sweep module (Phase 24).
// The subkey is the module key 'linesweep'. The pseudocode
// lines below are verbatim from LineSweepVisualizer.jsx's
// PSEUDOCODE (the design carries the algorithm as trace steps
// rather than a verbatim block, so the visualizer's own lines
// are the source of truth). lineMap[i] maps pseudocode line
// i+1 to the code line that performs that action (1-based), or
// 0 for a comment-only line. Variant: sweep a vertical line
// left to right; events are starts, crossings and ends sorted
// by x (then y); the status holds the active segments in
// y-order, and a new segment only needs its neighbours checked
// for crossings.
//
//   1 '# line sweep: sort events by x, keep active segments in y-order'
//   2 'event start: insert the segment into the status'
//   3 'event end: remove the segment from the status'
//   4 'neighbours in the status cross: record the intersection'
//   5 'return all intersections found'

export const CODE = {
  linesweep: {
    java: [
      'List<Point> sweep(List<Segment> segs) {',
      '  List<Event> events = buildEvents(segs);',
      '  events.sort(Comparator.comparingInt((Event e) -> e.x).thenComparingInt(e -> e.y));',
      '  List<Segment> status = new ArrayList<>();',
      '  List<Point> found = new ArrayList<>();',
      '  for (Event e : events) {',
      '    if (e.kind == START) {',
      '      status.add(e.seg);',
      '      checkNeighbours(e.seg, status, events);',
      '    } else if (e.kind == END) {',
      '      status.remove(e.seg);',
      '    } else {',
      '      found.add(e.at);',
      '    }',
      '  }',
      '  return found;',
      '}',
    ],
    python: [
      'def sweep(segs):',
      '    events = build_events(segs)',
      '    events.sort(key=lambda e: (e[0], e[1]))',
      '    status = []',
      '    found = []',
      '    for e in events:',
      "        if e[2] == 'start':",
      '            status.append(e[3])',
      '            check_neighbours(e[3], status, events)',
      "        elif e[2] == 'end':",
      '            status.remove(e[3])',
      '        else:',
      '            found.append(e[4])',
      '    return found',
    ],
    lineMapJava: [1, 8, 11, 9, 17],
    lineMapPython: [1, 8, 11, 9, 14],
  },
};
