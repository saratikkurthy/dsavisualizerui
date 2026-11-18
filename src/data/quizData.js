// Quiz question bank — 5 multiple-choice questions per module for
// 10 modules. Each question: { question, options (4 strings),
// answer (0-based index of the correct option), explanation
// (one sentence) }. Questions cover time complexity, the core
// operation, and one small worked example per module.

export const QUIZ_DATA = {
  Sorting: [
    {
      question: 'What is the worst-case time complexity of Bubble Sort?',
      options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'],
      answer: 2,
      explanation:
        'Bubble Sort compares each pair, giving (n-1) + (n-2) + ... + 1 = n(n-1)/2 comparisons.',
    },
    {
      question: 'Which of these sorting algorithms is NOT comparison-based?',
      options: ['Merge Sort', 'Quick Sort', 'Counting Sort', 'Heap Sort'],
      answer: 2,
      explanation:
        'Counting Sort counts how many times each value occurs instead of comparing pairs of elements.',
    },
    {
      question:
        'Which sorting algorithm is stable and has O(n log n) worst-case time?',
      options: ['Quick Sort', 'Merge Sort', 'Selection Sort', 'Heap Sort'],
      answer: 1,
      explanation:
        'Merge Sort keeps equal elements in their original order and always splits the array in half.',
    },
    {
      question:
        'Run one full pass of Bubble Sort on [5, 2, 8, 1]. What is the array afterwards?',
      options: ['[1, 2, 5, 8]', '[2, 5, 1, 8]', '[2, 1, 5, 8]', '[5, 2, 1, 8]'],
      answer: 1,
      explanation:
        'Pass 1 swaps 5 and 2, leaves 5 and 8, then swaps 8 and 1, giving [2, 5, 1, 8].',
    },
    {
      question:
        'What is the best-case time complexity of Insertion Sort on an already sorted array?',
      options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n^2)'],
      answer: 1,
      explanation:
        'Each element is compared once with its predecessor and never moves, so the total work is linear.',
    },
  ],
  Stack: [
    {
      question: 'Which principle does a stack follow?',
      options: ['FIFO (first in, first out)', 'LIFO (last in, first out)', 'Random access', 'Priority order'],
      answer: 1,
      explanation:
        'The last element pushed is the first one popped, like a stack of plates.',
    },
    {
      question: 'What does the push operation do?',
      options: [
        'Removes the element on top',
        'Adds an element on top',
        'Removes the element at the bottom',
        'Adds an element at the bottom',
      ],
      answer: 1,
      explanation: 'Push places a new element on top of the stack.',
    },
    {
      question: 'What is the time complexity of push and pop on a stack?',
      options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
      answer: 0,
      explanation:
        'Push and pop only touch the top element, so they take constant time.',
    },
    {
      question:
        'Start empty. Push 1, push 2, push 3, pop, push 4. What is on top of the stack?',
      options: ['2', '3', '4', '1'],
      answer: 2,
      explanation:
        'After the pop the stack is [1, 2], so pushing 4 makes 4 the new top.',
    },
    {
      question: 'What is a stack commonly used for in a running program?',
      options: [
        'Function call management',
        'Storing data in sorted order',
        'Finding shortest paths',
        'Balancing a tree',
      ],
      answer: 0,
      explanation:
        'Each function call is pushed onto the call stack and popped when it returns.',
    },
  ],
  Queue: [
    {
      question: 'Which principle does a queue follow?',
      options: ['LIFO (last in, first out)', 'FIFO (first in, first out)', 'LILO', 'Random access'],
      answer: 1,
      explanation:
        'The first element enqueued is the first one dequeued, like people waiting in line.',
    },
    {
      question: 'Where does enqueue add a new element?',
      options: ['At the front', 'At the rear', 'In the middle', 'On top'],
      answer: 1,
      explanation: 'Enqueue adds the new element at the rear of the queue.',
    },
    {
      question: 'Where does dequeue remove an element from?',
      options: ['At the front', 'At the rear', 'In the middle', 'From the top'],
      answer: 0,
      explanation: 'Dequeue removes the element at the front of the queue.',
    },
    {
      question: 'What is the time complexity of enqueue and dequeue (with a head pointer)?',
      options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
      answer: 0,
      explanation:
        'Both operations only touch one end of the queue, so they take constant time.',
    },
    {
      question:
        'Start empty. Enqueue 1, 2, 3, dequeue once, enqueue 4. What is the queue from front to rear?',
      options: ['[1, 2, 3]', '[2, 3, 4]', '[4, 3, 2]', '[3, 4, 2]'],
      answer: 1,
      explanation:
        'Dequeuing removes 1 from the front, leaving [2, 3], and 4 joins at the rear.',
    },
  ],
  'Linked List': [
    {
      question: 'How long does it take to reach the element at index i in a singly linked list?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
      answer: 2,
      explanation:
        'There is no random access, so you must walk from the head node by node.',
    },
    {
      question: 'How long does it take to insert a new node at the head (when you have the head pointer)?',
      options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
      answer: 0,
      explanation:
        'Inserting at the head only rewires two pointers, so it takes constant time.',
    },
    {
      question: 'What does each node of a singly linked list store?',
      options: [
        'Only the data value',
        'The data value and a pointer to the next node',
        'An index and a value',
        'A key and a hash',
      ],
      answer: 1,
      explanation:
        'A node holds its data plus a next pointer that links it to the following node.',
    },
    {
      question: 'The list is 1 -> 2 -> 3. Insert 9 at the head. What is the new head value?',
      options: ['1', '9', '3', '2'],
      answer: 1,
      explanation: 'Inserting at the head makes 9 the first node of the list.',
    },
    {
      question: 'What do you need to delete a node from the middle of a singly linked list?',
      options: [
        "The previous node's pointer",
        "The next node's value",
        "The list's length",
        'The tail pointer',
      ],
      answer: 0,
      explanation:
        'You must rewire the previous node to point past the deleted node.',
    },
  ],
  BST: [
    {
      question: 'What order does an in-order traversal of a binary search tree produce?',
      options: ['Sorted order', 'Reverse sorted order', 'Insertion order', 'Level order'],
      answer: 0,
      explanation:
        'In-order traversal visits left subtree, node, right subtree, which yields the keys in ascending order.',
    },
    {
      question: 'What is the worst-case height of a binary search tree with n nodes?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
      answer: 2,
      explanation:
        'Keys inserted in sorted order make the tree degenerate into a chain of length n.',
    },
    {
      question: 'How long does a search take in a balanced binary search tree?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
      answer: 1,
      explanation:
        'Each comparison discards half of the remaining tree, so the search follows one root-to-leaf path.',
    },
    {
      question:
        'Insert 5, 3, 7, 2, 4 into an empty BST, in that order. What is the left child of 3?',
      options: ['4', '2', '5', '7'],
      answer: 1,
      explanation:
        '3 goes left of 5, 2 goes left of 3, and 4 goes right of 3, so the left child of 3 is 2.',
    },
    {
      question: 'What is the ordering rule of a binary search tree?',
      options: [
        'Left subtree < node < right subtree',
        'Left subtree > node > right subtree',
        'Left subtree = node = right subtree',
        'There is no ordering rule',
      ],
      answer: 0,
      explanation:
        'Every key in the left subtree is smaller than the node, and every key in the right subtree is larger.',
    },
  ],
  Heap: [
    {
      question: 'In a min-heap, where is the smallest element?',
      options: ['At the root', 'At the last leaf', 'In the middle', 'At the deepest leaf'],
      answer: 0,
      explanation: 'The heap property guarantees the root holds the minimum value.',
    },
    {
      question: 'What is the time complexity of inserting into a binary heap?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      answer: 1,
      explanation:
        'The new element bubbles up at most one level per tree level, and the tree height is log n.',
    },
    {
      question: 'What is the time complexity of extract-min from a binary heap?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      answer: 1,
      explanation:
        'The replacement element bubbles down at most one level per tree level, and the tree height is log n.',
    },
    {
      question: 'In a 0-based array heap, what are the children of the node at index i?',
      options: ['2i+1 and 2i+2', '2i and 2i+1', 'i+1 and i+2', '2i-1 and 2i'],
      answer: 0,
      explanation:
        'With 0-based indexing, the left child is at 2i+1 and the right child at 2i+2.',
    },
    {
      question:
        'The min-heap array is [1, 3, 2]. Insert 0. What is the final array?',
      options: ['[0, 1, 2, 3]', '[1, 3, 2, 0]', '[0, 3, 2, 1]', '[1, 0, 2, 3]'],
      answer: 0,
      explanation:
        '0 is appended, swaps with its parent 2, then swaps with its parent 1, ending at the root.',
    },
  ],
  'Hash Table': [
    {
      question: 'What does a hash function map a key to?',
      options: ['A memory address', 'A bucket index', 'A sorted position', 'A tree node'],
      answer: 1,
      explanation: 'The hash function turns a key into an index into the bucket array.',
    },
    {
      question: 'What is a collision in a hash table?',
      options: [
        'Two keys hash to the same bucket',
        'Two keys are equal',
        'The table runs out of buckets',
        'A key is deleted twice',
      ],
      answer: 0,
      explanation:
        'A collision happens when different keys produce the same hash value.',
    },
    {
      question: 'How does linear probing resolve a collision?',
      options: [
        'It chains the keys into a list',
        'It checks the next bucket',
        'It rehashes every key',
        'It doubles the table size',
      ],
      answer: 1,
      explanation:
        'Linear probing walks forward bucket by bucket until it finds an empty one.',
    },
    {
      question: 'What is the average-case lookup time of a hash table?',
      options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
      answer: 0,
      explanation:
        'A good hash function spreads keys evenly, so most lookups check a single bucket.',
    },
    {
      question:
        'Capacity is 11 and h(v) = v mod 11. Insert 5, then insert 16. Which bucket does 16 land in?',
      options: ['5', '6', '16', '0'],
      answer: 1,
      explanation:
        '16 hashes to bucket 5, which already holds 5, so linear probing moves it to bucket 6.',
    },
  ],
  Graph: [
    {
      question: 'Which data structure does breadth-first search (BFS) use?',
      options: ['Queue', 'Stack', 'Heap', 'Hash table'],
      answer: 0,
      explanation:
        'BFS explores nodes level by level, so it keeps the frontier in a first-in-first-out queue.',
    },
    {
      question: 'Which data structure does depth-first search (DFS) use?',
      options: ['Queue', 'Stack', 'Heap', 'Hash table'],
      answer: 1,
      explanation:
        'DFS goes as deep as possible first, so it keeps the frontier in a stack (or uses recursion).',
    },
    {
      question: 'In what order does BFS visit nodes starting from a source?',
      options: [
        'Decreasing distance from the source',
        'Increasing distance from the source',
        'Alphabetical order',
        'Insertion order',
      ],
      answer: 1,
      explanation:
        'BFS visits all nodes one edge away, then all nodes two edges away, and so on.',
    },
    {
      question: 'What is the time complexity of BFS or DFS on a graph with V vertices and E edges?',
      options: ['O(V)', 'O(E)', 'O(V + E)', 'O(V * E)'],
      answer: 2,
      explanation:
        'Each vertex is visited once and each edge is examined once, giving O(V + E) total work.',
    },
    {
      question:
        'Edges are 0-1, 0-2, 1-3, 2-3. What is the BFS visit order starting from node 0?',
      options: ['[0, 1, 2, 3]', '[0, 1, 3, 2]', '[0, 2, 1, 3]', '[0, 3, 1, 2]'],
      answer: 0,
      explanation:
        'From 0 the queue holds 1 and 2, then visiting 1 discovers 3, so the order is 0, 1, 2, 3.',
    },
  ],
  AVL: [
    {
      question: 'In an AVL tree, what is the largest allowed balance factor (by magnitude)?',
      options: ['0', '1', '2', 'log n'],
      answer: 1,
      explanation:
        'An AVL tree requires the heights of the left and right subtrees of every node to differ by at most 1.',
    },
    {
      question: 'What is the time complexity of inserting into an AVL tree?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
      answer: 1,
      explanation:
        'Rebalancing keeps the height logarithmic, so an insert walks one root-to-leaf path plus O(1) rotations.',
    },
    {
      question: 'Which rotation fixes a right-right (right-heavy) imbalance?',
      options: ['Left rotation', 'Right rotation', 'Left-right rotation', 'Right-left rotation'],
      answer: 0,
      explanation:
        'A single left rotation at the unbalanced node brings its right child up to take its place.',
    },
    {
      question: 'What does a rotation in an AVL tree preserve?',
      options: [
        'The in-order sequence of keys',
        'The root value',
        'The exact tree height',
        'The insertion order',
      ],
      answer: 0,
      explanation:
        'A rotation only rewires parent-child links, so the sorted order of the keys never changes.',
    },
    {
      question: 'Insert 10, 20, 30 into an empty AVL tree, in that order. What is the root after rebalancing?',
      options: ['10', '20', '30', '15'],
      answer: 1,
      explanation:
        'Inserting 30 makes 10 right-heavy (a right-right case), so a left rotation makes 20 the new root.',
    },
  ],
  Search: [
    {
      question: 'What must be true about an array before binary search can be used on it?',
      options: ['It must be sorted', 'It must have distinct values', 'It must have even length', 'It must be non-empty'],
      answer: 0,
      explanation:
        'Binary search discards half the array at each step, which only works when the values are ordered.',
    },
    {
      question: 'What is the time complexity of binary search?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      answer: 1,
      explanation:
        'Each comparison halves the remaining search range, so the work grows with log n.',
    },
    {
      question: 'What is the worst-case time complexity of linear search?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      answer: 2,
      explanation:
        'In the worst case the target is last (or absent), so every element is checked once.',
    },
    {
      question: 'Binary search for 7 in [1, 3, 5, 7, 9]. Which value is compared first?',
      options: ['1', '3', '5', '7'],
      answer: 2,
      explanation:
        'Binary search starts at the middle index, which holds 5, then moves right because 7 is larger.',
    },
    {
      question: 'At most how many comparisons does binary search need on an array of 1024 elements?',
      options: ['10', '32', '100', '1024'],
      answer: 0,
      explanation:
        'Each comparison halves the range, and 1024 halves down to 1 in log2(1024) = 10 steps.',
    },
  ],
};

export default QUIZ_DATA;
