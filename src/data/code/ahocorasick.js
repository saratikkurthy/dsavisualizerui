// Code listings for the Aho-Corasick module (Phase 21).
// The subkey is the module key 'ahocorasick' — the pseudocode is
// the verbatim block from PHASE21-DESIGN.md §A1. lineMap[i] maps
// pseudocode line i+1 to the code line that performs that action
// (1-based), or 0 for a comment-only line. Variant: BFS failure
// links (root's children fail to root), scan follows failure
// links until an edge exists, then reports every pattern ending
// at the state (output links).

export const CODE = {
  ahocorasick: {
    java: [
      'List<String> ahoCorasick(String text, List<String> patterns) {',
      '  Node root = buildTrie(patterns);',
      '  Queue<Node> q = new ArrayDeque<>();',
      '  for (Node child : root.next.values()) {',
      '    child.fail = root;',
      '    q.add(child);',
      '  }',
      '  while (!q.isEmpty()) {',
      '    Node node = q.remove();',
      '    for (Map.Entry<Character, Node> e : node.next.entrySet()) {',
      '      Node child = e.getValue();',
      '      Node f = node.fail;',
      '      while (f != root && !f.next.containsKey(e.getKey())) f = f.fail;',
      '      child.fail = f.next.getOrDefault(e.getKey(), root);',
      '      q.add(child);',
      '    }',
      '  }',
      '  List<String> matches = new ArrayList<>();',
      '  Node state = root;',
      '  for (char c : text.toCharArray()) {',
      '    while (state != root && !state.next.containsKey(c)) state = state.fail;',
      '    state = state.next.getOrDefault(c, root);',
      '    for (Node out = state; out != root; out = out.fail) {',
      '      if (out.output != null) matches.add(out.output);',
      '    }',
      '  }',
      '  return matches;',
      '}',
    ],
    python: [
      'def aho_corasick(text, patterns):',
      '    root = build_trie(patterns)',
      '    queue = deque()',
      '    for child in root.next.values():',
      '        child.fail = root',
      '        queue.append(child)',
      '    while queue:',
      '        node = queue.popleft()',
      '        for ch, child in node.next.items():',
      '            f = node.fail',
      '            while f is not root and ch not in f.next:',
      '                f = f.fail',
      '            child.fail = f.next.get(ch, root)',
      '            queue.append(child)',
      '    matches = []',
      '    state = root',
      '    for c in text:',
      '        while state is not root and c not in state.next:',
      '            state = state.fail',
      '        state = state.next.get(c, root)',
      '        out = state',
      '        while out is not root:',
      '            if out.output is not None:',
      '                matches.append(out.output)',
      '            out = out.fail',
      '    return matches',
    ],
    lineMapJava: [2, 3, 19, 20, 21, 22, 23, 27],
    lineMapPython: [2, 3, 16, 17, 18, 20, 22, 26],
  },
};
