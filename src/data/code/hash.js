// Code listings for the Hash Table module (Phase 20).
// Keys are the PSEUDOCODE subkeys in HashTableVisualizer.jsx:
// 'insert' / 'search' (chaining), 'bloom' (BLOOM_PSEUDOCODE),
// 'probing' (PROBING_PSEUDOCODE).
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// Variants match the traced backend: chaining hashes with
// floorMod(value, capacity) and linear probes; Bloom uses
// h1 = sum of char codes % 16 and h2 = sum(char * (pos+1)) % 16;
// open addressing uses table size 11 with h2 = 7 - (k % 7).

export const CODE = {
  insert: {
    java: [
      'void insert(int x) {',
      '  int h = Math.floorMod(x, capacity);',
      '  int b = h;',
      '  while (table.get(b) != null) b = (b + 1) % capacity;',
      '  table.set(b, x);',
      '}',
    ],
    python: [
      'def insert(x):',
      '    h = x % capacity',
      '    b = h',
      '    while table[b] is not None: b = (b + 1) % capacity',
      '    table[b] = x',
    ],
    lineMap: [1, 2, 5, 0],
  },
  search: {
    java: [
      'boolean search(int target) {',
      '  int h = Math.floorMod(target, capacity);',
      '  int b = h;',
      '  while (table.get(b) != null) {',
      '    if (table.get(b) == target) return true;',
      '    b = (b + 1) % capacity;',
      '  }',
      '  return false;',
      '}',
    ],
    python: [
      'def search(target):',
      '    h = target % capacity',
      '    b = h',
      '    while table[b] is not None:',
      '        if table[b] == target: return True',
      '        b = (b + 1) % capacity',
      '    return False',
    ],
    lineMap: [1, 2, 4, 5],
  },
  bloom: {
    java: [
      'void insert(String w) {',
      '  bits.set(h1(w));',
      '  bits.set(h2(w));',
      '}',
      '',
      'int h1(String w) {',
      '  int s = 0;',
      '  for (char c : w.toCharArray()) s += c;',
      '  return s % 16;',
      '}',
      '',
      'int h2(String w) {',
      '  int s = 0;',
      '  for (int i = 0; i < w.length(); i++) s += w.charAt(i) * (i + 1);',
      '  return s % 16;',
      '}',
      '',
      'boolean check(String w) {',
      '  return bits.get(h1(w)) && bits.get(h2(w));',
      '}',
    ],
    python: [
      'def insert(w):',
      '    bits.add(h1(w))',
      '    bits.add(h2(w))',
      '',
      'def h1(w):',
      '    return sum(map(ord, w)) % 16',
      '',
      'def h2(w):',
      '    return sum(ord(c) * (i + 1) for i, c in enumerate(w)) % 16',
      '',
      'def check(w):',
      '    return h1(w) in bits and h2(w) in bits',
    ],
    lineMapJava: [0, 2, 19, 0],
    lineMapPython: [0, 2, 12, 0],
  },
  probing: {
    java: [
      'int insert(int x, String mode) {',
      '  int h = Math.floorMod(x, 11);',
      '  int h2 = 7 - Math.floorMod(x, 7);',
      '  for (int i = 0; i < 11; i++) {',
      '    int slot = probeSlot(h, h2, i, mode);',
      '    if (table[slot] == null) { table[slot] = x; return slot; }',
      '  }',
      '  return -1;',
      '}',
    ],
    python: [
      'def insert(x, mode):',
      '    h, h2 = x % 11, 7 - x % 7',
      '    for i in range(11):',
      '        slot = probe_slot(h, h2, i, mode)',
      '        if table[slot] is None: table[slot] = x; return slot',
      '    return -1',
    ],
    lineMapJava: [1, 2, 6, 0],
    lineMapPython: [1, 2, 5, 0],
  },
};
