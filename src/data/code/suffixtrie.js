// Code listings for the Suffix Trie module (Phase 27).
// Keys are the PSEUDOCODE subkeys in SuffixTrieVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The lineMaps are filled in once the visualizer's real
// PSEUDOCODE lands (Phase 26 lesson: the A/B pseudocode line
// counts differ from first drafts) — see the coordinator note.
// The demo (PHASE27-DESIGN.md §A1) is word "ababa": 10 nodes
// (root + 9); suffixes 0 ("ababa") and 1 ("baba") create all
// nodes; suffixes 2, 3, 4 add nothing (already present).
// Nodes created per suffix: [5, 4, 0, 0, 0]. Trace: 6 steps.

export const CODE = {
  suffixtrie: {
    java: [
      'Map<Integer, Map<Character, Integer>> next = new HashMap<>();',
      'String[] label = new String[64];',
      'int size = 1;',
      '',
      '{ label[0] = ""; next.put(0, new HashMap<>()); }',
      '',
      'int insertSuffix(String word, int start) {',
      '  int v = 0, created = 0;',
      '  for (int i = start; i < word.length(); i++) {',
      '    char c = word.charAt(i);',
      '    if (!next.get(v).containsKey(c)) {',
      '      int u = size++;',
      '      label[u] = label[v] + c;',
      '      next.put(u, new HashMap<>());',
      '      next.get(v).put(c, u);',
      '      created++;',
      '    }',
      '    v = next.get(v).get(c);',
      '  }',
      '  return created;',
      '}',
      '',
      'int build(String word) {',
      '  int created = 0;',
      '  for (int i = 0; i < word.length(); i++) {',
      '    created += insertSuffix(word, i);',
      '  }',
      '  return created;',
      '}',
      '',
      'boolean contains(String word, String pat) {',
      '  int v = 0;',
      '  for (int i = 0; i < pat.length(); i++) {',
      '    Integer u = next.get(v).get(pat.charAt(i));',
      '    if (u == null) return false;',
      '    v = u;',
      '  }',
      '  return true;',
      '}',
    ],
    python: [
      'next_v = [{}]',
      'label = [""]',
      '',
      'def insert_suffix(word, start):',
      '    v, created = 0, 0',
      '    for i in range(start, len(word)):',
      '        c = word[i]',
      '        if c not in next_v[v]:',
      '            u = len(next_v)',
      '            label.append(label[v] + c)',
      '            next_v.append({})',
      '            next_v[v][c] = u',
      '            created += 1',
      '        v = next_v[v][c]',
      '    return created',
      '',
      'def build(word):',
      '    return [insert_suffix(word, i) for i in range(len(word))]',
      '',
      'def contains(pat):',
      '    v = 0',
      '    for c in pat:',
      '        if c not in next_v[v]:',
      '            return False',
      '        v = next_v[v][c]',
      '    return True',
    ],
    // PSEUDOCODE in SuffixTrieVisualizer.jsx (4 lines, verbatim):
    //   1 '# suffix trie: insert every suffix into one trie'
    //   2 'insert(suffix): walk the trie, creating missing nodes'
    //   3 'a suffix already present creates no new nodes'
    //   4 'the trie holds every substring as a root-to-node path'
    // Line 1 is a comment (0). Line 2 -> the node creation;
    // line 3 -> the return of the created count; line 4 -> the
    // contains walk's transition lookup.
    lineMapJava: [0, 12, 20, 34],
    lineMapPython: [0, 9, 15, 23],
  },
};
