// Code listings for the Queue module (Phase 20).
// Keys are the PSEUDOCODE subkeys in QueueVisualizer.jsx.
// lineMap[i] maps pseudocode line i+1 to the code line that
// performs that action (1-based), or 0 for a comment-only line.

export const CODE = {
  enqueue: {
    java: [
      'void enqueue(int x) {',
      '  rear++;',
      '  queue[rear] = x;',
      '}',
    ],
    python: [
      'def enqueue(x):',
      '    queue.append(x)',
    ],
    lineMapJava: [1, 2, 3, 0],
    lineMapPython: [1, 2, 2, 0],
  },
  dequeue: {
    java: [
      'int dequeue() {',
      '  if (isEmpty()) throw new IllegalStateException("empty");',
      '  int x = queue[front];',
      '  front++;',
      '  return x;',
      '}',
    ],
    python: [
      'def dequeue():',
      '    if not queue: raise IndexError("empty")',
      '    return queue.pop(0)',
    ],
    lineMapJava: [1, 2, 3, 4, 5],
    lineMapPython: [1, 2, 3, 3, 3],
  },
};
