// Code listings for the Cartesian Tree module (Phase 28) —
// insert left to right keeping a stack of the right spine;
// each node pops larger elements and becomes the new spine end,
// so the inorder is the array and the heap order holds.
// Keys are the PSEUDOCODE subkeys in CartesianTreeVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The demo (PHASE28-DESIGN.md §A) is array
// [3,1,4,1,5,9,2,6]: root is index 1 (value 1); parents
// {0:1, 2:3, 3:1, 4:6, 5:4, 6:3, 7:6}; left {1:0, 3:2, 6:4},
// right {1:3, 3:6, 4:5, 6:7}. Equal values do NOT pop (the
// stack top is popped only while strictly larger), so the second
// 1 becomes the right child of the first. Trace: 9 steps
// (8 insertions + 1 final).

export const CODE = {
  cartesiantree: {
    java: [
      'class Node {',
      '  int val;',
      '  Node left, right;',
      '  Node(int val) {',
      '    this.val = val;',
      '  }',
      '}',
      '',
      'Node buildCartesian(int[] a) {',
      '  Node root = null;',
      '  Deque<Node> stack = new ArrayDeque<>();',
      '  for (int x : a) {',
      '    Node last = null;',
      '    while (!stack.isEmpty() && stack.peek().val > x) {',
      '      last = stack.pop();',
      '    }',
      '    Node node = new Node(x);',
      '    node.left = last;',
      '    if (!stack.isEmpty()) {',
      '      stack.peek().right = node;',
      '    } else {',
      '      root = node;',
      '    }',
      '    stack.push(node);',
      '  }',
      '  return root;',
      '}',
    ],
    python: [
      'class Node:',
      '    def __init__(self, val):',
      '        self.val = val',
      '        self.left = self.right = None',
      '',
      'def build_cartesian(a):',
      '    root = None',
      '    stack = []',
      '    for x in a:',
      '        last = None',
      '        while stack and stack[-1].val > x:',
      '            last = stack.pop()',
      '        node = Node(x)',
      '        node.left = last',
      '        if stack:',
      '            stack[-1].right = node',
      '        else:',
      '            root = node',
      '        stack.append(node)',
      '    return root',
    ],
    // PSEUDOCODE in CartesianTreeVisualizer.jsx (2 lines, verbatim):
    //   1 'insert x: while the stack top is larger than x, pop it (last = popped)'
    //   2 'attach x as the right child of the new stack top (or the new root); the last popped node becomes x’s left child; push x'
    // Line 1 -> the pop loop; line 2 -> the attach (the right
    // child assignment; the left-child link is the line above).
    lineMapJava: [14, 20],
    lineMapPython: [11, 16],
  },
};
