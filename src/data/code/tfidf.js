// Code listings for the TF-IDF module (Phase 24).
// The subkey is the module key 'tfidf'. The pseudocode lines
// below are verbatim from TfidfVisualizer.jsx's PSEUDOCODE
// (the design carries the algorithm as trace steps rather than
// a verbatim block, so the visualizer's own lines are the
// source of truth). lineMap[i] maps pseudocode line i+1 to
// the code line that performs that action (1-based), or 0 for
// a comment-only line. Variant: tf = count / doc length; idf
// = ln(N/df) with N the corpus size; a term in every doc
// scores 0 (idf 0), and ties break by doc id.
//
//   1 '# score every doc, rank by score'
//   2 'for each term: score[d] += tf(d, t) × idf(t)  # one term per step'
//   3 'return docs sorted by score, ties by id'

export const CODE = {
  tfidf: {
    java: [
      'List<Integer> rank(List<List<String>> docs, List<String> query) {',
      '  int n = docs.size();',
      '  double[] score = new double[n];',
      '  for (String term : query) {',
      '    int df = 0;',
      '    for (List<String> doc : docs) if (doc.contains(term)) df++;',
      '    if (df == 0) continue;',
      '    double idf = Math.log((double) n / df);',
      '    for (int d = 0; d < n; d++) {',
      '      double tf = (double) Collections.frequency(docs.get(d), term) / docs.get(d).size();',
      '      score[d] += tf * idf;',
      '    }',
      '  }',
      '  List<Integer> order = new ArrayList<>();',
      '  for (int d = 0; d < n; d++) order.add(d);',
      '  order.sort((a, b) -> score[b] != score[a] ? Double.compare(score[b], score[a]) : Integer.compare(a, b));',
      '  return order;',
      '}',
    ],
    python: [
      'import math',
      '',
      '',
      'def rank(docs, query):',
      '    n = len(docs)',
      '    score = [0.0] * n',
      '    for term in query:',
      '        df = sum(1 for doc in docs if term in doc)',
      '        if df == 0:',
      '            continue',
      '        idf = math.log(n / df)',
      '        for d, doc in enumerate(docs):',
      '            tf = doc.count(term) / len(doc)',
      '            score[d] += tf * idf',
      '    order = list(range(n))',
      '    order.sort(key=lambda d: (-score[d], d))',
      '    return order',
    ],
    lineMapJava: [1, 11, 17],
    lineMapPython: [4, 14, 17],
  },
};
