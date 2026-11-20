// Code listings for the Heap module (Phase 20).
// Keys are the PSEUDOCODE subkeys in HeapVisualizer.jsx.
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// This is a MIN-heap, matching the traced backend: insert bubbles
// up while smaller than the parent; extract-min swaps the root
// down against its smaller child.

export const CODE = {
  insert: {
    java: [
      'void insert(int x) {',
      '  heap.add(x);',
      '  int i = heap.size() - 1;',
      '  while (i > 0) {',
      '    int p = (i - 1) / 2;',
      '    if (heap.get(i) < heap.get(p)) {',
      '      swap(i, p);',
      '      i = p;',
      '    } else break;',
      '  }',
      '}',
    ],
    python: [
      'def insert(x):',
      '    heap.append(x)',
      '    i = len(heap) - 1',
      '    while i > 0:',
      '        p = (i - 1) // 2',
      '        if heap[i] < heap[p]:',
      '            heap[i], heap[p] = heap[p], heap[i]',
      '            i = p',
      '        else: break',
    ],
    lineMap: [1, 6, 7, 0],
  },
  'extract-min': {
    java: [
      'int extractMin() {',
      '  int min = heap.get(0);',
      '  heap.set(0, heap.remove(heap.size() - 1));',
      '  int i = 0;',
      '  while (true) {',
      '    int l = 2 * i + 1, r = l + 1, smallest = i;',
      '    if (l < heap.size() && heap.get(l) < heap.get(smallest)) smallest = l;',
      '    if (r < heap.size() && heap.get(r) < heap.get(smallest)) smallest = r;',
      '    if (smallest == i) break;',
      '    swap(i, smallest);',
      '    i = smallest;',
      '  }',
      '  return min;',
      '}',
    ],
    python: [
      'def extract_min():',
      '    min_v = heap[0]',
      '    heap[0] = heap.pop()',
      '    i = 0',
      '    while True:',
      '        l, r = 2 * i + 1, 2 * i + 2',
      '        smallest = i',
      '        if l < len(heap) and heap[l] < heap[smallest]: smallest = l',
      '        if r < len(heap) and heap[r] < heap[smallest]: smallest = r',
      '        if smallest == i: break',
      '        heap[i], heap[smallest] = heap[smallest], heap[i]',
      '        i = smallest',
      '    return min_v',
    ],
    lineMapJava: [1, 7, 10, 13],
    lineMapPython: [1, 8, 11, 13],
  },
};
