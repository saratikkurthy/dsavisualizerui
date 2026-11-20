// Code listings for the Skip List module (Phase 20).
// The subkey is the module key 'skiplist' — SkipListVisualizer
// has a single pseudocode block (an array, not a map).
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// Variant matches the traced backend: levels are random with a
// fixed seed (Random(42)), level starts at 1, coin flip < 0.5
// while level < 4; level 1 is the full sorted list.

export const CODE = {
  skiplist: {
    java: [
      'void insert(int k) {',
      '  int level = 1;',
      '  while (random.nextDouble() < 0.5 && level < 4) level++;',
      '  Node[] update = new Node[MAX_LEVEL];',
      '  Node cur = head;',
      '  for (int l = MAX_LEVEL - 1; l >= 0; l--) {',
      '    while (cur.next[l] != null && cur.next[l].key < k) cur = cur.next[l];',
      '    update[l] = cur;',
      '  }',
      '  Node fresh = new Node(k, level);',
      '  for (int l = 0; l < level; l++) {',
      '    fresh.next[l] = update[l].next[l];',
      '    update[l].next[l] = fresh;',
      '  }',
      '}',
    ],
    python: [
      'def insert(k):',
      '    level = 1',
      '    while random.random() < 0.5 and level < 4: level += 1',
      '    update = [None] * MAX_LEVEL',
      '    cur = head',
      '    for l in range(MAX_LEVEL - 1, -1, -1):',
      '        while cur.next[l] is not None and cur.next[l].key < k:',
      '            cur = cur.next[l]',
      '        update[l] = cur',
      '    fresh = Node(k, level)',
      '    for l in range(level):',
      '        fresh.next[l] = update[l].next[l]',
      '        update[l].next[l] = fresh',
    ],
    lineMapJava: [1, 3, 11, 0],
    lineMapPython: [1, 3, 11, 0],
  },
};
