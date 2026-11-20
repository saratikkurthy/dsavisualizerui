// Code listings for the Trie module (Phase 20).
// Keys are the PSEUDOCODE subkeys in TrieVisualizer.jsx.
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// Delete walks down one node per character, unmarks the word end
// and prunes empty leaves on the way back, matching the traced
// backend; longer words sharing the prefix stay.

export const CODE = {
  insert: {
    java: [
      'void insert(String word) {',
      '  Node node = root;',
      '  for (char c : word.toCharArray()) {',
      '    node.children.putIfAbsent(c, new Node());',
      '    node = node.children.get(c);',
      '  }',
      '  node.isWord = true;',
      '}',
    ],
    python: [
      'def insert(word):',
      '    node = root',
      '    for c in word:',
      '        node = node.children.setdefault(c, Node())',
      '    node.is_word = True',
    ],
    lineMapJava: [1, 4, 7, 0],
    lineMapPython: [1, 4, 5, 0],
  },
  search: {
    java: [
      'boolean search(String target) {',
      '  Node node = root;',
      '  for (char c : target.toCharArray()) {',
      '    node = node.children.get(c);',
      '    if (node == null) return false;',
      '  }',
      '  return node.isWord;',
      '}',
    ],
    python: [
      'def search(target):',
      '    node = root',
      '    for c in target:',
      '        node = node.children.get(c)',
      '        if node is None: return False',
      '    return node.is_word',
    ],
    lineMapJava: [1, 4, 5, 7],
    lineMapPython: [1, 4, 5, 6],
  },
  delete: {
    java: [
      'boolean delete(String word) {',
      '  return deleteFrom(root, word, 0);',
      '}',
      '',
      'boolean deleteFrom(Node node, String word, int i) {',
      '  if (i == word.length()) {',
      '    if (!node.isWord) return false;',
      '    node.isWord = false;',
      '    return node.children.isEmpty();',
      '  }',
      '  char c = word.charAt(i);',
      '  Node child = node.children.get(c);',
      '  if (child == null) return false;',
      '  boolean prune = deleteFrom(child, word, i + 1);',
      '  if (prune) node.children.remove(c);',
      '  return !node.isWord && node.children.isEmpty();',
      '}',
    ],
    python: [
      'def delete(word):',
      '    return delete_from(root, word, 0)',
      '',
      'def delete_from(node, word, i):',
      '    if i == len(word):',
      '        if not node.is_word: return False',
      '        node.is_word = False',
      '        return len(node.children) == 0',
      '    c = word[i]',
      '    child = node.children.get(c)',
      '    if child is None: return False',
      '    prune = delete_from(child, word, i + 1)',
      '    if prune: del node.children[c]',
      '    return not node.is_word and len(node.children) == 0',
    ],
    lineMapJava: [1, 12, 8, 0],
    lineMapPython: [1, 10, 7, 0],
  },
};
