// Code listings for the Linked List module (Phase 20).
// Keys are the PSEUDOCODE subkeys in LinkedListVisualizer.jsx.
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.
// The Node class is listed after the methods so the method line
// numbers stay aligned with the pseudocode.

export const CODE = {
  insert: {
    java: [
      'void insert(int x, int i) {',
      '  Node node = head;',
      '  for (int k = 0; k < i - 1; k++) node = node.next;',
      '  Node fresh = new Node(x);',
      '  fresh.next = node.next;',
      '  node.next = fresh;',
      '}',
      '',
      'class Node { int val; Node next; Node(int v) { val = v; } }',
    ],
    python: [
      'def insert(x, i):',
      '    node = head',
      '    for _ in range(i - 1): node = node.next',
      '    fresh = Node(x)',
      '    fresh.next = node.next',
      '    node.next = fresh',
    ],
    lineMapJava: [1, 3, 5, 6, 0],
    lineMapPython: [1, 3, 5, 6, 0],
  },
  delete: {
    java: [
      'void delete(int i) {',
      '  Node node = head;',
      '  for (int k = 0; k < i - 1; k++) node = node.next;',
      '  node.next = node.next.next;',
      '}',
    ],
    python: [
      'def delete(i):',
      '    node = head',
      '    for _ in range(i - 1): node = node.next',
      '    node.next = node.next.next',
    ],
    lineMapJava: [1, 3, 4, 0],
    lineMapPython: [1, 3, 4, 0],
  },
  search: {
    java: [
      'Node search(int target) {',
      '  Node node = head;',
      '  while (node != null) {',
      '    if (node.val == target) return node;',
      '    node = node.next;',
      '  }',
      '  return null;',
      '}',
    ],
    python: [
      'def search(target):',
      '    node = head',
      '    while node is not None:',
      '        if node.val == target: return node',
      '        node = node.next',
      '    return None',
    ],
    lineMapJava: [1, 2, 3, 4, 5, 7],
    lineMapPython: [1, 2, 3, 4, 5, 6],
  },
};
