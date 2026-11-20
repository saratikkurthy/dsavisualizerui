// Code listings for the Huffman Coding module (Phase 20).
// The subkey is the module key 'huffman' — HuffmanVisualizer has
// a single pseudocode block (an array, not a map).
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// Variant matches the traced backend: leaves in first-appearance
// order, priority queue by (frequency, insertion sequence), left
// child = bit 0. The Python version carries the same insertion
// sequence as the queue tie-breaker.

export const CODE = {
  huffman: {
    java: [
      'Map<Character, String> huffman(String word) {',
      '  Map<Character, Integer> freq = new HashMap<>();',
      '  for (char c : word.toCharArray()) freq.merge(c, 1, Integer::sum);',
      '  PriorityQueue<Node> pq = new PriorityQueue<>(comparingInt(n -> n.freq));',
      '  for (var e : freq.entrySet()) pq.add(new Node(e.getKey(), e.getValue()));',
      '  while (pq.size() > 1) {',
      '    Node a = pq.remove(), b = pq.remove();',
      '    pq.add(new Node(a, b, a.freq + b.freq));',
      '  }',
      '  Map<Character, String> codes = new HashMap<>();',
      '  readCodes(pq.remove(), "", codes);',
      '  return codes;',
      '}',
    ],
    python: [
      'def huffman(word):',
      '    freq = Counter(word)',
      '    pq = [(f, i, Node(c, f)) for i, (c, f) in enumerate(freq.items())]',
      '    heapq.heapify(pq)',
      '    seq = len(pq)',
      '    while len(pq) > 1:',
      '        _, _, a = heapq.heappop(pq)',
      '        _, _, b = heapq.heappop(pq)',
      '        heapq.heappush(pq, (a.freq + b.freq, seq, Node(None, a.freq + b.freq, a, b)))',
      '        seq += 1',
      '    codes = {}',
      '    read_codes(pq[0][2], "", codes)',
      '    return codes',
    ],
    lineMapJava: [1, 3, 7, 11],
    lineMapPython: [1, 2, 7, 12],
  },
};
