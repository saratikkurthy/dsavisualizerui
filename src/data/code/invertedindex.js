// Code listings for the Inverted Index module (Phase 24).
// The subkey is the module key 'invertedindex'. The pseudocode
// lines below are verbatim from InvertedIndexVisualizer.jsx's
// PSEUDOCODE (the design carries the algorithm as trace steps
// rather than a verbatim block, so the visualizer's own lines
// are the source of truth). lineMap[i] maps pseudocode line
// i+1 to the code line that performs that action (1-based), or
// 0 for a comment-only line. Variant: one posting list per term
// (doc ids in input order); an AND query intersects the lists,
// so a term that appears nowhere empties the answer
// immediately.
//
//   1 '# build the index, then answer the query'
//   2 'for each doc: for each term: postings[term].append(doc)  # build'
//   3 'lists = [postings[t] for t in query]  # look up each term'
//   4 'return intersect(lists)  # AND'

export const CODE = {
  invertedindex: {
    java: [
      'Map<String, List<Integer>> buildIndex(List<List<String>> docs) {',
      '  Map<String, List<Integer>> index = new HashMap<>();',
      '  for (int d = 0; d < docs.size(); d++) {',
      '    for (String term : docs.get(d)) {',
      '      index.computeIfAbsent(term, k -> new ArrayList<>()).add(d);',
      '    }',
      '  }',
      '  return index;',
      '}',
      'List<Integer> query(Map<String, List<Integer>> index, List<String> terms) {',
      '  List<Integer> result = new ArrayList<>(index.getOrDefault(terms.get(0), List.of()));',
      '  for (int i = 1; i < terms.size(); i++) {',
      '    result.retainAll(index.getOrDefault(terms.get(i), List.of()));',
      '  }',
      '  return result;',
      '}',
    ],
    python: [
      'def build_index(docs):',
      '    index = {}',
      '    for d, doc in enumerate(docs):',
      '        for term in doc:',
      '            index.setdefault(term, []).append(d)',
      '    return index',
      '',
      '',
      'def query(index, terms):',
      '    result = set(index.get(terms[0], []))',
      '    for t in terms[1:]:',
      '        result &= set(index.get(t, []))',
      '    return sorted(result)',
    ],
    lineMapJava: [1, 5, 11, 15],
    lineMapPython: [1, 5, 10, 13],
  },
};
