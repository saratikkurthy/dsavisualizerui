// Code listings for the Stack module (Phase 20).
// Keys are the PSEUDOCODE subkeys in StackVisualizer.jsx.
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.

export const CODE = {
  push: {
    java: [
      'void push(int x) {',
      '  top++;',
      '  stack[top] = x;',
      '}',
    ],
    python: [
      'def push(x):',
      '    stack.append(x)',
    ],
    lineMapJava: [1, 2, 3, 0],
    lineMapPython: [1, 2, 2, 0],
  },
  pop: {
    java: [
      'int pop() {',
      '  if (isEmpty()) throw new IllegalStateException("empty");',
      '  int x = stack[top];',
      '  top--;',
      '  return x;',
      '}',
    ],
    python: [
      'def pop():',
      '    if not stack: raise IndexError("empty")',
      '    return stack.pop()',
    ],
    lineMapJava: [1, 2, 3, 4, 5],
    lineMapPython: [1, 2, 3, 3, 3],
  },
};
