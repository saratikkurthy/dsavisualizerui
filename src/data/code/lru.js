// Code listings for the LRU Cache module (Phase 20).
// The subkey is the module key 'lru' — LruCacheVisualizer has a
// single pseudocode block (an array, not a map).
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// The traced variant keeps the most-recently-used key at the
// front and evicts the last key when full.

export const CODE = {
  lru: {
    java: [
      'int get(int k) {',
      '  Integer v = map.get(k);',
      '  if (v == null) return -1;',
      '  order.remove(k);',
      '  order.addFirst(k);',
      '  return v;',
      '}',
      '',
      'void put(int k, int v) {',
      '  if (map.containsKey(k)) { order.remove(k); }',
      '  else if (map.size() == capacity) {',
      '    int lru = order.removeLast();',
      '    map.remove(lru);',
      '  }',
      '  map.put(k, v);',
      '  order.addFirst(k);',
      '}',
    ],
    python: [
      'def get(k):',
      '    if k not in cache: return -1',
      '    cache.move_to_end(k, last=False)',
      '    return cache[k]',
      '',
      'def put(k, v):',
      '    if k in cache: del cache[k]',
      '    elif len(cache) == capacity: cache.popitem(last=True)',
      '    cache[k] = v',
      '    cache.move_to_end(k, last=False)',
    ],
    lineMapJava: [0, 4, 16, 12],
    lineMapPython: [0, 3, 10, 8],
  },
};
