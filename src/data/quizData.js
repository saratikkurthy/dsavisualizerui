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
    {
      question:
        'Heap Sort first builds a max-heap, then repeatedly moves the largest element to the end. What is its time complexity?',
      options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
      answer: 1,
      explanation:
        'Building the heap is O(n) and each of the n extractions costs O(log n), giving O(n log n) overall.',
    },
    {
      question:
        'In Heap Sort, what happens after the max-heap is built?',
      options: [
        'The root (largest) is swapped to the end and the heap is rebuilt on the rest',
        'The array is split in half and the halves are merged',
        'The smallest element is moved to the front',
        'The array is counted by value',
      ],
      answer: 0,
      explanation:
        'The maximum is moved to its final place at the end, then the remaining heap is fixed up; repeat until sorted.',
    },
    {
      question:
        'Shell Sort sorts elements that are a gap apart, shrinking the gap each pass. What is its average time complexity?',
      options: ['O(n)', 'About O(n log n) on average', 'O(n^2) always', 'O(1)'],
      answer: 1,
      explanation:
        'Shell Sort runs in about O(n log n) on average with the halving gaps used here, though the worst case is O(n^2).',
    },
    {
      question:
        'Bucket sort on [29, 25, 3, 49, 9, 37, 21, 43] uses 5 buckets. Which bucket does 37 go into?',
      options: ['2', '3', '4', '5'],
      answer: 1,
      explanation:
        'The bucket index is value // 10, so 37 // 10 = 3. Bucket 2 holds [29, 25, 21] and bucket 3 holds [37].',
    },
    {
      question:
        'QuickSelect on [7, 10, 4, 3, 20, 15] with k = 3. What is the 3rd smallest element?',
      options: ['4', '7', '10', '20'],
      answer: 1,
      explanation:
        'The first partition (pivot 15) lands at index 4, so k is to the left. The second (pivot 3) lands at index 0, so k is to the right. The third partition (pivot 7) lands on index 2 — found: the 3rd smallest is 7.',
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
  // Skip List (Phase 18) — demo uses a fixed seed (Random(42)):
  // values [3, 6, 7, 9, 12] draw levels {3: 1, 6: 1, 7: 3,
  // 9: 1, 12: 4}; tower cells = 10.
  'Skip List': [
    {
      question:
        'Insert 3, 6, 7, 9, 12 into a skip list (fixed seed 42). What level does 7 reach?',
      options: ['3', '1', '2', '4'],
      answer: 0,
      explanation:
        'The levels are {3: 1, 6: 1, 7: 3, 9: 1, 12: 4} — 7 flips heads twice, so its tower is 3 high.',
    },
    {
      question:
        'In the same demo, what level does 12 reach?',
      options: ['4', '3', '2', '1'],
      answer: 0,
      explanation:
        '12 flips heads three times, so its tower reaches level 4 — the tallest in the demo and the max level.',
    },
    {
      question:
        'How many tower cells does the 5-key demo (3, 6, 7, 9, 12) build in total?',
      options: ['10', '5', '9', '12'],
      answer: 0,
      explanation:
        'One cell per level per key: 1 + 1 + 3 + 1 + 4 = 10 cells.',
    },
    {
      question:
        'What is the expected time to search a skip list, and why?',
      options: [
        'O(log n) — each level skips about half the keys, like binary search',
        'O(1) — it is a hash table',
        'O(n) — it is a linked list',
        'O(n log n) — it sorts on every insert',
      ],
      answer: 0,
      explanation:
        'A search descends the towers, skipping about half the remaining keys at each level, so the expected walk is O(log n) steps.',
    },
    {
      question:
        'What is the worst case for a skip list, and when does it happen?',
      options: [
        'O(n) — when every key draws level 1, it is a plain linked list',
        'O(n²) — when keys arrive sorted',
        'O(log n) — it can never degrade',
        'O(1) — the header always finds the key',
      ],
      answer: 0,
      explanation:
        'Levels are random: if every coin flip lands tails, every tower is height 1 and a search walks the whole list. The chance of that is tiny, which is why the expected time is O(log n).',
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
    {
      question:
        'Deleting a node from a BST has three cases. Which one needs the most work?',
      options: [
        'Leaf — just remove it',
        'One child — the child takes its place',
        'Two children — replace with the inorder successor',
        'The root — it cannot be deleted',
      ],
      answer: 2,
      explanation:
        'With two children, the node is replaced by its inorder successor (the smallest key in the right subtree), and the successor is then removed from its old spot.',
    },
    {
      question: 'In a BST, what is the inorder successor of a node?',
      options: [
        'The smallest key in its right subtree',
        'The largest key in its left subtree',
        'Its parent',
        'Its right child',
      ],
      answer: 0,
      explanation:
        'The successor is the next key in sorted order, which is the smallest key in the right subtree.',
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
  'Segment Tree': [
    {
      question: 'What is a segment tree used for?',
      options: [
        'Range queries (sum, min, max) plus point updates, both in O(log n)',
        'Sorting an array in O(n)',
        'Finding the shortest path in a graph',
        'Storing key-value pairs with O(1) lookup',
      ],
      answer: 0,
      explanation:
        'A segment tree stores the aggregate of every interval in a tree, so a range sum and a point update each touch O(log n) nodes — a prefix-sum array answers a range sum in O(1) but pays O(n) per update.',
    },
    {
      question: 'How long does it take to build a segment tree over n values, and how long is a range-sum query?',
      options: [
        'Build O(n), query O(log n)',
        'Build O(n log n), query O(1)',
        'Build O(log n), query O(n)',
        'Build O(n^2), query O(log n)',
      ],
      answer: 0,
      explanation:
        'Building fills 2n cells bottom-up — one addition per internal node, so O(n). A query visits at most two nodes per level, so O(log n); a point update walks one path to the root, also O(log n).',
    },
    {
      question: 'Values [1, 3, 5, 7, 9, 11]. What is the segment-tree array, and what is the root?',
      options: [
        '[0, 36, 32, 4, 12, 20, 1, 3, 5, 7, 9, 11], root 36',
        '[36, 12, 20, 1, 3, 5, 7, 9, 11], root 36',
        '[0, 36, 16, 20, 4, 12, 1, 3, 5, 7, 9, 11], root 36',
        '[1, 3, 5, 7, 9, 11, 36], root 11',
      ],
      answer: 0,
      explanation:
        'Leaves sit at indices 6..11 (the values themselves); each internal node is the sum of its children, so tree[3] = 1 + 3 = 4, tree[4] = 5 + 7 = 12, tree[5] = 9 + 11 = 20, tree[2] = 12 + 20 = 32, and the root tree[1] = 32 + 4 = 36. Index 0 is unused.',
    },
    {
      question: 'Values [1, 3, 5, 7, 9, 11]. What is the range sum over [1, 4]?',
      options: ['24', '36', '20', '32'],
      answer: 0,
      explanation:
        'Positions 1 to 4 hold 3, 5, 7, 9, which add to 24. The query walks the tree and adds the nodes that exactly cover the range instead of adding the four values one by one.',
    },
    {
      question: 'Values [1, 3, 5, 7, 9, 11]. Update position 2 to 10. What is the new total?',
      options: ['41', '36', '46', '31'],
      answer: 0,
      explanation:
        'Position 2 changes from 5 to 10, adding 5, and every ancestor is recomputed up to the root: 36 + 5 = 41. Only O(log n) nodes change — the rest of the tree is untouched.',
    },
  ],
  // Phase 26: range queries v2 — after the 'Segment Tree' bank.
  'Sqrt Decomposition': [
    {
      question: 'What is sqrt decomposition used for?',
      options: [
        'Range queries plus point updates, both fast — query O(√n), update O(1)',
        'Sorting an array in O(n)',
        'Finding the shortest path in a graph',
        'Storing key-value pairs with O(1) lookup',
      ],
      answer: 0,
      explanation:
        'Split the array into blocks of about √n and store one aggregate per block. A query adds whole blocks by their block sum and partial blocks element by element; an update rewrites one element and adjusts its block sum by the delta — a segment tree does the same work in O(log n) but with more code.',
    },
    {
      question: 'Array [3, 1, 4, 1, 5, 9, 2, 6], block size 3. What are the block sums?',
      options: ['[8, 15, 8]', '[8, 14, 8]', '[9, 15, 8]', '[8, 15, 9]'],
      answer: 0,
      explanation:
        'Block 0 is indices 0–2: 3 + 1 + 4 = 8. Block 1 is indices 3–5: 1 + 5 + 9 = 15. Block 2 is indices 6–7: 2 + 6 = 8. The last block is short (only 2 elements) — that is fine, it is still one sum.',
    },
    {
      question: 'Same array, query [2, 6]. Which parts are added, and what is the sum?',
      options: [
        'a[2] = 4, block 1 = 15, a[6] = 2 → 21',
        'a[2] = 4, block 0 = 8, a[6] = 2 → 14',
        'block 0 = 8, block 1 = 15 → 23',
        'a[2] = 4, a[3] = 1, a[4] = 5, a[5] = 9, a[6] = 2 → 21',
      ],
      answer: 0,
      explanation:
        'Index 2 is the tail of block 0 (a partial block, so add the element), indices 3–5 are the whole of block 1 (add its sum 15), and index 6 is the head of block 2 (a partial block, so add the element): 4 + 15 + 2 = 21. Adding all five elements one by one also gives 21, but that is the slow path — the point is to skip the whole block.',
    },
    {
      question: 'Same array. Update a[3] to 7. What is the new block 1 sum, and the new query [2, 6]?',
      options: [
        'Block 1 = 21, query = 27',
        'Block 1 = 16, query = 22',
        'Block 1 = 21, query = 21',
        'Block 1 = 22, query = 28',
      ],
      answer: 0,
      explanation:
        'Block 1 becomes 7 + 5 + 9 = 21 (it was 15 — the delta is +6). The query is now a[2] + block 1 + a[6] = 4 + 21 + 2 = 27. Only the one block sum changes; the other two blocks are untouched.',
    },
    {
      question: 'With the delta trick (blockSum += new − old), what are the query and update costs of sqrt decomposition?',
      options: [
        'Query O(√n), update O(1)',
        'Query O(log n), update O(log n)',
        'Query O(1), update O(√n)',
        'Query O(n), update O(n)',
      ],
      answer: 0,
      explanation:
        'A query touches at most two partial blocks (≤ 2√n elements) plus the whole blocks between them (≤ √n blocks) — O(√n) in all. An update rewrites one element and adds the delta to its block sum — O(1). Without the delta trick the update would recompute the block sum from scratch, O(√n).',
    },
  ],
  "Mo's Algorithm": [
    {
      question: "What is Mo's algorithm used for?",
      options: [
        'Answering many offline range queries by reordering them so one sliding window moves as little as possible',
        'Sorting an array in O(n log n)',
        'Finding the shortest path in a graph',
        'Building a minimum spanning tree',
      ],
      answer: 0,
      explanation:
        "Mo's algorithm is for offline queries — all the ranges are known up front. Sort them (by block of the left bound, with the right bound alternating direction per block), then slide a single window from one query to the next, adding or removing one element per move, while a frequency map tracks the answer (distinct count, mode, and similar).",
    },
    {
      question: 'Array [1, 2, 1, 3, 2, 1, 4, 2], queries (4,7), (0,3), (1,6), (2,5) in input order, block size 3. In what order are they processed?',
      options: [
        '[1, 3, 2, 0] — (0,3), (2,5), (1,6), (4,7)',
        '[0, 1, 2, 3] — input order',
        '[3, 2, 1, 0] — reverse input order',
        '[1, 2, 3, 0] — (0,3), (1,6), (2,5), (4,7)',
      ],
      answer: 0,
      explanation:
        'Sort by block of l: (0,3), (1,6) and (2,5) have l in block 0, (4,7) has l in block 1. Inside even block 0 the right ends ascend: (0,3), (2,5), (1,6). Block 1 (odd) comes last: (4,7). In input-order indices that is [1, 3, 2, 0].',
    },
    {
      question: 'Same demo. How many add/remove moves does the whole run take?',
      options: ['14', '12', '16', '10'],
      answer: 0,
      explanation:
        'From the empty window: (0,3) takes 4 adds; (2,5) takes 2 adds then 2 removes (4 more); (1,6) takes 1 add left and 1 add right (2 more); (4,7) takes 1 add right then 3 removes left (4 more). 4 + 4 + 2 + 4 = 14.',
    },
    {
      question: 'Same array. What is the distinct count over (1, 6)?',
      options: ['4', '3', '5', '6'],
      answer: 0,
      explanation:
        'The window [1, 6] holds 2, 1, 3, 2, 1, 4 — the distinct values are {1, 2, 3, 4}, so 4. The frequency map says 1×2, 2×2, 3×1, 4×1: four keys.',
    },
    {
      question: 'Why does the odd-even ordering use r descending in odd blocks?',
      options: [
        'It keeps the right end from sweeping back across the whole array when moving to the next block',
        'It makes the sort stable',
        'It lets the queries run in parallel',
        'It reduces the block size',
      ],
      answer: 0,
      explanation:
        'With r ascending everywhere, the last query of an even block ends at a large r and the first query of the next block starts at a small r — the right end sweeps all the way back. Alternating direction means r keeps moving the same way instead of bouncing, which is what keeps the total movement at O((n + q)√n).',
    },
  ],
  'Sparse Table': [
    {
      question: 'What is a sparse table used for?',
      options: [
        'O(1) range-minimum (or any idempotent) queries after O(n log n) preprocessing',
        'Sorting an array in O(n)',
        'Finding the shortest path in a graph',
        'Storing key-value pairs with O(1) lookup',
      ],
      answer: 0,
      explanation:
        'Precompute st[k][i] = the aggregate over [i, i + 2^k). A query [l, r] takes k = ⌊log2(len)⌋ and answers min(st[k][l], st[k][r − 2^k + 1]) — two overlapping intervals that cover the range exactly, so the answer is O(1).',
    },
    {
      question: 'Array [3, 1, 4, 1, 5, 9, 2, 6]. What is st[1]?',
      options: [
        '[1, 1, 1, 1, 5, 2, 2]',
        '[3, 1, 4, 1, 5, 9, 2]',
        '[1, 1, 1, 1, 2]',
        '[1, 1, 1, 1, 5, 2]',
      ],
      answer: 0,
      explanation:
        'st[1][i] = min(a[i], a[i+1]): min(3,1) = 1, min(1,4) = 1, min(4,1) = 1, min(1,5) = 1, min(5,9) = 5, min(9,2) = 2, min(2,6) = 2. There are 7 entries — one per interval of length 2.',
    },
    {
      question: 'Same array, query [2, 6]. Which two intervals answer it, and what is the minimum?',
      options: [
        '[2, 5] and [3, 6], min 1',
        '[2, 6] and [2, 6], min 1',
        '[2, 4] and [4, 6], min 2',
        '[2, 5] and [3, 6], min 2',
      ],
      answer: 0,
      explanation:
        'The length is 5, so k = 2 (2² = 4). The intervals are [2, 5] and [3, 6] — both have min 1 (the 1 at index 3, and the 1 at index 1 is outside; [2,5] = 4,1,5,9 and [3,6] = 1,5,9,2). Together they cover [2, 6] exactly, overlapping on [3, 5].',
    },
    {
      question: 'Same array, query [0, 7]. What is special about it?',
      options: [
        'The two intervals coincide ([0, 7] and [0, 7]) because the length is exactly 2³',
        'It needs three intervals to cover the range',
        'k = 2, not 3',
        'The minimum is 3',
      ],
      answer: 0,
      explanation:
        'The length is 8, so k = 3 and 2³ = 8 — each interval is the whole array, so both intervals are [0, 7] and the overlap is total. That is fine for a minimum (min(x, x) = x) but would be wrong for a sum.',
    },
    {
      question: "Why can't a sparse table answer range SUM in O(1) the same way?",
      options: [
        'The overlapping intervals would double-count the shared part',
        'Sums need O(n) preprocessing per query',
        'The table only stores minima',
        'Sum is not associative',
      ],
      answer: 0,
      explanation:
        'The two intervals overlap by design (except when the length is exactly a power of two, they always share a middle stretch). Minimum and maximum are idempotent — min(x, x) = x — so the overlap is harmless. A sum would count the shared part twice. Sum is associative; idempotence is the property that matters here.',
    },
  ],
  // Phase 27: range queries v3 — after the 'Sparse Table' bank.
  'Lazy Segment Tree': [
    {
      question: 'What is lazy propagation for in a segment tree?',
      options: [
        'A range update touches only the fully covered nodes and leaves a lazy tag on them, so it costs O(log n) instead of O(n)',
        'Sorting the array before building the tree',
        'Answering range queries without building a tree at all',
        'Skipping the build step by reusing the array directly',
      ],
      answer: 0,
      explanation:
        'Without laziness a range add would visit every leaf in the range — O(n). With lazy tags, a node fully inside the range is updated in place (its sum grows by add × segment length) and tagged, and its children are never visited; the tag is pushed down only when a later operation needs the children. A query that meets a tagged node uses its (already correct) sum.',
    },
    {
      question: 'Array [1, 2, 3, 4, 5, 6, 7, 8], add +10 to [2, 5]. Which nodes get lazy tags?',
      options: [
        'Nodes 5 ([2,3]) and 6 ([4,5]), both lazy 10',
        'Nodes 2 ([0,3]) and 3 ([4,7])',
        'Nodes 4 ([0,1]) and 7 ([6,7])',
        'Only the root (node 1)',
      ],
      answer: 0,
      explanation:
        'The recursion descends from the root: node 2 ([0,3]) is only partly in range, so it descends to node 5 ([2,3]), which is fully inside — sum 7 → 27, lazy 10. Node 3 ([4,7]) is partly in range, so it descends to node 6 ([4,5]), fully inside — sum 11 → 31, lazy 10. Nodes 4 and 7 are outside the range entirely and are never touched.',
    },
    {
      question: 'Same update. What are the pulls on the way back up?',
      options: [
        'Node 2 → 30, node 3 → 46, root → 76',
        'Node 2 → 27, node 3 → 31, root → 58',
        'Node 2 → 20, node 3 → 36, root → 56',
        'Node 2 → 30, node 3 → 46, root → 58',
      ],
      answer: 0,
      explanation:
        'A pull recomputes a node as the sum of its children. Node 2 = node 4 (3) + node 5 (27) = 30. Node 3 = node 6 (31) + node 7 (15) = 46. Root = 30 + 46 = 76, which is also the new total of the array [1, 2, 13, 14, 15, 16, 7, 8].',
    },
    {
      question: 'After the update, query sum [2, 5]. Which nodes answer it, and what is the sum?',
      options: [
        'Node 5 (27) + node 6 (31) = 58',
        'Node 2 (30) + node 3 (46) = 76',
        'Leaves a[2]..a[5] = 13 + 14 + 15 + 16 = 58',
        'Node 5 (27) + node 6 (31) = 76',
      ],
      answer: 0,
      explanation:
        'The query [2, 5] is exactly nodes 5 ([2,3]) and 6 ([4,5]) — both are fully inside the range, so their (already correct, lazy-updated) sums are added: 27 + 31 = 58. Adding the four leaves one by one gives the same 58, but the point is the query never descends below the two tagged nodes.',
    },
    {
      question: 'Why do the lazy tags stay only on nodes 5 and 6 after the update?',
      options: [
        'They are the maximal fully-covered nodes; ancestors get pulled (not tagged) and the tags are pushed down only when a later operation needs the children',
        'The tags are copied to every ancestor so queries are faster',
        'The update only ever tags leaf nodes',
        'Tags are cleared from every node except the root at the end of the update',
      ],
      answer: 0,
      explanation:
        'A lazy tag lives on a node whose whole segment was updated but whose children were not visited. Nodes 5 and 6 are the largest segments fully inside [2, 5]; their ancestors (2, 3, 1) were not fully covered, so they were pulled instead — their sums are correct and they carry no tag. A later query that descends into node 5 or 6 pushes the tag to the children first.',
    },
  ],
  'Persistent Segment Tree: K-th Smallest': [
    {
      question: 'What is version i of a persistent segment tree?',
      options: [
        'The tree over the first i elements — each update copies only the O(log n) nodes on the path to the new element and shares the rest',
        'A full copy of the whole tree after i updates',
        'The tree with the i-th element removed',
        'The i-th level of a single segment tree',
      ],
      answer: 0,
      explanation:
        'Persistence means old versions stay queryable: updating version i−1 to add a[i] creates a new root and copies only the nodes on the path to a[i] (O(log n) new nodes); every other node is shared with the old version. On the demo [3, 1, 4, 1, 5, 9, 2, 6] the roots are [0, 1, 5, 9, 13, 17, 21, 24, 28] and the whole structure holds 32 nodes.',
    },
    {
      question: 'Demo array [3, 1, 4, 1, 5, 9, 2, 6]. What are the compressed values, and what does version 6 represent?',
      options: [
        'Compressed values [1, 2, 3, 4, 5, 6, 9]; version 6 is the tree over the first 6 elements [3, 1, 4, 1, 5, 9]',
        'Compressed values [1, 2, 3, 4, 5, 6, 7]; version 6 is the tree over the last 6 elements',
        'Compressed values [3, 1, 4, 5, 9, 2, 6]; version 6 is the tree with 6 nodes',
        'Compressed values [1, 2, 3, 4, 5, 6, 9]; version 6 is the tree over the first 6 values',
      ],
      answer: 0,
      explanation:
        'The distinct values sorted are [1, 2, 3, 4, 5, 6, 9] — 9 is the largest, so it compresses to index 6, not 7. Version i is the tree over the first i array elements, so version 6 covers indices 0–5 ([3, 1, 4, 1, 5, 9]) and its root is node 21.',
    },
    {
      question: 'Query [1, 5], k = 3. At the root, leftCount = 3 and k = 3. Which way, and why?',
      options: [
        'Go left — k ≤ leftCount means the 3rd smallest is in the left half',
        'Go right — k = leftCount means the answer is the largest of the left half',
        'Go left — the left half always holds the smaller values',
        'Go right — k must be strictly less than leftCount to go left',
      ],
      answer: 0,
      explanation:
        'leftCount is how many elements of the range fall in the left half (here the values 1–4): the range [1, 5] = [1, 4, 1, 5, 9] has three of them (1, 4, 1). k = 3 is within those three, so the 3rd smallest is in the left half — go left with k unchanged. If k were 4, it would be the first element of the right half instead.',
    },
    {
      question: 'Query [1, 5], k = 3. The walk is (0,6,left=3) → (0,3,left=2) → (2,3,left=0). At [0, 3], k = 3 and leftCount = 2. What happens, and what is the answer?',
      options: [
        'Go right with k = 3 − 2 = 1; the answer is 4',
        'Go left with k = 3; the answer is 1',
        'Go right with k = 3; the answer is 5',
        'Go left with k = 1; the answer is 2',
      ],
      answer: 0,
      explanation:
        'At [0, 3] the left half ([1, 2]) holds 2 of the range\'s elements, but k = 3 is past them, so go right and subtract: k becomes 3 − 2 = 1. At [2, 3] leftCount is 0, so go right again with k = 1 — the leaf [4, 4] is the 1st smallest of the right half, which is 4. Sorted, [1, 5] is [1, 1, 4, 5, 9], whose 3rd element is 4.',
    },
    {
      question: 'Query [0, 7], k = 6. What is leftCount at the root, and which way does the walk go?',
      options: [
        'leftCount = 5; k = 6 > 5, so go right with k = 1',
        'leftCount = 6; k = 6, so go left with k = 6',
        'leftCount = 4; k = 6 > 4, so go right with k = 2',
        'leftCount = 5; k = 6 > 5, so go right with k = 6',
      ],
      answer: 0,
      explanation:
        'The whole array sorted is [1, 1, 2, 3, 4, 5, 6, 9]; the left half (values 1–4) holds five elements (1, 1, 2, 3, 4), so leftCount = 5. k = 6 is past them, so go right and subtract: k becomes 6 − 5 = 1. The walk continues (4,6,left=2) → (4,5,left=1) → leaf [5, 5], so the 6th smallest is 5.',
    },
  ],
  'Sqrt Decomposition v2': [
    {
      question: 'What changes in sqrt decomposition v2 compared with v1?',
      options: [
        'Range ADD with a lazy tag per block, and range MINIMUM queries instead of range sums with point updates',
        'The blocks get smaller (size √n instead of n/2)',
        'Point updates become O(√n) instead of O(1)',
        'Nothing — v2 is the same algorithm with a bigger demo',
      ],
      answer: 0,
      explanation:
        'v1 did range sums with point updates (a point update rewrites one element and adjusts its block sum). v2 does range adds: a fully covered block only gets lazy[b] += x and blockMin[b] += x, and the query is a range minimum — the minimum of the partial elements (plus their block lazy) and the fully covered blocks\' block mins.',
    },
    {
      question: 'Array [3, 1, 4, 1, 5, 9, 2, 6], block size 3. Add +2 to [1, 7]. Which block is fully covered?',
      options: [
        'Block 1 (indices 3–5) — lazy[1] = 2',
        'Block 0 (indices 0–2) — lazy[0] = 2',
        'Block 2 (indices 6–7) — lazy[2] = 2',
        'No block is fully covered — [1, 7] touches all three blocks partially',
      ],
      answer: 0,
      explanation:
        'The range [1, 7] starts inside block 0 (index 1) and ends inside block 2 (index 7), so blocks 0 and 2 are partial — their elements are updated one by one. Block 1 (indices 3, 4, 5) lies entirely inside the range, so it is fully covered: no element is touched, lazy[1] becomes 2 and blockMin[1] becomes 1 + 2 = 3.',
    },
    {
      question: 'After adding +2 to [1, 7], the block mins are [3, 3, 4]. Why is block 0’s min 3?',
      options: [
        'Its elements became [3, 3, 6] — a[0] = 3 was outside the range, a[1] and a[2] grew by 2 — so the min is 3',
        'Its stored min was 1 and the lazy tag is 2, so 1 + 2 = 3',
        'Block 0 was fully covered, so its min is its old min plus 2',
        'The minimum of the whole array after the update is 3',
      ],
      answer: 0,
      explanation:
        'Block 0 is partial: only indices 1 and 2 are in the range, so a[1] goes 1 → 3 and a[2] goes 4 → 6, while a[0] = 3 is untouched. The stored block is [3, 3, 6], whose min is 3. (Block 0 has no lazy tag — lazy tags only live on fully covered blocks.)',
    },
    {
      question: 'After the update, the true array is [3, 3, 6, 3, 7, 11, 4, 8]. What is a[4]’s true value, and why?',
      options: [
        '7 — stored 5 plus lazy[1] = 2, because block 1 was fully covered',
        '5 — a[4] was outside the update range',
        '9 — stored 7 plus lazy[1] = 2',
        '7 — stored 5 plus the +2 applied to its element directly',
      ],
      answer: 0,
      explanation:
        'Index 4 is in block 1, which was fully covered — its elements were never touched individually, so the stored value stays 5 and the +2 lives in lazy[1]. The true value is stored + lazy = 5 + 2 = 7. The same applies to a[3] (1 + 2 = 3) and a[5] (9 + 2 = 11).',
    },
    {
      question: 'Query min [4, 7] = 4. Why is it not 3?',
      options: [
        'The range [4, 7] covers only blocks 1 (partial: 7, 11) and 2 (partial: 4, 8) — block 0’s 3 is outside the range',
        'The lazy tag on block 1 raises its minimum to 4',
        'The minimum of the whole array is 3, but the query adds the lazy tag twice',
        'Block 2’s min is 4 because its elements were not updated',
      ],
      answer: 0,
      explanation:
        'The 3 lives at a[0] and a[1] — both outside [4, 7]. Inside the range: a[4] = 7 and a[5] = 11 (block 1, partial — their true values include lazy[1] = 2), and a[6] = 4 and a[7] = 8 (block 2, partial). The minimum of {7, 11, 4, 8} is 4. A range query only ever looks inside its own range.',
    },
  ],
  // Phase 28: range queries v4 — merged after the Phase 27 banks.
  '2D Fenwick Tree': [
    {
      question: 'What does the 2D BIT cell BIT[i][j] hold (1-indexed)?',
      options: [
        'The sum of the sub-rectangle ending at (i, j) with sides lowbit(i) and lowbit(j)',
        'The single matrix cell A[i][j]',
        'The prefix sum of the rectangle (0,0)-(i,j)',
        'The sum of row i up to column j',
      ],
      answer: 0,
      explanation:
        'Like the 1D BIT, each cell covers a range whose size is the lowest set bit: BIT[i][j] sums rows i−lowbit(i)+1..i and columns j−lowbit(j)+1..j. BIT[4][4] covers the whole 4x4 matrix, so it holds the total 136.',
    },
    {
      question: 'Demo matrix 1..16. Update +5 at (1,1) (0-indexed). Which BIT cells change?',
      options: [
        'BIT(2,2), BIT(2,4), BIT(4,2), BIT(4,4)',
        'BIT(1,1) only — a point update touches one cell',
        'BIT(2,2), BIT(3,3), BIT(4,4)',
        'Every cell in row 2 and column 2',
      ],
      answer: 0,
      explanation:
        'The update walks i += i&-i and j += j&-j from (2,2): i = 2 visits j = 2 and 4, then i = 4 visits j = 2 and 4. Those four cells each grow by 5 — BIT(4,4) goes 136 → 141.',
    },
    {
      question: 'Query rectangle (0,0)-(2,2) = 54. Which BIT cells does the prefix sum sum(2,2) read?',
      options: [
        'BIT(3,3), BIT(3,2), BIT(2,3), BIT(2,2) — 11 + 19 + 10 + 14 = 54',
        'BIT(1,1) through BIT(3,3) — all nine cells',
        'BIT(3,3) only — it covers the whole rectangle',
        'BIT(2,2), BIT(2,3), BIT(3,2), BIT(3,3) — the 2x2 corner',
      ],
      answer: 0,
      explanation:
        'sum(2,2) walks i -= i&-i, j -= j&-j from (3,3): i = 3 reads j = 3 then 2, i = 2 reads j = 3 then 2. The four cells are 11, 19, 10, 14 — their sum is 54, which brute-force confirms (1+2+3+5+6+7+9+10+11).',
    },
    {
      question: 'After the +5 update, query (1,1)-(3,3) = 104. Which four prefix sums give it?',
      options: [
        'sum(3,3) = 141 − sum(0,3) = 10 − sum(3,0) = 28 + sum(0,0) = 1',
        'sum(3,3) = 141 − sum(1,3) = 10 − sum(3,1) = 28 + sum(1,1) = 6',
        'sum(2,2) = 54 + the update 5, times the four corners',
        'sum(3,3) = 136 − sum(0,3) = 10 − sum(3,0) = 28 + sum(0,0) = 1',
      ],
      answer: 0,
      explanation:
        'Inclusion-exclusion: rect = sum(3,3) − sum(0,3) − sum(3,0) + sum(0,0). After the update sum(3,3) is the new total 141 (136 + 5); the strips are sum(0,3) = 10 (row 0: 1+2+3+4) and sum(3,0) = 28 (column 0: 1+5+9+13), and the corner sum(0,0) = 1 is added back: 141 − 10 − 28 + 1 = 104.',
    },
    {
      question: 'What is the time complexity of a point update and a rectangle sum in a 2D BIT on an n×n matrix?',
      options: [
        'O(log² n) each; space O(n²)',
        'O(log n) each; space O(n)',
        'O(1) update, O(n²) query',
        'O(n²) update, O(1) query — the same as a 2D prefix-sum array',
      ],
      answer: 0,
      explanation:
        'Each dimension contributes one log factor: the update walks O(log n) rows × O(log n) columns, and a rectangle sum is four prefix sums of O(log² n) each. A plain 2D prefix-sum array answers a query in O(1) but pays O(n²) per point update — the BIT is the dynamic version.',
    },
  ],
  'Implicit Treap': [
    {
      question: 'What is the inorder traversal of an implicit treap?',
      options: [
        'The array itself, in order — the treap is keyed by position, not by value',
        'The values sorted ascending',
        'The values in priority order',
        'The insertion order of the values',
      ],
      answer: 0,
      explanation:
        'Implicit means the key is the position: the inorder sequence IS the array. The heap order (by priority) decides the shape, but the inorder never changes — that is what makes split by size and merge by priority work.',
    },
    {
      question: 'Demo priorities {1:5, 2:2, 3:8, 4:1, 5:6, 6:3, 7:7, 8:4} (smaller = higher). Which value is the root of the built treap, and why?',
      options: [
        '4 — it has the smallest priority (1), so it wins every merge on the way up',
        '1 — it is the first value appended',
        '8 — it has the largest value',
        '3 — it has the largest priority (8)',
      ],
      answer: 0,
      explanation:
        'Merge keeps the smaller priority at the root: 4 (priority 1) beats every other value it meets, so it ends up the root, with 2 (priority 2) as its left child and 6 (priority 3) as its right child.',
    },
    {
      question: 'Split the demo treap at 3. Which nodes go left, and which go right?',
      options: [
        'Left [1, 2, 3] (3 nodes), right [4, 5, 6, 7, 8] (5 nodes)',
        'Left [1, 2, 3, 4] (4 nodes), right [5, 6, 7, 8] (4 nodes)',
        'Left [4] (the root), right everything else',
        'Left [1, 2] (2 nodes), right [3, 4, 5, 6, 7, 8] (6 nodes)',
      ],
      answer: 0,
      explanation:
        'Split by size sends the first k nodes (in inorder) left: the first 3 are 1, 2, 3. The left tree is rooted at 2 (left 1, right 3) and the right tree at 4 (right 6, which holds 5, 8, 7).',
    },
    {
      question: 'Reverse the range [2, 5] in the demo. What does the lazy REV flag do, and what is the final array?',
      options: [
        'It toggles REV on the root of the [2, 5] subtree (node 4); the children swap when pushed, giving [1, 5, 4, 3, 2, 6, 7, 8]',
        'It swaps the values 2 and 5 immediately and rebuilds the tree',
        'It reverses the whole array to [8, 7, 6, 5, 4, 3, 2, 1]',
        'It sets a flag on every node in [2, 5] and the array becomes [1, 2, 3, 4, 5, 6, 7, 8]',
      ],
      answer: 0,
      explanation:
        'The range [2, 5] is split out as its own tree (root 4, left 2 with right 3, right 5) and only its root gets the REV flag — O(1) work. The flag means "this subtree reads reversed": pushing it swaps the children down the tree, so [2, 3, 4, 5] reads as [5, 4, 3, 2] and the final array is [1, 5, 4, 3, 2, 6, 7, 8].',
    },
    {
      question: 'What is the expected time of split, merge, and a lazy range reverse in an implicit treap?',
      options: [
        'O(log n) expected each — the random (here pinned) priorities keep the tree balanced in expectation',
        'O(n) each — split and merge both walk the whole array',
        'O(1) each — the lazy flag makes everything constant time',
        'O(n log n) each — every operation rebuilds the tree',
      ],
      answer: 0,
      explanation:
        'Random priorities make the treap a balanced BST in expectation (height O(log n)), so split and merge recurse down O(log n) levels. The reverse itself is O(1) — one flag toggle — plus the two splits and two merges that isolate and reattach the range, each O(log n).',
    },
  ],
  'Cartesian Tree': [
    {
      question: 'What two properties define the (min) Cartesian tree of an array?',
      options: [
        'Its inorder traversal is the array, and it satisfies the heap property on values (parent ≤ children)',
        'Its preorder traversal is the array, and it is a balanced BST',
        'Its inorder traversal is the sorted array, and it is a complete binary tree',
        'Its level order is the array, and every node has at most one child',
      ],
      answer: 0,
      explanation:
        'The Cartesian tree is the unique tree with the array as its inorder and the heap property on values: the root is the minimum, its left subtree is the Cartesian tree of the elements before it, its right subtree the tree of the elements after it.',
    },
    {
      question: 'Demo array [3, 1, 4, 1, 5, 9, 2, 6]. What is the root, and why?',
      options: [
        'Index 1 (value 1) — the minimum of the array; the first minimum wins on ties',
        'Index 0 (value 3) — the first element is always the root',
        'Index 3 (value 1) — the second 1 is the minimum',
        'Index 5 (value 9) — the maximum is the root of a max Cartesian tree',
      ],
      answer: 0,
      explanation:
        'The root is the minimum value: 1, which occurs at indices 1 and 3. The first minimum (index 1) becomes the root, so index 0 (value 3) is its left child and everything from index 2 on is its right subtree.',
    },
    {
      question: 'Build the demo tree with the monotone stack. After inserting a[6] = 2, what is the stack size?',
      options: [
        '3 — inserting 2 pops 9 and 5 off the stack ([1, 3, 4, 5] → [1, 3, 6])',
        '4 — nothing is popped, the stack just grows',
        '2 — inserting 2 pops 9, 5, and 1',
        '5 — the stack holds every element inserted so far',
      ],
      answer: 0,
      explanation:
        'Before the insertion the stack is [1, 3, 4, 5] (values 1, 1, 5, 9). Inserting 2 pops while the top is larger: 9 pops, then 5 pops, then the top is 1, which is not larger — stop. The stack becomes [1, 3, 6], size 3. The stack sizes over the whole build are [1, 1, 2, 2, 3, 4, 3, 4].',
    },
    {
      question: 'In the demo tree, who is the parent of index 4 (value 5)?',
      options: [
        'Index 6 (value 2)',
        'Index 3 (value 1)',
        'Index 5 (value 9)',
        'Index 1 (value 1, the root)',
      ],
      answer: 0,
      explanation:
        'The pinned parents are {0:1, 2:3, 3:1, 4:6, 5:4, 6:3, 7:6}: index 4 is the left child of index 6, because inserting 2 popped 5 off the stack and made it the left child of the new node.',
    },
    {
      question: 'What is the stack at the end of the demo build, and what is it in the tree?',
      options: [
        'Indices [1, 3, 6, 7] — the right-spine path from the root (values 1, 1, 2, 6)',
        'Indices [0, 1, 2, 3, 4, 5, 6, 7] — every index, in order',
        'Indices [1] — only the root remains on the stack',
        'Indices [7, 6, 3, 1] — the left-spine path from the root',
      ],
      answer: 0,
      explanation:
        'The monotone stack is always the path from the root to the rightmost node: after the last insertion (a[7] = 6, right child of 6) the stack is [1, 3, 6, 7]. Each insertion pops the larger tops and pushes the new node, so every node is pushed and popped at most once — the O(n) build.',
    },
  ],
  'Heavy-Light Decomposition': [
    {
      question: 'What is heavy-light decomposition used for?',
      options: [
        'Splitting a tree into heavy paths so a path query becomes a few contiguous ranges in one base array',
        'Sorting the nodes of a tree by subtree size',
        'Finding the shortest path between two nodes in O(1)',
        'Balancing a binary search tree after insertions',
      ],
      answer: 0,
      explanation:
        'The heavy child of a node is its largest subtree; following heavy children down forms a chain, and every light child starts a new chain. A path between two nodes then crosses O(log n) chains, and each chain is one contiguous range in the base array — so a path query is a few range queries, each O(log n).',
    },
    {
      question: 'Demo tree 0:[1,2], 1:[3,4], 2:[5], 4:[6,7]. What is the subtree size of node 1, and its heavy child?',
      options: [
        'Size 5 — heavy child 4',
        'Size 3 — heavy child 6',
        'Size 8 — heavy child 1',
        'Size 2 — heavy child 5',
      ],
      answer: 0,
      explanation:
        'Node 1\'s subtree is {1, 3, 4, 6, 7} — 5 nodes. Its children are 3 (size 1) and 4 (size 3), so the heavy child is 4. Node 0\'s heavy child is 1 (size 5 vs 2 for node 2).',
    },
    {
      question: 'In the heavy-first DFS of the demo tree, which node sits at position 2?',
      options: ['4', '6', '7', '3'],
      answer: 0,
      explanation:
        'Heavy-first DFS visits 0, then its heavy child 1, then 1\'s heavy child 4, then 4\'s heavy child 6 — so positions are 0→0, 1→1, 4→2, 6→3, 7→4, 3→5, 2→6, 5→7. Position 2 is node 4.',
    },
    {
      question: 'How many chains does the demo tree split into, and which nodes head them?',
      options: [
        '4 chains — heads 0, 2, 3, 7',
        '3 chains — heads 0, 2, 7',
        '2 chains — heads 0, 2',
        '8 chains — every node heads its own chain',
      ],
      answer: 0,
      explanation:
        'The heavy paths are [0, 1, 4, 6] (head 0), [2, 5] (head 2), [3] (head 3) and [7] (head 7) — 4 chains. Nodes 3 and 7 are light children (of 1 and 4), so each starts a chain of its own.',
    },
    {
      question: 'The demo path query is 7 → 5 (LCA 0). How many chain segments does it cross, and which are they?',
      options: [
        '3 — [7], [0, 1, 4], [2, 5]',
        '2 — [7, 4, 1, 0] and [2, 5]',
        '1 — the whole path is one chain',
        '4 — one segment per node on the path',
      ],
      answer: 0,
      explanation:
        'The path is 7 → 4 → 1 → 0 → 2 → 5. Node 7 is alone in its chain, then the path runs through chain 0 as [0, 1, 4] (head first), then chain 2 as [2, 5] — 3 segments. Each segment is one contiguous range in the base array.',
    },
  ],
  'Centroid Decomposition': [
    {
      question: 'What is the centroid of a tree?',
      options: [
        'The node whose removal leaves the smallest largest remaining component',
        'The node with the most children',
        'The middle node of the longest path through the tree',
        'The root of the tree after balancing it',
      ],
      answer: 0,
      explanation:
        'Removing the centroid splits the tree into pieces that are all at most half the size — that is what makes the recursion O(log n) deep. The centroid is found by checking, for each node, the size of the largest component its removal leaves.',
    },
    {
      question: 'Demo tree (8 nodes). Which node is picked as the first centroid, and at what level?',
      options: [
        '1 — level 0',
        '0 — level 0',
        '4 — level 0',
        '2 — level 0',
      ],
      answer: 0,
      explanation:
        'Removing 1 leaves components of size 3 ({0, 2, 5}), 1 ({3}) and 3 ({4, 6, 7}) — largest 3. Removing 0 leaves a component of 5, so 0 is worse. Node 1 is the centroid and the root of the centroid tree at level 0.',
    },
    {
      question: 'In what order are the centroids picked on the demo tree?',
      options: [
        '1, 2, 0, 5, 3, 4, 6, 7',
        '0, 1, 2, 3, 4, 5, 6, 7',
        '1, 4, 2, 0, 5, 3, 6, 7',
        '1, 3, 4, 2, 0, 5, 6, 7',
      ],
      answer: 0,
      explanation:
        'After 1, the components are {0, 2, 5}, {3} and {4, 6, 7} (taken in adjacency order of 1). {0, 2, 5} gives 2, then 0 and 5; {3} gives 3; {4, 6, 7} gives 4, then 6 and 7. Pick order: 1, 2, 0, 5, 3, 4, 6, 7.',
    },
    {
      question: 'What is the maximum centroid level on the demo tree — how tall is the centroid tree?',
      options: [
        '2 — the centroid tree is 3 levels tall (levels 0, 1, 2)',
        '1 — every centroid after the first is at level 1',
        '3 — one level per recursion of the 8-node tree',
        '0 — all centroids sit at the same level',
      ],
      answer: 0,
      explanation:
        'Levels are {1: 0, 2: 1, 3: 1, 4: 1, 0: 2, 5: 2, 6: 2, 7: 2} — max level 2, so the centroid tree has 3 levels. Each recursion halves the largest component, which is why the height is O(log n) for any tree.',
    },
    {
      question: 'On the demo tree, which node is the centroid parent of node 6?',
      options: ['4', '1', '2', '7'],
      answer: 0,
      explanation:
        'Node 6 sits in the component {4, 6, 7}, whose centroid is 4 — so 4 is 6\'s centroid parent, and 4\'s own parent is 1. The centroid parents are {2: 1, 3: 1, 4: 1, 0: 2, 5: 2, 6: 4, 7: 4}.',
    },
  ],
  'Persistent Segment Tree': [
    {
      question: 'What makes a segment tree persistent?',
      options: [
        'Each update creates a new version by copying only the nodes on the path to the changed leaf; old versions stay queryable',
        'The tree is stored on disk so it survives a restart',
        'Updates are applied to every version at once',
        'The tree never changes after it is built',
      ],
      answer: 0,
      explanation:
        'A point update changes O(log n) nodes — the path from the root to the leaf — so the new version copies just those and shares the rest with the old version. The old root still points at the old tree, so any version can be queried afterwards.',
    },
    {
      question: 'Build the persistent segment tree over [3, 1, 4, 1, 5]. How many nodes does v0 have, and what is its total?',
      options: [
        '9 nodes (2n−1), total 14',
        '10 nodes, total 14',
        '5 nodes, total 14',
        '9 nodes, total 19',
      ],
      answer: 0,
      explanation:
        'A segment tree over n = 5 leaves has 2n − 1 = 9 nodes: the root [0,4] = 14, [0,2] = 8 and [3,4] = 6, then [0,1] = 4, [2,2] = 4, [3,3] = 1, [4,4] = 5, and the leaves [0,0] = 3 and [1,1] = 1.',
    },
    {
      question: 'Update index 2 from 4 to 9. How many new nodes does v1 create, and what is its total?',
      options: [
        '3 new nodes — 12 total, v1 sum 19',
        '2 new nodes — 11 total, v1 sum 19',
        '3 new nodes — 12 total, v1 sum 23',
        '5 new nodes — 14 total, v1 sum 19',
      ],
      answer: 0,
      explanation:
        'Only the path root → [0,2] → [2,2] is copied — 3 new nodes — so the tree grows from 9 to 12 nodes. The value rises by 5 (4 → 9), so v1 totals 19 while v0 stays 14.',
    },
    {
      question: 'What is the query [1, 3] on v0 of the demo tree, and why does it change on v1?',
      options: [
        '6 — values 1, 4, 1; on v1 the 4 became 9, so it is 11',
        '11 — values 1, 9, 1; on v0 it was 6',
        '14 — the whole array; the query covers everything',
        '19 — the v1 total; v0 cannot answer the query',
      ],
      answer: 0,
      explanation:
        'Positions 1..3 hold 1, 4, 1 on v0, which sum to 6. The update changed position 2 from 4 to 9, so the same range on v1 is 1 + 9 + 1 = 11. Both versions answer correctly because v1 shares every node v0 had except the copied path.',
    },
    {
      question: 'Update index 0 from 3 to 7 (creating v2). How many nodes are there now in total, and what is v2\'s sum?',
      options: [
        '16 nodes, v2 sum 23',
        '15 nodes, v2 sum 23',
        '16 nodes, v2 sum 19',
        '14 nodes, v2 sum 27',
      ],
      answer: 0,
      explanation:
        'The path root → [0,2] → [0,1] → [0,0] is 4 new nodes, so the tree grows from 12 to 16 nodes. The value rises by 4 (3 → 7), so v2 totals 19 + 4 = 23 while v1 stays 19.',
    },
  ],
  // Fenwick Tree (Phase 16) — bank key is the display label
  // 'Fenwick Tree', the convention every other bank follows
  // ('Segment Tree', 'String Matching'); the PROGRESS_MODULES
  // quizKey in progress.js matches it.
  'Fenwick Tree': [
    {
      question: 'Build the Fenwick tree (BIT) for [1, 3, 5, 7, 9, 11]. What is the BIT array?',
      options: [
        '[0, 1, 4, 5, 16, 9, 20]',
        '[0, 1, 3, 5, 7, 9, 11]',
        '[0, 1, 4, 8, 16, 25, 36]',
        '[1, 4, 5, 16, 9, 20, 0]',
      ],
      answer: 0,
      explanation:
        'BIT is 1-based and BIT[0] stays 0. BIT[2] = 1 + 3 = 4, BIT[4] = 1 + 3 + 5 + 7 = 16, BIT[6] = 9 + 11 = 20, giving [0, 1, 4, 5, 16, 9, 20].',
    },
    {
      question: 'For [1, 3, 5, 7, 9, 11], what is prefix(4), and which BIT indices does it visit?',
      options: [
        '16 — visits only index 4',
        '9 — visits indices 3 and 2',
        '36 — visits every index',
        '20 — visits indices 4 and 2',
      ],
      answer: 0,
      explanation:
        'prefix(4) adds BIT[4] = 16, then 4 − lowbit(4) = 0, so it stops. It visits only index 4.',
    },
    {
      question: 'For [1, 3, 5, 7, 9, 11], what is prefix(3)?',
      options: [
        '9 — visits index 3, then index 2 (5 + 4)',
        '16 — visits only index 4',
        '5 — visits only index 3',
        '12 — visits indices 3, 2 and 1',
      ],
      answer: 0,
      explanation:
        'prefix(3) adds BIT[3] = 5, then 3 − 1 = 2, adds BIT[2] = 4, then 2 − 2 = 0. Total 5 + 4 = 9.',
    },
    {
      question: 'Update [1, 3, 5, 7, 9, 11] at index 2 by +2. Which BIT indices are touched, and what is the new BIT?',
      options: [
        '[2, 4] — BIT becomes [0, 1, 6, 5, 18, 9, 20]',
        '[2, 4, 6] — BIT becomes [0, 1, 6, 5, 18, 11, 22]',
        '[2] — BIT becomes [0, 1, 6, 5, 16, 9, 20]',
        '[1, 2, 4] — BIT becomes [0, 3, 6, 5, 18, 9, 20]',
      ],
      answer: 0,
      explanation:
        'The update walk adds lowbit each time: 2 → 4, then 4 + 4 = 8 is past the end, so it touches [2, 4]. BIT[2] becomes 6 and BIT[4] becomes 18, giving [0, 1, 6, 5, 18, 9, 20].',
    },
    {
      question: 'For [1, 3, 5, 7, 9, 11], what is the range sum of positions 2..4?',
      options: [
        '15 — prefix(4) − prefix(1) = 16 − 1',
        '16 — prefix(4)',
        '9 — prefix(3)',
        '24 — the sum of the whole array',
      ],
      answer: 0,
      explanation:
        'A range sum is the difference of two prefix sums: prefix(4) = 16 and prefix(1) = 1, so the sum of positions 2..4 (values 3 + 5 + 7) is 16 − 1 = 15.',
    },
  ],
  // LRU Cache (Phase 17) — bank key is the display label 'LRU
  // Cache', the convention every other bank follows; the
  // PROGRESS_MODULES quizKey in progress.js matches it.
  'LRU Cache': [
    {
      question:
        'Capacity 3. Run put 1 10, put 2 20, put 3 30, get 1, put 4 40. Which key is evicted by put 4?',
      options: ['1', '2', '3', '4'],
      answer: 1,
      explanation:
        'After get(1) the order is [1, 3, 2], so 2 is the least recently used — put(4, 40) evicts 2 and the cache becomes [4, 1, 3].',
    },
    {
      question:
        'Capacity 3. Run the full demo: put 1 10, put 2 20, put 3 30, get 1, put 4 40, get 2, put 5 50, get 3, get 4. What is the final cache, most recent first?',
      options: ['[4, 5, 1]', '[5, 4, 1]', '[1, 4, 5]', '[4, 1, 5]'],
      answer: 0,
      explanation:
        'put(5, 50) evicts 3 leaving [5, 4, 1], get(3) misses, and get(4) hits and moves 4 to the front, giving [4, 5, 1].',
    },
    {
      question:
        'Capacity 3, cache [4, 1, 3] after put(4, 40) evicted 2. What does get(2) return?',
      options: [
        'A hit returning 20',
        'A miss — the cache is unchanged',
        'A hit returning 40',
        'An error — the key was never inserted',
      ],
      answer: 1,
      explanation:
        '2 was evicted by put(4, 40), so it is no longer in the cache: get(2) is a miss and the cache stays [4, 1, 3].',
    },
    {
      question:
        'Capacity 3. After put 1 10, put 2 20, put 3 30, what does get(1) do to the cache order?',
      options: ['[1, 3, 2]', '[3, 2, 1]', '[2, 1, 3]', '[1, 2, 3]'],
      answer: 0,
      explanation:
        'get(1) is a hit returning 10 and moves 1 to the front (most recently used), so the order becomes [1, 3, 2].',
    },
    {
      question:
        'What are the get and put times of an LRU cache built from a hash map plus a doubly linked list?',
      options: ['O(1)', 'O(n)', 'O(log n)', 'O(capacity)'],
      answer: 0,
      explanation:
        'The hash map finds the node in O(1) and the doubly linked list moves it to the front in O(1) — no list walk is ever needed.',
    },
  ],
  // B-Tree (Phase 17) — bank key is the display label 'B-Tree';
  // the PROGRESS_MODULES quizKey in progress.js matches it.
  'B-Tree': [
    {
      question:
        'Insert 10, 20, 5, 6 into a B-tree with t = 2. What is the root after inserting 6?',
      options: ['[10]', '[5, 10, 20]', '[6]', '[10, 20]'],
      answer: 0,
      explanation:
        'Inserting 6 fills the root [5, 10, 20], so it splits around the median 10: the new root is [10] with children [5, 6] and [20].',
    },
    {
      question:
        'Insert 10, 20, 5, 6, 12, 30, 7, 17 into a B-tree with t = 2. What is the final root?',
      options: ['[10, 20]', '[10]', '[20]', '[5, 6, 7]'],
      answer: 0,
      explanation:
        'Inserting 17 splits [12, 20, 30] around the median 20, which moves up into the root, so the final root is [10, 20] with children [5, 6, 7], [12, 17] and [30].',
    },
    {
      question:
        'A B-tree node [12, 20, 30] is full (t = 2) and must split. Which key is the median that moves up to the parent?',
      options: ['12', '20', '30', '17'],
      answer: 1,
      explanation:
        'The middle key of a full 3-key node splits it: 20 moves up, leaving [12] on the left and [30] on the right (17 then joins the left side).',
    },
    {
      question:
        'What is the height of the final B-tree after inserting 10, 20, 5, 6, 12, 30, 7, 17 (root at depth 0)?',
      options: ['1', '2', '3', '4'],
      answer: 1,
      explanation:
        'The final tree has two levels below the root — [10, 20] at depth 0 and [5, 6, 7], [12, 17], [30] at depth 1 — so its height is 2.',
    },
    {
      question:
        'In a B-tree with minimum degree t = 2, what is the most keys a node can hold?',
      options: ['2', '3', '4', '5'],
      answer: 1,
      explanation:
        'A node holds at most 2t − 1 keys, so with t = 2 the maximum is 3; a node with 3 keys splits on the next insert.',
    },
    // B-Tree search & delete (Phase 18) — tree built from
    // 10, 20, 5, 6, 12, 30, 7, 17: [10, 20] | [5, 6, 7]
    // [12, 17] [30].
    {
      question:
        'Build the B-tree from 10, 20, 5, 6, 12, 30, 7, 17, then search for 17. Where is it found?',
      options: [
        'In node [12, 17] at position 1',
        'In node [10, 20] at position 1',
        'In node [5, 6, 7] at position 1',
        'It is not found',
      ],
      answer: 0,
      explanation:
        '17 is greater than 10 and less than 20, so the search follows the middle child to [12, 17], where 17 is the second key (index 1).',
    },
    {
      question:
        'Search for 15 in the same B-tree ([10, 20] | [5, 6, 7] [12, 17] [30]). What happens?',
      options: [
        'Found in [12, 17]',
        'Not found — 15 would sit between 12 and 17 in leaf [12, 17]',
        'Found in [10, 20]',
        'The root splits',
      ],
      answer: 1,
      explanation:
        '15 is greater than 10 and less than 20, so the search goes to [12, 17]; 15 sits between 12 and 17, but the leaf is reached without finding it, so 15 is not in the tree.',
    },
    {
      question:
        'Delete 6 from the same B-tree. What does its leaf become?',
      options: ['[5, 7]', '[5, 6]', '[7]', '[5, 6, 7]'],
      answer: 0,
      explanation:
        '6 is in leaf [5, 6, 7]; removing it leaves [5, 7], which still has enough keys, so the tree is [10, 20] | [5, 7] [12, 17] [30].',
    },
    {
      question:
        'Delete 20 from the same B-tree. 20 is an internal key (in the root) — what replaces it?',
      options: [
        'Its predecessor 17',
        'Its successor 30',
        'Its predecessor 12',
        'Nothing — the root shrinks to [10]',
      ],
      answer: 0,
      explanation:
        'An internal key is replaced by its predecessor — the largest key smaller than it, which is 17 in [12, 17]. Then 17 is deleted from its leaf, leaving [12], so the tree is [10, 17] | [5, 6, 7] [12] [30].',
    },
    {
      question:
        'Delete 30 from the same B-tree. Its leaf [30] has only 1 key — what happens?',
      options: [
        'It borrows from [12, 17]: 17 moves up, 20 moves down; the tree becomes [10, 17] | [5, 6, 7] [12] [20]',
        'It merges with [12, 17] into one leaf',
        'The root splits',
        '30 is removed and the tree is [10, 20] | [5, 6, 7] [12, 17]',
      ],
      answer: 0,
      explanation:
        'A leaf with 1 key cannot just lose it, so it borrows from its left sibling [12, 17]: 17 moves up into the root (replacing 20) and 20 moves down into the leaf, which becomes [20].',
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
    // Bloom Filter (Phase 17) — 16 bits, 2 hashes: h1(w) = sum
    // of char codes % 16, h2(w) = weighted sum % 16.
    {
      question:
        "Insert 'apple' into the 16-bit Bloom filter. Which bits does it set?",
      options: ['{2, 10}', '{1, 14}', '{2, 14}', '{1, 10}'],
      answer: 0,
      explanation:
        "For 'apple', h1 = sum of char codes % 16 = 2 and h2 = weighted sum % 16 = 10, so bits 2 and 10 are set.",
    },
    {
      question:
        "After inserting 'apple' and then 'banana', which bits are set in the Bloom filter?",
      options: ['{1, 2, 10, 14}', '{1, 2, 10}', '{2, 10, 14}', '{1, 10, 14}'],
      answer: 0,
      explanation:
        "'banana' hashes to h1 = 1 and h2 = 14, adding bits 1 and 14 to apple's {2, 10}, so the set bits are {1, 2, 10, 14}.",
    },
    {
      question:
        "Insert 'apple' and 'banana', then check 'peach' (h1 = 1, h2 = 1). What is the result?",
      options: [
        'Definitely absent',
        'Possibly present — a false positive',
        'Definitely present',
        'An error — peach was never inserted',
      ],
      answer: 1,
      explanation:
        "'peach' hashes twice to bit 1, which 'banana' already set, so both checked bits are 1 — the filter says possibly present, but 'peach' was never inserted, so this is a false positive.",
    },
    {
      question:
        "Insert 'apple' and 'banana', then check 'grape' (h1 = 15, h2 = 7). What is the result?",
      options: [
        'Definitely absent',
        'Possibly present',
        'Definitely present',
        'A false positive',
      ],
      answer: 0,
      explanation:
        "'grape' checks bits 15 and 7, both of which are 0, so the filter can say with certainty that 'grape' was never inserted.",
    },
    {
      question:
        'What can a Bloom filter NEVER do wrong?',
      options: [
        'It never has false negatives',
        'It never has false positives',
        'It never uses extra memory',
        'It never needs a hash function',
      ],
      answer: 0,
      explanation:
        'A set bit pattern can collide, so false positives happen — but a missing bit proves absence, so a word that was inserted is always found: no false negatives.',
    },
    // Open Addressing (Phase 19) — table size 11, h(k) = k % 11.
    // Keys 23, 45, 12, 34, 56 all hash to 1.
    {
      question:
        'Insert 23, 45, 12, 34, 56 into an 11-slot table with linear probing (h(k) = k % 11). Which slots end up holding them?',
      options: [
        'Slots 1–5 hold [23, 45, 12, 34, 56]',
        'Slots 0–4 hold [23, 45, 12, 34, 56]',
        'Slots 1, 2, 5, 6, 10',
        'Slots 1, 2, 3, 5, 8',
      ],
      answer: 0,
      explanation:
        'All five keys hash to 1, so linear probing walks forward and they cluster into slots 1, 2, 3, 4, 5 in insertion order.',
    },
    {
      question:
        'How many probes does linear probing take to insert 23, 45, 12, 34, 56 (table size 11)?',
      options: ['9', '15', '11', '5'],
      answer: 1,
      explanation:
        '23 takes 1 probe, 45 takes 2, 12 takes 3, 34 takes 4, 56 takes 5 — the cluster grows by one each time, for 15 probes in total.',
    },
    {
      question:
        'Same keys, quadratic probing (probe i²). How many probes in total?',
      options: ['15', '14', '9', '20'],
      answer: 0,
      explanation:
        'Quadratic probing also takes 15 here: per key 1, 2, 3, 4, 5 — 56 probes slots 2, 5 and 10 before landing in 6.',
    },
    {
      question:
        'Same keys, double hashing (h2(k) = 7 − (k % 7)). How many probes in total?',
      options: ['15', '9', '11', '5'],
      answer: 1,
      explanation:
        'Double hashing spreads the keys: per key 1, 2, 2, 2, 2 probes — 9 in total, because each key jumps a different distance.',
    },
    {
      question: 'With double hashing, which slot does 34 land in?',
      options: ['2', '4', '10', '6'],
      answer: 0,
      explanation:
        'h(34) = 1 is occupied, and h2(34) = 7 − (34 % 7) = 1, so the first probe lands in slot 1 + 1 = 2.',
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
    {
      question: "What does Dijkstra's algorithm compute?",
      options: [
        'The shortest path from a start node to all other nodes',
        'The minimum spanning tree',
        'The longest path in the graph',
        'Whether the graph has a cycle',
      ],
      answer: 0,
      explanation:
        "Dijkstra's settles nodes in order of increasing distance from the start; with a heap it runs in O((V + E) log V).",
    },
    {
      question:
        "Prim's algorithm grows a minimum spanning tree by adding the cheapest edge that connects a new node. How does it differ from Dijkstra's algorithm?",
      options: [
        "Prim's tracks the cheapest edge into the tree; Dijkstra's tracks the shortest path from the start",
        "Prim's uses a stack; Dijkstra's uses a queue",
        "Prim's needs a sorted graph; Dijkstra's does not",
        "Prim's finds shortest paths; Dijkstra's finds spanning trees",
      ],
      answer: 0,
      explanation:
        "Prim's key for a node is the cheapest single edge connecting it to the tree; Dijkstra's distance is the total path length from the start. Same greedy shape, different key.",
    },
    {
      question:
        "Kruskal's algorithm sorts all edges by weight and adds them one by one, skipping any edge that would form a cycle. What data structure tracks the connected components?",
      options: ['Union-find', 'Stack', 'Heap', 'Hash table'],
      answer: 0,
      explanation:
        'Union-find tells whether two nodes are already connected; if they are, the edge would form a cycle and is skipped. Kruskal runs in O(E log E), dominated by sorting the edges.',
    },
    {
      question:
        "Dijkstra's algorithm gives the wrong shortest distance when a graph has a negative edge. Why?",
      options: [
        'It settles a node as final before a cheaper path through the negative edge is found',
        'It cannot store negative numbers',
        'It only works on unweighted graphs',
        'It needs a heap, which cannot hold negative keys',
      ],
      answer: 0,
      explanation:
        "Dijkstra assumes a settled node's distance never improves. With edges 0-1 (4), 0-2 (2), 1-2 (-3), it settles node 2 at distance 2 and never revisits it — but 0 → 1 → 2 costs 1. Bellman-Ford fixes this by relaxing every edge V − 1 times, which costs O(V · E).",
    },
    {
      question:
        'What does topological sort compute, and what must the graph be?',
      options: [
        'An ordering of the nodes so every edge points forward; the graph must have no cycles',
        'The shortest path between two nodes; the graph must be weighted',
        'The cheapest edges connecting all nodes; the graph must be undirected',
        'The nodes grouped by distance from the start; the graph must be a tree',
      ],
      answer: 0,
      explanation:
        "Topological sort orders the nodes so every directed edge u → v has u before v — the order tasks must be done in. It only exists for a directed acyclic graph; a cycle means no valid order. Kahn's algorithm repeatedly outputs a node with in-degree 0 and lowers its neighbours, in O(V + E).",
    },
    {
      question:
        'A* search picks the next cell by f = g + h. What are g and h, and why does Manhattan distance work as h on a 4-directional grid?',
      options: [
        'g is the cost from the start, h is the estimated cost to the goal; Manhattan distance never overestimates, so A* finds the shortest path',
        'g is the goal distance, h is the heuristic cost so far; Manhattan distance is exact on every grid',
        'g and h are both the number of walls seen; Manhattan distance ignores walls, so A* is approximate',
        'g is the grid size, h is the number of open cells; Manhattan distance is only valid on weighted grids',
      ],
      answer: 0,
      explanation:
        'g is the cost paid so far from the start, h is the heuristic estimate of the cost left to the goal, and f = g + h orders the open set. A* finds the shortest path when h never overestimates (admissible). Manhattan distance counts the minimum steps ignoring walls, so on a 4-directional grid it can never overestimate — with h = 0, A* is just Dijkstra.',
    },
    {
      question: 'What does one iteration of Floyd-Warshall do, and how does it detect a negative cycle?',
      options: [
        'It relaxes every edge once, and a negative cycle is found when an edge still relaxes after V − 1 passes',
        'It allows routes that go through node k as an intermediate, and a negative cycle shows up as a negative diagonal entry dist[i][i]',
        'It removes node k from the graph, and a negative cycle is found when a node is removed twice',
        'It finds the shortest path from node k to every other node, and a negative cycle is a path that visits k twice',
      ],
      answer: 1,
      explanation:
        'After k iterations, dist[i][j] is the shortest path whose intermediate nodes are all ≤ k, because the update dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]) tries every route through k. A negative cycle makes some dist[i][i] negative — a path from a node back to itself that costs less than 0 — so the final matrix has a negative diagonal entry. Floyd-Warshall is O(V³) and, unlike Dijkstra, allows negative weights.',
    },
    {
      question: 'In union-find, what does union by rank do when you union two sets?',
      options: [
        'Attaches the shorter tree under the root of the taller tree',
        'Attaches the taller tree under the root of the shorter tree',
        'Always attaches the second set under the first, whatever their sizes',
        'Merges the two parent arrays into one flat list',
      ],
      answer: 0,
      explanation:
        'Attaching the shorter tree under the taller one keeps the tree shallow — its height stays O(log n). With path compression on top, find and union cost nearly O(1) (the inverse Ackermann function).',
    },
    {
      question: 'Elements 0 to 5, unions 0-1, 2-3, 4-5, 1-3, 3-5. What does find(3) do at the last union, and what is the parent array afterwards?',
      options: [
        'find(3) follows 3 → 2 → 0 and rewires 3 to point at 0; parent is [0, 0, 0, 0, 0, 4]',
        'find(3) returns 3 without following any parent; parent is [0, 0, 2, 3, 4, 5]',
        'find(3) follows 3 → 2 → 0 and rewires 0 to point at 3; parent is [3, 0, 0, 0, 0, 4]',
        'find(3) follows 3 → 2 → 0; parent is [0, 0, 0, 3, 3, 5]',
      ],
      answer: 0,
      explanation:
        'At the last union, find(3) walks 3 → 2 → 0 and path compression rewires 3 to point straight at the root 0, so the parent array is [0, 0, 0, 0, 0, 4] and all six elements are one set. (A later find(5) would compress parent[5] to 0 as well.)',
    },
  ],
  Pathfinding: [
    {
      question: 'What is A* search?',
      options: [
        'A best-first search that picks the next cell by f = g + h, the cost so far plus a heuristic estimate to the goal',
        'A depth-first search that follows the first path to the goal',
        'A breadth-first search that ignores the goal until it is found',
        'A sorting algorithm for grid rows',
      ],
      answer: 0,
      explanation:
        'A* keeps an open set ordered by f = g + h: g is the cost from the start, h estimates the cost left. It expands the most promising cell first, so it heads for the goal instead of spreading in all directions like Dijkstra.',
    },
    {
      question: 'In A*, what is the difference between the open set and the closed set?',
      options: [
        'Open = discovered but not yet expanded; closed = already expanded and settled',
        'Open = walls; closed = free cells',
        'Open = the path; closed = the cells off the path',
        'Open = the start row; closed = the goal row',
      ],
      answer: 0,
      explanation:
        'A cell enters the open set when a neighbour discovers it. When A* pops it (smallest f) and examines its neighbours, it moves to the closed set and is never expanded again.',
    },
    {
      question: 'What makes a heuristic admissible, and why does it matter?',
      options: [
        'It never overestimates the true cost to the goal; then A* is guaranteed to find the shortest path',
        'It is always exactly the true cost; then A* runs in O(1)',
        'It ignores the goal; then A* explores the whole grid',
        'It counts walls; then A* avoids them entirely',
      ],
      answer: 0,
      explanation:
        'An admissible heuristic never overestimates: Manhattan distance on a 4-directional grid is admissible because walls can only add steps, never remove them. If h overestimates, A* can settle for a longer path.',
    },
    {
      question: 'When does A* beat Dijkstra, and when is it the same as Dijkstra?',
      options: [
        'With a good heuristic it explores far fewer cells; with h = 0 it expands exactly like Dijkstra',
        'A* is always faster; Dijkstra never finds the shortest path',
        'A* beats Dijkstra only on weighted grids; on uniform grids they are identical',
        'A* beats Dijkstra only when there are no walls',
      ],
      answer: 0,
      explanation:
        'The heuristic steers A* toward the goal, so most of the grid is never visited. With h = 0, f = g and the open set orders by cost so far — that is Dijkstra exactly. On the 5×5 default grid A* visits far fewer cells than Dijkstra would.',
    },
    {
      question: 'What happens when A* empties the open set without reaching the goal?',
      options: [
        'No path exists — every reachable cell was expanded and none was the goal',
        'A* picks a random cell and tries again',
        'The grid is redrawn with fewer walls',
        'A* falls back to depth-first search',
      ],
      answer: 0,
      explanation:
        'The open set holds every cell that could still lead somewhere. When it is empty, there is nothing left to try: the goal is cut off by walls (for example, a full row of walls across the grid) and the answer is "No path found."',
    },
    {
      question: 'On a weighted grid, why can the cheapest A* path take more steps than the geometrically shortest path?',
      options: [
        'A* ignores the heuristic on weighted grids',
        'A step into a costly cell adds more to g than a step into a cheap cell, so going around can be cheaper',
        'Weighted A* always prefers more steps',
        'The heuristic overestimates on weighted grids',
      ],
      answer: 1,
      explanation:
        'On a weighted grid g accumulates the cost to ENTER each cell, not the number of steps. In the 3×3 example the middle column costs 5 per cell, so going straight through costs 8 — but going around the bottom row costs only 4 (1 + 1 + 1 + 1). The heuristic stays admissible because Manhattan distance × 1 (the cheapest possible cost per step) never overestimates the remaining cost.',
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
    {
      question:
        'After deleting from an AVL tree, what must happen on the way back up to the root?',
      options: [
        'Heights are updated and any node that is unbalanced is rotated',
        'Nothing — deletion cannot unbalance an AVL tree',
        'The whole tree is rebuilt from scratch',
        'Only the root is checked',
      ],
      answer: 0,
      explanation:
        'Deletion can unbalance ancestors, so each node on the path back up is checked and rotated if its balance factor leaves {-1, 0, 1}.',
    },
    {
      question:
        'How does deleting from an AVL tree differ from inserting, in terms of rotations?',
      options: [
        'Insert needs at most one rotation; delete can need several',
        'Delete never rotates; insert always does',
        'Insert can need several rotations; delete needs at most one',
        'Both always need exactly one rotation',
      ],
      answer: 0,
      explanation:
        'An insert unbalances at most one node, but a delete can unbalance several ancestors, so rotations may happen at multiple levels on the way back up.',
    },
  ],
  RBT: [
    {
      question: 'What is a red-black tree?',
      options: [
        'A self-balancing binary search tree where every node is red or black and five rules keep the height O(log n)',
        'A binary search tree where every node is red',
        'A perfectly balanced tree where every leaf is at the same depth',
        'A binary tree that stores colours instead of keys',
      ],
      answer: 0,
      explanation:
        'A red-black tree is a BST with one extra bit of data per node — its colour — and five rules about the colours. The rules guarantee no root-to-leaf path is more than twice as long as any other, so the height stays O(log n).',
    },
    {
      question: 'Which of these is one of the five red-black properties?',
      options: [
        'Every root-to-leaf path has the same number of black nodes',
        'Every node has exactly two children',
        'Red nodes are always leaves',
        'The tree is always perfectly balanced',
      ],
      answer: 0,
      explanation:
        'The five properties are: every node is red or black; the root is black; every leaf (null) is black; a red node has black children; and every root-to-leaf path has the same number of black nodes. Together they bound the height at 2 · log(n + 1).',
    },
    {
      question: 'Why is a new node inserted red instead of black?',
      options: [
        'Inserting red can only break the red-red rule, which is fixed locally; inserting black would break the black-height on one path',
        'Red nodes are faster to search for',
        'Black nodes cannot have children',
        'The root must stay black, so new nodes must be red',
      ],
      answer: 0,
      explanation:
        'A new red node keeps every root-to-leaf black count unchanged, so the only rule it can break is "no red node has a red child" — and that is fixed by recolouring or one rotation near the node. A new black node would make one path one black deeper than the rest, breaking the equal-black-height rule everywhere above it.',
    },
    {
      question: 'How does a red-black tree differ from an AVL tree?',
      options: [
        'Red-black is less strictly balanced, so inserts are faster and searches slightly slower; AVL is more strictly balanced',
        'Red-black is perfectly balanced and AVL is not',
        'Red-black never rotates; AVL rotates on every insert',
        'AVL allows red nodes and red-black does not',
      ],
      answer: 0,
      explanation:
        'AVL keeps the height difference at most 1, so searches are a touch faster but inserts rotate more often. Red-black allows a height up to about 2 · log n, so it rotates less on inserts — that is why it is the default ordered map in many standard libraries (Java TreeMap, C++ std::map).',
    },
    {
      question: 'What is the time complexity of insert and search in a red-black tree with n nodes?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      answer: 1,
      explanation:
        'The colour rules bound the height at 2 · log(n + 1), so walking down the tree — and fixing it up with recolouring and at most two rotations — is O(log n).',
    },
    {
      question: 'You delete a black leaf from a red-black tree. What must the fix-up restore?',
      options: [
        'The root must become red',
        'Every root-to-leaf path must have the same number of black nodes',
        'Every node must become black',
        'The tree must be rebalanced by height alone',
      ],
      answer: 1,
      explanation:
        'Deleting a black node shortens the black-height on that path, so the fix-up — recolouring and rotations, the "double-black" — restores equal black-height on every root-to-leaf path. Deleting a red leaf needs no fix-up at all: it changes no black count. A node with two children is first replaced by its successor, then the successor\'s old spot is fixed up.',
    },
  ],
  Trie: [
    {
      question: 'What is a Trie (prefix tree)?',
      options: [
        'A tree where each edge is a character, so words sharing a prefix share a path',
        'A tree that stores numbers in sorted order',
        'A tree where every node has exactly two children',
        'A hash table with chaining',
      ],
      answer: 0,
      explanation:
        'Each node represents a character; words with a common prefix share the same path from the root, and a node marked as a word end means a complete word ends there.',
    },
    {
      question:
        "Inserting 'car' into a trie that already contains 'cat'. What happens?",
      options: [
        "The path c → a is shared, and a new node 'r' is added under 'a'",
        "A whole new path c → a → r is built from the root",
        "'car' replaces 'cat'",
        "Nothing — 'car' is already there",
      ],
      answer: 0,
      explanation:
        "'car' shares the prefix 'ca' with 'cat', so only the new node 'r' is created; the shared nodes are reused.",
    },
    {
      question:
        "Searching for 'ca' in a trie that contains 'cat' and 'car'. What is the result?",
      options: [
        "'ca' is a prefix but not a word",
        "'ca' is found as a word",
        "'ca' is not in the trie at all",
        "The search fails at 'a'",
      ],
      answer: 0,
      explanation:
        "The path c → a exists, but the node for 'a' is not marked as a word end, so 'ca' is a prefix of words, not a word itself.",
    },
    {
      question: 'Why is a Trie good for autocomplete?',
      options: [
        'All words with a given prefix sit under one node, so they can be listed by walking that subtree',
        'It stores words in sorted order like an array',
        'It hashes each prefix to a bucket',
        'It keeps words in insertion order',
      ],
      answer: 0,
      explanation:
        'Typing a prefix walks to one node; every word starting with that prefix is in the subtree below it, so suggestions are just a traversal away.',
    },
    {
      question:
        'What is the time complexity of inserting or searching for a word of length m in a Trie?',
      options: ['O(m)', 'O(log n)', 'O(n)', 'O(m log n)'],
      answer: 0,
      explanation:
        'Each character is one step down the tree, so the work grows with the length of the word, not with the number of words stored.',
    },
    {
      question:
        "A trie holds cat, car, card. After deleting 'car', which words are still found?",
      options: ['car and card', 'cat and card', 'card only', 'none'],
      answer: 1,
      explanation:
        "Deleting 'car' only clears the word-end mark on its 'r' node — the node itself stays because 'card' still passes through it, so 'cat' and 'card' are still found.",
    },
  ],
  'String Matching': [
    {
      question: 'What does the LPS (prefix-function) array store for a pattern?',
      options: [
        'For each position, the length of the longest proper prefix that is also a suffix',
        'The positions where the pattern occurs in the text',
        'The number of distinct characters in the pattern',
        'The sorted order of the pattern characters',
      ],
      answer: 0,
      explanation:
        'lps[i] is the length of the longest proper prefix of pattern[..i] that is also a suffix of it. For "ABABCABAB" the array is [0, 0, 1, 2, 0, 1, 2, 3, 4] — for example lps[3] = 2 because "AB" is both a prefix and a suffix of "ABAB".',
    },
    {
      question: 'What is the time complexity of KMP, and why is it faster than naive matching?',
      options: [
        'O(n + m) — the text index never moves backwards, so each text character is examined once',
        'O(n · m) — it compares every pattern position at every text position',
        'O(n log n) — it sorts the text first',
        'O(n) — it only looks at the first character of the pattern',
      ],
      answer: 0,
      explanation:
        'On a mismatch KMP falls back through the LPS array instead of shifting the pattern by one and starting over, so the text pointer i never moves backwards. Naive matching re-examines text characters and is O(n · m) in the worst case — text "AAAA", pattern "AAAB" is the classic example.',
    },
    {
      question: 'What is the LPS array of the pattern "ABABCABAB"?',
      options: [
        '[0, 0, 1, 2, 0, 1, 2, 3, 4]',
        '[0, 1, 2, 3, 4, 5, 6, 7, 8]',
        '[0, 0, 0, 0, 0, 0, 0, 0, 0]',
        '[0, 0, 1, 2, 3, 1, 2, 3, 4]',
      ],
      answer: 0,
      explanation:
        'Build it left to right: "A" → 0, "AB" → 0, "ABA" → 1 ("A"), "ABAB" → 2 ("AB"), "ABABC" → 0, "ABABCA" → 1, "ABABCAB" → 2, "ABABCABA" → 3, "ABABCABAB" → 4.',
    },
    {
      question: 'Text "ABABDABACDABABCABAB", pattern "ABABCABAB". At what index is the pattern found?',
      options: ['10', '9', '11', 'It is not in the text'],
      answer: 0,
      explanation:
        'KMP walks the text and the pattern together; an early mismatch at i=4, j=2 falls back to lps[1] = 0 instead of restarting, and the full pattern lines up at index 10: the text from 10 is "ABABCABAB".',
    },
    {
      question: 'On a mismatch, KMP sets j = lps[j - 1] instead of moving the pattern back to the start. Why is that safe?',
      options: [
        'The LPS value is exactly how much of the pattern already matches, so those characters do not need re-checking',
        'The pattern is always a palindrome, so the prefix equals the suffix',
        'The text is sorted, so the match must continue',
        'It is not safe — KMP can miss matches',
      ],
      answer: 0,
      explanation:
        'When the first j characters matched and then failed, lps[j - 1] is the longest prefix of the pattern that is also a suffix of what just matched — so the pattern can slide forward by j - lps[j - 1] places and resume there. Nothing that could match is skipped, which is why KMP never misses a match.',
    },
    {
      question: 'Rabin-Karp finds a hash match at window 6 but the text differs. What must it do next?',
      options: [
        'Report a match and stop',
        'Verify the characters, then keep scanning',
        'Recompute every hash',
        'Skip the next window',
      ],
      answer: 1,
      explanation:
        "A hash match is only a candidate: window 6 has hash 88, the same as the pattern, but the text there is 'ABACDABAC', not the pattern — so Rabin-Karp checks the characters, rejects the spurious hit, and keeps scanning.",
    },
    {
      question:
        "Boyer-Moore, text 'AAABBBBBAA', pattern 'BAB'. At window s = 1 the mismatch is at j = 0 (text 'A' vs pattern 'B'). The bad-character rule proposes −1 — what shift is taken?",
      options: [
        '2, the good-suffix rule',
        '1, the bad-character rule',
        '−1, backwards',
        '0, stay put',
      ],
      answer: 0,
      explanation:
        "The last 'A' in the pattern sits right of the mismatch, so the bad-character rule gives j − last['A'] = 0 − 1 = −1 — it would move backwards. The good-suffix rule proposes 2, and the shift is max(−1, 2, 1) = 2.",
    },
    {
      question:
        "Pattern 'aab', text 'aabcaabxaaaz'. What is Z[4], and at which text indices does the pattern occur?",
      options: [
        'Z[4] = 3; matches at 0 and 4',
        'Z[4] = 2; matches at 0 and 4',
        'Z[4] = 3; matches at 0 only',
        'Z[4] = 0; no matches',
      ],
      answer: 0,
      explanation:
        "S = 'aab#aabcaabxaaaz'. Z[4] = 3 because S[4..6] = 'aab' matches the prefix. The positions with Z = 3 (the pattern length) are S indices 4 and 8, which are text indices 0 and 4.",
    },
  ],
  // Suffix Array (Phase 18) — word 'banana': SA = [5, 3, 1, 0,
  // 4, 2]; LCP = [1, 3, 0, 0, 2]; sorted suffixes = [a, ana,
  // anana, banana, na, nana].
  'Suffix Array': [
    {
      question: "What is the suffix array of 'banana'?",
      options: [
        '[5, 3, 1, 0, 4, 2]',
        '[0, 1, 2, 3, 4, 5]',
        '[5, 3, 1, 4, 0, 2]',
        '[3, 5, 1, 0, 4, 2]',
      ],
      answer: 0,
      explanation:
        "The suffixes sorted alphabetically are 'a' (5), 'ana' (3), 'anana' (1), 'banana' (0), 'na' (4), 'nana' (2) — their starting indices are [5, 3, 1, 0, 4, 2].",
    },
    {
      question:
        "For 'banana', the LCP array is [1, 3, 0, 0, 2]. What is LCP[1], and which two suffixes does it compare?",
      options: [
        "3 — 'ana' and 'anana'",
        "1 — 'a' and 'ana'",
        "0 — 'anana' and 'banana'",
        "2 — 'na' and 'nana'",
      ],
      answer: 0,
      explanation:
        "LCP[1] compares the suffixes at ranks 1 and 2 — 'ana' and 'anana' — which share 'ana', 3 characters.",
    },
    {
      question:
        "What is the first suffix in the sorted order of 'banana', and at which index does it start?",
      options: [
        "'a' at index 5",
        "'anana' at index 1",
        "'banana' at index 0",
        "'na' at index 4",
      ],
      answer: 0,
      explanation:
        "'a' is the smallest suffix alphabetically (a shorter suffix that is a prefix of a longer one comes first), and it starts at index 5.",
    },
    {
      question:
        'How do you search for a pattern using a suffix array?',
      options: [
        'Binary search the sorted suffixes for the pattern as a prefix',
        'Scan every suffix from the start',
        'Hash the pattern and look it up',
        'Compare the pattern with the LCP array only',
      ],
      answer: 0,
      explanation:
        'The suffixes are sorted, so binary search finds the range of suffixes starting with the pattern in O(m log n) — and every suffix in that range is an occurrence.',
    },
    {
      question: 'What does the LCP array store?',
      options: [
        'For each pair of neighbouring suffixes in sorted order, the length of their longest common prefix',
        'The length of each suffix',
        'The number of distinct suffixes',
        'The positions where the pattern occurs',
      ],
      answer: 0,
      explanation:
        "LCP[r] is the longest common prefix of the suffixes at ranks r and r + 1. For 'banana' it is [1, 3, 0, 0, 2] — the longest shared prefix anywhere is LCP[1] = 3 ('ana' and 'anana').",
    },
  ],
  // Suffix Automaton (Phase 26) — word 'baaba': 7 states
  // (0:"", 1:"b", 2:"ba", 3:"baa", 4:"a" clone of 2, 5:"baab",
  // 6:"baaba"); links 1→0, 2→4, 3→4, 4→0, 5→1, 6→2; 11
  // distinct substrings (contributions 1, 1, 2, 1, 3, 3).
  'Suffix Automaton': [
    {
      question:
        "How many states does the suffix automaton of 'baaba' have, and how many distinct substrings does it recognise?",
      options: [
        '7 states, 11 distinct substrings',
        '6 states, 15 distinct substrings',
        '7 states, 15 distinct substrings',
        '5 states, 11 distinct substrings',
      ],
      answer: 0,
      explanation:
        "The automaton has states 0–6 (7 states) and the distinct-substring count is the sum of len[v] − len[link[v]] over all states: 1 + 1 + 2 + 1 + 3 + 3 = 11 — not 15, the number of (non-distinct) substrings of a 5-letter word.",
    },
    {
      question:
        "In the automaton for 'baaba', why is state 4 (longest string 'a') created at the 3rd character?",
      options: [
        "It is a clone of state 2 with len 1 — the split needs 'a' and 'ba' in separate states",
        "It is the state for the whole word 'baaba'",
        'It is the root after the first character',
        "It stores the suffix link of state 3",
      ],
      answer: 0,
      explanation:
        "When the 3rd 'a' arrives, state 2 ('ba', len 2) is too long for the split — the suffix link needs a state of len 1. State 4 clones state 2's transitions with len 1, and states 2 and 3 both link to it.",
    },
    {
      question:
        'How many distinct substrings does a single SAM state v contribute to the total?',
      options: [
        'len[v] − len[link[v]]',
        'len[v] + len[link[v]]',
        'The number of transitions out of v',
        'len[v] alone',
      ],
      answer: 0,
      explanation:
        "A state represents all substrings whose lengths are (len[link[v]], len[v]] — that is len[v] − len[link[v]] of them. State 6 ('baaba', link 2 'ba') contributes 5 − 2 = 3: 'baaba', 'aaba', 'aba'.",
    },
    {
      question:
        "What is the suffix link of state 6 (longest string 'baaba')?",
      options: [
        "2 ('ba')",
        "1 ('b')",
        '0 (the root)',
        "4 ('a')",
      ],
      answer: 0,
      explanation:
        "The suffix link points to the state of the longest proper suffix of the state's strings that is itself a state. For 'baaba' that is 'ba' (state 2) — 'aaba' and 'aba' are not states, they are substrings of state 6 itself.",
    },
    {
      question:
        "How long is the longest string of state 5, and what is it?",
      options: [
        '4 — "baab"',
        '5 — "baaba"',
        '3 — "baa"',
        '2 — "ba"',
      ],
      answer: 0,
      explanation:
        "State 5 is created by the 4th character ('b'), so its longest string is the prefix of length 4: 'baab'. Its suffix link is 1 ('b'), so it contributes 4 − 1 = 3 new substrings.",
    },
  ],
  // Longest Common Substring (Phase 27) — S1 'ababc', S2 'babc':
  // SAM of S1 has 6 states, 0 clones; the walk matches all 4
  // characters of S2 (states 2→3→4→5, l = 1, 2, 3, 4);
  // LCS 'babc' (length 4).
  'Longest Common Substring': [
    {
      question:
        "How many states does the suffix automaton of 'ababc' have, and how many of them are clones?",
      options: [
        '6 states, 0 clones',
        '6 states, 1 clone',
        '7 states, 1 clone',
        '5 states, 0 clones',
      ],
      answer: 0,
      explanation:
        "Each character adds exactly one new state and no split is ever needed — the repeated 'a' and 'b' extend cleanly through existing transitions. The demo SAM has 6 states and 0 clones.",
    },
    {
      question:
        "Walking S2 'babc' through the SAM of 'ababc', what is the state after the first character 'b'?",
      options: [
        'State 2 ("ab")',
        'State 1 ("a")',
        'State 5 ("ababc")',
        'State 0 (the root)',
      ],
      answer: 0,
      explanation:
        "The root has a 'b' edge to state 2, so the walk takes it: matched length 1, best 1. The root's 'b' edge exists because 'b' is the 2nd character of S1.",
    },
    {
      question:
        "What is the longest common substring of 'ababc' and 'babc'?",
      options: [
        '"babc" (length 4)',
        '"abab" (length 4)',
        '"abc" (length 3)',
        '"ababc" (length 5)',
      ],
      answer: 0,
      explanation:
        "The walk matches all four characters of S2 in sequence (states 2→3→4→5), so the whole of S2 is a substring of S1 — 'babc', length 4. 'abab' is in S1 but not in S2.",
    },
    {
      question:
        "At the third walk step the scan reads 'b' (S2[2]) in state 3 ('aba'). What happens?",
      options: [
        "It follows the 'b' transition to state 4 ('abab')",
        'It takes the suffix link to state 1',
        'It falls back to the root and restarts the match',
        'It stops — "b" is not in the SAM',
      ],
      answer: 0,
      explanation:
        "State 3 has a 'b' edge to state 4, so the match grows: l = 3, best = 3. A suffix link is only taken when the current state has no edge for the character.",
    },
    {
      question:
        'Why is the walk O(m) (m = |S2|) even though a miss follows suffix links?',
      options: [
        'Each character is consumed once; suffix links only move to shorter states, so the total link-following is O(m)',
        'The SAM has at most 2n states',
        'The walk never follows a suffix link',
        'S2 is sorted before the walk',
      ],
      answer: 0,
      explanation:
        "The matched length l grows by at most 1 per character and only shrinks when a suffix link is taken — so over the whole walk it can shrink at most as many times as it grew. The same amortised argument as KMP's failure links.",
    },
  ],
  // Palindromic Tree (Phase 26) — word 'ababa': nodes 0:"−1",
  // 1:"ε", 2:"a", 3:"b", 4:"aba", 5:"bab", 6:"ababa"; links
  // 2→1, 3→1, 4→2, 5→3, 6→4; 5 distinct palindromes.
  'Palindromic Tree': [
    {
      question:
        "How many distinct palindromic substrings does 'ababa' have, and which are they?",
      options: [
        "5 — 'a', 'b', 'aba', 'bab', 'ababa'",
        "4 — 'a', 'b', 'aba', 'ababa'",
        "6 — 'a', 'b', 'aba', 'bab', 'ababa', 'aa'",
        "3 — 'a', 'aba', 'ababa'",
      ],
      answer: 0,
      explanation:
        "Every position adds exactly one new longest suffix-palindrome here: 'a' (node 2), 'b' (node 3), 'aba' (node 4), 'bab' (node 5), 'ababa' (node 6). There is no 'aa' — 'ababa' has no equal adjacent pair.",
    },
    {
      question:
        "What is the suffix link of node 6 ('ababa') in the palindromic tree?",
      options: [
        "4 ('aba')",
        "2 ('a')",
        "5 ('bab')",
        '1 (the empty root)',
      ],
      answer: 0,
      explanation:
        "The suffix link points to the longest proper palindromic suffix. For 'ababa' that is 'aba' (node 4) — 'a' (node 2) is a palindromic suffix too, but 'aba' is longer.",
    },
    {
      question: 'What are the two roots of the palindromic tree?',
      options: [
        'The length −1 root and the empty (length 0) root',
        'The first and last characters of the word',
        'The longest and shortest palindromes',
        'The root and the first palindrome found',
      ],
      answer: 0,
      explanation:
        "The length −1 root is the parent of all odd-length palindromes (its 'length − 1' makes the extension arithmetic work out), and the empty root is the parent of all even-length palindromes. Every palindrome hangs off one of the two.",
    },
    {
      question:
        "When the 4th character ('b', index 3) of 'ababa' is added, which new palindrome is created?",
      options: [
        "'bab' (node 5)",
        "'aba' (node 4)",
        "'ababa' (node 6)",
        "None — 'b' already exists",
      ],
      answer: 0,
      explanation:
        "The longest suffix-palindrome that 'b' extends is 'a' (node 2), giving 'bab' (node 5). 'b' alone already existed as node 3, but 'bab' is new — the tree stores palindromes, not characters.",
    },
    {
      question:
        "In the tree for 'ababa', what does the next-edge from node 2 ('a') labelled 'b' lead to?",
      options: [
        "Node 5 ('bab')",
        "Node 3 ('b')",
        "Node 6 ('ababa')",
        "Node 4 ('aba')",
      ],
      answer: 0,
      explanation:
        "A next-edge adds the same character on both sides: 'a' + 'b' + 'a' = 'bab' (node 5). Node 3 is 'b' itself, reached from the length −1 root, not from node 2.",
    },
  ],
  // Suffix Array & LCP (Phase 26) — word 'banana': SA =
  // [5, 3, 1, 0, 4, 2]; LCP = [0, 1, 3, 0, 0, 2]; Kasai h
  // values 0→0, 0→3, 2→2, 1→1, 0→0, 0→0; longest repeated
  // substring 'ana' (length 3, rank 2).
  'Suffix Array & LCP': [
    {
      question:
        "What is the LCP array of 'banana' (Kasai convention, LCP[0] = 0)?",
      options: [
        '[0, 1, 3, 0, 0, 2]',
        '[1, 3, 0, 0, 2]',
        '[0, 3, 1, 0, 2, 0]',
        '[0, 1, 2, 0, 0, 3]',
      ],
      answer: 0,
      explanation:
        "In rank order the suffixes are a, ana, anana, banana, na, nana. Neighbouring pairs share 0 (rank 0 has no neighbour above it), 1 ('a'/'ana'), 3 ('ana'/'anana'), 0, 0, 2 ('na'/'nana').",
    },
    {
      question:
        "In the Kasai walk for 'banana', when i moves from 1 to 2, what happens to h before the comparison starts?",
      options: [
        'It drops from 3 to 2 (decrement by 1)',
        'It resets to 0',
        'It stays 3',
        'It rises to 4',
      ],
      answer: 0,
      explanation:
        "After i=1, h is 3 (LCP 3). The walk decrements h by 1 before the next i, so i=2 starts with h=2 — and its LCP is also 2, since 'nana' and 'na' share exactly 'na'.",
    },
    {
      question:
        'Which two suffixes does LCP[2] = 3 compare, and what is their longest common prefix?',
      options: [
        "'anana' and 'ana' — 'ana'",
        "'ana' and 'a' — 'a'",
        "'banana' and 'anana' — ''",
        "'na' and 'nana' — 'na'",
      ],
      answer: 0,
      explanation:
        "LCP[2] compares the suffixes at ranks 2 and 1: 'anana' (index 1) and 'ana' (index 3). They share 'ana' — 3 characters — which is also the longest repeated substring of 'banana'.",
    },
    {
      question:
        "What is the longest repeated substring of 'banana'?",
      options: [
        "'ana' (length 3)",
        "'na' (length 2)",
        "'anana' (length 5)",
        "'a' (length 1)",
      ],
      answer: 0,
      explanation:
        "The longest repeated substring is the longest common prefix of any two neighbouring suffixes — the maximum of the LCP array, 3 at rank 2, which is 'ana' (the prefix of 'anana' and of 'ana').",
    },
    {
      question:
        'Why is the Kasai walk linear even though a single comparison could scan many characters?',
      options: [
        'h drops by at most 1 per i, so the total work is O(n)',
        'The suffixes are already sorted',
        'Each comparison is O(1)',
        'The LCP array is precomputed by sorting',
      ],
      answer: 0,
      explanation:
        "h only ever grows by character matches and drops by 1 per step, so over the whole walk it grows at most n times in total — every character is compared at most twice. That is the whole trick: the walk reuses the previous comparison instead of starting from 0.",
    },
  ],
  // Suffix Trie (Phase 27) — word 'ababa': 10 nodes (root + 9);
  // suffix 0 creates 5 nodes, suffix 1 creates 4, suffixes 2, 3,
  // 4 create nothing (already present).
  'Suffix Trie': [
    {
      question:
        "How many nodes does the suffix trie of 'ababa' have (including the root)?",
      options: ['10', '15', '6', '16'],
      answer: 0,
      explanation:
        "Suffix 0 creates 5 nodes, suffix 1 creates 4 more, and suffixes 2–4 create none — 1 + 5 + 4 = 10 nodes. A 5-letter word has at most 1 + 5 + 4 + 3 + 2 + 1 = 16 nodes, but 'ababa' reuses most of its paths.",
    },
    {
      question:
        "Which suffixes of 'ababa' add no new nodes when inserted?",
      options: [
        'Suffixes 2, 3 and 4 ("aba", "ba", "a")',
        'Suffix 0 only',
        'Suffixes 1 and 2',
        'Suffix 4 only',
      ],
      answer: 0,
      explanation:
        '"aba", "ba" and "a" are already prefixes of earlier suffixes, so their paths exist in the trie before they are inserted. Only suffixes 0 and 1 build new nodes.',
    },
    {
      question:
        'In the suffix trie of "ababa", which node does the path for "bab" end at?',
      options: ['Node 8', 'Node 9', 'Node 3', 'Node 4'],
      answer: 0,
      explanation:
        'Root → 6 ("b") → 7 ("ba") → 8 ("bab"). Node 9 is "baba", node 3 is "aba" and node 4 is "abab".',
    },
    {
      question:
        'What does every root-to-node path in a suffix trie spell out?',
      options: [
        'A substring of the word',
        'A suffix of the word',
        'A palindrome',
        'A rotation of the word',
      ],
      answer: 0,
      explanation:
        'Every path is a prefix of some suffix, i.e. a substring — the trie holds all 9 distinct non-empty substrings of "ababa" as root-to-node paths. Only the paths that reach a leaf spell a suffix.',
    },
    {
      question:
        'Why does inserting suffix 1 ("baba") create 4 nodes instead of sharing any with suffix 0?',
      options: [
        "It shares no prefix with suffix 0, so all 4 of its characters are new",
        'Its first character "b" already exists as a child of the root',
        '"baba" is a prefix of "ababa"',
        'The trie caps at 10 nodes',
      ],
      answer: 0,
      explanation:
        'After suffix 0 the root has only an "a" child, so "baba" builds a fresh branch of 4 nodes (b, ba, bab, baba). The sharing happens later: suffix 2 ("aba") reuses the whole "aba" path.',
    },
  ],
  DP: [
    {
      question: 'What is dynamic programming?',
      options: [
        'Solving a problem by breaking it into overlapping subproblems and remembering their answers',
        'Trying every possible solution and keeping the best',
        'Sorting the input first, then searching it',
        'Splitting the problem into independent halves and combining the results',
      ],
      answer: 0,
      explanation:
        'DP stores the answer to each subproblem so it is computed once and reused — the knapsack table is exactly that: one cell per subproblem, filled in once and read many times.',
    },
    {
      question: 'In the 0/1 knapsack table, what does dp[i][w] mean?',
      options: [
        'The best value using the first i items with capacity w',
        'The weight of the first i items',
        'The number of items that fit in capacity w',
        'The value of item i at capacity w',
      ],
      answer: 0,
      explanation:
        'Row i, column w holds the best value achievable with the first i items and a knapsack that holds w weight. The answer is the bottom-right cell, dp[n][W].',
    },
    {
      question:
        'Knapsack: weights [2,3,4,5], values [3,4,5,6], capacity 5. What is the maximum value?',
      options: ['6', '7', '9', '10'],
      answer: 1,
      explanation:
        'Take items 0 and 1 (weights 2 + 3 = 5, values 3 + 4 = 7). Item 3 alone is worth 6, and any other pair is too heavy for capacity 5.',
    },
    {
      question:
        'What is the time complexity of the 0/1 knapsack table algorithm with n items and capacity W?',
      options: ['O(n)', 'O(n · W)', 'O(n log n)', 'O(2^n)'],
      answer: 1,
      explanation:
        'The table has n · W cells and each is computed in constant time, so O(n · W). That is why the capacity is capped at 30 in this visualizer — the table would explode for large W.',
    },
    {
      question:
        'When is dynamic programming the right tool, and when is greedy better?',
      options: [
        'DP when a greedy choice can be wrong and subproblems overlap; greedy when the locally best choice is always safe',
        'DP when the input is sorted; greedy when it is not',
        'DP for small inputs; greedy for large ones',
        'DP and greedy always give the same answer',
      ],
      answer: 0,
      explanation:
        'Greedy takes the best-looking item at each step and never looks back, which can block a better combination. DP compares taking vs skipping every item, so it never misses the optimum — at the cost of filling the table.',
    },
    {
      question:
        'In the longest common subsequence table, what does dp[i][j] mean, and what is the recurrence?',
      options: [
        'LCS length of the first i chars of s1 and first j of s2; match → dp[i-1][j-1] + 1, else max(dp[i-1][j], dp[i][j-1])',
        'The number of matching characters in the whole strings; dp[i][j] = dp[i-1][j-1] + 1 always',
        'The length of the longer string; dp[i][j] = max(i, j)',
        'Whether the two strings are equal; dp[i][j] = 1 if s1[i] == s2[j], else 0',
      ],
      answer: 0,
      explanation:
        'dp[i][j] is the LCS length of the prefixes s1[..i] and s2[..j]. If the last characters match they must both be in the LCS, so add 1 to the cell diagonally up-left; otherwise the best answer skips a character from one side. For "ABCBDAB" and "BDCABA" the answer is 4 ("BCBA").',
    },
    {
      question:
        'Coins [1,3,4], amount 6. Greedy takes 4, then 1, then 1 — 3 coins. What is the minimum, and why does greedy fail?',
      options: [
        '2 coins (3 + 3); greedy takes the biggest coin first and never reconsiders',
        '3 coins; greedy is always optimal for coin change',
        '1 coin; a 6 coin exists',
        '6 coins; only 1s can be used',
      ],
      answer: 0,
      explanation:
        'Greedy grabs the 4 and is stuck with two 1s. The optimum is 3 + 3 = 2 coins. The DP array fixes it: dp[a] = min over coins c of 1 + dp[a − c], so dp[6] = 1 + dp[3] = 2. Greedy works for US coins [1,5,10,25] but not in general — that is why coin change needs DP.',
    },
    {
      question: "The edit distance between 'kitten' and 'sitting' is 3. Which recurrence does dp[i][j] use when the characters differ?",
      options: [
        'dp[i][j] = dp[i−1][j−1] + 1',
        'dp[i][j] = 1 + min(delete, insert, substitute)',
        'dp[i][j] = max(dp[i−1][j], dp[i][j−1])',
        'dp[i][j] = dp[i−1][j] + dp[i][j−1]',
      ],
      answer: 1,
      explanation:
        "dp[i][j] is the edits to turn the first i characters of s1 into the first j of s2. When the characters match, dp[i][j] = dp[i−1][j−1] (no edit). When they differ, one edit plus the best of the three ways to get there: delete dp[i−1][j], insert dp[i][j−1], substitute dp[i−1][j−1]. 'kitten' → 'sitting' takes 3 edits: substitute k→s, substitute e→i, insert g.",
    },
    {
      question: 'In the longest palindromic subsequence table, what does dp[i][j] mean?',
      options: [
        'The length of the longest palindrome ending at j',
        'The longest palindromic subsequence length of the substring s[i..j]',
        'The number of palindromes in s[i..j]',
        'The longest palindromic prefix of s[..j]',
      ],
      answer: 1,
      explanation:
        'dp[i][j] is the LPS length of the substring s[i..j]. If the two ends match, they are both in the answer: dp[i][j] = 2 + dp[i+1][j−1]. If they do not match, the answer skips one end: dp[i][j] = max(dp[i+1][j], dp[i][j−1]). For "BBABCBCAB" the length is 7 — "BACBCAB" is one such subsequence (and "BABCBAB" is another). The table is O(n²).',
    },
    {
      question:
        'The LIS of [10, 9, 2, 5, 3, 7, 101, 18] has length 4. Which subsequence does the trace build?',
      options: ['[2, 5, 7, 18]', '[2, 3, 7, 18]', '[10, 9, 7, 18]', '[2, 5, 7, 101]'],
      answer: 0,
      explanation:
        'The dp array is [1, 1, 1, 2, 2, 3, 4, 4]; tracing back from the last index with dp 4 follows the prev links to [2, 5, 7, 18].',
    },
    {
      question:
        'Matrix chain with dims [1, 2, 3, 4] — what is the minimum multiplication cost?',
      options: ['14', '18', '24', '32'],
      answer: 1,
      explanation:
        'The cheapest parenthesization is ((A1A2)A3): A1A2 costs 1·2·3 = 6, then times A3 costs 1·3·4 = 12, for 18 in total.',
    },
  ],
  Backtracking: [
    {
      question: 'What is backtracking?',
      options: [
        'Trying a choice, recursing, and undoing the choice when it leads nowhere',
        'Sorting by repeatedly swapping neighbours',
        'Searching a sorted array by halving it',
        'Storing every partial result in a table',
      ],
      answer: 0,
      explanation:
        'Backtracking explores a decision tree: place a queen, recurse to the next row, and if the row is stuck, remove the queen and try the next column. The "undo" is what makes it different from plain recursion — a wrong choice is taken back instead of kept.',
    },
    {
      question: 'In N-Queens, what makes a square unsafe for the next queen?',
      options: [
        'Another queen shares its column or either diagonal',
        'Another queen shares its row',
        'The square is on the edge of the board',
        'The square is the same colour as another queen',
      ],
      answer: 0,
      explanation:
        'One queen per row is built into the search (rows are tried in order), so only the column and the two diagonals need checking. A queen attacks along its whole row, column and both diagonals.',
    },
    {
      question: 'For n = 4, the first solution (rows in order, columns ascending) places queens at columns [1, 3, 0, 2]. How many solutions does 4-queens have in total?',
      options: ['2', '1', '4', '8'],
      answer: 0,
      explanation:
        'The two solutions are mirror images: columns [1, 3, 0, 2] and [2, 0, 3, 1]. The trace shows the first one; the count comes from exploring the whole decision tree.',
    },
    {
      question: 'How many solutions does 8-queens have, and why is there no solution for n = 2 or n = 3?',
      options: [
        '92 for n = 8; for n = 2 and n = 3 every placement leaves two queens attacking each other',
        '64 for n = 8; n = 2 and n = 3 are too small for the algorithm',
        '8 for n = 8; n = 2 and n = 3 have one solution each',
        '256 for n = 8; n = 2 and n = 3 need a bigger board',
      ],
      answer: 0,
      explanation:
        '8-queens has 92 solutions. For n = 2, the two queens must share a row, a column or a diagonal no matter where they go; for n = 3 the same trap closes after the first two rows. n = 1 has one solution — a single queen alone.',
    },
    {
      question: 'What is the worst-case time complexity of N-Queens backtracking, and what keeps it practical for n = 8?',
      options: [
        'O(n!) — but the safety check prunes most branches before they are explored',
        'O(n²) — each row is scanned once',
        'O(2^n) — every square is tried once',
        'O(n log n) — the queens are placed in sorted order',
      ],
      answer: 0,
      explanation:
        'Row 0 has n choices, row 1 has n − 1, and so on — O(n!) in the worst case. In practice the safety check kills most branches early: a queen in a bad column is never placed, so the explored tree is far smaller than n! and n = 8 finishes instantly.',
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
  Complexity: [
    {
      question: 'An array doubles from 1,000 to 2,000 elements. Roughly how many extra comparisons does binary search need?',
      options: ['About 1 more', 'About twice as many', 'About 1,000 more', 'None — it stays the same'],
      answer: 0,
      explanation:
        'Binary search halves the range each step, so doubling n adds one halving step — about one extra comparison.',
    },
    {
      question: 'Which of these sorts is O(n log n) even in the worst case?',
      options: ['Quick Sort', 'Merge Sort', 'Bubble Sort', 'Insertion Sort'],
      answer: 1,
      explanation:
        'Merge sort always splits in half, so it is O(n log n) in every case. Quick sort can hit O(n²) when the pivot is always the smallest or largest element.',
    },
    {
      question: 'Why is hash-table lookup O(1) on average?',
      options: ['The table stores keys in sorted order', 'The hash jumps straight to the right bucket', 'The table is small', 'Keys are never deleted'],
      answer: 1,
      explanation:
        'The hash function computes the bucket directly from the key, so there is no searching — unless many keys collide in one bucket.',
    },
    {
      question: 'Which algorithm runs in O(V·E) time?',
      options: ['Dijkstra', 'Bellman-Ford', "Kruskal's", 'BFS'],
      answer: 1,
      explanation:
        "Bellman-Ford relaxes every edge V−1 times. Dijkstra with a binary heap is O((V+E) log V), BFS is O(V+E), and Kruskal's is O(E log E).",
    },
    {
      question: 'Which dynamic programming problem runs in O(n·W) time?',
      options: ['Longest Common Subsequence', 'Edit Distance', '0/1 Knapsack', 'Coin Change'],
      answer: 2,
      explanation:
        'The knapsack table has one row per item (n) and one column per capacity (W). LCS and edit distance are O(m·n); coin change is O(amount · coins).',
    },
  ],
  // Phase 19 — Strongly Connected Components (Kosaraju demo:
  // finish order [2, 5, 4, 3, 1, 0, 7, 6]; SCCs
  // [[6, 7], [0, 1, 2], [3, 4, 5]]).
  'Strongly Connected Components': [
    {
      question:
        'In the demo graph, which node finishes first in Kosaraju pass 1?',
      options: ['0', '2', '6', '1'],
      answer: 1,
      explanation:
        'DFS starts at the lowest unvisited node, 0, and dives 0 → 1 → 2; 2 has no unvisited neighbours, so it finishes first (order 1).',
    },
    {
      question:
        'How many strongly connected components does the demo graph have?',
      options: ['2', '3', '4', '8'],
      answer: 1,
      explanation:
        'Three: {6, 7}, {0, 1, 2} and {3, 4, 5}. Nodes 0, 1, 2 cycle together; 3, 4, 5 cycle together; 6 and 7 point at each other.',
    },
    {
      question:
        'Which nodes form the FIRST component discovered in pass 2?',
      options: ['{6, 7}', '{0, 1, 2}', '{3, 4, 5}', '{1, 3}'],
      answer: 0,
      explanation:
        'Pass 2 starts from the highest finish time — node 6, which finished last (order 8). Its DFS on the reversed graph reaches 7 and stops, so {6, 7} is the first SCC found.',
    },
    {
      question:
        'Are nodes 0, 1 and 2 in the same strongly connected component?',
      options: [
        'Yes — 0→1→2→0 is a cycle',
        'No — 2 cannot reach 0',
        'Yes — they share an edge',
        'No — 0 has no path to 2',
      ],
      answer: 0,
      explanation:
        '0 reaches 1, 1 reaches 2, and 2 reaches 0 directly, so every node in {0, 1, 2} can reach every other — that is exactly what a strongly connected component means.',
    },
    {
      question: 'Why does Kosaraju run DFS on the reversed graph in pass 2?',
      options: [
        'Because the reversed graph has fewer edges',
        'So each DFS tree from the highest finish time stays inside one SCC',
        'To sort the nodes by finish time',
        'Because DFS only works on reversed graphs',
      ],
      answer: 1,
      explanation:
        'On the reversed graph, the node with the highest finish time is a source of its component but cannot reach outside it — so the DFS tree from it is exactly one SCC, and the next highest finish time starts the next one.',
    },
  ],
  // Phase 19 — Huffman Coding ('banana': codes a=0, b=10, n=11;
  // encoded 100110110, 9 bits vs 48. 'mississippi': s=0, m=100,
  // p=101, i=11; 21 bits vs 88.)
  'Huffman Coding': [
    {
      question: "In 'banana', what is the Huffman code of 'a'?",
      options: ['0', '10', '11', '1'],
      answer: 0,
      explanation:
        "'a' is the most frequent character (3 of 6), so it becomes the left child of the root and gets the shortest code, 0.",
    },
    {
      question: "How many bits does the Huffman encoding of 'banana' take?",
      options: ['9', '10', '48', '6'],
      answer: 0,
      explanation:
        "b-a-n-a-n-a encodes as 10 0 11 0 11 0 = 100110110, which is 9 bits — against 48 bits for plain 8-bit ASCII.",
    },
    {
      question:
        'A word has k distinct characters. How many merges build its Huffman tree?',
      options: ['k − 1', 'k', 'k + 1', '2k'],
      answer: 0,
      explanation:
        'Each merge joins two nodes into one, so the node count drops by one per merge: k leaves need k − 1 merges to reach a single root. "banana" has 3 distinct characters and 2 merges.',
    },
    {
      question: "In 'mississippi', what is the Huffman code of 's'?",
      options: ['0', '100', '101', '11'],
      answer: 0,
      explanation:
        "'s' and 'i' tie at frequency 4, the highest, and 's' ends up as the left child of the root, so its code is 0.",
    },
    {
      question: 'Why is no Huffman code a prefix of another?',
      options: [
        'Codes are read off a tree, so each code is a unique root-to-leaf path — a prefix would mean one leaf sits on the path to another',
        'Because all codes have the same length',
        'Because frequencies are distinct',
        'Because the tree is balanced',
      ],
      answer: 0,
      explanation:
        'Every character is a leaf, and a code is the path of left/right turns to reach it. If one code were a prefix of another, its leaf would be an internal node on the way to the other leaf — impossible, since leaves have no children.',
    },
  ],
  // Phase 19 — Interview Problems (one per pattern area in
  // §C1; the Strings area has no question here — 10 questions
  // for 11 areas).
  'Interview Problems': [
    {
      question:
        'Two Sum: given an array and a target, find two numbers that add to the target. What is the O(n) idea?',
      options: [
        'Hash map from value to index; one pass',
        'Sort the array, then binary search each complement',
        'Two pointers after sorting',
        'Check every pair',
      ],
      answer: 0,
      explanation:
        'As you walk the array, store each value with its index; for the current value, the complement (target − value) is a single hash lookup away.',
    },
    {
      question:
        'Valid Palindrome: how do two pointers check a string?',
      options: [
        'Pointers from both ends move inward, skipping non-alphanumerics, and compare',
        'Reverse the string and compare the halves',
        'Hash every character and compare counts',
        'One pointer walks the string twice',
      ],
      answer: 0,
      explanation:
        'A left pointer and a right pointer walk toward each other; anything that is not a letter or digit is skipped, and a mismatch at any step means it is not a palindrome.',
    },
    {
      question:
        'Longest Substring Without Repeating Characters: what does the sliding window hold?',
      options: [
        'The current substring with all distinct characters',
        'The whole string, sorted',
        'The longest substring seen so far, frozen',
        'Only the repeated characters',
      ],
      answer: 0,
      explanation:
        'The window is the longest stretch ending at the right pointer with no repeats; when a character repeats, the left edge jumps past its previous occurrence.',
    },
    {
      question: 'Valid Parentheses: how does a stack validate the brackets?',
      options: [
        'Push opens; on a close, pop and check it matches',
        'Count opens and closes and compare the totals',
        'Sort the brackets, then check pairs',
        'Push everything, then pop in reverse',
      ],
      answer: 0,
      explanation:
        'An opening bracket is pushed; a closing bracket must match whatever was pushed most recently, so it is popped and compared — a mismatch or an empty stack means invalid.',
    },
    {
      question:
        'Search in Rotated Sorted Array: how do you find the target?',
      options: [
        'Check which half is sorted, then decide which side can hold the target',
        'Binary search the left half, then the right half',
        'Find the rotation point by linear scan, then binary search',
        'Sort the array first, then binary search',
      ],
      answer: 0,
      explanation:
        'At every midpoint at least one half is sorted. If the target lies inside the sorted half, search there; otherwise search the other half — still O(log n).',
    },
    {
      question: 'Reverse Linked List: what is the iterative reversal built on?',
      options: [
        'Three pointers — prev, curr, next — flipping each link as you walk',
        'Recursion to the end, then rewiring on the way back',
        'Copying the values into an array and writing them back',
        'Swapping the head and tail nodes',
      ],
      answer: 0,
      explanation:
        'Walk the list once, keeping prev (the reversed part so far) and next (the rest not yet visited); each step points curr at prev and advances all three.',
    },
    {
      question: 'Invert Binary Tree: what does inverting mean?',
      options: [
        'Swap the left and right child at every node',
        'Reverse the order of the levels',
        'Mirror only the leaves',
        'Rotate the tree 180 degrees',
      ],
      answer: 0,
      explanation:
        'A recursive swap at every node — left and right children exchange places — mirrors the whole tree. One line per node, O(n) total.',
    },
    {
      question: 'Kth Largest Element: how does a min-heap of size k find it?',
      options: [
        'Keep the k largest seen; the heap top is the kth largest',
        'Keep the k smallest seen; the heap top is the kth largest',
        'Heapify the whole array and pop k times',
        'Sort the array and index from the end',
      ],
      answer: 0,
      explanation:
        'Push each element, popping the smallest whenever the heap grows past k — the heap always holds the k largest, and its minimum is the kth largest overall.',
    },
    {
      question: 'Number of Islands: counting islands in a grid is really…',
      options: [
        'Counting connected components with BFS/DFS flood fill',
        'Counting the land cells and dividing by the average island size',
        'Finding the shortest path between land cells',
        'Sorting the cells by height',
      ],
      answer: 0,
      explanation:
        'Each island is one connected component of land cells. Flood-fill (BFS or DFS) from an unvisited land cell, mark everything it reaches, and count one island per fill.',
    },
    {
      question:
        'Climbing Stairs (1 or 2 steps at a time): what is the recurrence?',
      options: [
        'ways(n) = ways(n−1) + ways(n−2)',
        'ways(n) = ways(n−1) × 2',
        'ways(n) = ways(n−1) + 1',
        'ways(n) = n × ways(n−1)',
      ],
      answer: 0,
      explanation:
        'The last step is either 1 stair (ways(n−1) ways to get there) or 2 stairs (ways(n−2) ways) — so the count is the Fibonacci recurrence, with ways(1) = 1 and ways(2) = 2.',
    },
    {
      question: 'Valid Anagram: how do you check two strings are anagrams in O(n)?',
      options: [
        'Count characters with a frequency map in one pass, then compare the counts',
        'Sort both strings and compare them',
        'For each character of the first string, check it appears in the second',
        'Hash both strings and compare the hashes',
      ],
      answer: 0,
      explanation:
        'One pass counts every character of the first string, a second pass subtracts the second string — any non-zero count means not an anagram. Sorting is O(n log n), the contains-check is O(n²), and a hash only tells you the strings differ, not how.',
    },
  ],
  // Phase 20 — Max Flow (CLRS demo: max flow 23; paths [0,1,3,5]
  // bottleneck 12, [0,2,4,5] bottleneck 4, [0,2,4,3,5]
  // bottleneck 7; 21 steps).
  'Max Flow': [
    {
      question: 'What is the maximum flow of the CLRS demo network (source 0, sink 5)?',
      options: ['16', '20', '23', '27'],
      answer: 2,
      explanation:
        'Three augmenting paths carry 12 + 4 + 7 = 23 units: [0,1,3,5] bottleneck 12, [0,2,4,5] bottleneck 4, [0,2,4,3,5] bottleneck 7. After the third, no path remains in the residual network.',
    },
    {
      question:
        'The first augmenting path is [0, 1, 3, 5]. What is its bottleneck, and which edge limits it?',
      options: [
        '12, limited by 1→3 (capacity 12)',
        '16, limited by 0→1 (capacity 16)',
        '20, limited by 3→5 (capacity 20)',
        '4, limited by 4→5 (capacity 4)',
      ],
      answer: 0,
      explanation:
        'The bottleneck is the smallest residual on the path: min(16 on 0→1, 12 on 1→3, 20 on 3→5) = 12, so edge 1→3 saturates first and carries exactly 12 units.',
    },
    {
      question: 'Why does Edmonds-Karp pick the augmenting path with BFS (fewest edges) instead of any DFS path?',
      options: [
        'BFS finds the largest bottleneck on every round',
        'Shortest paths keep the number of augmentations bounded, giving O(V·E²)',
        'BFS uses less memory than DFS on a residual network',
        'DFS cannot follow reverse residual edges',
      ],
      answer: 1,
      explanation:
        'With shortest paths, the distance from source to sink never decreases, and each augmentation saturates at least one edge — so there are at most O(V·E) augmentations, each costing O(E) for the BFS: O(V·E²) total. Plain DFS (Ford-Fulkerson) has no such bound.',
    },
    {
      question:
        'After pushing 12 units along 0→1→3→5, what is the residual capacity of the reverse edge 1→0?',
      options: ['0', '4', '12', '16'],
      answer: 2,
      explanation:
        'The reverse residual equals the flow pushed: 12. It is what lets a later augmenting path "undo" flow — the third path [0,2,4,3,5] relies on reverse edges to reroute flow through 4→3.',
    },
    {
      question:
        'The second augmenting path is [0, 2, 4, 5]. What is its bottleneck?',
      options: ['13', '14', '4', '7'],
      answer: 2,
      explanation:
        'min(13 on 0→2, 14 on 2→4, 4 on 4→5) = 4 — the edge into the sink, 4→5, saturates. After it, the running flow is 12 + 4 = 16.',
    },
  ],
  // Phase 25 — Hopcroft-Karp (demo: left L1..L3, right R1..R3;
  // edges 0-3, 0-4, 1-4, 1-5, 2-3; matching {0:4, 1:5, 2:3},
  // size 3 in 2 phases — phase 1 finds 0→4 and 1→5, phase 2
  // finds 2→3; 7 steps).
  'Hopcroft-Karp': [
    {
      question: 'What is the size of the maximum matching in the Hopcroft-Karp demo (edges 0-3, 0-4, 1-4, 1-5, 2-3)?',
      options: ['2', '3', '4', '5'],
      answer: 1,
      explanation:
        '3: L1–R2, L2–R3 and L3–R1 match every left vertex. No 4th pair exists — there are only 3 left vertices, and each right vertex takes at most one.',
    },
    {
      question: 'How many augmenting paths does phase 1 find, and which are they?',
      options: [
        '1: L1 → R2',
        '2: L1 → R2 and L2 → R3',
        '2: L1 → R1 and L3 → R1',
        '3: L1 → R2, L2 → R3 and L3 → R1',
      ],
      answer: 1,
      explanation:
        'Phase 1 finds 2: L1 → R2 (0→4) and L2 → R3 (1→5). L3 stays free — its only edge is to R1, which the phase does not reach — so phase 2 is needed for L3 → R1 (2→3).',
    },
    {
      question: 'Why is Hopcroft-Karp O(E√V) while plain augmenting-path (Kuhn) matching is O(V·E)?',
      options: [
        'BFS layers the free vertices, so each phase finds ALL shortest augmenting paths at once — and there are only O(√V) phases',
        'DFS visits each edge only once per phase',
        'The matching is built greedily, so no BFS is needed',
        'It runs Dijkstra instead of BFS, which is faster on bipartite graphs',
      ],
      answer: 0,
      explanation:
        'One BFS builds distance layers from all free left vertices, then DFS augments along every shortest path in that layered graph — a whole phase in O(E). After O(√V) phases the remaining augmenting paths are long enough that only O(√V) more single augmentations can exist, so the total is O(E√V).',
    },
    {
      question: 'In phase 2, which left vertex is still free, and which right vertex does it match?',
      options: [
        'L1 → R1',
        'L2 → R2',
        'L3 → R1',
        'None — every left vertex was already matched in phase 1',
      ],
      answer: 2,
      explanation:
        'L3 (node 2) is the only free left vertex after phase 1, and its only edge goes to R1 (node 3), which is still free. Phase 2 augments L3 → R1, completing the size-3 matching.',
    },
    {
      question: 'What does the final BFS prove when it finds no free left vertex reaching a free right vertex?',
      options: [
        'The graph has no edges left',
        'The matching is maximum — no augmenting path exists, so it cannot grow (Berge’s theorem)',
        'The BFS layers were built wrong and the run must restart',
        'Every right vertex is matched, so the matching is perfect',
      ],
      answer: 1,
      explanation:
        'Berge’s theorem: a matching is maximum exactly when no augmenting path exists. The final BFS searches for one from every free left vertex and finds none, so size 3 is the maximum — even though R1, R2 and R3 are all matched, "perfect" would also need every vertex matched, which is the same thing here only because both sides have 3 vertices.',
    },
  ],
  // Phase 25 — Min-Cost Max-Flow (demo: s=0, a=1, b=2, t=3;
  // edges 0→1 (2,1), 0→2 (2,3), 1→3 (2,1), 2→3 (2,1),
  // 1→2 (1,1); augment 1: 0→1→3 by 2, cost 4; augment 2:
  // 0→2→3 by 2, cost 12; max flow 4, min cost 12; 3 steps).
  'Min-Cost Max-Flow': [
    {
      question: 'What are the max flow and the min cost of the min-cost max-flow demo?',
      options: ['Flow 3, cost 9', 'Flow 4, cost 12', 'Flow 5, cost 15', 'Flow 4, cost 10'],
      answer: 1,
      explanation:
        'Flow 4, cost 12: augment 1 pushes 2 along 0→1→3 (path cost 2, cost so far 4), augment 2 pushes 2 along 0→2→3 (path cost 4, cost so far 12). After that no s→t path remains in the residual network, so 4 is the max flow.',
    },
    {
      question: 'The first augmentation is 0 → 1 → 3. What is its bottleneck and its path cost?',
      options: [
        'Bottleneck 1, path cost 1',
        'Bottleneck 2, path cost 2',
        'Bottleneck 2, path cost 3',
        'Bottleneck 1, path cost 2',
      ],
      answer: 1,
      explanation:
        'Bottleneck 2: min(2 on 0→1, 2 on 1→3) — both edges saturate. Path cost 2 = 1 on 0→1 plus 1 on 1→3, so the 2 units add 2 × 2 = 4 to the total cost.',
    },
    {
      question: 'Why does the optimum never use the 1 → 2 shortcut (capacity 1, cost 1)?',
      options: [
        'Edge 1→2 is not in the residual network',
        'A unit sent 0→1→2→3 costs 3, dearer than 0→1→3 at 2 — and after the first augmentation 0→1 is saturated anyway',
        'SPFA never relaxes edges out of node 1',
        'The shortcut would make the total cost negative',
      ],
      answer: 1,
      explanation:
        '0→1→2→3 costs 1 + 1 + 1 = 3 a unit against 2 for 0→1→3, so the shortest-path search never picks it. And after augment 1, edge 0→1 is saturated (flow 2 of capacity 2), so node 1 is unreachable from s in the residual network at all.',
    },
    {
      question: 'The second augmentation is 0 → 2 → 3. What is its bottleneck, and what is the total cost after it?',
      options: [
        'Bottleneck 1, total cost 8',
        'Bottleneck 2, total cost 12',
        'Bottleneck 2, total cost 10',
        'Bottleneck 1, total cost 12',
      ],
      answer: 1,
      explanation:
        'Bottleneck 2: min(2 on 0→2, 2 on 2→3). Path cost 4 = 3 on 0→2 plus 1 on 2→3, so the 2 units add 2 × 4 = 8 to the previous cost of 4, giving 12.',
    },
    {
      question: 'Each round finds the cheapest s→t path with SPFA. Why SPFA (or Bellman-Ford) instead of Dijkstra?',
      options: [
        'Dijkstra is slower than SPFA on dense graphs',
        'Reverse residual edges carry negative costs, and Dijkstra cannot handle negative edges',
        'SPFA finds the max flow directly, without augmentations',
        'Dijkstra needs the graph to be undirected',
      ],
      answer: 1,
      explanation:
        'Pushing flow creates a reverse residual edge with the negative of the forward cost (e.g. pushing along 0→1 creates 1→0 at −1). A later shortest path may use that reverse edge to reroute flow — Dijkstra assumes non-negative edges and would give the wrong path, so SPFA (Bellman-Ford style) is used.',
    },
  ],
  // Phase 25 — Hungarian Algorithm (demo matrix
  // [[4,1,3],[2,0,5],[3,2,2]]; row reduction
  // [[3,0,2],[2,0,5],[1,0,0]]; column reduction
  // [[2,0,2],[1,0,5],[0,0,0]]; cover 2 lines (column 1 +
  // row 2); adjust (min uncovered 1) [[1,0,1],[0,0,4],
  // [0,1,0]]; assignment (0,1),(1,0),(2,2), cost 5; 6 steps).
  'Hungarian Algorithm': [
    {
      question: 'What is the optimal assignment for the demo matrix [[4,1,3],[2,0,5],[3,2,2]], and its cost?',
      options: [
        '(0,0),(1,1),(2,2) — cost 6',
        '(0,1),(1,0),(2,2) — cost 5',
        '(0,2),(1,1),(2,0) — cost 6',
        '(0,1),(1,2),(2,0) — cost 9',
      ],
      answer: 1,
      explanation:
        'Cost 5 = 1 (row 0 → col 1) + 2 (row 1 → col 0) + 2 (row 2 → col 2). Brute force over all 6 permutations confirms 5 is the minimum — the next best is 6.',
    },
    {
      question: 'After row reduction (subtract each row minimum), what is the matrix?',
      options: [
        '[[3,0,2],[2,0,5],[1,0,0]]',
        '[[2,0,2],[1,0,5],[0,0,0]]',
        '[[4,0,3],[2,0,5],[3,0,2]]',
        '[[3,0,2],[1,0,4],[1,0,0]]',
      ],
      answer: 0,
      explanation:
        'Row minima are 1, 0 and 2: row 0 (4,1,3) − 1 = (3,0,2); row 1 (2,0,5) − 0 is unchanged; row 2 (3,2,2) − 2 = (1,0,0). Every row now has at least one zero.',
    },
    {
      question: 'After column reduction, the matrix is [[2,0,2],[1,0,5],[0,0,0]] with 5 zeros. What is the minimum line cover, and why does the algorithm adjust instead of assigning?',
      options: [
        '3 lines — the algorithm assigns immediately',
        '2 lines (column 1 + row 2) < 3, so no complete assignment exists yet',
        '1 line (column 1) — the algorithm adjusts twice',
        '5 lines, one per zero',
      ],
      answer: 1,
      explanation:
        'Column 1 (zeros at (0,1),(1,1),(2,1)) plus row 2 (zeros at (2,0),(2,1),(2,2)) covers all 5 zeros with 2 lines, and 2 is minimal — no single line covers them. Since 2 < n = 3, no 3 independent zeros exist yet, so the algorithm must adjust before it can assign.',
    },
    {
      question: 'In the adjust step, the minimum uncovered value is 1. What happens to the matrix?',
      options: [
        'Every cell decreases by 1',
        'Uncovered cells −1, double-covered cell (2,1) +1 — giving [[1,0,1],[0,0,4],[0,1,0]]',
        'Covered cells −1, uncovered cells +1',
        'Only the zeros change: they become 1',
      ],
      answer: 1,
      explanation:
        'Subtract 1 from every uncovered cell ((0,0),(0,2),(1,0),(1,2)) and add 1 to the double-covered cell (2,1) — covered-but-single cells stay. That creates the new zero at (1,0), which is what makes the assignment (0,1),(1,0),(2,2) possible.',
    },
    {
      question: 'Why does the algorithm stop and assign as soon as the zero cover has n lines?',
      options: [
        'n lines means the matrix is all zeros',
        'Kőnig’s theorem: a cover of n lines means n independent zeros exist — one per row and column — which is a complete assignment, and the reductions prove it is optimal',
        'n lines means every row has exactly one zero',
        'The cost cannot drop any further once n lines are drawn',
      ],
      answer: 1,
      explanation:
        'The minimum line cover equals the maximum number of independent zeros (Kőnig’s theorem). n lines ⇒ n independent zeros ⇒ a complete assignment. The row/column reductions only subtract constants per row/column, so every assignment’s cost shifts by the same total — the assignment that is optimal for the reduced matrix is optimal for the original.',
    },
  ],
  // Phase 20 — LFU Cache (LeetCode 460 demo, capacity 2: get
  // returns [1, -1, 3, -1, 3, 4]; evictions [None, None, 2, 1];
  // final cache {3: (3, 3), 4: (4, 2)}; 11 steps).
  'LFU Cache': [
    {
      question:
        'After the 10 demo ops (capacity 2), which keys remain in the cache, and with what frequencies?',
      options: [
        '{3: freq 3, 4: freq 2}',
        '{1: freq 2, 4: freq 2}',
        '{2: freq 1, 3: freq 3}',
        '{3: freq 2, 4: freq 3}',
      ],
      answer: 0,
      explanation:
        'Key 3 is put once then got twice (freq 3); key 4 is put once then got once (freq 2). Keys 1 and 2 were both evicted — 2 when 3 was put, 1 when 4 was put.',
    },
    {
      question:
        'In the demo, "put 3 3" evicts which key — and why that one?',
      options: [
        'Key 2 — it has the lowest frequency (1) after get 1 bumped key 1 to 2',
        'Key 1 — it was put first, so it is the oldest',
        'Key 3 — the cache refuses a third key',
        'Nothing is evicted; the cache grows to 3',
      ],
      answer: 0,
      explanation:
        'After put 1, put 2, get 1, the frequencies are 1→2 and 2→1. The cache is full, so put 3 evicts the lowest frequency — key 2 at freq 1 — not the oldest key.',
    },
    {
      question: 'Two keys sit at the same lowest frequency. Which one is evicted?',
      options: [
        'The least recently used of the two',
        'The most recently used of the two',
        'The one with the smaller key',
        'The one with the larger key',
      ],
      answer: 0,
      explanation:
        'LFU breaks frequency ties by recency — the least-recently-used key within the lowest frequency goes. That is what keeps a key that was just touched from being evicted over a stale key with the same count.',
    },
    {
      question: 'What does "get" on a missing key do to the cache state?',
      options: [
        'Returns -1 and changes nothing',
        'Returns -1 and inserts the key with frequency 1',
        'Returns -1 and evicts the lowest-frequency key',
        'Returns -1 and bumps every frequency by 1',
      ],
      answer: 0,
      explanation:
        'A miss is a pure read: it returns -1 and touches no frequencies, no recency order, and no eviction. In the demo, "get 2" after the eviction returns -1 and the cache is unchanged.',
    },
    {
      question: 'What happens on "put" for a key that is already in the cache?',
      options: [
        'The value is updated, the frequency bumps, and nothing is evicted',
        'A second copy of the key is inserted',
        'The lowest-frequency key is evicted first, then the key is inserted',
        'The frequency resets to 1',
      ],
      answer: 0,
      explanation:
        'An update is not an insertion: the key already occupies a slot, so the value is replaced and the frequency increments — the same as a get-hit plus a write. No eviction happens because the cache size does not grow.',
    },
  ],
  // Phase 20 — Sudoku Solver (Norvig easy puzzle with (1,5)
  // blanked: 52 empties, 55 tries, 3 backtracks, 59 steps;
  // unique solution).
  'Sudoku Solver': [
    {
      question: 'MRV picks the next cell to try. What does MRV stand for, and what does it pick?',
      options: [
        'Minimum Remaining Values — the empty cell with the fewest candidates',
        'Most Recent Value — the cell filled most recently',
        'Maximum Row Variance — the row with the most empty cells',
        'Minimum Row Value — the first empty cell, row-major',
      ],
      answer: 0,
      explanation:
        'MRV always tries the most constrained empty cell — the one with the fewest digits that fit its row, column and box. Fewer candidates means fewer branches, so dead ends are found sooner and the search tree shrinks.',
    },
    {
      question: 'The demo puzzle takes how many placement tries and backtracks?',
      options: [
        '55 tries, 3 backtracks',
        '52 tries, 0 backtracks',
        '59 tries, 3 backtracks',
        '81 tries, 3 backtracks',
      ],
      answer: 0,
      explanation:
        '55 placements are tried and 3 are undone, plus the final solved step: 55 + 3 + 1 = 59 steps. The 52 is the number of empty cells, not the number of tries — MRV revisits cells after backtracking.',
    },
    {
      question:
        'Why does the demo blank cell (1,5) in addition to the Norvig "easy" puzzle?',
      options: [
        'So a backtrack is visible — the plain puzzle solves with 0 backtracks under MRV',
        'To make the puzzle harder to solve at all',
        'To make the solution unique',
        'To reduce the number of placement tries',
      ],
      answer: 0,
      explanation:
        'The plain easy puzzle solves with 0 backtracks under MRV, so the demo would never show an undo — the interesting step. Blanking (1,5) forces 3 backtracks while keeping the solution unique, so the trace shows both placing and erasing.',
    },
    {
      question: 'What constrains the candidate digits for an empty cell?',
      options: [
        'Its row, its column, and its 3×3 box',
        'Its row and column only',
        'Its 3×3 box only',
        'Its row only — columns and boxes are checked later',
      ],
      answer: 0,
      explanation:
        'A digit must not already appear in the cell’s row, its column, or its 3×3 box — all three at once. A digit that passes one check but fails another is not a candidate.',
    },
    {
      question: 'The solver is O(9^m). What is m?',
      options: [
        'The number of empty cells (52 in the demo)',
        'The grid size, 81',
        'The number of givens (50 in the demo)',
        'The number of candidates in the most constrained cell',
      ],
      answer: 0,
      explanation:
        'Each empty cell tries up to 9 digits, so the worst case branches 9 ways per empty cell: 9^m with m empty cells. MRV and the row/column/box checks prune that tree hard in practice — the demo finishes in 55 tries, not 9^52.',
    },
  ],
  'Aho-Corasick': [
    {
      question: 'What is the worst-case time complexity of Aho-Corasick, for text length n, total pattern length m, and z matches?',
      options: [
        'O(n · m)',
        'O(n + m + z)',
        'O(n log m)',
        'O(n · m + z)',
      ],
      answer: 1,
      explanation:
        'Building the trie costs O(m), the scan advances one character at a time for O(n), and each match is reported once for O(z). Nothing is ever rescanned, so the three costs just add.',
    },
    {
      question: 'What does the failure link of a trie node point to?',
      options: [
        'Its parent node',
        'The longest proper suffix of the node’s string that is also a trie prefix',
        'The shortest pattern that ends at that node',
        'The child of the root with the same character',
      ],
      answer: 1,
      explanation:
        'fail[v] is the node for the longest proper suffix of v’s string that is itself a trie prefix. That is exactly the state the scan should be in after the current character fails to match — the longest prefix of some pattern that is still a suffix of the text seen so far.',
    },
    {
      question: 'In the demo (text "ushers", patterns he, she, his, hers), which patterns match and where?',
      options: [
        "'she' (1–3), 'he' (2–3), 'hers' (2–5)",
        "'he' (2–3) and 'his' (2–4)",
        "'she' (1–3) only — 'he' is swallowed by it",
        "'hers' (2–5) only — the longest match wins",
      ],
      answer: 0,
      explanation:
        'Three matches: at index 3 the state is node 5, whose output chain reports both \'she\' (1–3) and \'he\' (2–3); at index 5 the state is node 9, reporting \'hers\' (2–5). \'his\' never matches — the text has no \'i\'. Aho-Corasick reports every match, not just the longest.',
    },
    {
      question: 'Why is the scan O(n + z) instead of O(n × number of patterns)?',
      options: [
        'The trie is built in sorted order, so each character binary-searches the patterns',
        'Each character moves the state at most once, and each match is reported once via output links',
        'Failure links skip characters that cannot match, so most of the text is never read',
        'The patterns are hashed first, so matching is O(1) per character',
      ],
      answer: 1,
      explanation:
        'The scan reads each text character once and moves to one state; following failure links only ever moves to a strictly shorter suffix, so the total number of link follows across the whole scan is O(n). Each match is emitted once when its terminal (or output-linked) state is reached, adding O(z).',
    },
    {
      question: 'The scan is in state 5 and the next character has no edge from state 5. What happens?',
      options: [
        'The scan restarts from the root and re-reads the text from the beginning',
        'It follows failure links until it finds a state with an edge for the character, or reaches the root',
        'It skips the character and stays in state 5',
        'It reports a match for every pattern in the trie and moves on',
      ],
      answer: 1,
      explanation:
        'That is the while loop of the scan: while the state has no edge for c and is not the root, state = fail[state]. In the demo this happens at index 4 (\'r\'): state 5 has no \'r\' edge, so it follows fail[5] = 2, which has the \'r\' edge to node 8.',
    },
  ],
  // Aho-Corasick v2 (Phase 27) — patterns he, she, his, hers;
  // text 'ushers': 10 trie nodes; failure links 4->1, 5->2,
  // 7->3, 9->3; exactly one output link, 5->2 ("she" reports
  // "he"); 3 matches: 'she' (1-3), 'he' (2-3), 'hers' (2-5).
  'Aho-Corasick v2': [
    {
      question:
        'In the demo, which node has the only output link, and where does it point?',
      options: [
        'Node 5 ("she") → node 2 ("he")',
        'Node 2 ("he") → node 5 ("she")',
        'Node 9 ("hers") → node 8 ("her")',
        'Node 4 ("sh") → node 1 ("h")',
      ],
      answer: 0,
      explanation:
        "Node 5's failure link is node 2, and node 2 ends a pattern ('he'), so 5 → 2 is the output link — the only one in the demo. Node 9's failure link is 3 ('s'), which ends no pattern, so it has no output link.",
    },
    {
      question:
        'At index 3 the scan is in state 5. Which matches are reported there?',
      options: [
        '"she" (1–3) and "he" (2–3)',
        '"she" (1–3) only',
        '"he" (2–3) only',
        '"hers" (2–5)',
      ],
      answer: 0,
      explanation:
        'State 5 ends "she", and its output link to node 2 reports "he" ending at the same index. One state can report several patterns — that is what the output link is for.',
    },
    {
      question:
        "At index 4 the scan reads 'r' in state 5. What happens?",
      options: [
        'It follows fail[5] = 2, then the "r" edge to node 8',
        'It restarts from the root and re-reads the text',
        'It stays in state 5 and skips the character',
        'It reports "hers" immediately',
      ],
      answer: 0,
      explanation:
        "State 5 has no 'r' edge, so it follows its failure link to node 2 ('he'), which has the 'r' edge to node 8 ('her'). The scan never restarts — the failure link is the whole point.",
    },
    {
      question: 'Why does "his" never match in the demo?',
      options: [
        'The text "ushers" has no "i"',
        'Node 7 has no failure link',
        '"his" is not in the trie',
        'The scan stops after "hers"',
      ],
      answer: 0,
      explanation:
        '"his" is in the trie (node 7, reached from the root on s → h → i), but the text never contains an "i", so the scan never reaches node 7. A pattern can only match if its characters appear in the text.',
    },
    {
      question: 'What is the failure link of node 4 ("sh")?',
      options: [
        'Node 1 ("h")',
        'Node 0 (the root)',
        'Node 3 ("s")',
        'Node 2 ("he")',
      ],
      answer: 0,
      explanation:
        'The longest proper suffix of "sh" that is also a trie prefix is "h" (node 1). "s" is a prefix of the text, not of "sh" — failure links follow suffixes of the node\'s own string.',
    },
  ],
  'Bridges & Articulation': [
    {
      question: 'In a DFS tree, when is the tree edge (u, v) — v a child of u — a bridge?',
      options: [
        'When low[v] > disc[u]',
        'When low[v] < disc[u]',
        'When disc[v] = disc[u] + 1',
        'When v has no back edge at all',
      ],
      answer: 0,
      explanation:
        'low[v] is the earliest discovery time reachable from v using tree edges plus one back edge. If low[v] > disc[u], nothing in v’s subtree reaches u or above, so (u, v) is the only connection between the two sides — removing it disconnects the graph.',
    },
    {
      question: 'In the demo graph (two triangles 0-1-2 and 3-4-5 joined by 1–3, plus leaf 3–6), which edges are bridges?',
      options: [
        '(1, 3) and (3, 6)',
        '(0, 1) and (1, 2)',
        '(3, 4) and (4, 5)',
        '(1, 3) only — the leaf edge is not a bridge',
      ],
      answer: 0,
      explanation:
        'The triangles have cycles, so no edge inside one is a bridge: low[2] = 0 and low[5] = 3 both reach back across their triangles. Only (1, 3), the single link between the triangles, and (3, 6), the only edge to the leaf, have low[child] > disc[parent].',
    },
    {
      question: 'In the demo graph, which nodes are articulation points?',
      options: [
        '1 and 3',
        '0 and 6',
        '3 only',
        '1, 3, and 4',
      ],
      answer: 0,
      explanation:
        'Node 3 has children 4 and 6 in the DFS tree with low[4] = 3 >= disc[3] = 3 and low[6] = 6 >= 3, so removing 3 isolates both. Node 1 has child 3 with low[3] = 3 >= disc[1] = 1. Nodes inside a triangle are protected by the cycle: removing 0, 2, 4, or 5 leaves the rest connected.',
    },
    {
      question: 'Why is node 0 NOT an articulation point in the demo, even though it is the DFS root?',
      options: [
        'The root is an articulation point only when it has more than one DFS child — 0 has exactly one',
        'The root can never be an articulation point',
        'Node 0 has a back edge to node 2',
        'Node 0 is in a triangle, and triangles have no articulation points',
      ],
      answer: 0,
      explanation:
        'The root test is different from the rest: a root is an articulation point only if the DFS tree gives it more than one child, because each child subtree is then connected to the rest only through the root. Node 0 has a single child (1), so removing 0 just leaves the rest of the graph connected.',
    },
    {
      question: 'What do disc[u] and low[u] mean in Tarjan’s algorithm?',
      options: [
        'disc[u] is the discovery time; low[u] is the earliest discovery time reachable from u via tree edges plus at most one back edge',
        'disc[u] is the depth of u; low[u] is the number of back edges below u',
        'disc[u] is the finish time; low[u] is the start time of the next DFS',
        'disc[u] is the degree of u; low[u] is the smallest neighbour id',
      ],
      answer: 0,
      explanation:
        'disc[u] is the step at which u was first visited. low[u] starts equal to disc[u] and is lowered by back edges to ancestors and by children’s low values on return. It answers "how far up can I get from here without using the edge to my parent?" — which is exactly what the bridge and articulation tests need.',
    },
  ],
  "Manacher's Algorithm": [
    {
      question: 'What does d1[i] store in Manacher’s algorithm?',
      options: [
        'The radius (count) of the longest odd-length palindrome centred at i',
        'The length of the longest palindrome ending at i',
        'The number of palindromes that start at i',
        'The distance from i to the nearest palindrome centre',
      ],
      answer: 0,
      explanation:
        'd1[i] counts how many palindromes are centred at i, including the single character: the palindrome is s[i-d1[i]+1 .. i+d1[i]-1], of length 2·d1[i]-1. In the demo every d1[i] is 1 — no odd palindrome longer than one character exists in "forgeeksskeegfor".',
    },
    {
      question: 'What does d2[i] store?',
      options: [
        'The radius of the longest even-length palindrome centred between i-1 and i',
        'The radius of the second-longest odd palindrome centred at i',
        'The number of even palindromes ending at i',
        'The length of the longest palindrome starting at i',
      ],
      answer: 0,
      explanation:
        'd2[i] counts even palindromes centred on the boundary between i-1 and i: the palindrome is s[i-d2[i] .. i+d2[i]-1], of length 2·d2[i]. In the demo d2[8] = 5 is "geeksskeeg" (3–12), and d2[5] = d2[11] = 1 are the two "ee" pairs.',
    },
    {
      question: 'In the demo "forgeeksskeegfor", what is d2[8] and what palindrome does it describe?',
      options: [
        '5 — "geeksskeeg" (3–12), the longest palindrome in the string',
        '5 — "eksskee" (4–11)',
        '1 — "ss" (7–8)',
        '10 — the whole string is a palindrome',
      ],
      answer: 0,
      explanation:
        'd2[8] = 5 means 5 characters on each side of the centre between indices 7 and 8: s[3..12] = "geeksskeeg", length 10. It is the longest palindromic substring of the demo, and the mirror shortcut is what lets centre 8 start from radius 5 instead of expanding from 0.',
    },
    {
      question: 'Why is Manacher’s algorithm O(n) instead of O(n²)?',
      options: [
        'It only checks centres that are vowels',
        'A centre inside the rightmost palindrome seen so far starts expanding from its mirror’s radius instead of from 0 or 1',
        'It hashes every substring once and compares hashes',
        'It sorts the suffixes first, so palindromes are found by binary search',
      ],
      answer: 1,
      explanation:
        'Keep (l, r), the rightmost palindrome found so far. A centre i inside (l, r) mirrors to j = l + r - i, whose radius is already known — i can start from min(d[j], r - i + 1) instead of 1. The right boundary r only ever moves forward, so total expansion work across all centres is O(n).',
    },
    {
      question: 'What is the longest palindromic substring of "forgeeksskeegfor"?',
      options: [
        '"geeksskeeg" (3–12), length 10',
        '"eeksskee" (4–11), length 8',
        '"for" (0–2), length 3',
        '"ss" (7–8), length 2',
      ],
      answer: 0,
      explanation:
        'The even array finds it: d2[8] = 5 gives s[3..12] = "geeksskeeg", length 10. Every d1 entry is 1 (no odd palindrome longer than a single character), and the other even radii are 1 ("ee" at 4–5 and 10–11). Brute force over all substrings agrees.',
    },
  ],
  // Phase 24 (Track B): search & ranking.
  'Inverted Index': [
    {
      question: 'In the demo corpus, which documents contain the term "tree"?',
      options: ['D1, D2', 'D1, D2, D5', 'D2, D5', 'D2, D5, D6'],
      answer: 1,
      explanation:
        'The index is built term by term: "tree" appears in D1 ("binary tree search"), D2 ("binary search tree traversal") and D5 ("tree traversal preorder inorder"), so tree → [D1, D2, D5]. D6 mentions "traversal" but not "tree".',
    },
    {
      question: 'The query "tree traversal" is an AND query. What does it return?',
      options: ['[D1, D2, D5]', '[D2, D5]', '[D2, D5, D6]', '[D5]'],
      answer: 1,
      explanation:
        'AND means intersect the posting lists: tree → [D1, D2, D5] and traversal → [D2, D5, D6]. The intersection is [D2, D5]. D1 drops out (no "traversal") and D6 drops out (no "tree").',
    },
    {
      question: 'Why is an inverted index faster than scanning every document for a query term?',
      options: [
        'It compresses the documents so they fit in cache',
        'It stores, per term, the sorted list of documents containing it, so a lookup is a direct jump instead of a scan',
        'It sorts the documents alphabetically first',
        'It hashes the query so it never touches the documents',
      ],
      answer: 1,
      explanation:
        'The index is a dictionary from term to posting list. Looking up "tree" jumps straight to [D1, D2, D5] — O(1) to find the list, then work proportional to the list length — instead of reading all 6 documents and checking each one.',
    },
    {
      question: 'A new document D7 "binary tree graph" is added. Which posting lists change?',
      options: [
        'Only binary → [D1, D2, D7]',
        'binary, tree and graph — each gains D7',
        'Only graph → [D3, D6, D7]',
        'None — the index is rebuilt from scratch, so nothing "changes"',
      ],
      answer: 1,
      explanation:
        'Indexing D7 tokenises it into binary, tree, graph and appends D7 to each term\'s posting list: binary → [D1, D2, D7], tree → [D1, D2, D5, D7], graph → [D3, D6, D7]. Every other posting list is untouched.',
    },
    {
      question: 'The query "binary graph" (AND) returns what on the demo corpus?',
      options: ['[D1, D2]', '[D3, D6]', '[] (empty — no document has both terms)', '[D2]'],
      answer: 2,
      explanation:
        'binary → [D1, D2] and graph → [D3, D6]; the intersection is empty. No document contains both terms, so an AND query correctly returns nothing — this is why real search engines fall back to OR / ranked retrieval instead of pure AND.',
    },
  ],
  'TF-IDF': [
    {
      question: 'For the query "binary tree", why does D1 (0.597) outrank D2 (0.448)?',
      options: [
        'D1 is longer, so it has more terms',
        'D1 is shorter, so the same term counts give a higher term frequency (1/3 vs 1/4)',
        'D1 contains "binary" twice',
        'D1 was indexed first',
      ],
      answer: 1,
      explanation:
        'tf = count / doc length. Both docs contain "binary" and "tree" once each, but D1 has 3 terms and D2 has 4, so D1\'s tf (1/3) beats D2\'s (1/4) on both terms. The idf factors are identical — only the length differs.',
    },
    {
      question: 'What does the idf factor ln(N/df) do in TF-IDF?',
      options: [
        'It rewards terms that appear in many documents',
        'It down-weights terms that appear in many documents, so rare, discriminating terms count more',
        'It normalises scores so they always sum to 1',
        'It counts how many times the term appears in the query',
      ],
      answer: 1,
      explanation:
        '"tree" appears in 3 of 6 docs (idf ln 2 ≈ 0.693) while "binary" appears in 2 (idf ln 3 ≈ 1.099) — "binary" is rarer and therefore more discriminating, so a match on it is worth more. A term in every document would have idf ln 1 = 0 and contribute nothing.',
    },
    {
      question: 'For the query "binary tree", what is D5\'s score and why is it not zero?',
      options: [
        '0 — D5 has neither query term',
        '0.173 — D5 contains "tree" once in 4 terms (1/4 × ln 2)',
        '0.448 — the same as D2',
        '0.366 — D5 contains "binary" once',
      ],
      answer: 1,
      explanation:
        'D5 ("tree traversal preorder inorder") contains "tree" once in 4 terms: tf = 1/4, idf = ln(6/3) = ln 2 ≈ 0.693, so 0.25 × 0.693 ≈ 0.173. It misses "binary" entirely, which is why it trails D1 and D2.',
    },
    {
      question: 'The second query "graph traversal" ranks D6 first (0.448). Why does D6 beat D3 (0.366)?',
      options: [
        'D6 is longer than D3',
        'D6 contains both query terms; D3 contains only "graph"',
        'D6 was indexed after D3',
        '"graph" has a higher idf than "traversal"',
      ],
      answer: 1,
      explanation:
        'D6 ("graph traversal breadth depth") scores on both terms: graph 1/4 × ln 3 ≈ 0.275 plus traversal 1/4 × ln 2 ≈ 0.173, total 0.448. D3 ("graph shortest path") scores only on "graph": 1/3 × ln 3 ≈ 0.366. Two partial matches beat one.',
    },
    {
      question: 'Two documents tie at 0.173 for "graph traversal" (D2 and D5). How is the tie broken?',
      options: [
        'The longer document wins',
        'The document indexed first wins — ties break by doc id',
        'The tie is broken at random',
        'Both are dropped from the ranking',
      ],
      answer: 1,
      explanation:
        'The ranking is deterministic: scores descending, ties by document id. D2 and D5 both score 0.173 (each has "traversal" once in 4 terms), so D2 ranks ahead of D5. Deterministic tie-breaking is what makes the trace reproducible.',
    },
  ],
  PageRank: [
    {
      question: 'After 10 iterations, which page ranks first and why?',
      options: [
        'A — it is linked to by C, the previous leader',
        'C — it receives links from A, B, D and E, the most in-links of any page',
        'B — it has the fewest out-links, so it keeps its rank',
        'F — the dangling page collects the teleport mass',
      ],
      answer: 1,
      explanation:
        'C collects rank from four pages (A, B, D, E) and ends at 0.3745, ahead of A at 0.3496. PageRank is a vote: every in-link is a vote, and C simply gets the most votes. F has no in-links at all and sits last at 0.0291.',
    },
    {
      question: 'What is the damping factor d = 0.85 doing in the PageRank update?',
      options: [
        'It makes the iteration converge faster by shrinking every rank',
        'With probability 0.15 the surfer teleports to a random page instead of following a link — this keeps dangling pages and rank sinks from trapping all the rank',
        'It removes 15% of the pages each iteration',
        'It is the learning rate for the gradient step',
      ],
      answer: 1,
      explanation:
        'Each step, r = (1-d)/N + d × (link share + dangling/N). The 0.15 teleport term guarantees every page keeps at least (1-d)/N = 0.025 rank and that the iteration converges to a unique ranking even with dangling pages (F) and cycles (A → C → A).',
    },
    {
      question: 'F has no out-links (dangling). How does the iteration handle it?',
      options: [
        'F is removed from the graph',
        'F keeps its rank but never passes any on',
        'F\'s rank is redistributed equally to all pages each iteration (the teleport fix)',
        'F\'s rank is given entirely to the page it would have linked to',
      ],
      answer: 2,
      explanation:
        'A dangling page would otherwise drain rank out of the system (its mass goes nowhere). The fix adds dangling/N to every page\'s link share — F\'s 0.1667 initial rank is spread as 0.0278 to each page in iteration 1, which is why E and F end at 0.0486 rather than 0.025.',
    },
    {
      question: 'After iteration 1, C is 0.4736 — much higher than its final 0.3745. Why does it fall?',
      options: [
        'The damping factor is lowered after iteration 1',
        'Iteration 1 starts from a uniform 1/6 each, so C\'s four in-links give it a big first jump; later iterations let A (which C links to) take some of it back',
        'C loses a link after iteration 1',
        'The scores are normalised to sum to 1, so C must fall as others rise',
      ],
      answer: 1,
      explanation:
        'From uniform starts, C jumps to 0.4736 because four pages each hand it a sixth of their rank. But C links only to A, so from iteration 2 on it passes most of that back: A rises to 0.4345 in iteration 2 and the two oscillate (A leads at iterations 2 and 5) before settling at C 0.3745, A 0.3496.',
    },
    {
      question: 'E and F tie at 0.0291 in the final ranking. How is the tie broken?',
      options: [
        'E wins because it has out-links and F does not',
        'Ties break by page id — E ranks ahead of F',
        'The tie is broken by iteration count',
        'They are shown as a joint rank with no order',
      ],
      answer: 1,
      explanation:
        'E and F end with identical scores (both 0.0291) because neither receives any in-link rank beyond the teleport floor. The ranking breaks ties by page id, so E (index 4) ranks ahead of F (index 5): C > A > B > D > E = F.',
    },
  ],
  'System Design': [
    {
      question: 'In the cache-aside pattern, who writes data into the cache?',
      options: [
        'The application, on a cache miss after reading from the database',
        'The database, on every write, via a trigger',
        'The cache itself, by polling the database',
        'The load balancer, when it routes the request',
      ],
      answer: 0,
      explanation:
        'Cache-aside puts the application in charge: on a miss it reads the database, returns the result, and writes it to the cache. The cache never talks to the database directly. The trade-off is a possible stale read if another writer updates the database without invalidating the entry — the classic reason for a TTL.',
    },
    {
      question: 'What can a Layer 7 load balancer do that a Layer 4 balancer cannot?',
      options: [
        'Route on HTTP content — paths, headers, cookies — instead of only IP and port',
        'Terminate TLS connections',
        'Health-check backends',
        'Distribute traffic across more than two backends',
      ],
      answer: 0,
      explanation:
        'L4 sees only the transport layer (source/destination IP and port), so it can balance by connection. L7 terminates the request and reads the HTTP content, so it can route /api to one pool and /static to another, do sticky sessions by cookie, and reject bad requests before they reach a backend — at the cost of more CPU per request.',
    },
    {
      question: 'Under hash-based sharding, what becomes hard that range sharding handles naturally?',
      options: [
        'Range queries and ordered scans — neighbouring keys land on unrelated shards',
        'Point lookups by key',
        'Adding a new shard',
        'Replicating a shard for reads',
      ],
      answer: 0,
      explanation:
        'Hashing scatters keys pseudo-randomly, so a range like "users created in March" touches every shard and must be merged. Range sharding keeps neighbouring keys together, so ranges are cheap — but it pays with hot shards when traffic concentrates on one key range, which is exactly the problem hash sharding was invented to avoid.',
    },
    {
      question: 'What does the CAP theorem actually forbid?',
      options: [
        'Having consistency and availability at the same time during a network partition',
        'Having more than two of consistency, availability, and partition tolerance in any system',
        'Using a cache in front of a database',
        'Replicating data across more than two data centres',
      ],
      answer: 0,
      explanation:
        'CAP says: when the network partitions, you must choose — keep answering with possibly stale data (availability) or refuse until the partition heals (consistency). Partition tolerance is not optional in a distributed system; the real choice is CP vs AP under partition, and most systems pick differently per operation.',
    },
    {
      question: 'Why does consistent hashing use virtual nodes?',
      options: [
        'So each physical node owns many small ring segments, spreading load evenly and making joins/leaves move only a little data',
        'So the hash ring can be stored in memory instead of on disk',
        'So clients can hash keys without contacting the cluster',
        'So a node failure never loses data',
      ],
      answer: 0,
      explanation:
        'Without virtual nodes, a node that happens to own a large ring segment gets disproportionate load, and adding or removing a node shifts a big contiguous chunk. Giving each physical node many virtual points spreads its share into small pieces across the ring: load evens out, and a join or leave moves only the small segments adjacent to that node’s points.',
    },
  ],
  'Bidirectional Dijkstra': [
    {
      question: 'Why does bidirectional Dijkstra stop when minF + minB >= mu?',
      options: [
        'Any path through an unsettled node on either side is at least minF + minB long, so it cannot beat the best path already found (mu)',
        'The two frontiers have met, so the shortest path is already known',
        'All nodes are settled at that point',
        'The priority queues are both empty',
      ],
      answer: 0,
      explanation:
        'mu is the best complete path seen so far. Any undiscovered path must pass through an unsettled forward node (distance at least minF) and an unsettled backward node (at least minB), so it is at least minF + minB long. Once that lower bound reaches mu, no undiscovered path can improve on mu — the search is done, even though most nodes are still unsettled.',
    },
    {
      question: 'In the demo street network, how many nodes does bidirectional Dijkstra settle, versus plain Dijkstra from the same start?',
      options: [
        '8 vs 5 — bidirectional settles more, because it runs two searches',
        '5 vs 8 — bidirectional settles 3 forward and 2 backward, skipping the side street',
        '3 vs 6 — bidirectional only settles the nodes on the final path',
        '6 vs 6 — the two searches settle the same nodes',
      ],
      answer: 1,
      explanation:
        'Bidirectional settles 5 nodes (forward 0, 1, 2 and backward 5, 4) while plain Dijkstra settles all 8, including the side-street nodes 6 and 7 that can never be on the shortest route to 5. The saving is the whole point: each frontier only explores its own half of the graph.',
    },
    {
      question: 'What is the meeting edge in the demo, and what makes it the meeting edge?',
      options: [
        'Edge (0, 1): it is the first edge relaxed by the forward search',
        'Edge (4, 5): it touches the target, so it must be on the path',
        'Edge (2, 3): distF[2] + 1 + distB[3] = 3 + 1 + 3 = 7, the smallest value of distF[u] + w + distB[v] over all edges',
        'Edge (2, 6): it is the only edge the two frontiers share',
      ],
      answer: 2,
      explanation:
        'mu is the minimum over every edge of distF[u] + w + distB[v] where both endpoint distances are known. Edge (2, 3) gives 3 + 1 + 3 = 7, which is the final mu — and the path through it, 0 → 1 → 2 → 3 → 4 → 5, is the shortest path of length 7. The meeting edge is not where the frontiers first touch; it is the edge that minimises that sum.',
    },
    {
      question: 'What is the worst-case time complexity of bidirectional Dijkstra with a binary heap, and why is it still worth doing?',
      options: [
        'O(V + E) — it is asymptotically faster than Dijkstra',
        'O(V²) — the two queues double the work',
        'O(V · E) — each edge is relaxed twice, once per direction',
        'O((V + E) log V) — the same as Dijkstra; the win is a large constant-factor saving in explored nodes, not a better asymptotic bound',
      ],
      answer: 3,
      explanation:
        'In the worst case both frontiers can still visit the whole graph, so the bound is the same O((V + E) log V) as Dijkstra. The win is practical, not asymptotic: on a road network each search only explores a ball around its own endpoint, so the explored area (and the constant factor) shrinks dramatically — in the demo from 8 settled nodes to 5.',
    },
    {
      question: 'Which of these stopping rules for bidirectional Dijkstra is WRONG?',
      options: [
        'Stop when minF + minB >= mu, where mu is the best path length seen so far',
        'Stop as soon as the two frontiers first touch — the first meeting point is on the shortest path',
        'Keep going while minF + minB < mu, because a shorter undiscovered path may still exist',
        'Stop when either priority queue is empty',
      ],
      answer: 1,
      explanation:
        'The first touch is not the answer: the frontiers can meet on an edge that is not part of any shortest path, and a shorter path through a different edge may still be undiscovered. The correct rule is the bound — stop only when minF + minB >= mu, which proves nothing undiscovered can beat mu. In the demo the mu improves 13 → 11 → 9 → 8 → 7 before the bound finally stops the search.',
    },
  ],
  'Contraction Hierarchies': [
    {
      question: 'What is a shortcut in contraction hierarchies preprocessing?',
      options: [
        'An edge (u, v) with weight w(u,x) + w(x,v) added when contracting x, but only when no path without x is that short or shorter',
        'A direct edge drawn between the source and the target',
        'Any edge whose weight is smaller than the average edge weight',
        'A cached result from a previous query between the same two nodes',
      ],
      answer: 0,
      explanation:
        'Contracting x removes it from the graph, so every shortest path that went through x must be preserved another way. For each pair (u, v) of x’s neighbours, if the best u–v path avoiding x is longer than w(u,x) + w(x,v), a shortcut edge (u, v) with that weight is added. In the demo, contracting 2 adds shortcut (0, 1, 3) because 0–2–1 costs 3 and the direct edge costs 4.',
    },
    {
      question: 'Why does the contraction hierarchies query only follow upward edges (to higher-ranked nodes)?',
      options: [
        'Upward edges are always shorter than downward edges',
        'The rank order is the order nodes were added to the graph',
        'Every shortest path in the augmented graph goes up in rank to a peak and then down, so searching upward from both ends meets at the peak',
        'Downward edges are deleted during preprocessing',
      ],
      answer: 2,
      explanation:
        'Shortcuts are only ever added between neighbours of a contracted node, and the contracted node has the lowest rank of the three — so a shortcut always climbs in rank from its lower endpoint. Any shortest path therefore rises in rank to a highest node (the peak) and then falls. Two upward searches, one from each end, meet at that peak, which is why the demo query settles only 3 nodes.',
    },
    {
      question: 'In the demo, contracting node 2 rewrites edge 0–1 from weight 4 to weight 3. Why?',
      options: [
        'The witness search found a shorter detour 0–1–3–4–5',
        'Contracting 2 adds shortcut (0, 1, 3) because the path 0–2–1 costs 2 + 1 = 3, beating the direct edge weight 4 — and the shortcut replaces the edge in the current graph',
        'Node 2 is the source, so its incident edges get cheaper',
        'The edge weight is halved every time a node is contracted',
      ],
      answer: 1,
      explanation:
        'When 2 is contracted, the pair (0, 1) is examined: via 2 costs w(0,2) + w(2,1) = 2 + 1 = 3, while the best 0–1 path without 2 is the direct edge at 4. Since 3 < 4, the shortcut (0, 1, 3) is added and replaces the old weight. The other two demo shortcuts are (0, 3, 8) via node 1 and (3, 5, 5) via node 4.',
    },
    {
      question: 'What does the contraction order control in contraction hierarchies?',
      options: [
        'Only the order the nodes are drawn on screen',
        'Which node is the source and which is the target',
        'Nothing — any order gives the same shortcuts and the same query time',
        'How many shortcuts are added and how fast queries run: a good order keeps the graph sparse, a bad order floods it with shortcuts',
      ],
      answer: 3,
      explanation:
        'The order decides, for each node, how many neighbour pairs must be shortcut when it is contracted. A node with many neighbours in a dense area creates many shortcuts; a good order (typically by edge difference or degree) contracts low-impact nodes first and keeps the augmented graph sparse. The demo order [2, 1, 4, 0, 3, 5] adds only 3 shortcuts to a 9-edge graph.',
    },
    {
      question: 'In the demo query, the meeting node is 5 and the unpacked path is 0 → 2 → 1 → 3 → 4 → 5. How is that path recovered?',
      options: [
        'The query runs a second plain Dijkstra from the source to the target',
        'The meeting node’s parent chains are followed back to the source and the target, and every shortcut on those chains is expanded into the real roads it stands for',
        'The shortcuts are removed and the original edges are re-read from the input',
        'The path is the contraction order with the source and target added',
      ],
      answer: 1,
      explanation:
        'Each settled node remembers its parent and, for shortcut edges, which node the shortcut goes via. Walking the forward parent chain from the meeting node (5) back to the source and the backward chain back to the target gives a chain of edges, some of which are shortcuts — shortcut (0, 3, 8) via 1 expands to 0–2–1–3, and (3, 5, 5) via 4 expands to 3–4–5, giving the real path 0 → 2 → 1 → 3 → 4 → 5 of length 13.',
    },
  ],
  "Yen's K-Shortest Paths": [
    {
      question: 'In the demo, the first path is 13 via 0 → 2 → 1 → 3 → 4 → 5. Why is the second path 14 via 0 → 1 → 3 → 4 → 5, and not the tied 14 via 0 → 2 → 1 → 3 → 5?',
      options: [
        'The candidate pool is ordered by length first, then by the lexicographically smallest node sequence — [0, 1, …] beats [0, 2, …]',
        'The spur search never generates 0 → 2 → 1 → 3 → 5, so it is not in the pool',
        'Paths that reuse the first path’s meeting edge are discarded',
        'Yen’s algorithm always prefers paths that start with the smallest-weight edge',
      ],
      answer: 0,
      explanation:
        'Both candidates cost 14, so the tie is broken by the node sequence: [0, 1, 3, 4, 5] is lexicographically smaller than [0, 2, 1, 3, 5]. The loser is not discarded — it stays in the pool and becomes path 3 in the next round, which is exactly why Yen’s algorithm keeps losing candidates.',
    },
    {
      question: 'When Yen’s algorithm tries spur node i on path A[k-1], what is banned before the spur Dijkstra runs?',
      options: [
        'The whole path A[k-1] — every node and edge on it',
        'The root nodes except the spur node, and, for every earlier path sharing the root prefix, the edge from the spur node to that path’s next node',
        'Only the spur node itself, so the search is forced to leave by a different edge',
        'Every edge incident to the spur node, so the spur path must start from scratch',
      ],
      answer: 1,
      explanation:
        'The root path up to the spur node is frozen (its nodes are banned, so the spur path cannot rejoin it), and for each earlier path that shares the root prefix, the edge leaving the spur node on that path is banned — that is what forces a genuinely different deviation. In the demo, spur 0 in round 3 bans both 0–2 and 0–1, so no spur path exists.',
    },
    {
      question: 'In round 2, the spur attempt at node 1 finds no spur path. Why?',
      options: [
        'Node 1 is the source of the whole graph, so Dijkstra cannot start there',
        'Node 1’s only neighbours are 0 and 2 (both root nodes, banned) and 3 — and edge 1–3 is banned because the first path uses it after the shared root 0 → 2 → 1',
        'The spur Dijkstra ran out of its step budget at node 1',
        'Node 1 was already contracted during preprocessing',
      ],
      answer: 1,
      explanation:
        'With root 0 → 2 → 1, the banned nodes are {0, 2} and the banned edge is (1, 3), taken from the first path’s prefix. Node 1’s neighbours are exactly 0, 2 and 3, so the spur Dijkstra from 1 has nowhere to go. The attempt is skipped and the round continues with the next spur node — a dead spur is normal, not an error.',
    },
    {
      question: 'Why do losing candidates stay in the pool B across rounds instead of being discarded?',
      options: [
        'They are kept only for the trace export; the algorithm never reads them again',
        'A candidate that loses in round k can win in round k+1 — the demo’s path 3 (14 via 0 → 2 → 1 → 3 → 5) was generated in round 2 and chosen in round 3',
        'Yen’s algorithm re-runs every spur search each round, so the pool is just a cache',
        'They are needed to prove the first path is the shortest',
      ],
      answer: 1,
      explanation:
        'Each round adds new candidates to B and takes the minimum, so a candidate generated in an earlier round competes again. The demo’s third path was generated as a round-2 candidate (spur 3, 14 via 0 → 2 → 1 → 3 → 5), lost to 14 via 0 → 1 → 3 → 4 → 5 on the tie-break, and then won round 3 against the new candidates 18 and 15.',
    },
    {
      question: 'What does Yen’s algorithm cost, and what happens when K is larger than the number of distinct simple paths?',
      options: [
        'O(K log V) — one heap per path; it returns K paths by allowing repeated nodes',
        'O(K·V·(E log V)) — up to V spur Dijkstras per path; when the candidate pool empties it stops early and returns fewer than K paths',
        'O(E log V) — the same as one Dijkstra, because spur searches reuse the first run’s distances',
        'O(K²·V) — it compares every pair of paths; it always returns exactly K paths, padding with duplicates',
      ],
      answer: 1,
      explanation:
        'Each of the K−1 rounds tries up to V spur nodes and runs a Dijkstra from each, so the cost is O(K·V·(E log V)). The demo runs 9 spur Dijkstras for K=3. If the graph has fewer than K distinct simple paths, the candidate pool B empties and the algorithm stops — it returns the paths it found rather than inventing duplicates.',
    },
  ],
  'Traffic-Aware Routing': [
    {
      question: 'At 8:00 the route is 0 → 1 → 2 → 4 → 5 (length 9) instead of the plain shortest path 0 → 1 → 2 → 3 → 4 → 5. Why?',
      options: [
        'The 2–4 edge is closed at rush hour, so the search must detour',
        'At rush hour the 2–3 edge costs 5 (base 1 × 5), so the route through 3 costs 3 + 1 + 5 + 2 + 1 = 12, while 0 → 1 → 2 → 4 → 5 costs 3 + 1 + 4 + 1 = 9',
        'Traffic-aware Dijkstra settles nodes in a different order and misses the 2–3 edge',
        'The 10:00 run already used the 2–3 edge, so it is unavailable at 8:00',
      ],
      answer: 1,
      explanation:
        'Rush hour multiplies each edge by its factor: 0–1 becomes 3, 0–2 becomes 6, 1–3 becomes 15 and 2–3 becomes 5. The road that looks cheapest on the base map (2–3, weight 1) is the jammed one, so the plain shortest path costs 12 at 8:00 and the detour through 4 costs 9. At 10:00 the factors are all 1 and the plain path wins at 7.',
    },
    {
      question: 'What is the snapshot model, and when does it break down?',
      options: [
        'Weights are recomputed at every node from the arrival time; it breaks when two edges have the same factor',
        'Each edge’s weight is fixed for the whole trip from the departure hour (rush factor if 7 ≤ hour ≤ 9, else 1) — it breaks on long trips where traffic changes mid-trip, which needs time-dependent Dijkstra with FIFO waiting',
        'The route is computed once per hour and cached; it breaks when the graph has more than 12 edges',
        'Weights are sampled live from a traffic feed during the search; it breaks when the feed is down',
      ],
      answer: 1,
      explanation:
        'Fixing the weights per run keeps Dijkstra exact — a static-weight shortest path is well defined. The approximation is that traffic is frozen at departure: on a 3-hour drive the jam that forms at 8:30 is invisible to an 8:00 departure. Real routers use time-dependent edge weights (travel time as a function of departure time) with the FIFO property, so waiting never helps.',
    },
    {
      question: 'Why does the visualizer show the EFFECTIVE weight on each edge (3 on 0–1 at 8:00) instead of the base weight (2)?',
      options: [
        'The base weights are hidden from the backend and cannot be displayed',
        'Dijkstra runs on effective weights, so showing base weights would make the settled order look wrong — 2–3 is labelled 1 on the base map but costs 5 at rush hour and is avoided',
        'Effective weights are always smaller, so the labels fit better',
        'The base weights change every step, while the effective weights are constant',
      ],
      answer: 1,
      explanation:
        'The trace is a Dijkstra run on the effective-weight graph: node 2 settles at 4 (3 + 1) and node 3 at 9 (4 + 5), which only makes sense if the edges read 3, 1 and 5. Showing base weights would leave the learner wondering why a weight-1 edge was skipped. The rush factor (×1.5, ×5) is shown next to the effective weight when it differs from ×1.',
    },
    {
      question: 'The rush factors are [1.5, 1.5, 1, 3, 5, 1, 1, 1, 1, 1, 1], parallel to the edge list. Which edges do the 3 and the 5 apply to, and what are their effective weights at 8:00?',
      options: [
        '3 applies to 1–2 (effective 3) and 5 applies to 3–4 (effective 10)',
        '3 applies to 1–3 (base 5, effective 15) and 5 applies to 2–3 (base 1, effective 5)',
        '3 applies to 0–1 (effective 6) and 5 applies to 0–2 (effective 20)',
        '3 and 5 are the departure hours, not edge factors',
      ],
      answer: 1,
      explanation:
        'The factors line up with the edge list in order: 0–1 ×1.5, 0–2 ×1.5, 1–2 ×1, 1–3 ×3, 2–3 ×5, the rest ×1. So 1–3 costs 5 × 3 = 15 and 2–3 costs 1 × 5 = 5 at rush hour — the two slow roads that push the 8:00 route around them. The values travel over the wire as integers in tenths (15 = ×1.5) because the request field is a List<Integer>.',
    },
    {
      question: 'At 10:00 the route is 0 → 1 → 2 → 3 → 4 → 5 with length 7. Why does the factor list not matter at 10:00?',
      options: [
        'The factors are only applied on the first run of the day',
        'Rush hour is 7:00–9:00, so at 10:00 every factor is 1 and the run is plain Dijkstra on the base weights',
        'The 10:00 run reuses the 8:00 distances, which already include the factors',
        'At 10:00 the graph has no traffic, so Dijkstra is skipped and the cached route is returned',
      ],
      answer: 1,
      explanation:
        'The snapshot model looks the hour up once: 7 ≤ hour ≤ 9 means rush factors, anything else means factor 1 on every edge. At 10:00 the effective weights equal the base weights, so the run settles 0, 1, 2, 3, 6, 7, 4, 5 and returns the plain shortest path 0 → 1 → 2 → 3 → 4 → 5, length 7 — the same route plain Dijkstra finds.',
    },
  ],
  TSP: [
    {
      question: 'Why does nearest neighbour produce the tour A → B → F → C → E → D (312.6), which jumps across the map?',
      options: [
        'It picks a random unvisited stop at each step',
        'It is greedy with no lookahead: from B the closest unvisited stop is F (42.4), and from F the three-way tie at 42.4 (C, D, E) breaks alphabetically to C — each step is locally cheapest and globally tangled',
        'It always visits stops in alphabetical order',
        'It minimises the longest single leg, not the total length',
      ],
      answer: 1,
      explanation:
        'Nearest neighbour only ever asks "what is closest right now". From A, B and C tie at 31.6 and B wins alphabetically; from B, F at 42.4 beats C and D at 60; from F, C, D and E are all 42.4 away and C wins the alphabetical tie-break. The result crosses the map twice, and the closing edge D → A alone costs 76.2 — more than any other single leg.',
    },
    {
      question: 'The first 2-opt swap (i=2, j=5) reverses F–C–E–D into D–E–C–F and improves the tour from 312.6 to 294.0. Which edges does it remove and add?',
      options: [
        'It removes (B, F) and (D, A) and adds (B, D) and (F, A) — 118.6 of removed length against 100.0 added, a saving of 18.6',
        'It removes (F, C) and (E, D) and adds (F, D) and (C, E)',
        'It removes the two longest edges (D, A) and (C, E) and adds the two shortest',
        'It swaps the positions of F and D without touching any other edge',
      ],
      answer: 0,
      explanation:
        'Reversing tour[2..5] cuts the two edges at the segment’s ends — (B, F) at 42.4 and (D, A) at 76.2 — and reconnects them crossed: (B, D) at 60 and (F, A) at 40. Removed length 118.6 minus added length 100.0 is a saving of 18.6, taking the tour from 312.6 to 294.0. The reversal is what untangles the crossing: the old tour crossed itself, the new one does not.',
    },
    {
      question: 'The second swap (i=4, j=5) reverses just [C, F] and improves 294.0 to 268.1. How can reversing two adjacent stops help that much?',
      options: [
        'It cannot — the 268.1 comes from a different swap; the (i=4, j=5) swap is a no-op',
        'Swapping adjacent stops C and F removes (E, C) at 60 and (F, A) at 40 and adds (E, F) at 42.4 and (C, A) at 31.6 — a saving of 26.0, because F sits far better between E and A than C does',
        'It changes the depot, which resets all the distances',
        'Adjacent swaps are free, so the improvement is counted twice',
      ],
      answer: 1,
      explanation:
        'A 2-opt swap of adjacent stops is just swapping their order, but the edges change: (E, C) 60 and (F, A) 40 come out, (E, F) 42.4 and (C, A) 31.6 go in — 100.0 removed against 74.0 added, saving 26.0. The tour becomes A → B → D → E → F → C at 268.1. A full pass after that finds no improving swap, so the tour is 2-optimal.',
    },
    {
      question: 'The final tour A → B → D → E → F → C (268.1) equals the brute-force optimum over all 120 tours. Does 2-opt guarantee the optimum?',
      options: [
        'Yes — 2-opt always finds the global optimum, which is why the demo checks all 120 tours',
        'No — 2-opt only guarantees a 2-optimal tour (no single segment reversal improves it). It happened to reach the optimum here; a better tour can hide behind two simultaneous reversals, which is 3-opt territory',
        'Yes, but only when the points are in general position with no three collinear',
        'No — 2-opt guarantees the optimum only for tours that start with nearest neighbour',
      ],
      answer: 1,
      explanation:
        '2-opt stops at a local optimum of the reversal neighbourhood: no ONE reversal helps. The global optimum may need two reversals at once, which 2-opt can never make in a single move. The demo happens to land on the optimum (verified by checking all 5! = 120 orderings of the non-depot stops), but that is luck of this point set, not a guarantee — the design pins it so the learner sees both the win and the limit.',
    },
    {
      question: 'One full 2-opt pass examines every (i, j) pair with 1 ≤ i < j ≤ n−1. How many pairs is that for the demo (n=6), and what does each pair cost to evaluate?',
      options: [
        '15 pairs; O(1) each with the length delta (two edges out, two in) — the pass is O(n²), and the whole improvement loop repeats passes until one finds nothing',
        '36 pairs; O(n) each, because the whole tour must be re-walked to measure it',
        '6 pairs; one per stop, each O(1)',
        '120 pairs — one per possible tour, which is why the demo brute-forces the optimum instead',
      ],
      answer: 0,
      explanation:
        'For n=6 there are 15 pairs (i, j). Each reversal’s effect is a constant-time delta — remove (tour[i−1], tour[i]) and (tour[j], tour[j+1]), add (tour[i−1], tour[j]) and (tour[i], tour[j+1]) — so one pass is O(n²) and the loop repeats passes until a full pass finds no improvement. The 120 is the number of complete tours (5!), which is what brute force checks, not what 2-opt examines.',
    },
  ],
  Geohash: [
    {
      question: 'How are the bits interleaved when encoding a geohash?',
      options: [
        'All latitude bits first, then all longitude bits',
        'Even bits (0, 2, 4, …) bisect the longitude range, odd bits bisect the latitude range',
        'Even bits bisect latitude, odd bits bisect longitude',
        'Bits alternate between the two ranges at random, seeded by the point',
      ],
      answer: 1,
      explanation:
        'The encoder alternates, longitude first: bit 0 halves [-180, 180], bit 1 halves [-90, 90], bit 2 halves longitude again, and so on. The demo point (33.236, -96.786) starts with bits [0, 1, 0, 0, 1, 1] — longitude first, then latitude — and 30 bits make the 6-character hash 9vgjjd.',
    },
    {
      question: 'What does the demo hash 9vgjjd describe?',
      options: [
        'A precision-6 cell (30 bits) around Prosper, TX (33.236, -96.786), spanning lat [33.2336, 33.2391] and lon [-96.7896, -96.7786]',
        'The exact coordinates of Prosper, TX, to 6 decimal places',
        'A 6-bit hash of the string "Prosper"',
        'The shortest path from Dallas to Prosper',
      ],
      answer: 0,
      explanation:
        'Precision 6 means 6 base32 characters × 5 bits = 30 bisections, which narrow the world down to a cell about 1.0 km × 0.6 km at that latitude. The cell contains the point but the hash does not store the point itself — many nearby points share the same hash, which is exactly what makes it an index.',
    },
    {
      question: 'Why do nearby places share a geohash prefix?',
      options: [
        'Because the hash is a checksum of the place name',
        'Because places are sorted by name before hashing',
        'Because each character fixes 5 more bisections: points that survive the same sequence of halvings land in the same cell, so their hashes agree up to the character where their cells split',
        'Because the encoder rounds both coordinates to the same grid',
      ],
      answer: 2,
      explanation:
        'A geohash is a record of the bisections the point survived. Two points in the same cell at precision 6 went through the same 30 halvings, so their hashes are identical; points in neighbouring cells diverge at the first bit where their ranges split. That is why "places near me" can be answered by looking up hashes with a shared prefix instead of scanning every place.',
    },
    {
      question: 'What is the classic edge-case failure of geohash neighbours?',
      options: [
        'Two points on opposite sides of the equator always share a hash',
        'The hash gets longer as you move away from the equator',
        'Two points a metre apart can sit in different cells with completely different hashes — so neighbours must be computed by re-encoding adjacent cell centres, not guessed from the string',
        'Hashes are not unique: two different cells can have the same hash',
      ],
      answer: 3,
      explanation:
        'A cell boundary is arbitrary: two cafés a metre apart on either side of one share only a short prefix, or none at all, even though they are neighbours. Any "nearby" query that only checks the same-prefix cell misses them. The fix is to compute all 8 neighbours by re-encoding the adjacent cell centres — which is what the backend and the visualizer both do — and to query those cells too.',
    },
    {
      question: 'How many bits does a precision-6 geohash have, and roughly how big is its cell at the demo latitude?',
      options: [
        '6 bits; about 100 km × 100 km',
        '30 bits; about 1.0 km × 0.6 km at latitude 33.2°',
        '36 bits; about 100 m × 100 m',
        '12 bits; about 10 km × 10 km',
      ],
      answer: 1,
      explanation:
        'Each base32 character is 5 bits, so precision 6 is 30 bits: 15 longitude bisections narrow 360° to about 0.011° (~1.0 km at latitude 33°) and 15 latitude bisections narrow 180° to about 0.0055° (~0.6 km). One more character (precision 7) would shrink the cell by a factor of 32.',
    },
  ],
  'Google Maps': [
    {
      question: 'Why can’t Google Maps run plain Dijkstra on the whole road graph for every route query?',
      options: [
        'The road graph has hundreds of millions of edges, so even O((V + E) log V) per query is far too slow at Maps scale — most of the work has to move to preprocessing',
        'Dijkstra does not work on directed graphs',
        'Road graphs have negative weights, which Dijkstra cannot handle',
        'Dijkstra cannot find routes longer than one city',
      ],
      answer: 0,
      explanation:
        'A continental road network has on the order of 10^8 edges. Running Dijkstra from scratch per query would visit millions of nodes and take seconds per request — at Maps’ query volume that is impossible. The fix is preprocessing (contraction hierarchies and similar): pay once offline so each query touches only a few thousand nodes.',
    },
    {
      question: 'What does contraction hierarchies preprocessing buy Google Maps?',
      options: [
        'It deletes residential streets from the map',
        'It compresses the map tiles so they download faster',
        'It moves most routing work offline: contracting the graph once, so a live query only climbs the hierarchy and touches a handful of junctions instead of the whole network',
        'It replaces Dijkstra with A* entirely',
      ],
      answer: 2,
      explanation:
        'Preprocessing contracts nodes in rank order and adds shortcuts that preserve shortest paths. At query time the search only follows upward edges, so it climbs from the source and the target to a high-ranked peak and meets there — the demo query settles 3 nodes instead of Dijkstra’s 6, and on a real road network the gap is millions of nodes versus thousands.',
    },
    {
      question: 'How does Maps answer "restaurants near me" without scanning every restaurant on Earth?',
      options: [
        'It keeps all restaurants in memory on every phone',
        'It uses a spatial index — geohash or S2 cells: places are bucketed by cell, so the query is a prefix or range lookup over the cells around the user, plus the neighbouring cells',
        'It asks the user to type the restaurant name first',
        'It only searches within the currently visible map tiles',
      ],
      answer: 1,
      explanation:
        'Places are indexed by the cell they fall in (a geohash string or an S2 cell id). A "near me" query looks up the user’s cell and its neighbours — a handful of index lookups — instead of computing the distance to every place. The geohash edge case matters here: a place just across a cell boundary has a different prefix, which is why the neighbour cells are always queried too.',
    },
    {
      question: 'What are map tiles, and why are they indexed with a quadtree?',
      options: [
        'Tiles are satellite photos; the quadtree compresses them',
        'Tiles are the smallest routable road segments',
        'The world is pre-rendered into 256×256-pixel tiles per zoom level, indexed by a quadtree, so the client fetches only the few tiles in view instead of one giant image',
        'Tiles are the cached results of previous route queries',
      ],
      answer: 3,
      explanation:
        'At each zoom level the world is cut into a grid of 256×256 tiles (zoom 0 is one tile, zoom 1 is four, and so on). A quadtree maps a viewport to exactly the tiles it covers, so panning or zooming fetches a small set of pre-rendered images from a CDN. Tiles are static and cacheable; routing and search run on the separate graph and index underneath.',
    },
    {
      question: 'How does Maps estimate an ETA that accounts for traffic?',
      options: [
        'It divides the route distance by the speed limit',
        'It adds a fixed 10 minutes for rush hour',
        'It uses time-dependent edge weights built from live and historical speeds, so the route and the ETA are computed on a graph whose travel times change with the departure time',
        'It asks the driver how fast they plan to go',
      ],
      answer: 2,
      explanation:
        'Each road segment carries a travel-time profile that varies by time of day, built from historical speeds and live probe data. Routing runs on that time-dependent graph — a segment that takes 2 minutes at noon can take 9 at 5 pm — and the ETA sums the time-dependent weights along the chosen route, re-running the search as live conditions change.',
    },
  ],
  Quadtree: [
    {
      question: 'In the demo, points A(10,10) B(20,80) C(70,20) D(80,80) E(55,55) F(60,60) are inserted with capacity 2. Which inserts split a node?',
      options: [
        'A and B — the first two inserts always split the root',
        'C splits the root and F splits the north-east node; the other four inserts just store',
        'D and E — the two points in the north-east quadrant',
        'Only F — the root never splits because capacity 2 holds six points',
      ],
      answer: 1,
      explanation:
        'A and B fit in the root (2 points = capacity). C is the third point, so the root splits into NW=[B], NE=[], SW=[A], SE=[C]. D and E store in the north-east node (2 points), and F is its third point, so that node splits into NW=[], NE=[D], SW=[E,F], SE=[].',
    },
    {
      question: 'How does a quadtree answer a region query without scanning every point?',
      options: [
        'It sorts all points by x and binary-searches the range',
        'It visits only nodes whose bounds overlap the query rectangle and prunes the rest — a node that misses the rectangle can never contain a matching point',
        'It checks the root only, because every point is stored in the root',
        'It hashes the rectangle and looks up the answer in a table',
      ],
      answer: 1,
      explanation:
        'The query walks the tree and, at each node, tests whether the node’s bounds overlap the rectangle. A miss prunes the whole subtree beneath it. The demo query (50,50)–(100,100) visits 9 nodes (6 visits, 3 prunes) out of the whole tree and returns E, F and D.',
    },
    {
      question: 'Point (50, 60) is inserted into a node spanning (0,0)–(100,100). Which quadrant does it go to?',
      options: [
        'NW — x is on the left half',
        'NE — x is on the boundary, and a point on the x-boundary goes to the east side',
        'SW — y is below the midpoint',
        'It is stored in both NE and NW, because boundary points are duplicated',
      ],
      answer: 1,
      explanation:
        'The quadrant rule is x < mx → west, x >= mx → east; y >= my → north, y < my → south. At x = 50 = mx the point goes east, and y = 60 >= 50 goes north, so it is NE. The same rule sends a point on the y-boundary north. Boundary points are never duplicated.',
    },
    {
      question: 'Why does a map tile system use a quadtree instead of a flat list of tiles?',
      options: [
        'A quadtree compresses the tile images',
        'Tiles are the smallest routable road segments',
        'The world is pre-rendered into 256×256-pixel tiles per zoom level, indexed by a quadtree, so the client fetches only the few tiles in view instead of one giant image',
        'Tiles are the cached results of previous route queries',
      ],
      answer: 1,
      explanation:
        'At each zoom level the world is cut into a grid of 256×256 tiles (zoom 0 is one tile, zoom 1 is four, and so on). A quadtree maps a viewport to exactly the tiles it covers, so panning or zooming fetches a small set of pre-rendered images from a CDN. Tiles are static and cacheable; routing and search run on the separate graph and index underneath.',
    },
    {
      question: 'What happens to query time if the capacity is set very high — say 10,000 points per leaf?',
      options: [
        'Queries get faster, because fewer splits mean a shallower tree',
        'The tree degenerates into one flat list: every query scans all the points in the root leaf, so the index stops helping',
        'Inserts get slower but queries stay logarithmic',
        'Nothing changes — capacity only affects memory, not time',
      ],
      answer: 1,
      explanation:
        'Capacity is the trade-off knob. Too low and the tree is deep with many empty nodes; too high and each leaf is a long linear scan, so a query that lands in the root leaf checks every point. Capacity 2 in the demo makes the splits visible; real maps pick a capacity that balances tree depth against per-leaf scan cost.',
    },
  ],
  'K-d Tree': [
    {
      question: 'How is the demo k-d tree built from (2,3) (5,4) (9,6) (4,7) (8,1) (7,2)?',
      options: [
        'Insert the points in order, splitting each leaf on the median of its own points',
        'Sort all points by x, take the lower median (5,4) as the root, then recurse left and right alternating the axis — y at depth 1, x at depth 2',
        'Sort by distance from the origin and take the closest point as the root',
        'Pick the point with the median x as the root and split both children on x again',
      ],
      answer: 1,
      explanation:
        'The build sorts by the current axis and takes the lower median: x-sorted [2,3,4,5,7,8,9] (by x, ties by y) has lower median (5,4) as the root. The left half builds on y with root (2,3) and right child (4,7); the right half builds on y with root (7,2), left (8,1), right (9,6). The axis alternates x, y, x, … by depth.',
    },
    {
      question: 'In the demo, query (9,2) visits (5,4), (7,2), (9,6), (8,1) — and never visits (2,3) or (4,7). Why?',
      options: [
        'The left subtree is empty',
        'After (8,1) becomes the best at distance 1.414, the unwind reaches the root and |9 − 5| = 4 ≥ 1.414, so the whole left subtree is pruned without being visited',
        'The search only ever visits the right side of the tree',
        '(2,3) and (4,7) were deleted when the tree was built',
      ],
      answer: 1,
      explanation:
        'The unwind checks, at each node, whether the far side could contain a closer point: it can only if the distance from the query to the splitting plane is less than the best distance so far. At the root the plane is x = 5 and the query is 4 away, while the best is 1.414 — so the entire left subtree (2,3) and (4,7) is pruned in one test.',
    },
    {
      question: 'What does the best distance do to the search as it runs?',
      options: [
        'Nothing — the search visits every node regardless',
        'It only gets worse, so pruning never happens',
        'It only ever shrinks, and a smaller best distance makes the prune test stricter, so later branches are pruned more aggressively',
        'It resets to infinity at every level of the tree',
      ],
      answer: 2,
      explanation:
        'Best is a running minimum: each visit can only lower it (or leave it). The prune test is |q[axis] − node.point[axis]| >= best — a smaller best makes the test easier to pass, so the search prunes more as it finds closer points. That is why the first, greedy descent matters: it finds a good best early.',
    },
    {
      question: 'Why does the k-d tree alternate the split axis by depth instead of always splitting on x?',
      options: [
        'To keep the code simple',
        'Alternating axes partitions the plane in both directions, so the search can prune on x at one level and on y at the next; splitting on x alone would leave long thin strips that prune poorly',
        'The median is only defined for alternating axes',
        'It makes the tree perfectly balanced regardless of the data',
      ],
      answer: 1,
      explanation:
        'A split on x only narrows the x-range; the y-range stays the full plane, so the distance-to-plane test on y never prunes anything. Alternating axes shrinks both dimensions as the search descends, so both the x-test and the y-test can cut whole subtrees. The demo prunes on an x-plane at the root; a query near (3,6) would prune on y-planes instead.',
    },
    {
      question: 'What is the worst case for a k-d tree nearest-neighbour search, and when does it happen?',
      options: [
        'O(log n) always — the tree is balanced by construction',
        'O(n): when the points are arranged so the prune test almost never fires — e.g. points on a circle around the query, all at nearly the same distance, so the search visits nearly every node',
        'O(n²): the search revisits nodes on the way back up',
        'There is no worst case — pruning is guaranteed by the median split',
      ],
      answer: 1,
      explanation:
        'Average search is O(log n) when the data spreads out and pruning fires. But if many points are at nearly the best distance, the plane-distance test |q[axis] − point[axis]| < best stays true almost everywhere and the search degrades to visiting nearly all n nodes. The median split guarantees balance, not pruning — the two are different properties.',
    },
  ],
  'R-Tree': [
    {
      question: 'In the demo (M=4, m=2), inserting R5 splits the root. Which pair seeds the two new groups?',
      options: [
        'R1 and R2 — the first two rectangles inserted',
        'R4 and R1 — the pair with the greatest normalized separation (0.69 in x, versus 0.67 in y), so R4 starts one group and R1 the other',
        'R5 and R4 — the two most recently inserted rectangles',
        'R3 and R5 — the pair with the largest combined area',
      ],
      answer: 1,
      explanation:
        'The Guttman linear split picks seeds by normalized separation per dimension: (max low − min high) / width. In x that is (65 − 20) / 65 = 0.69 (R4 has the highest low-x, R1 the lowest high-x); in y it is 0.67. So x wins, R4 and R1 seed the groups, and the rest distribute by least enlargement into [R4,R3] and [R1,R2,R5].',
    },
    {
      question: 'After a group is seeded, where does each remaining rectangle go?',
      options: [
        'It is assigned at random to keep the groups balanced',
        'To the group whose MBR needs the least enlargement to include it — ties break by smaller area, then fewer entries, then the first group; and if a group would drop below m entries it gets the rest',
        'Always to the first group, until it is full',
        'To the group whose seed it overlaps the most',
      ],
      answer: 1,
      explanation:
        'Each remaining entry goes to the group needing the least enlargement of its MBR. The tie-break chain is smaller area, then fewer entries, then group 1. The force-fill rule protects the minimum fill m: if giving an entry to the other group would leave this group below m, this group takes it (and the rest, if needed).',
    },
    {
      question: 'The sim caught a real bug: the (55,55,80,80) query returned [] until adjust-tree was added. What was wrong?',
      options: [
        'The query rectangle was parsed backwards',
        'After R6 was inserted, the leaf MBR grew to (60,10,75,70) but the copy stored in its parent was still (60,10,75,25), so the query never descended into that leaf — ancestor MBRs must be refreshed after every insert',
        'R6 was inserted into the wrong leaf',
        'The split groups were swapped',
      ],
      answer: 1,
      explanation:
        'An internal node stores a copy of each child’s MBR. Inserting R6 (60,60,70,70) into the leaf (60,10,75,25) grows that leaf’s MBR to (60,10,75,70) — but the parent’s stored copy does not change by itself. Until adjust-tree refreshes it, the query tests the stale (60,10,75,25) against (55,55,80,80), finds no overlap, and never descends. Stale MBRs silently hide data.',
    },
    {
      question: 'Why does the demo query (12,12,30,30) visit only 2 nodes instead of scanning all 6 rectangles?',
      options: [
        'It gets lucky — the answer happens to be near the root',
        'The root MBR overlaps the query, so it descends; only the child leaf (10,10,25,70) overlaps, so the other leaf (60,10,75,70) is never visited — the MBR test prunes whole subtrees in one comparison',
        'The tree stores the rectangles sorted by x, so it binary-searches',
        'It checks the root only and the leaf entries are precomputed',
      ],
      answer: 1,
      explanation:
        'The query recurses only into children whose MBR overlaps the query rect. The root (10,10,75,70) overlaps, so it is visited; its child (60,10,75,70) does not overlap (12,12,30,30), so that whole subtree is skipped; the child (10,10,25,70) does overlap, so it is visited and R1, R2 are collected. Two node visits instead of six rectangle checks — and the gap grows with the data.',
    },
    {
      question: 'What is m (the minimum fill) for, and what happens if a split ignores it?',
      options: [
        'm is the maximum entries per leaf; ignoring it makes leaves overflow',
        'm guarantees every node except the root stays at least half full, so the tree stays shallow and balanced; without it, repeated splits could leave nearly-empty nodes and the tree degenerates toward a linked list',
        'm is the number of dimensions the tree indexes',
        'm only matters for the root — other nodes can hold any number of entries',
      ],
      answer: 1,
      explanation:
        'm = max(1, M//2), so M=4 gives m=2: every group from a split gets at least 2 entries, and the force-fill rule enforces it. That keeps the tree balanced and shallow — height O(log n) — because a node can never be nearly empty. Without a minimum fill, adversarial inserts could produce a chain of 1-entry nodes, and queries would degrade to a linear scan.',
    },
  ],
  // Phase 24: computational geometry (Track A).
  'Convex Hull': [
    {
      question: 'In the demo, which two points are NOT on the hull, and why?',
      options: [
        '(4,2) and (3,3) — each is popped by a right turn when the next point arrives',
        '(2,4) and (4,6) — they are the highest points, so they are skipped',
        '(5,1) and (7,2) — they are collinear with (1,1)',
        'None — all 8 points are on the hull',
      ],
      answer: 0,
      explanation:
        '(4,2) pops when (6,5) arrives (the turn at (7,2)→(4,2)→(6,5) has cross product −9), and (3,3) pops when (4,6) arrives (cross −7). The other six points — (1,1), (5,1), (7,2), (6,5), (4,6), (2,4) — are the hull.',
    },
    {
      question: 'Graham scan sorts the points by polar angle around the lowest point. What breaks ties between points on the same ray?',
      options: [
        'Distance from the lowest point — nearer first, so the farther point pops the nearer one if they are collinear',
        'The x-coordinate, larger first',
        'The input order is kept',
        'Ties cannot happen — no two points share an angle',
      ],
      answer: 0,
      explanation:
        'The sort key is (angle, distance). With the pop rule cross <= 0, a nearer collinear point is popped by the farther one on the same ray, so the hull keeps only the extreme endpoint of each straight edge.',
    },
    {
      question: 'The scan pops the last hull point while cross(hull[-2], hull[-1], p) <= 0. What does the <= (not just <) buy?',
      options: [
        'Nothing — collinear points are never popped',
        'It also pops collinear points, so the hull keeps only the extreme endpoints of each straight edge',
        'It makes the scan faster',
        'It prevents the hull from closing',
      ],
      answer: 1,
      explanation:
        'With strict <, a collinear middle point would stay on the hull and the polygon would carry a redundant vertex on a straight edge. The <= pops it, so each hull edge runs from one extreme point to the next.',
    },
    {
      question: 'What dominates the running time of Graham scan, and what is the total?',
      options: [
        'The scan — O(n²)',
        'The sort — O(n log n) total; the scan itself is linear because each point is pushed and popped at most once',
        'The cross products — O(n³)',
        'Finding the lowest point — O(n log n)',
      ],
      answer: 1,
      explanation:
        'Sorting is O(n log n) and dominates. The scan is O(n): each point is pushed once and popped at most once, so the total number of pops across the whole scan is at most n.',
    },
    {
      question: 'After the scan, the hull is (1,1), (5,1), (7,2), (6,5), (4,6), (2,4). How many vertices does it have, and which edge closes it?',
      options: [
        '6 points; the closing edge is (2,4) → (1,1)',
        '5 points; the closing edge is (4,6) → (1,1)',
        '6 points; the hull is open — there is no closing edge',
        '8 points; every input point is a vertex',
      ],
      answer: 0,
      explanation:
        'The hull has 6 vertices. The trace closes it back to the first point, so the closing edge is (2,4) → (1,1) — the edge count equals the hull size, 6.',
    },
  ],
  'Closest Pair': [
    {
      question: 'What is the closest pair in the demo, and its distance?',
      options: [
        '(2,3)–(5,4) at 3.162',
        '(7,2)–(8,1) at 1.414',
        '(5,4)–(7,2) at 2.828',
        '(4,7)–(5,4) at 3.162',
      ],
      answer: 1,
      explanation:
        'The right half wins: (7,2)–(8,1) is √(1² + 1²) = √2 = 1.414. The left best is 3.162 and the strip pair (5,4)–(7,2) is 2.828, so neither beats it.',
    },
    {
      question: 'The left half’s best is 3.162, from two pairs that tie: (2,3)–(5,4) and (4,7)–(5,4). Which one does the algorithm keep, and why?',
      options: [
        'The second — later comparisons overwrite ties',
        'The first — a tie does not improve the best, so the first pair found stays',
        'Neither — ties are re-checked in the strip',
        'Both — the best is a list of pairs',
      ],
      answer: 1,
      explanation:
        'The best only changes on a strictly smaller distance, so the tie at 3.162 leaves the first pair, (2,3)–(5,4), in place. Either pair would be a correct left best — the algorithm just does not need to switch.',
    },
    {
      question: 'Why is the strip only |x − 6| < 1.414 wide?',
      options: [
        '1.414 is the distance between the two halves',
        'Any pair straddling the split that is closer than the best 1.414 must have both points within 1.414 of the split line — otherwise their x-distance alone exceeds the best',
        'The strip is always 2 units wide',
        '6 is the median x, and 1.414 is the split’s own distance',
      ],
      answer: 1,
      explanation:
        'The distance between two points is at least their x-distance. A cross-split pair closer than 1.414 needs |x1 − x2| < 1.414, and since the points sit on opposite sides of x=6, each must be within 1.414 of the line. Everything farther out cannot beat the best.',
    },
    {
      question: 'In the strip, (5,4) and (7,2) are 2.828 apart. Why is that pair checked at all, and what happens?',
      options: [
        'It is not checked — strip points are only compared with their own half',
        'Both are within 1.414 of the split, so they are candidates; 2.828 > 1.414, so the best stays (7,2)–(8,1)',
        'It replaces the best because 2.828 is the strip’s minimum',
        'The strip is empty — no pair is checked',
      ],
      answer: 1,
      explanation:
        '(5,4) is at x=5 and (7,2) at x=7, both within 1.414 of the split x=6, so they are the strip’s one candidate pair. Their distance √(2² + 2²) = 2.828 is worse than 1.414, so the right half’s pair stands.',
    },
    {
      question: 'What is the recurrence and total time of the divide-and-conquer closest pair?',
      options: [
        'T(n) = 2T(n/2) + O(n), so O(n log n) — the strip merge is linear because each point is compared with at most 7 neighbours',
        'T(n) = 2T(n/2) + O(n²), so O(n²)',
        'O(n) — one pass over the sorted points',
        'T(n) = T(n−1) + O(n), so O(n²)',
      ],
      answer: 0,
      explanation:
        'Two half-size recursions plus a linear strip merge: points in the strip are compared with the next few in y-order, and a packing argument bounds that to 7 neighbours per point. So the merge is O(n) and the total is O(n log n) after the initial O(n log n) sort.',
    },
  ],
  'Line Sweep': [
    {
      question: 'How many intersections do the three demo segments have, and where?',
      options: [
        '2 — (2,2) and (3.5,3.5)',
        '3 — (2,2), (2,5), (3.5,3.5)',
        '4 — (2,2), (2,4), (2,5), (3.5,3.5)',
        '1 — (3.5,3.5)',
      ],
      answer: 1,
      explanation:
        'S1×S3 cross at (2,2), S2×S3 at (2,5), and S1×S2 at (3.5,3.5). (2,4) is where S3 meets the horizontal line y=4 — but there is no fourth segment there, so it is not an intersection.',
    },
    {
      question: 'At x=2 four events happen: S3 starts, S1×S3 crosses, S2×S3 crosses, S3 ends. In what order does the sweep process them?',
      options: [
        'In segment order: S1, S2, S3',
        'In y order at x=2: start (2,0), crossing (2,2), crossing (2,5), end (2,7)',
        'Ends first, then starts, then crossings',
        'Crossings first, then starts and ends',
      ],
      answer: 1,
      explanation:
        'Events at the same x process in y order: the S3 start at y=0, the S1×S3 crossing at y=2, the S2×S3 crossing at y=5, and the S3 end at y=7. The order matters — the crossings are only found because S3 is already active when the sweep reaches them.',
    },
    {
      question: 'Why does the sweep only test neighbours in the status, never all active pairs?',
      options: [
        'It does test all pairs — the status is just a list',
        'Two segments that cross must become adjacent in the y-ordered status before they cross, so testing neighbours as the order changes finds every crossing',
        'Neighbours are the only segments that overlap in x',
        'The status holds at most 2 segments',
      ],
      answer: 1,
      explanation:
        'The status is the active segments in y-order at the sweep x. Two segments approach each other in that order and must become neighbours just before they cross — that is when the test fires. Testing all pairs would be O(n²); neighbour tests keep it at O((n + k) log n).',
    },
    {
      question: 'What is the running time of the sweep, with n segments and k intersections?',
      options: [
        'O(n²) — every pair is tested',
        'O((n + k) log n) — each event costs a status operation and there are 2n endpoint events plus k crossing events',
        'O(n log n) — crossings are free',
        'O(n + k) — no sorting is needed',
      ],
      answer: 1,
      explanation:
        'Sorting the 2n endpoints is O(n log n); each of the 2n endpoint events and k crossing events does O(log n) status work (insert, delete, neighbour lookup). Total O((n + k) log n) — and when k is small it is barely more than sorting.',
    },
    {
      question: 'After S3 ends at (2,7), which segments are still active, in y-order?',
      options: [
        'S1, S2 — S1 is below S2 at x=2',
        'S2, S1 — S2 is below S1 at x=2',
        'S3, S1, S2 — S3 never leaves the status',
        'None — the sweep is over',
      ],
      answer: 0,
      explanation:
        'S3 ends, leaving S1 and S2. At x=2, S1 is at y=2 and S2 at y=5, so the y-order is S1, S2. The sweep continues — S1 and S2 cross later at (3.5,3.5).',
    },
  ],
  'Voronoi Diagram': [
    {
      question: 'Which cell is the bounded triangle (0.5,6.5), (5,2), (9.5,6.5), and why is it bounded?',
      options: [
        'Cell A — A is the lowest site',
        'Cell D — D(5,5) sits in the middle, surrounded by A, B and C, so its bisectors close it into a triangle',
        'Cell C — C is the highest site',
        'No cell is bounded — all four touch the box',
      ],
      answer: 1,
      explanation:
        'D(5,5) is interior: its cell is cut by the bisectors against A, B and C, and the three bisectors meet pairwise to close a triangle. A, B and C are on the outside, so their cells run to the box edge.',
    },
    {
      question: 'The four cell areas are 22.44, 22.44, 34.88 and 20.25. What do they sum to, and why?',
      options: [
        '100 — the cells tile the [0,0,10,10] box exactly, so their areas sum to the box area',
        '99.99 — rounding loses a little',
        '50 — each cell is half the box',
        '200 — the cells overlap',
      ],
      answer: 0,
      explanation:
        'A Voronoi diagram partitions the plane: every point of the box belongs to exactly one cell, with no gaps and no overlaps. So the four areas add up to the box area, 10 × 10 = 100 — a useful check that the clipping is correct.',
    },
    {
      question: 'Why does every edge of a Voronoi cell lie on a perpendicular bisector?',
      options: [
        'The box edges are bisectors',
        'A cell edge is where two sites are equidistant — the set of points equidistant from two sites is their perpendicular bisector',
        'The clip keeps the bisector as a vertex',
        'Edges are drawn on bisectors by convention',
      ],
      answer: 1,
      explanation:
        'A cell boundary is where the nearest site changes — points on it are equally near to two sites. The equidistant set of two points is exactly their perpendicular bisector, so every cell edge is a piece of one.',
    },
    {
      question: 'How many clip steps does the demo trace have, and why?',
      options: [
        '4 — one per site',
        '12 — one per (site, other-site) pair: 4 sites × 3 others',
        '16 — one per cell vertex',
        '6 — one per pair of sites',
      ],
      answer: 1,
      explanation:
        'Each cell is the box clipped against every other site: A against B, C, D; B against A, C, D; and so on. That is 4 × 3 = 12 clips, one trace step each, plus the final step.',
    },
    {
      question: 'Cell A is (0,0), (5,0), (5,2), (0.5,6.5), (0,6.75). Which bisectors make the vertex (0.5,6.5)?',
      options: [
        'The A–B bisector (x=5)',
        'The A–C and A–D bisectors meet there',
        'The B–C bisector',
        'The box edge',
      ],
      answer: 1,
      explanation:
        '(0.5,6.5) satisfies x + y = 7, the A–D bisector, and x + 2y = 13.5, the A–C bisector — it is where those two bisectors cross. The A–B bisector is the vertical line x=5, which makes the (5,0) and (5,2) vertices instead.',
    },
  ],
  'Google Maps at Scale': [
    {
      question: 'At zoom 15, roughly how many tiles cover the whole world, and why does Maps pre-render them instead of drawing them live?',
      options: [
        'About 16 thousand; pre-rendering is only for old phones',
        'About 1 billion (4^15); pre-rendered tiles are static images a CDN can cache, so panning fetches a few files instead of re-rendering the planet',
        'About 256; each tile covers a whole continent',
        'Tiles are not pre-rendered — every pan re-renders from the road graph',
      ],
      answer: 1,
      explanation:
        'Zoom z has 4^z tiles, so zoom 15 is about 1.07 billion 256×256 images. Rendering them all live is impossible; pre-rendering moves the drawing offline, and the client fetches only the tiles in its viewport from a CDN. That is why panning feels instant: the work was done once, up front, and the result is cacheable.',
    },
    {
      question: 'How does Maps shard its place index so a "near me" query hits one server, not all of them?',
      options: [
        'By restaurant name, alphabetically',
        'By geohash prefix (or S2 cell): nearby places share a prefix, so they live on the same shard and the query goes to the shard owning the user’s cell',
        'By city, with one server per city',
        'Places are not sharded — every query scans all servers',
      ],
      answer: 1,
      explanation:
        'Geohash prefixes are spatially local: places that are near each other share a long prefix, so sharding on the prefix keeps neighbours on the same shard. A "near me" query routes to the shard owning the user’s cell (plus the neighbouring cells’ shards) and each shard answers from its local index — no global scan.',
    },
    {
      question: 'What does the ETA pipeline combine to produce a route time?',
      options: [
        'Distance divided by the speed limit',
        'Live probe speeds, historical speed profiles by time of day, and the route search over time-dependent edge weights',
        'The driver’s average speed last week',
        'A fixed 10-minute buffer on every route',
      ],
      answer: 1,
      explanation:
        'The ETA is not one number looked up once: the pipeline merges live speeds from phones on the road with historical profiles for that segment and time of day, builds time-dependent edge weights, and runs the route search on that graph. As live conditions change, the search re-runs and the ETA (and sometimes the route) updates.',
    },
    {
      question: 'When you search "coffee near me", how are the results ordered?',
      options: [
        'Alphabetically by name',
        'By distance, relevance and popularity combined — the closest café is not always first if a better-rated one is nearly as close',
        'By who paid the most',
        'Randomly, reshuffled on every search',
      ],
      answer: 1,
      explanation:
        'The spatial index returns candidates in the nearby cells, and a ranker scores each by a mix of distance, textual relevance to the query, and popularity (ratings, visits, hours). Distance alone would surface the nearest mediocre café; the blend is what makes the first result the one you would actually pick.',
    },
    {
      question: 'Where does Maps’ live traffic data come from?',
      options: [
        'Road sensors only, installed by the city',
        'Anonymized probe data from phones running Maps, aggregated into per-segment speeds and merged with historical profiles',
        'Drivers reporting jams by hand',
        'Satellite images of the roads, re-analysed every minute',
      ],
      answer: 1,
      explanation:
        'Phones running Maps (and Android location services) report anonymized speed samples as they move; the pipeline aggregates them into a current speed per road segment, merges that with the historical profile for the time of day, and feeds the result into routing and ETAs. Sparse segments fall back to history, which is why a quiet road still has an ETA.',
    },
  ],

  // Burrows–Wheeler Transform (Phase 28) — word 'banana':
  // 7 rotations of "banana$"; sorted order [6,5,3,1,0,4,2];
  // BWT "annb$aa" (last column of the sorted rotations).
  'BWT': [
    {
      question: 'How many rotations does "banana$" have?',
      options: ['6', '7', '8', '12'],
      answer: 1,
      explanation:
        'One rotation per starting position: 6 letters plus the sentinel $ gives 7 rotations.',
    },
    {
      question: 'What is the Burrows–Wheeler transform of "banana"?',
      options: ['"annb$aa"', '"banana$"', '"$bananaa"', '"aabnn$a"'],
      answer: 0,
      explanation:
        'Sort the rotations and read the last column: "$banana" gives a, "a$banan" gives n, "ana$ban" gives n, "anana$b" gives b, "banana$" gives $, "na$bana" gives a, "nana$ba" gives a — "annb$aa".',
    },
    {
      question: 'Which rotation sorts first?',
      options: ['"$banana"', '"a$banan"', '"banana$"', '"ana$ban"'],
      answer: 0,
      explanation:
        "The sentinel $ sorts before 'a', so the rotation starting at the sentinel, \"$banana\", leads the sorted table.",
    },
    {
      question:
        "Why is a sentinel '$' appended before building the rotations?",
      options: [
        'To mark the end of the string and give the sort a smallest character',
        'To make the word longer',
        'To separate the vowels',
        'To pad the word to a power of 2',
      ],
      answer: 0,
      explanation:
        "The sentinel marks the end of the string so the original can be recovered from the BWT, and because it sorts before every letter it pins the rotation order.",
    },
    {
      question:
        'The BWT is "annb$aa". Which rotation contributes its first character, \'a\'?',
      options: ['"$banana"', '"a$banan"', '"banana$"', '"nana$ba"'],
      answer: 0,
      explanation:
        'The first sorted rotation is "$banana", and its last character is \'a\' — that is the first character of the BWT.',
    },
  ],

  // LZ77 Compression (Phase 28) — word 'abracadabra':
  // tokens (0,0,'a'), (0,0,'b'), (0,0,'r'), (3,1,'c'),
  // (2,1,'d'), (7,4,END); 6 tokens, decodes back.
  'LZ77 Compression': [
    {
      question: "What does the token (3, 1, 'c') mean?",
      options: [
        "Copy 1 character from 3 positions back, then the literal 'c'",
        "Copy 3 characters from 1 position back, then 'c'",
        'Skip 3 characters, then read 1',
        "The character 'c' appears 3 times",
      ],
      answer: 0,
      explanation:
        "Offset 3, length 1, next 'c': at position 3 the 'a' is copied from position 0, then 'c' is written literally.",
    },
    {
      question: 'How many tokens does LZ77 emit for "abracadabra"?',
      options: ['5', '6', '7', '11'],
      answer: 1,
      explanation:
        "Six: (0,0,'a'), (0,0,'b'), (0,0,'r'), (3,1,'c'), (2,1,'d'), (7,4,END).",
    },
    {
      question: 'The last token is (7, 4, END). What does it encode?',
      options: [
        '"abra" copied from 7 positions back, with no literal after it',
        '"abra" as four literals',
        'The last 4 characters deleted',
        '"dabra" copied from 7 back',
      ],
      answer: 0,
      explanation:
        'At position 7, "abra" repeats the "abra" starting at position 0 (offset 7, length 4), and the input ends there, so there is no next character — END.',
    },
    {
      question:
        'At position 5 the longest match has length 1, and two offsets give it (2 and 5). Which offset does the token use, and why?',
      options: [
        'Offset 2 — ties go to the smallest offset',
        'Offset 5 — ties go to the largest offset',
        'Offset 2 — the nearest match is always longest',
        'Neither — length-1 matches are skipped',
      ],
      answer: 0,
      explanation:
        "Both offsets copy the same 'a'; the rule breaks ties toward the smallest offset, so the token is (2,1,'d').",
    },
    {
      question: "Decoding the tokens, what does (0, 0, 'b') produce?",
      options: [
        "The literal 'b'",
        'A copy of the previous character',
        'Nothing — it is a marker',
        'The character at offset 0',
      ],
      answer: 0,
      explanation:
        'Offset 0 and length 0 mean no copy — the next character is written literally.',
    },
  ],

  // Bitap (Shift-Or) (Phase 28) — pattern 'abc', text 'xabcy':
  // masks a=110, b=101, c=011; S per char 111, 110, 101, 011
  // (MATCH), 111; match "abc" at [1,3], ends at index 3.
  'Bitap (Shift-Or)': [
    {
      question: 'With pattern "abc", what are the masks for \'a\', \'b\', \'c\'?',
      options: [
        'a=110, b=101, c=011',
        'a=011, b=101, c=110',
        'a=001, b=010, c=100',
        'a=111, b=111, c=111',
      ],
      answer: 0,
      explanation:
        "Bit i is 0 where the character matches pattern position i (LSB = position 0): 'a' matches position 0, so 110; 'b' position 1, so 101; 'c' position 2, so 011.",
    },
    {
      question: "After reading 'a' at index 1, what is S?",
      options: ['110', '111', '101', '011'],
      answer: 0,
      explanation:
        "S was 111; shift left and OR the 'a' mask 110, giving 110.",
    },
    {
      question: 'At which index is the match found, and what is S there?',
      options: [
        'Index 3, S = 011',
        'Index 2, S = 101',
        'Index 4, S = 111',
        'Index 1, S = 110',
      ],
      answer: 0,
      explanation:
        "Reading 'c' at index 3 gives S = 011 — the top bit (bit 2) is 0, so \"abc\" ends at index 3, at [1,3].",
    },
    {
      question: 'What does S = 111 mean?',
      options: [
        'No prefix of the pattern matches ending here',
        'A match ends here',
        'The pattern is longer than the text',
        'The text is exhausted',
      ],
      answer: 0,
      explanation:
        "All bits set means no pattern prefix matches — after 'x' (index 0) and after 'y' (index 4), S is 111.",
    },
    {
      question:
        'With a pattern that fits in one machine word, what is Bitap\'s time complexity?',
      options: ['O(n)', 'O(n·m)', 'O(n log n)', 'O(n²)'],
      answer: 0,
      explanation:
        'Each text character costs one shift and one OR on a single word, so the scan is linear in the text length.',
    },
  ],

  // Rotate Matrix (Phase 28) — 4×4 demo rotates to
  // [[13,9,5,1],[14,10,6,2],[15,11,7,3],[16,12,8,4]] in
  // 4 cycles.
  'Rotate Matrix': [
    {
      question:
        'After rotating the 4×4 demo matrix 90° clockwise, what is at (0,0)?',
      options: ['13', '1', '4', '16'],
      answer: 0,
      explanation:
        'Cell (0,0) takes the value from (3,0), which is 13.',
    },
    {
      question: 'How many 4-cycles does rotating a 4×4 matrix need?',
      options: ['4', '8', '16', '2'],
      answer: 0,
      explanation:
        'The outer layer has 3 cycles and the inner layer 1 — 4 cycles total, one per group of 4 cells.',
    },
    {
      question: 'Which four cells form the first cycle?',
      options: [
        '(0,0), (0,3), (3,3), (3,0)',
        '(0,0), (0,1), (1,1), (1,0)',
        '(0,0), (3,0), (3,3), (0,3)',
        '(1,1), (1,2), (2,2), (2,1)',
      ],
      answer: 0,
      explanation:
        'The corners in rotation order: top-left → top-right → bottom-right → bottom-left.',
    },
    {
      question:
        'What is the time and space complexity of in-place rotation?',
      options: [
        'O(n²) time, O(1) space',
        'O(n) time, O(n) space',
        'O(n²) time, O(n²) space',
        'O(n log n) time, O(1) space',
      ],
      answer: 0,
      explanation:
        'Every cell moves once (n² cells) and only a temporary variable is needed.',
    },
    {
      question: 'After rotation, what is at (0,3)?',
      options: ['1', '13', '4', '16'],
      answer: 0,
      explanation:
        'Cell (0,3) takes the value from (0,0), which is 1.',
    },
  ],

  // Spiral Order (Phase 28) — 3×4 demo:
  // [1,2,3,4,8,12,11,10,9,5,6,7] in 5 boundaries
  // (top, right, bottom, left, top).
  'Spiral Order': [
    {
      question: 'What is the spiral order of the 3×4 demo matrix?',
      options: [
        '[1,2,3,4,8,12,11,10,9,5,6,7]',
        '[1,2,3,4,5,6,7,8,9,10,11,12]',
        '[1,5,9,10,11,12,8,4,3,2,6,7]',
        '[4,8,12,11,10,9,5,1,2,3,6,7]',
      ],
      answer: 0,
      explanation:
        'Top row 1,2,3,4, then the right column 8,12, then the bottom row right-to-left 11,10,9, then the left column 5, then the inner top row 6,7.',
    },
    {
      question: 'What is the 5th element of the spiral order?',
      options: ['8', '12', '5', '4'],
      answer: 0,
      explanation:
        'The top row gives 1,2,3,4; the right column starts with 8.',
    },
    {
      question: 'After the top row, which boundary is walked next?',
      options: [
        'The right column, top to bottom',
        'The bottom row, right to left',
        'The left column, bottom to top',
        'The top row again',
      ],
      answer: 0,
      explanation:
        'The walk goes top, right, bottom, left, then shrinks the edges and repeats.',
    },
    {
      question: 'How many boundaries are walked for the 3×4 matrix?',
      options: ['5', '4', '3', '12'],
      answer: 0,
      explanation:
        'Top, right, bottom, left, then the inner top row — 5 boundaries for 12 cells.',
    },
    {
      question:
        'What is the time complexity of spiral order for an m×n matrix?',
      options: ['O(m·n)', 'O(m + n)', 'O(m·n) time and O(m·n) space', 'O(n²)'],
      answer: 0,
      explanation:
        'Every cell is visited exactly once; only the four boundary edges are stored.',
    },
  ],

  // Matrix Multiplication (Phase 28) — A(2×3) × B(3×2) =
  // [[22,28],[49,64]]; C[0][0] = 1×1+2×3+3×5 = 22.
  'Matrix Multiplication': [
    {
      question: 'What is C[0][0] for the demo?',
      options: ['22', '28', '49', '64'],
      answer: 0,
      explanation:
        'C[0][0] = 1×1 + 2×3 + 3×5 = 1 + 6 + 15 = 22.',
    },
    {
      question: 'What is C[1][1] for the demo?',
      options: ['64', '49', '28', '22'],
      answer: 0,
      explanation:
        'C[1][1] = 4×2 + 5×4 + 6×6 = 8 + 20 + 36 = 64.',
    },
    {
      question: 'What are the dimensions of C = A(2×3) × B(3×2)?',
      options: ['2×2', '3×3', '2×3', '3×2'],
      answer: 0,
      explanation:
        "C has A's rows (2) and B's columns (2).",
    },
    {
      question: 'In C[0][1] = 1×2 + 2×4 + 3×6, what is the middle product?',
      options: ['8', '2', '18', '28'],
      answer: 0,
      explanation:
        'The middle term pairs A[0][1] = 2 with B[1][1] = 4, giving 8.',
    },
    {
      question:
        'How many scalar multiplications does the demo need in total?',
      options: ['12', '4', '6', '36'],
      answer: 0,
      explanation:
        '4 cells in C, each a dot product of 3 pairs — 4 × 3 = 12.',
    },
  ],

  // Search a 2D Matrix (Phase 29) — 3×4 demo, target 3 found
  // at (0,1) in 4 probes: (0,11,5,11), (0,4,2,5),
  // (0,1,0,1), (1,1,1,3).
  'Search a 2D Matrix': [
    {
      question:
        'What is the time complexity of searching the 3×4 demo matrix?',
      options: ['O(m·n)', 'O(log(m·n))', 'O(m + n)', 'O(log m + log n)'],
      answer: 1,
      explanation:
        'The 12 cells form one flat sorted list, so binary search needs 4 probes.',
    },
    {
      question:
        'The first probe looks at mid = 5, value 11, with target 3. What happens next?',
      options: [
        'lo moves to 6',
        'hi moves to 4',
        'Found at (1,1)',
        'mid moves to 2',
      ],
      answer: 1,
      explanation:
        '11 > 3, so the target must be in the lower half: hi becomes mid − 1 = 4.',
    },
    {
      question: 'Which cell is probed third in the demo?',
      options: ['(0,0)', '(0,2)', '(1,1)', '(0,1)'],
      answer: 0,
      explanation:
        'After the second probe lo = 0 and hi = 1, so mid = 0 — cell (0,0), value 1, which is less than 3.',
    },
    {
      question: 'Why does the flattened binary search work on this matrix?',
      options: [
        'Each row is sorted and each row starts after the previous row ends',
        'The matrix is square',
        'The target is always in the first row',
        'Binary search works on any matrix',
      ],
      answer: 0,
      explanation:
        'Row i’s first element is greater than row i−1’s last, so flattening row-major gives one sorted list.',
    },
    {
      question: 'How many probes does the demo need to find 3?',
      options: ['4', '3', '2', '12'],
      answer: 0,
      explanation:
        'Probes at mid 5 (11), 2 (5), 0 (1), 1 (3) — found on the 4th.',
    },
  ],

  // Set Matrix Zeroes (Phase 29) — 3×3 demo, zero at (1,1)
  // -> [[1,0,1],[0,0,0],[1,0,1]]; markers written at (0,1)
  // and (1,0).
  'Set Matrix Zeroes': [
    {
      question:
        'What is the space complexity of the first-row/first-column marker method?',
      options: ['O(1)', 'O(m·n)', 'O(m + n)', 'O(m)'],
      answer: 0,
      explanation:
        'The first row and column are the markers, so no extra storage grows with the matrix.',
    },
    {
      question:
        'The demo zero is at (1,1). Which cells do the markers write?',
      options: ['(0,1) and (1,0)', '(0,0) and (1,1)', '(1,0) and (1,2)', '(0,1) and (2,1)'],
      answer: 0,
      explanation:
        'The marker for column 1 goes in the first row, (0,1); the marker for row 1 goes in the first column, (1,0).',
    },
    {
      question: 'After the mark step, what is the demo matrix?',
      options: [
        '[[1,0,1],[0,0,1],[1,1,1]]',
        '[[1,1,1],[0,0,0],[1,1,1]]',
        '[[0,1,1],[1,0,1],[1,1,1]]',
        '[[1,0,1],[0,0,0],[1,0,1]]',
      ],
      answer: 0,
      explanation:
        'Only the two marker cells change: (0,1) and (1,0) become 0; the rest of the row and column are zeroed in the next steps.',
    },
    {
      question:
        'How many zero steps does the demo need after marking?',
      options: ['2', '1', '3', '9'],
      answer: 0,
      explanation:
        'One distinct zero row (row 1) and one distinct zero column (column 1) — rows first, then columns.',
    },
    {
      question: 'What is the final demo matrix?',
      options: [
        '[[1,0,1],[0,0,0],[1,0,1]]',
        '[[0,0,0],[0,0,0],[0,0,0]]',
        '[[1,0,1],[0,0,1],[1,1,1]]',
        '[[0,1,0],[0,0,0],[0,1,0]]',
      ],
      answer: 0,
      explanation:
        'Row 1 is all zeroes and column 1 is all zeroes; every other cell keeps its 1.',
    },
  ],

  // Word Search (Phase 29) — board A,B,C,E;S,F,C,S;A,D,E,E,
  // word "ABCCED" found along (0,0),(0,1),(0,2),(1,2),(2,2),
  // (2,1), with 3 dead ends (0,3), (1,3), (2,3).
  'Word Search': [
    {
      question:
        'What is the time complexity of word search on an m×n board for a word of length L?',
      options: ['O(m·n·3^L)', 'O(m·n·L)', 'O(m·n)', 'O(4^L)'],
      answer: 0,
      explanation:
        'Each cell can start the search, and each step branches to at most 3 unvisited neighbours (the cell it came from is visited).',
    },
    {
      question:
        'In the demo, which neighbour of (0,2) is tried first?',
      options: ['(0,3) — right', '(1,2) — down', '(0,1) — left', '(0,2) has no neighbours'],
      answer: 0,
      explanation:
        'Neighbours are tried up, right, down, left; up is out of bounds, so (0,3) is tried first — and it is a dead end (E ≠ C).',
    },
    {
      question:
        'How many dead ends does the demo hit before finding "ABCCED"?',
      options: ['3', '1', '2', '0'],
      answer: 0,
      explanation:
        '(0,3), (1,3) and (2,3) are examined and rejected before the path completes at (2,1).',
    },
    {
      question: 'What is the path for "ABCCED" in the demo?',
      options: [
        '(0,0),(0,1),(0,2),(1,2),(2,2),(2,1)',
        '(0,0),(0,1),(0,2),(0,3),(1,3),(2,3)',
        '(0,0),(1,0),(2,0),(2,1),(2,2),(1,2)',
        '(0,0),(0,1),(1,1),(1,2),(2,2),(2,1)',
      ],
      answer: 0,
      explanation:
        'A→B→C down to (1,2), C→E at (2,2), then back left to D at (2,1).',
    },
    {
      question:
        'Why is (0,3) not in the final path even though it was examined?',
      options: [
        'It was examined and did not match, so it was never added to the path',
        'It was never visited',
        'It is out of bounds',
        'The word has no E',
      ],
      answer: 0,
      explanation:
        'A cell joins the path only when its letter matches the next letter of the word; (0,3) is E, but the 4th letter needed is C.',
    },
  ],

  // Transpose Matrix (Phase 31) — demo 2×3 "1,2,3;4,5,6" ->
  // 3×2 [[1,4],[2,5],[3,6]] in 6 copies, row-major source
  // order: (0,0)=1, (0,1)=2, (0,2)=3, (1,0)=4, (1,1)=5,
  // (1,2)=6, landing on target ids [0, 2, 4, 1, 3, 5].
  'Transpose Matrix': [
    {
      question:
        'What is the time complexity of transposing an m×n matrix?',
      options: ['O(m·n)', 'O(m + n)', 'O(n²)', 'O(log(m·n))'],
      answer: 0,
      explanation:
        'Every cell moves exactly once — (r,c) to (c,r) — so the work is one pass over all m·n cells.',
    },
    {
      question: 'The demo matrix is 2×3. What shape is the transposed matrix?',
      options: ['3×2', '2×3', '3×3', '6×1'],
      answer: 0,
      explanation:
        'Rows become columns: the 2 rows become 2 columns and the 3 columns become 3 rows, so the result is 3×2.',
    },
    {
      question: 'Which source cell is copied second in the demo?',
      options: ['(0,1) = 2', '(1,0) = 4', '(0,2) = 3', '(1,1) = 5'],
      answer: 0,
      explanation:
        'Copies run row-major over the source: (0,0)=1 first, then (0,1)=2, which lands on target (1,0).',
    },
    {
      question: 'Where does source cell (1,2) = 6 land in the transposed matrix?',
      options: ['(2,1)', '(1,2)', '(2,0)', '(0,2)'],
      answer: 0,
      explanation:
        'A cell (r,c) lands on (c,r): (1,2) becomes (2,1) — the last cell written, copy 6 of 6.',
    },
    {
      question: 'What does the straightforward transpose build?',
      options: [
        'A new n×m matrix',
        'The same matrix, overwritten in place',
        'A sorted copy of the matrix',
        'A diagonal of the matrix',
      ],
      answer: 0,
      explanation:
        'Each cell is written to a fresh target grid at (c,r); the demo fills a new 3×2 grid [[1,4],[2,5],[3,6]].',
    },
  ],

  // Diagonal Traverse (Phase 31) — demo 3×3 "1..9" traverses
  // as [1,2,4,7,5,3,6,8,9]; direction flips at each edge.
  'Diagonal Traverse': [
    {
      question:
        'What is the time complexity of diagonal traversal on an m×n matrix?',
      options: ['O(m·n)', 'O(m + n)', 'O(n²)', 'O(m·n·log(m·n))'],
      answer: 0,
      explanation:
        'Every cell is visited exactly once, so the work is one pass over all m·n cells.',
    },
    {
      question: 'Which value is visited third in the demo traversal?',
      options: ['4', '3', '5', '7'],
      answer: 0,
      explanation:
        'The order is 1 at (0,0), 2 at (0,1), then the direction flips to down-left and visits 4 at (1,0).',
    },
    {
      question: 'After visiting 7 at (2,0), where does the traversal go next?',
      options: ['(1,1) = 5', '(2,1) = 8', '(0,2) = 3', '(1,0) = 4'],
      answer: 0,
      explanation:
        'At (2,0) the walk is going down-left and hits the last row, so it turns up-right to (1,1) = 5.',
    },
    {
      question: 'What makes the traversal flip direction?',
      options: [
        'Reaching an edge of the matrix',
        'Every 3 steps',
        'When a value repeats',
        'When it crosses the main diagonal',
      ],
      answer: 0,
      explanation:
        'Up-right flips at the first row or the last column; down-left flips at the last row or the first column — the bounce is what makes the diagonals.',
    },
    {
      question: 'How much extra space does diagonal traversal need beyond the output?',
      options: ['O(1)', 'O(m·n)', 'O(m + n)', 'O(min(m, n))'],
      answer: 0,
      explanation:
        'Only the current position and direction are kept — no second matrix and no visited set.',
    },
  ],

  // Maximal Square (Phase 31) — demo 4×5 LeetCode 221
  // matrix; dp table [1,0,1,0,0] / [1,0,1,1,1] /
  // [1,1,1,2,2] / [1,0,0,1,0]; max side 2, area 4,
  // best square top-left (1,2), bottom-right (2,3).
  'Maximal Square': [
    {
      question: 'What is dp[i][j] when the cell is 1?',
      options: [
        '1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])',
        'dp[i-1][j] + dp[i][j-1]',
        '1 + max(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])',
        'dp[i-1][j-1] + 1, ignoring the other two',
      ],
      answer: 0,
      explanation:
        'A square ending at (i,j) extends the squares ending above, left, and diagonally — it is only as big as the smallest of the three, plus this cell.',
    },
    {
      question: 'What is dp[2][3] in the demo?',
      options: ['2', '1', '3', '0'],
      answer: 0,
      explanation:
        'Cell (2,3) is 1 and its three neighbours are dp[1][3]=1, dp[2][2]=1, dp[1][2]=1, so dp = 1 + min(1,1,1) = 2 — the first max-2 square.',
    },
    {
      question: 'What is the area of the largest square in the demo?',
      options: ['4', '2', '1', '9'],
      answer: 0,
      explanation:
        'The largest side is 2, and area is side squared: 2 × 2 = 4.',
    },
    {
      question: 'Where is the top-left corner of the largest square in the demo?',
      options: ['(1,2)', '(2,3)', '(0,2)', '(1,3)'],
      answer: 0,
      explanation:
        'The first square of side 2 ends at (2,3), so its top-left is (2−2+1, 3−2+1) = (1,2); it covers (1,2), (1,3), (2,2), (2,3).',
    },
    {
      question: 'Cell (1,1) is 0. What is dp[1][1]?',
      options: ['0', '1', '2', '3'],
      answer: 0,
      explanation:
        'A 0 cell can never end a square of 1s, so dp is 0 regardless of what its neighbours hold.',
    },
  ],

  // Prim's MST (Phase 29) — demo graph 0-1:4, 0-2:2, 1-2:1,
  // 1-3:5, 2-3:8, 2-4:10, 3-4:2, 3-5:6, 4-5:3; MST order
  // 0, 2, 1, 3, 4, 5; total weight 13; 16 steps.
  "Prim's MST": [
    {
      question: "What does Prim's algorithm build?",
      options: [
        'A minimum spanning tree',
        'The shortest path from a start node',
        'A topological ordering',
        'A maximum flow',
      ],
      answer: 0,
      explanation:
        "Prim's grows one tree that connects every node with the smallest total edge weight — a minimum spanning tree.",
    },
    {
      question: "In Prim's, what is key[v]?",
      options: [
        'The cheapest single edge connecting v to the tree',
        'The shortest path distance from the start to v',
        'The number of edges from the start to v',
        'The largest edge on the path to v',
      ],
      answer: 0,
      explanation:
        "key[v] is the minimum weight of one edge joining v to the MST; Dijkstra's distance is the total path length from the start. Same greedy shape, different key.",
    },
    {
      question:
        "Run Prim's from node 0 on the demo graph (edges 0-1:4, 0-2:2, 1-2:1, 1-3:5, 2-3:8, 2-4:10, 3-4:2, 3-5:6, 4-5:3). Which node joins the MST second, after 0?",
      options: ['2', '1', '3', '4'],
      answer: 0,
      explanation:
        'After adding 0, the keys are 1 → 4 and 2 → 2; the smallest key is 2, so node 2 joins next, via edge 0-2.',
    },
    {
      question: 'After nodes 0 and 2 are in the MST, what is key[1]?',
      options: ['1', '2', '4', '5'],
      answer: 0,
      explanation:
        "Relaxing node 2's edges finds 2-1 with weight 1, cheaper than the 0-1 edge's 4, so key[1] drops from 4 to 1.",
    },
    {
      question:
        "With a binary heap, what is Prim's time complexity?",
      options: ['O(V + E)', 'O((V + E) log V)', 'O(E log E)', 'O(V³)'],
      answer: 1,
      explanation:
        'Each edge can trigger a heap update, giving O((V + E) log V); with a plain array it is O(V²).',
    },
  ],

  // Kruskal's MST (Phase 29) — demo graph as above; adds 1-2,
  // 0-2, 3-4, 4-5, skips 0-1, adds 1-3; total 13; 13 steps.
  // Edges 3-5, 2-3, 2-4 are never considered.
  "Kruskal's MST": [
    {
      question: "What does Kruskal's algorithm sort first?",
      options: [
        'All edges by weight',
        'All nodes by degree',
        'All nodes by id',
        'All paths by length',
      ],
      answer: 0,
      explanation:
        "Kruskal's sorts every edge by weight, cheapest first, then takes them one by one.",
    },
    {
      question: 'On the demo graph, which edge is considered first?',
      options: ['1-2', '0-2', '3-4', '0-1'],
      answer: 0,
      explanation:
        'Edge 1-2 weighs 1, the lightest in the graph, so it is considered — and added — first.',
    },
    {
      question: 'On the demo graph, which edge is skipped, and why?',
      options: [
        '0-1, because 0 and 1 are already connected',
        '2-3, because it is the heaviest edge',
        '3-5, because 5 is already in the tree',
        '1-3, because it would exceed the weight limit',
      ],
      answer: 0,
      explanation:
        'By the time 0-1 (weight 4) is considered, 0 and 1 are already connected through 0-2 and 1-2, so adding it would form a cycle.',
    },
    {
      question:
        "How many edges does Kruskal's consider on the demo graph before the MST is complete?",
      options: ['6', '9', '5', '7'],
      answer: 0,
      explanation:
        'It considers 1-2, 0-2, 3-4, 4-5, 0-1 and 1-3 — six. Once 1-3 makes 5 edges, the loop stops; 3-5, 2-3 and 2-4 are never considered.',
    },
    {
      question:
        "What data structure tells Kruskal's whether an edge would form a cycle?",
      options: ['Union-find', 'Stack', 'Heap', 'Hash table'],
      answer: 0,
      explanation:
        'Union-find tracks the connected components; if both endpoints share a root, the edge would form a cycle and is skipped. Sorting dominates the runtime at O(E log E).',
    },
  ],

  // Boruvka's MST (Phase 29) — demo graph as above; phase 1
  // picks 0-2, 1-2, 1-2 (dup), 3-4, 3-4 (dup), 4-5; phase 2
  // picks 1-3, 1-3 (dup); total 13; 18 steps; 2 phases.
  "Boruvka's MST": [
    {
      question:
        "What does each component do in one phase of Boruvka's algorithm?",
      options: [
        'Picks its cheapest outgoing edge',
        'Picks its most expensive outgoing edge',
        'Adds every edge to its cheapest neighbour',
        'Merges with the largest component',
      ],
      answer: 0,
      explanation:
        'Every component simultaneously picks its cheapest edge to the outside; all picks are computed from the same phase-start partition.',
    },
    {
      question:
        'In phase 1 of the demo, which edge does the component {0} pick?',
      options: ['0-2', '0-1', '1-2', '2-3'],
      answer: 0,
      explanation:
        'Component {0} has two outgoing edges, 0-1 (4) and 0-2 (2); the cheapest is 0-2.',
    },
    {
      question:
        'In phase 1, edge 1-2 is picked twice — once by component {1} and once by component {2}. What happens the second time?',
      options: [
        'It is skipped, because it is already in the MST',
        'It is added a second time',
        'The phase restarts',
        'Component {2} picks 2-3 instead',
      ],
      answer: 0,
      explanation:
        'The picks are simultaneous, so both components pick 1-2 from the phase-start partition; the first pick adds it and the second is skipped as already in the MST.',
    },
    {
      question:
        "How many phases does Boruvka's need on the demo graph?",
      options: ['2', '1', '3', '5'],
      answer: 0,
      explanation:
        'Phase 1 leaves two components, {0, 1, 2} and {3, 4, 5}; phase 2 connects them with edge 1-3, and the MST is complete at weight 13.',
    },
    {
      question: "What is Boruvka's time complexity?",
      options: ['O(E log V)', 'O(V + E)', 'O(E log E)', 'O(V²)'],
      answer: 0,
      explanation:
        'Each phase costs O(E) to find every component’s cheapest edge, and the components at least halve each phase, so there are O(log V) phases.',
    },
  ],
  // Dinic's Max Flow (Phase 31) — demo graph: 0->1:10, 0->2:10,
  // 1->2:2, 1->3:4, 1->4:8, 2->4:9, 3->5:10, 4->3:6, 4->5:10;
  // 2 phases; phase 1 pushes 4+6+4=14, phase 2 pushes 5;
  // max flow 19; final flow [10,9,0,4,6,9,9,5,10]; 15 steps.
  "Dinic's Max Flow": [
    {
      question: "What does the level graph do in Dinic's algorithm?",
      options: [
        'Sorts the edges by capacity',
        'Groups nodes by their BFS distance from the source',
        'Finds the minimum cut directly',
        'Removes all reverse edges',
      ],
      answer: 1,
      explanation:
        'BFS from the source assigns each node a level (its distance); DFS only follows edges from level k to level k+1, so every augmenting path is a shortest path in the residual graph.',
    },
    {
      question:
        'In phase 1 of the demo, which augmenting path is found first?',
      options: ['0→1→3→5', '0→1→4→5', '0→2→4→5', '0→2→4→3→5'],
      answer: 0,
      explanation:
        'DFS from 0 tries neighbours in input-edge order: 1 first, then from 1, 3 before 4; 3→5 reaches the sink with bottleneck 4.',
    },
    {
      question:
        'What is the bottleneck of the phase 1 path 0→1→4→5?',
      options: ['4', '8', '6', '10'],
      answer: 2,
      explanation:
        'After the first augment pushed 4 along 0→1, the residuals on the path are 0→1: 6, 1→4: 8, 4→5: 10 — the minimum is 6.',
    },
    {
      question: 'Why does phase 2 need only one augmenting path?',
      options: [
        'The DFS finds only one blocking flow',
        'All other paths are saturated',
        'The level graph is a single chain to the sink',
        'Phase 2 starts from the sink',
      ],
      answer: 2,
      explanation:
        'In phase 2 the level graph is [0,-1,1,3,2,4]: from 0 only 2 is reachable, from 2 only 4, from 4 only 3, from 3 only 5 — a single chain 0→2→4→3→5, bottleneck 5.',
    },
    {
      question: 'What is the max flow of the demo graph?',
      options: ['14', '15', '24', '19'],
      answer: 3,
      explanation:
        'Phase 1 pushes 4 + 6 + 4 = 14 and phase 2 pushes 5, for a total of 19 — the final flow per edge is [10, 9, 0, 4, 6, 9, 9, 5, 10].',
    },
  ],
  // Johnson's Algorithm (Phase 31) — demo graph: 0->1:1, 0->2:4,
  // 1->2:-2, 1->3:2, 2->3:3, 3->0:1; h = [0,0,-2,0];
  // reweighted [1,6,0,2,1,1]; true matrix rows [0,1,-1,2],
  // [2,0,-2,1], [4,5,0,3], [1,2,0,0]; 21 steps.
  "Johnson's Algorithm": [
    {
      question: "Why does Johnson's algorithm reweight the edges?",
      options: [
        'To remove negative cycles',
        'So Dijkstra can run on graphs with negative edges',
        'To make all edges weight 1',
        'To find the shortest path tree',
      ],
      answer: 1,
      explanation:
        'Dijkstra needs non-negative weights. The potentials h from Bellman-Ford shift every edge to w\u2032 = w + h[u] − h[v] ≥ 0 while preserving shortest paths.',
    },
    {
      question: 'What is h for the demo graph?',
      options: [
        '[0, 1, -1, 2]',
        '[0, 0, 0, 0]',
        '[0, 0, -2, 0]',
        '[1, 0, -2, 0]',
      ],
      answer: 2,
      explanation:
        'Bellman-Ford from the added node q (0-edges to all) relaxes only 1→2 (−2) in round 1; round 2 changes nothing. h = [0, 0, −2, 0].',
    },
    {
      question: 'What is the reweighted weight of edge 0→2?',
      options: ['6', '4', '2', '0'],
      answer: 0,
      explanation:
        "w\u2032 = w + h[0] − h[2] = 4 + 0 − (−2) = 6.",
    },
    {
      question: 'What is the true shortest distance from 0 to 2?',
      options: ['4', '1', '6', '-1'],
      answer: 3,
      explanation:
        'The direct edge costs 4, but 0→1→2 costs 1 + (−2) = −1. The reweighted distance is 1; converting back, 1 − h[0] + h[2] = 1 − 0 − 2 = −1.',
    },
    {
      question: 'What happens if the graph has a negative cycle?',
      options: [
        "Johnson's stops with 'Negative cycle detected'",
        'Dijkstra returns wrong distances silently',
        'Bellman-Ford runs forever',
        'The reweighted edges become negative',
      ],
      answer: 0,
      explanation:
        'Bellman-Ford detects the cycle in its check pass (an edge still relaxable after V−1 rounds); shortest paths are undefined, so the algorithm stops.',
    },
  ],
  // Stoer-Wagner Min Cut (Phase 31) — demo graph (undirected):
  // 0-1:3, 0-2:2, 1-2:4, 1-3:2, 2-3:3; phase 1 A grows
  // 0,1,2,3, cut 5; phase 2 merges {2,3}, cut 8; phase 3
  // merges {1,2,3}, cut 5; min cut 5, partition {3}|{0,1,2};
  // 11 steps.
  'Stoer-Wagner Min Cut': [
    {
      question: "What does Stoer-Wagner's algorithm find?",
      options: [
        'The maximum flow',
        'The shortest path',
        'The minimum cut of an undirected graph',
        'The minimum spanning tree',
      ],
      answer: 2,
      explanation:
        'It finds the smallest cut of the whole undirected graph — the cheapest set of edges whose removal disconnects it — with no source or sink.',
    },
    {
      question: 'In phase 1 of the demo, in what order does A grow?',
      options: ['0, 2, 1, 3', '0, 1, 2, 3', '0, 1, 3, 2', '0, 3, 2, 1'],
      answer: 1,
      explanation:
        'Start 0; the most tightly joined vertex is 1 (weight 3), then 2 (2+4=6), then 3 (2+3=5).',
    },
    {
      question:
        'What is the phase 1 cut, and which vertex defines it?',
      options: [
        '8, defined by vertex 2',
        '5, defined by vertex 2',
        '5, defined by vertex 3',
        '3, defined by vertex 1',
      ],
      answer: 2,
      explanation:
        'The last vertex added, 3, has weight 2+3=5 to the rest {0,1,2} — that is the phase cut.',
    },
    {
      question: 'After phase 1, which vertices are merged?',
      options: ['0 and 1', '2 and 3', '1 and 2', '1 and 3'],
      answer: 1,
      explanation:
        'The last two vertices added to A are merged: 2 and 3 become one node {2,3} with summed edge weights (0–{2,3}: 2, 1–{2,3}: 6).',
    },
    {
      question:
        'What is the minimum cut, and what is the best partition?',
      options: [
        '8, {2, 3} | {0, 1}',
        '5, {1, 2, 3} | {0}',
        '3, {0} | {1, 2, 3}',
        '5, {3} | {0, 1, 2}',
      ],
      answer: 3,
      explanation:
        'Phase cuts are 5, 8, 5 — the minimum is 5, first achieved in phase 1 with partition {3} | {0,1,2}.',
    },
  ],

  // Push-Relabel Max Flow (Phase 32) — the Dinic network,
  // source 0, sink 5: max flow 19 in 22 steps (13 pushes,
  // 7 relabels); final flow [10,9,0,4,6,9,9,5,10], final
  // heights [6,3,7,1,2,0].
  'Push-Relabel Max Flow': [
    {
      question: 'What is the worst-case time complexity of push-relabel?',
      options: ['O(V·E²)', 'O(V²·E)', 'O(V³·E)', 'O(E log V)'],
      answer: 1,
      explanation:
        'The generic push-relabel bound is O(V²·E): each vertex relabels O(V) times and saturating pushes are bounded by O(V·E).',
    },
    {
      question: 'In push-relabel, flow can be pushed from u to v only when...',
      options: ['h[u] == h[v]', 'h[u] == h[v] + 1', 'h[u] > h[v] + 1', 'h[u] < h[v]'],
      answer: 1,
      explanation:
        'A push needs an admissible edge: h[u] == h[v] + 1, so flow runs downhill by exactly one height level.',
    },
    {
      question: 'After initialization in the demo, which nodes hold excess?',
      options: [
        'Only node 1',
        'Nodes 1 and 2, 10 units each',
        'Nodes 3 and 4',
        'Every node except the sink',
      ],
      answer: 1,
      explanation:
        'Init saturates the source edges 0→1 and 0→2 (capacity 10 each), so nodes 1 and 2 each hold 10 units of excess.',
    },
    {
      question: 'What is the maximum flow of the demo network?',
      options: ['17', '19', '20', '24'],
      answer: 1,
      explanation:
        'The demo finishes with flow [10,9,0,4,6,9,9,5,10] — 19 units reach the sink, the same max flow Dinic finds.',
    },
    {
      question: 'What are the final heights in the demo?',
      options: [
        '[6, 3, 7, 1, 2, 0]',
        '[0, 1, 1, 2, 2, 3]',
        '[6, 0, 0, 0, 0, 0]',
        '[5, 4, 3, 2, 1, 0]',
      ],
      answer: 0,
      explanation:
        'After 13 pushes and 7 relabels the heights settle at [6, 3, 7, 1, 2, 0] — node 2 ends higher than the source.',
    },
  ],

  // Edmonds' Arborescence (Phase 32) — demo edges
  // (0,1,10),(1,2,1),(2,1,1),(2,3,5),(3,2,4),(0,3,8),
  // (1,3,3), root 0: chosen [2,4,5] = 2→1 (1), 3→2 (4),
  // 0→3 (8), total 13, in 9 steps.
  "Edmonds' Arborescence": [
    {
      question: "What does Edmonds' algorithm find?",
      options: [
        'A minimum spanning tree of an undirected graph',
        'A minimum-cost directed spanning tree rooted at a given node',
        'A maximum flow',
        'A shortest path tree',
      ],
      answer: 1,
      explanation:
        'Edmonds finds the cheapest arborescence: a directed spanning tree where every node except the root has exactly one incoming edge.',
    },
    {
      question: 'What is the total weight of the minimum arborescence in the demo?',
      options: ['11', '13', '15', '18'],
      answer: 1,
      explanation:
        'The chosen edges are 0→3 (8), 3→2 (4) and 2→1 (1) — total 13, verified by brute force.',
    },
    {
      question: 'In the first selection round, why is {1, 2} contracted?',
      options: [
        'It has the cheapest edges',
        'The picks 1←2 and 2←1 form a cycle',
        'Both nodes are leaves',
        'The root points at both',
      ],
      answer: 1,
      explanation:
        'Node 1 picks 2→1 (weight 1) and node 2 picks 1→2 (weight 1) — the two picks form a cycle, so the pair is contracted into one supernode.',
    },
    {
      question: 'When a cycle is contracted, the adjusted cost of an edge entering the cycle is...',
      options: [
        'its weight plus the cycle size',
        'its weight minus the cost of the selected edge into the entered node',
        'its weight divided by two',
        'unchanged',
      ],
      answer: 1,
      explanation:
        'Entering the cycle at node v replaces the edge already selected into v, so the true extra cost is w − (selected edge into v).',
    },
    {
      question: "What is the time complexity of Edmonds' algorithm (simple implementation)?",
      options: ['O(V + E)', 'O(E log V)', 'O(V·E)', 'O(V²·E)'],
      answer: 2,
      explanation:
        'Each contraction level scans all edges and there are at most V levels, giving O(V·E); heap-based versions reach O(E log V).',
    },
  ],

  // Gomory-Hu Tree (Phase 32) — demo is the Stoer-Wagner
  // graph (0,1,3),(0,2,2),(1,2,4),(1,3,2),(2,3,3): tree
  // (0,1,5), (1,2,8), (2,3,5) in 5 steps.
  'Gomory-Hu Tree': [
    {
      question: 'How many max-flow computations does the Gomory-Hu algorithm run on an n-vertex graph?',
      options: ['n', 'n − 1', 'n(n−1)/2', '1'],
      answer: 1,
      explanation:
        'Only n − 1 s-t cuts are computed, yet the tree answers all n(n−1)/2 pairwise min cuts.',
    },
    {
      question: 'What are the edge weights of the demo Gomory-Hu tree?',
      options: ['5, 8, 5', '3, 4, 2', '5, 5, 5', '8, 8, 8'],
      answer: 0,
      explanation:
        'The three cuts are (0,1)=5, (1,2)=8 and (2,3)=5, so the tree is (0,1,5), (1,2,8), (2,3,5).',
    },
    {
      question: 'To find the minimum cut between u and v from a Gomory-Hu tree, you take...',
      options: [
        'the heaviest edge on the u-v path',
        'the lightest edge on the u-v path',
        'the sum of the u-v path',
        'the edge incident to u',
      ],
      answer: 1,
      explanation:
        'The minimum s-t cut value equals the minimum edge weight on the tree path between s and t.',
    },
    {
      question: 'What is the global minimum cut of the demo graph?',
      options: ['3', '5', '8', '13'],
      answer: 1,
      explanation:
        'The lightest tree edge is 5, and the global min cut is the minimum over all pairwise cuts — 5.',
    },
    {
      question: 'What is the minimum 1-2 cut in the demo?',
      options: ['5', '8', '9', '13'],
      answer: 1,
      explanation:
        'The cheapest way to separate 1 from 2 is {0,1} | {2,3}: edges 0-2 (2), 1-2 (4) and 1-3 (2) total 8.',
    },
  ],

  // Eulerian Path (Phase 32) — demo edges (0,1),(1,2),
  // (2,0),(2,3),(3,4),(4,2): degrees 2,2,4,2,2, circuit
  // [0,1,2,3,4,2,0] in 8 steps.
  'Eulerian Path': [
    {
      question: 'An Eulerian circuit exists in a connected graph when...',
      options: [
        'exactly two vertices have odd degree',
        'every vertex has even degree',
        'the graph is a tree',
        'every vertex has degree 2',
      ],
      answer: 1,
      explanation:
        'A circuit that uses every edge and returns to the start needs every vertex to have even degree (0 odd-degree vertices).',
    },
    {
      question: 'How many odd-degree vertices does the demo graph have?',
      options: ['0', '2', '4', '6'],
      answer: 0,
      explanation:
        'Degrees are 2, 2, 4, 2, 2 — all even, so the trail is a circuit.',
    },
    {
      question: 'What is the Eulerian circuit found in the demo?',
      options: [
        '[0,1,2,3,4,2,0]',
        '[0,2,1,3,4,2,0]',
        '[0,1,2,0,3,4,2]',
        '[2,3,4,2,0,1,2]',
      ],
      answer: 0,
      explanation:
        'The walk goes 0→1→2→0, gets stuck, then 2→3→4→2; popping the stack in reverse splices the detour into [0,1,2,3,4,2,0].',
    },
    {
      question: "In Hierholzer's algorithm, when the current vertex has no unused edges left, you...",
      options: [
        'restart from the beginning',
        'pop it onto the circuit',
        'delete it from the graph',
        'mark it visited and continue',
      ],
      answer: 1,
      explanation:
        'A stuck vertex is finished — it is popped from the stack and prepended to the circuit being built.',
    },
    {
      question: "What is the time complexity of Hierholzer's algorithm?",
      options: ['O(V²)', 'O(V + E)', 'O(E log E)', 'O(V·E)'],
      answer: 1,
      explanation:
        'Each edge is traversed and removed exactly once, so the walk is linear in the size of the graph.',
    },
  ],

  // Number of Islands (Phase 32) — demo 4×5
  // "1,1,0,0,0;1,1,0,0,1;0,0,0,1,1;0,0,0,0,0": 2 islands,
  // 7 land cells, visit ids 0,1,6,5 then 9,14,13, 9 steps.
  'Number of Islands': [
    {
      question: 'What is the time complexity of counting islands in an m×n grid?',
      options: ['O(m·n)', 'O(m + n)', 'O((m·n)²)', 'O(m·n·log(m·n))'],
      answer: 0,
      explanation:
        'Every cell is visited at most once — each land cell is flooded by exactly one DFS.',
    },
    {
      question: 'How many islands does the demo grid contain?',
      options: ['1', '2', '3', '7'],
      answer: 1,
      explanation:
        'The top-left 2×2 block is one island and the three cells at (1,4), (2,3), (2,4) form the second.',
    },
    {
      question: 'Which cells make up the second island in the demo?',
      options: [
        '(1,4), (2,3), (2,4)',
        '(0,4), (1,4), (2,4)',
        '(2,0), (2,1), (2,2)',
        '(1,3), (2,3), (2,4)',
      ],
      answer: 0,
      explanation:
        'The second DFS starts at (1,4) and floods down to (2,4) and left to (2,3) — three cells.',
    },
    {
      question: 'Do diagonally touching land cells belong to the same island?',
      options: [
        'Yes, diagonals connect',
        'No — only up, right, down, left connect',
        'Only if both are 1s',
        'Only at the border',
      ],
      answer: 1,
      explanation:
        'Connectivity is 4-directional: a diagonal neighbour does not join two land cells into one island.',
    },
    {
      question: 'How many land cells are there in the demo grid?',
      options: ['5', '6', '7', '9'],
      answer: 2,
      explanation:
        'Four cells in the first island plus three in the second makes 7 land cells — the visit steps of the trace.',
    },
  ],

  // Flood Fill (Phase 32) — demo 3×4
  // "1,1,1,1;1,1,0,1;1,0,1,1", start (1,1), new color 2:
  // 10 fills in 12 steps, only the two 0s survive.
  'Flood Fill': [
    {
      question: 'Flood fill from a start cell recolors...',
      options: [
        'the whole grid',
        "the connected region of cells with the start cell's original color",
        'only the start cell',
        'every cell of the new color',
      ],
      answer: 1,
      explanation:
        "The fill spreads only through cells equal to the start cell's original color, so other colors act as walls.",
    },
    {
      question: 'How many cells change color in the demo?',
      options: ['8', '9', '10', '12'],
      answer: 2,
      explanation:
        'The demo fills 10 of the 12 cells — everything except the two 0s at (1,2) and (2,1).',
    },
    {
      question: 'Which cells keep their original value in the demo?',
      options: [
        'The two 0s at (1,2) and (2,1)',
        'The corners',
        'The first row',
        'None — all cells change',
      ],
      answer: 0,
      explanation:
        'The fill only crosses cells with the original color 1; the 0s are a different color and stay untouched.',
    },
    {
      question: 'What happens if the start cell already has the new color?',
      options: [
        'The whole grid flips',
        'Nothing changes — the fill stops immediately',
        'It fills with the old color instead',
        'It errors',
      ],
      answer: 1,
      explanation:
        'Recoloring a cell to its own color is a no-op; the trace is just the build and final steps.',
    },
    {
      question: 'What is the time complexity of flood fill on an m×n grid?',
      options: ['O(m·n)', 'O(m + n)', 'O(2^(m·n))', 'O(m·n·log(m·n))'],
      answer: 0,
      explanation:
        'BFS visits each cell of the region once, and the region is at most the whole grid.',
    },
  ],

  // 01 Matrix (Phase 32) — demo 3×3 "0,0,0;0,1,0;1,1,1":
  // distances [[0,0,0],[0,1,0],[1,2,1]], settle order
  // (1,1), (2,0), (2,2), (2,1), 6 steps.
  '01 Matrix': [
    {
      question: 'In the 01 Matrix problem, each 1 cell is replaced by...',
      options: [
        'the number of neighbouring 0s',
        'the distance to the nearest 0',
        'its row index',
        'the size of its island',
      ],
      answer: 1,
      explanation:
        'The output is the Manhattan distance from every cell to the closest 0 cell.',
    },
    {
      question: 'What is the distance of cell (2,1) in the demo?',
      options: ['0', '1', '2', '3'],
      answer: 2,
      explanation:
        'Cell (2,1) is two steps from the nearest 0 — up to (1,1), then to (0,1) or (1,0)/(1,2).',
    },
    {
      question: 'Why does the algorithm seed BFS with every 0 cell at once?',
      options: [
        'To save memory',
        'So the first time a cell is reached is via its nearest 0',
        'Because DFS cannot handle grids',
        'To sort the cells',
      ],
      answer: 1,
      explanation:
        'Multi-source BFS expands in waves from all 0s together, so a cell is first reached from its closest 0 — one pass, O(m·n).',
    },
    {
      question: 'Which cell is settled last in the demo?',
      options: ['(1,1)', '(2,0)', '(2,1)', '(2,2)'],
      answer: 2,
      explanation:
        'The settle order is (1,1), (2,0), (2,2) at distance 1, then (2,1) at distance 2 — the centre-bottom cell is farthest.',
    },
    {
      question: 'What is the time complexity of the multi-source BFS solution?',
      options: ['O(m·n)', 'O((m·n)²)', 'O(m·n·log(m·n))', 'O(2^(m+n))'],
      answer: 0,
      explanation:
        'Each cell enters the queue once, so the whole distance transform is linear in the grid size.',
    },
  ],

  // Rotting Oranges (Phase 32) — demo 3×3
  // "2,1,1;1,1,0;0,1,1": 4 minutes, rot order
  // (0,1),(1,0) @1, (0,2),(1,1) @2, (2,1) @3, (2,2) @4,
  // 8 steps.
  'Rotting Oranges': [
    {
      question: 'How many minutes until every orange is rotten in the demo?',
      options: ['3', '4', '5', '6'],
      answer: 1,
      explanation:
        'The last orange, at (2,2), rots at minute 4 — the BFS layer it is first reached in.',
    },
    {
      question: 'Which orange rots last in the demo?',
      options: ['(0,2)', '(1,1)', '(2,1)', '(2,2)'],
      answer: 3,
      explanation:
        'Rot spreads (0,1) and (1,0) at minute 1, (0,2) and (1,1) at minute 2, (2,1) at minute 3, and (2,2) at minute 4.',
    },
    {
      question: 'How many oranges rot during minute 1 of the demo?',
      options: ['1', '2', '3', '4'],
      answer: 1,
      explanation:
        'The rotten orange at (0,0) has two fresh neighbours, (0,1) and (1,0) — both rot in the first minute.',
    },
    {
      question: 'What does the algorithm return when a fresh orange can never rot?',
      options: ['0', '−1', 'the number of fresh oranges', 'infinity'],
      answer: 1,
      explanation:
        'If BFS ends with a fresh orange unreached (walled off by empty cells), the answer is −1.',
    },
    {
      question: 'The minute at which an orange rots equals...',
      options: [
        'its row index',
        'its BFS distance from the nearest initially rotten orange',
        'the number of rotten neighbours',
        'its Manhattan distance to (0,0)',
      ],
      answer: 1,
      explanation:
        'Multi-source BFS layers are minutes: layer k is exactly the oranges k steps from some rotten source.',
    },
  ],

  // Lowest Common Ancestor (Phase 32) — demo tree edges
  // (0,1),(0,2),(1,3),(1,4),(2,5),(2,6),(4,7), root 0:
  // LCA(7,3) = 1, marked [7,4,1,0], climb [3,1], 8 steps.
  'Lowest Common Ancestor': [
    {
      question: 'What is the lowest common ancestor of 7 and 3 in the demo tree?',
      options: ['0', '1', '4', '7'],
      answer: 1,
      explanation:
        'Ancestors of 7 are 7, 4, 1, 0; climbing from 3 reaches 1 first — the deepest shared ancestor.',
    },
    {
      question: 'Which nodes are marked as ancestors of 7?',
      options: ['7, 4, 1, 0', '7, 4, 0', '7, 1, 0', '4, 1, 0'],
      answer: 0,
      explanation:
        'The mark phase walks 7 → 4 → 1 → 0, marking every node on the path to the root, including 7 itself.',
    },
    {
      question: 'What is the depth of node 7 in the demo tree?',
      options: ['2', '3', '4', '5'],
      answer: 1,
      explanation:
        'Node 7 sits under 4 under 1 under the root 0 — three edges down, so depth 3.',
    },
    {
      question: 'What is the LCA of 5 and 6 in the demo tree?',
      options: ['0', '2', '5', '6'],
      answer: 1,
      explanation:
        'Nodes 5 and 6 are both children of 2, so their lowest common ancestor is 2.',
    },
    {
      question: 'The mark-and-climb LCA costs...',
      options: [
        'O(1)',
        'O(log n) always',
        'O(height) — O(n) in the worst case',
        'O(n²)',
      ],
      answer: 2,
      explanation:
        'Marking walks one root path and climbing walks the other; both are bounded by the tree height, which is O(n) for a skewed tree.',
    },
  ],

  // Tree Diameter (Phase 32) — same demo tree: diameter 5
  // along [7,4,1,0,2,5]; BFS-1 from 0 finds A=7, BFS-2
  // from 7 finds B=5, 18 steps.
  'Tree Diameter': [
    {
      question: 'What is the diameter of the demo tree?',
      options: ['4', '5', '6', '7'],
      answer: 1,
      explanation:
        'The longest path is 7 → 4 → 1 → 0 → 2 → 5: five edges.',
    },
    {
      question: 'Which two nodes are the endpoints of the demo diameter?',
      options: ['3 and 6', '7 and 5', '7 and 6', '3 and 5'],
      answer: 1,
      explanation:
        'BFS from the root finds 7 farthest; BFS from 7 finds 5 farthest — those are the diameter endpoints.',
    },
    {
      question: 'Why does the algorithm run BFS twice?',
      options: [
        'To double-check the answer',
        'The first BFS finds one endpoint, the second finds the other endpoint and the length',
        'BFS cannot measure distances',
        'To build the tree',
      ],
      answer: 1,
      explanation:
        'A farthest node from any start is always a diameter endpoint; the second BFS from that endpoint gives the diameter itself.',
    },
    {
      question: 'How many nodes lie on the demo diameter path?',
      options: ['5', '6', '7', '8'],
      answer: 1,
      explanation:
        'The path [7, 4, 1, 0, 2, 5] has 6 nodes and 5 edges — the diameter counts edges.',
    },
    {
      question: 'What is the time complexity of the two-BFS diameter algorithm?',
      options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2^n)'],
      answer: 0,
      explanation:
        'Two linear traversals of the tree — O(n) total.',
    },
  ],

  // Path Sum (Phase 32) — same demo tree, values
  // [5,3,8,2,4,1,6,7], target 14: only 0→2→5 (5+8+1)
  // matches, 10 steps.
  'Path Sum': [
    {
      question: 'Which root-to-leaf path sums to 14 in the demo?',
      options: ['0 → 1 → 3', '0 → 1 → 4 → 7', '0 → 2 → 5', '0 → 2 → 6'],
      answer: 2,
      explanation:
        'Values along 0 → 2 → 5 are 5 + 8 + 1 = 14 — the only match.',
    },
    {
      question: 'What is the sum along the path 0 → 1 → 4 → 7?',
      options: ['12', '14', '19', '36'],
      answer: 2,
      explanation:
        '5 + 3 + 4 + 7 = 19 — the running sum when the DFS reaches leaf 7.',
    },
    {
      question: 'When does the algorithm record a path?',
      options: [
        'At every node',
        'At a leaf, if the running sum equals the target',
        'At the root',
        'Whenever the sum exceeds the target',
      ],
      answer: 1,
      explanation:
        'Only root-to-leaf paths count, so the check happens at leaves against the accumulated sum.',
    },
    {
      question: 'How many root-to-leaf paths does the demo tree have?',
      options: ['3', '4', '5', '8'],
      answer: 1,
      explanation:
        'The leaves are 3, 7, 5 and 6 — one root-to-leaf path per leaf, four in total.',
    },
    {
      question: 'What is the running sum when node 4 is visited?',
      options: ['8', '10', '12', '19'],
      answer: 2,
      explanation:
        'The DFS path to 4 is 0 (5) → 1 (3) → 4 (4), a running sum of 12 before descending to 7.',
    },
  ],

  // Subtree Queries (Phase 32) — same demo tree, values
  // [5,3,8,2,4,1,6,7]: subtree sums [36,16,15,2,11,1,6,7],
  // post-order [3,7,4,1,5,6,2,0], 10 steps.
  'Subtree Queries': [
    {
      question: 'What is the subtree sum of node 1 in the demo?',
      options: ['11', '15', '16', '36'],
      answer: 2,
      explanation:
        "Node 1's subtree is {1, 3, 4, 7} with values 3 + 2 + 4 + 7 = 16.",
    },
    {
      question: 'What is the subtree sum of the root?',
      options: ['15', '16', '31', '36'],
      answer: 3,
      explanation:
        "The root's subtree is the whole tree: 5+3+8+2+4+1+6+7 = 36.",
    },
    {
      question: 'In what order are the subtree sums finalized?',
      options: [
        'Pre-order',
        'Post-order — children before their parent',
        'Level order',
        'By node id',
      ],
      answer: 1,
      explanation:
        "A node's sum needs its children's sums first, so sums finalize in post-order: [3, 7, 4, 1, 5, 6, 2, 0].",
    },
    {
      question: 'What is the subtree sum of node 4?',
      options: ['4', '7', '11', '16'],
      answer: 2,
      explanation:
        'Node 4 (value 4) plus its child 7 (value 7) gives 11.',
    },
    {
      question: 'After the O(n) preprocessing, one subtree-sum query costs...',
      options: ['O(1)', 'O(log n)', 'O(subtree size)', 'O(n)'],
      answer: 0,
      explanation:
        'Every subtree sum is precomputed in one DFS, so answering a query is a single array lookup.',
    },
  ],

  // Edmonds' Blossom Matching (Phase 33) — demo: triangle
  // 0-1-2 plus tail 0-3-4-5; maximum matching size 3 with
  // edges [1,3,5] = 1-2, 0-3, 4-5; blossom {0,1,2}
  // contracted; 6 steps.
  "Edmonds' Blossom Matching": [
    {
      question: "What does Edmonds' blossom algorithm find?",
      options: [
        'A maximum matching in a bipartite graph only',
        'A maximum-cardinality matching in a general graph, odd cycles included',
        'A minimum spanning tree',
        'A maximum clique',
      ],
      answer: 1,
      explanation:
        'Blossom handles general (non-bipartite) graphs: it contracts odd cycles — blossoms — so the alternating-tree search stays valid.',
    },
    {
      question: 'What is the size of the maximum matching in the demo?',
      options: ['2', '3', '4', '6'],
      answer: 1,
      explanation:
        'The demo graph (triangle 0-1-2 with tail 0-3-4-5) matches 3 edges: 1-2, 0-3 and 4-5, covering all six vertices.',
    },
    {
      question: 'Which vertex set is contracted as a blossom in the demo?',
      options: ['{3, 4, 5}', '{0, 1, 2}', '{0, 3, 4}', '{1, 2, 3}'],
      answer: 1,
      explanation:
        'The alternating tree reaches the triangle 0-1-2; the edge closing the odd cycle contracts {0, 1, 2} into one supernode with base 0.',
    },
    {
      question: 'Why can bipartite matching (e.g. Hopcroft-Karp) not solve this demo?',
      options: [
        'The graph is directed',
        'The graph has weighted edges',
        'The graph contains an odd cycle (the triangle), so it is not bipartite',
        'The graph is disconnected',
      ],
      answer: 2,
      explanation:
        'A triangle is an odd cycle, so no 2-coloring of the vertices exists — the graph is not bipartite, and bipartite matching does not apply.',
    },
    {
      question: 'Which edges form the final matching in the demo?',
      options: [
        '0-1, 2-0, 3-4',
        '0-1, 3-4, 4-5',
        '1-2, 0-3, 4-5',
        '2-0, 0-3, 3-4',
      ],
      answer: 2,
      explanation:
        'The final matching is edge indices [1, 3, 5]: 1-2, 0-3 and 4-5 — three disjoint edges, no vertex used twice.',
    },
  ],

  // Maximum Clique (Phase 33) — demo: K4 on {0,1,2,3}
  // plus pendants (3,4),(4,5); max clique [0,1,2,3]
  // (size 4); plain Bron-Kerbosch makes 20 calls, 22 steps.
  'Maximum Clique': [
    {
      question: 'What is the size of the maximum clique in the demo?',
      options: ['3', '4', '5', '6'],
      answer: 1,
      explanation:
        'Vertices 0, 1, 2, 3 form a K4 — every pair connected. The pendants 4 and 5 cannot join, so the maximum clique is [0, 1, 2, 3], size 4.',
    },
    {
      question: 'In Bron-Kerbosch, when does a call report a maximal clique?',
      options: [
        'When R is empty',
        'When P is empty',
        'When both P and X are empty',
        'When X is empty',
      ],
      answer: 2,
      explanation:
        'BK(R, P, X) reports R as a maximal clique when there are no candidates left to add (P empty) and none already excluded (X empty).',
    },
    {
      question: 'What does the set X hold in Bron-Kerbosch?',
      options: [
        'Vertices already tried at this level, excluded from extension',
        'The current clique',
        'Vertices with no neighbours',
        'The pivot candidates',
      ],
      answer: 0,
      explanation:
        'After recursing on v, v moves from P to X: it has been processed, so cliques containing v are not reported again — X prevents duplicates.',
    },
    {
      question: 'How many recursive Bron-Kerbosch calls does the demo make?',
      options: ['8', '12', '20', '64'],
      answer: 2,
      explanation:
        'Plain Bron-Kerbosch (no pivot) makes 20 calls on the demo graph before the final answer — the trace shows each (R, P, X) state.',
    },
    {
      question: 'What is the worst-case complexity of Bron-Kerbosch?',
      options: ['O(V + E)', 'O(V²)', 'O(3^(n/3))', 'O(V·E)'],
      answer: 2,
      explanation:
        'Maximum clique is NP-hard; Bron-Kerbosch runs in O(3^(n/3)) worst case, matching the Moon-Moser bound on the number of maximal cliques.',
    },
  ],

  // Graph Coloring (Phase 33) — demo: two triangles with
  // bridge (1,3); Welsh-Powell order [1,3,0,2,4,5];
  // colors by node [2,1,3,2,1,3] — 3 colors; 8 steps.
  'Graph Coloring': [
    {
      question: 'In what order does Welsh-Powell color the vertices?',
      options: [
        'Ascending id order',
        'Descending degree, ties by ascending id',
        'Breadth-first order',
        'Random order',
      ],
      answer: 1,
      explanation:
        'Welsh-Powell sorts vertices by descending degree (hardest first); the demo order is [1, 3, 0, 2, 4, 5] — nodes 1 and 3 have degree 3.',
    },
    {
      question: 'What is the coloring order in the demo?',
      options: [
        '[0, 1, 2, 3, 4, 5]',
        '[1, 3, 0, 2, 4, 5]',
        '[5, 4, 2, 0, 3, 1]',
        '[1, 0, 2, 3, 4, 5]',
      ],
      answer: 1,
      explanation:
        'Degrees are 2,3,2,3,2,2, so descending degree with id tie-break gives [1, 3, 0, 2, 4, 5].',
    },
    {
      question: 'How many colors does the demo coloring use?',
      options: ['2', '3', '4', '6'],
      answer: 1,
      explanation:
        'The final colors by node are [2, 1, 3, 2, 1, 3] — three colors, and no edge joins two vertices of the same color.',
    },
    {
      question: 'Which color does node 2 receive in the demo?',
      options: ['1', '2', '3', 'It stays uncolored'],
      answer: 2,
      explanation:
        'Node 2 is colored fourth; its neighbours 0 (color 2) and 1 (color 1) block colors 1 and 2, so it takes color 3.',
    },
    {
      question: 'Why can the demo graph not be colored with 2 colors?',
      options: [
        'It has too many vertices',
        'It contains triangles (odd cycles), which need 3 colors',
        'It is disconnected',
        'It has a vertex of degree 3',
      ],
      answer: 1,
      explanation:
        'Each triangle is an odd cycle; an odd cycle needs 3 colors, so the chromatic number of the demo graph is at least 3.',
    },
  ],

  // Minimum Vertex Cover (Phase 33) — demo: path
  // (0,1),(1,2),(2,3),(3,4); 2-approximation cover
  // [0,1,2,3] (size 4); optimal cover [1,3] (size 2);
  // 6 steps.
  'Minimum Vertex Cover': [
    {
      question: 'What does the maximal-matching 2-approximation do with an uncovered edge?',
      options: [
        'Adds the lower-id endpoint',
        'Adds BOTH endpoints to the cover',
        'Skips it',
        'Adds the higher-degree endpoint',
      ],
      answer: 1,
      explanation:
        'Scanning edges in order, whenever neither endpoint is covered the algorithm adds both endpoints — that is what makes the 2x bound work.',
    },
    {
      question: 'What cover does the approximation produce on the demo path?',
      options: ['[1, 3]', '[0, 2, 4]', '[0, 1, 2, 3]', '[1, 2, 3]'],
      answer: 2,
      explanation:
        'Edge (0,1) is picked first, adding 0 and 1; edge (1,2) is already covered; edge (2,3) adds 2 and 3; (3,4) is covered. Cover: [0, 1, 2, 3].',
    },
    {
      question: 'What is the size of the OPTIMAL vertex cover of the demo path?',
      options: ['1', '2', '3', '4'],
      answer: 1,
      explanation:
        'Vertices [1, 3] cover all four edges of the path 0-1-2-3-4 — size 2, exactly half the approximation, so the 2x bound is tight here.',
    },
    {
      question: 'What guarantee does the 2-approximation give?',
      options: [
        'It always finds the optimum',
        'Its cover is at most twice the optimal size',
        'Its cover is at most one more than optimal',
        'It runs in O(V) time',
      ],
      answer: 1,
      explanation:
        'Every picked edge forces any cover to take at least one of its two endpoints, and the algorithm takes both — so |approx| ≤ 2 × |optimal|.',
    },
    {
      question: 'Why approximate minimum vertex cover at all?',
      options: [
        'It is unsolvable',
        'Minimum vertex cover is NP-hard, so exact answers are exponential in general',
        'Greedy is always optimal',
        'The graph might be directed',
      ],
      answer: 1,
      explanation:
        'Minimum vertex cover is NP-hard (its complement is maximum independent set), so polynomial algorithms settle for a bounded approximation.',
    },
  ],

  // Game of Life (Phase 33) — demo: vertical blinker
  // "0,1,0,0;0,1,0,0;0,1,0,0;0,0,0,0" → horizontal
  // blinker; births (1,0),(1,2); deaths (0,1),(2,1);
  // 3 live cells in both generations; 18 steps.
  'Game of Life': [
    {
      question: 'A live cell survives to the next generation when it has...',
      options: [
        'Exactly 1 live neighbour',
        '2 or 3 live neighbours',
        '4 or more live neighbours',
        'Any number of neighbours',
      ],
      answer: 1,
      explanation:
        'Conway\'s rules: a live cell with 2 or 3 live neighbours survives; fewer (underpopulation) or more (overpopulation) kills it.',
    },
    {
      question: 'A dead cell becomes alive (birth) when it has exactly...',
      options: ['2 live neighbours', '3 live neighbours', '4 live neighbours', '8 live neighbours'],
      answer: 1,
      explanation:
        'Birth needs exactly 3 live neighbours — no more, no fewer.',
    },
    {
      question: 'In the demo, which cells are born in the next generation?',
      options: ['(0,1) and (2,1)', '(1,0) and (1,2)', '(1,1) only', 'None — the pattern dies'],
      answer: 1,
      explanation:
        'The vertical blinker flips horizontal: cells (1,0) and (1,2) each touch all three live cells, so both are born.',
    },
    {
      question: 'In the demo, which cells die?',
      options: ['(1,0) and (1,2)', '(1,1) only', '(0,1) and (2,1)', 'All three live cells'],
      answer: 2,
      explanation:
        'The end cells (0,1) and (2,1) each have only one live neighbour (the centre), so they die of underpopulation; the centre (1,1) has two and survives.',
    },
    {
      question: 'How many live cells are there before and after the demo generation?',
      options: ['3, then 2', '3, then 3', '3, then 5', '5, then 3'],
      answer: 1,
      explanation:
        'The blinker is a period-2 oscillator: 3 live cells in every generation, alternating vertical and horizontal forever.',
    },
  ],

  // Search a 2D Matrix II (Phase 33) — demo
  // [[1,4,7,11],[2,5,8,12],[3,6,9,16],[10,13,14,17]],
  // target 9 found at (2,2); staircase path (0,3)=11 →
  // (0,2)=7 → (1,2)=8 → (2,2)=9; 6 steps.
  'Search a 2D Matrix II': [
    {
      question: 'Where does the staircase search start?',
      options: [
        'Top-left corner',
        'Top-right corner',
        'Bottom-left corner',
        'The centre cell',
      ],
      answer: 1,
      explanation:
        'Starting at the top-right corner, everything to the left is smaller and everything below is larger — each comparison eliminates a whole row or column.',
    },
    {
      question: 'The current cell is LARGER than the target. What happens?',
      options: ['Move down', 'Move left', 'Move right', 'Stop — not found'],
      answer: 1,
      explanation:
        'If the cell is too big, everything below it in the column is even bigger, so the column is eliminated by moving left.',
    },
    {
      question: 'The current cell is SMALLER than the target. What happens?',
      options: ['Move up', 'Move right', 'Move down', 'Stop — not found'],
      answer: 2,
      explanation:
        'If the cell is too small, everything left of it in the row is even smaller, so the row is eliminated by moving down.',
    },
    {
      question: 'Where is the target 9 found in the demo?',
      options: ['(0,2)', '(1,2)', '(2,2)', '(3,1)'],
      answer: 2,
      explanation:
        'The staircase path is (0,3)=11 → (0,2)=7 → (1,2)=8 → (2,2)=9 — found in 4 checks.',
    },
    {
      question: 'What is the time complexity of the staircase search?',
      options: ['O(log(m·n))', 'O(m + n)', 'O(m·n)', 'O(m·log n)'],
      answer: 1,
      explanation:
        'Each step moves left or down, so at most m + n cells are visited before the search finds the target or falls off the grid.',
    },
  ],

  // Kth Smallest in a Sorted Matrix (Phase 33) — demo
  // [[1,5,9],[10,11,13],[12,13,15]], k = 8 → 13; binary
  // search on value, 4 iterations: (1,15,8,2),
  // (9,15,12,6), (13,15,14,8), (13,14,13,8); 6 steps.
  'Kth Smallest in a Sorted Matrix': [
    {
      question: 'What is the 8th smallest element of the demo matrix?',
      options: ['11', '12', '13', '15'],
      answer: 2,
      explanation:
        'Flattened and sorted: 1, 5, 9, 10, 11, 12, 13, 13, 15 — the 8th element is 13.',
    },
    {
      question: 'The binary search in this algorithm runs over...',
      options: [
        'Cell indices',
        'The value range [grid[0][0], grid[R-1][C-1]]',
        'The rows only',
        'The diagonal',
      ],
      answer: 1,
      explanation:
        'It binary-searches the answer value: for a candidate mid, count how many elements are ≤ mid and compare the count with k.',
    },
    {
      question: 'In the first iteration, what are mid and count?',
      options: ['mid 8, count 2', 'mid 9, count 3', 'mid 11, count 5', 'mid 13, count 8'],
      answer: 0,
      explanation:
        'lo=1, hi=15 gives mid=8; only 1 and 5 are ≤ 8, so count=2 < 8 and lo moves to 9.',
    },
    {
      question: 'When count(mid) < k, the search...',
      options: ['Sets hi = mid', 'Sets lo = mid + 1', 'Stops — mid is the answer', 'Restarts from the corner'],
      answer: 1,
      explanation:
        'Fewer than k elements are ≤ mid, so the kth smallest must be larger: lo = mid + 1. Otherwise hi = mid.',
    },
    {
      question: 'How is count(mid) computed efficiently?',
      options: [
        'By scanning every cell',
        'By a staircase walk from the bottom-left corner, O(m + n)',
        'By sorting the matrix first',
        'By binary search on each row only',
      ],
      answer: 1,
      explanation:
        'From the bottom-left: if the cell is ≤ mid, its whole column above counts; otherwise move right. One O(m + n) walk counts everything.',
    },
  ],

  // Median in a Row-Wise Sorted Matrix (Phase 33) — demo
  // [[1,3,5],[2,6,9],[3,6,9]] → median 5; need = 5;
  // iterations (1,9,5,5), (1,5,3,4), (4,5,4,4); 5 steps.
  'Median in a Row-Wise Sorted Matrix': [
    {
      question: 'What is the median of the demo matrix?',
      options: ['3', '5', '6', '9'],
      answer: 1,
      explanation:
        'Sorted, the elements are 1, 2, 3, 3, 5, 6, 6, 9, 9 — the middle (5th) element is 5.',
    },
    {
      question: 'In the algorithm, need = R·C/2 + 1. For the 3×3 demo, need is...',
      options: ['4', '5', '6', '9'],
      answer: 1,
      explanation:
        'need = 9/2 + 1 = 5: the median is the smallest value with at least 5 elements ≤ it.',
    },
    {
      question: 'Why must R·C be odd for this algorithm?',
      options: [
        'So the binary search terminates',
        'So there is a single middle element to return',
        'So rows can be sorted',
        'So the count fits in an int',
      ],
      answer: 1,
      explanation:
        'With an odd number of elements the median is one specific element (rank R·C/2 + 1); with an even count it would average two middle values.',
    },
    {
      question: 'How does each row contribute to count(mid)?',
      options: [
        'By scanning the row',
        'By an upper-bound binary search: the first index > mid',
        'By its first element only',
        'By its last element only',
      ],
      answer: 1,
      explanation:
        'Each row is sorted, so the number of elements ≤ mid in a row is its upper bound of mid — one binary search per row.',
    },
    {
      question: 'What is the first iteration (lo, hi, mid, count) in the demo?',
      options: ['(1, 9, 5, 5)', '(1, 9, 4, 4)', '(3, 6, 4, 4)', '(1, 5, 3, 4)'],
      answer: 0,
      explanation:
        'lo=1 (smallest first element), hi=9 (largest last), mid=5; five elements are ≤ 5, so count=5 ≥ need and hi drops to 5.',
    },
  ],

  // Egg Drop (Phase 33) — demo K = 2 eggs, N = 6 floors
  // → 3 moves; dp rows m=1 [0,1,1], m=2 [0,2,3],
  // m=3 [0,3,6]; 5 steps.
  'Egg Drop': [
    {
      question: 'With 2 eggs and 6 floors, how many moves does the optimal strategy need in the worst case?',
      options: ['2', '3', '4', '6'],
      answer: 1,
      explanation:
        'The demo table reaches 6 floors at m=3 with 2 eggs (dp[3][2] = 6), so 3 moves always suffice — and 2 moves cover only 3 floors.',
    },
    {
      question: 'In this formulation, dp[m][k] means...',
      options: [
        'Moves needed for k floors with m eggs',
        'The maximum floors testable with m moves and k eggs',
        'The probability an egg breaks',
        'The best first drop floor',
      ],
      answer: 1,
      explanation:
        'The table is inverted: dp[m][k] = the most floors you can handle with m moves and k eggs. The answer is the smallest m with dp[m][K] ≥ N.',
    },
    {
      question: 'What is the recurrence for dp[m][k]?',
      options: [
        'dp[m-1][k-1] + dp[m-1][k] + 1',
        'dp[m-1][k] × 2',
        'dp[m][k-1] + 1',
        'max(dp[m-1][k-1], dp[m-1][k])',
      ],
      answer: 0,
      explanation:
        'One drop splits the building: if the egg breaks you have m-1 moves and k-1 eggs below; if it survives, m-1 moves and k eggs above; plus the dropped floor itself.',
    },
    {
      question: 'How many floors can 2 moves and 2 eggs cover?',
      options: ['2', '3', '4', '6'],
      answer: 1,
      explanation:
        'Row m=2 of the demo table is [0, 2, 3]: with 2 moves and 2 eggs you can test at most 3 floors — which is why 6 floors need a third move.',
    },
    {
      question: 'Why is the moves-based table better than the classic dp[eggs][floors] table?',
      options: [
        'It uses less memory in all cases',
        'Each cell is O(1) — no inner loop trying every drop floor',
        'It works with broken eggs only',
        'It needs no base case',
      ],
      answer: 1,
      explanation:
        'The classic formulation minimizes over every possible drop floor inside each cell, costing O(K·N²); the inverted table fills each cell with one addition.',
    },
  ],

  // Burst Balloons (Phase 33) — demo [3,1,5,8] → 167;
  // padded [1,3,1,5,8,1]; 10 interval cells, e.g.
  // (0,2,1,3), (1,4,3,135), (0,4,1,159), (0,5,4,167);
  // 12 steps.
  'Burst Balloons': [
    {
      question: 'What is the maximum coins from bursting [3, 1, 5, 8]?',
      options: ['159', '167', '168', '240'],
      answer: 1,
      explanation:
        'The optimal order earns 167 coins — the full interval (0,5) with balloon 8 burst last gives dp[0][5] = 167.',
    },
    {
      question: 'Why is the array padded with 1s on both ends?',
      options: [
        'To make the array longer',
        'So edge balloons still have a neighbour on each side (worth 1)',
        'To avoid zero values',
        'To sort the balloons',
      ],
      answer: 1,
      explanation:
        'Bursting pays left × balloon × right; the imaginary 1s at both ends act as permanent neighbours worth 1, so every real balloon has two neighbours.',
    },
    {
      question: 'The key insight of the DP is to think of k as...',
      options: [
        'The first balloon burst in the interval',
        'The LAST balloon burst in the interval',
        'The largest balloon',
        'The middle balloon',
      ],
      answer: 1,
      explanation:
        'If k bursts last in (i, j), its neighbours at that moment are exactly a[i] and a[j] — so the gain a[i]·a[k]·a[j] is known, and the two sides are independent subproblems.',
    },
    {
      question: 'What is dp[1][4] in the demo (interval over padded indices 1..4)?',
      options: ['40', '48', '135', '159'],
      answer: 2,
      explanation:
        'Interval (1,4) covers balloons 3,1,5 between boundaries 3 and 8; bursting 5 (k=3) last gives 3·5·8 + dp[1][3] + dp[3][4] = 120 + 15 + 0 = 135.',
    },
    {
      question: 'What is the time complexity of the interval DP?',
      options: ['O(n²)', 'O(n³)', 'O(2^n)', 'O(n log n)'],
      answer: 1,
      explanation:
        'There are O(n²) intervals and each tries O(n) choices of last balloon, giving O(n³) time and O(n²) space.',
    },
  ],

  // Word Break (Phase 33) — demo s = "catsanddog",
  // dict = [cat, cats, and, sand, dog] → true;
  // dp = [T,F,F,T,T,F,F,T,F,F,T]; first-hit splits
  // i=3←0, i=4←0, i=7←3, i=10←7; 12 steps.
  'Word Break': [
    {
      question: 'Can "catsanddog" be segmented with the dictionary [cat, cats, and, sand, dog]?',
      options: ['Yes — cat + sand + dog', 'No', 'Only with "catsand" added', 'Only if words can repeat'],
      answer: 0,
      explanation:
        'dp[10] is true: cat + sand + dog works (and so does cats + and + dog).',
    },
    {
      question: 'What is dp[0] and why?',
      options: [
        'False — the empty string has no words',
        'True — the empty prefix is trivially segmented',
        'Undefined',
        'Equal to the dictionary size',
      ],
      answer: 1,
      explanation:
        'dp[0] = true seeds the DP: the empty prefix needs no words, so a first word starting at index 0 can extend it.',
    },
    {
      question: 'Which prefix length (besides 0) first becomes true in the demo?',
      options: ['1 ("c")', '2 ("ca")', '3 ("cat")', '4 ("cats")'],
      answer: 2,
      explanation:
        'dp = [T,F,F,T,T,F,F,T,F,F,T]: index 3 is the first true after 0, because "cat" is a dictionary word.',
    },
    {
      question: 'The true at i=7 ("catsand") comes from a split at j = ?',
      options: ['0', '3', '4', '7'],
      answer: 1,
      explanation:
        'dp[7] is set from j=3: dp[3] is true ("cat") and s[3..7) = "sand" is in the dictionary.',
    },
    {
      question: 'What is the time complexity of this DP (n = string length)?',
      options: ['O(n)', 'O(n²) substring checks', 'O(2^n)', 'O(n · dictionary size) only'],
      answer: 1,
      explanation:
        'For each of n positions the scan tries up to n split points, each a dictionary lookup — O(n²) checks (hashing makes each near O(1) plus the substring cost).',
    },
  ],

  // Decode Ways (Phase 33) — demo s = "1226" → 5 ways;
  // dp = [1,1,2,3,5]; per position (one-digit,
  // two-digit) ways: (1,0), (1,1), (2,1), (3,2); 6 steps.
  'Decode Ways': [
    {
      question: 'How many ways can "1226" be decoded (A=1 … Z=26)?',
      options: ['3', '4', '5', '6'],
      answer: 2,
      explanation:
        'dp ends at [1, 1, 2, 3, 5]: five decodings — 1|2|2|6, 12|2|6, 1|22|6, 1|2|26, 12|26.',
    },
    {
      question: 'What is dp[0] and why?',
      options: [
        '0 — nothing to decode',
        '1 — the empty prefix has exactly one (empty) decoding',
        '26 — one per letter',
        'It depends on the first digit',
      ],
      answer: 1,
      explanation:
        'dp[0] = 1 is the seed: it lets the first digit (or first pair) count as one way to start.',
    },
    {
      question: 'A single digit s[i-1] contributes dp[i-1] to dp[i] when...',
      options: [
        'It is any digit 0-9',
        'It is not \'0\' (digits 1-9 map to A-I)',
        'It is even',
        'The previous digit is 1 or 2',
      ],
      answer: 1,
      explanation:
        '0 has no letter, so a lone 0 contributes nothing; digits 1-9 each decode to a letter and carry dp[i-1] forward.',
    },
    {
      question: 'The two-digit pair s[i-2..i) contributes dp[i-2] when...',
      options: [
        'It is between 10 and 26 inclusive',
        'It is less than 30',
        'Both digits are non-zero',
        'It is a multiple of 2',
      ],
      answer: 0,
      explanation:
        'Pairs 10-26 map to J-Z. In the demo, i=2 pairs "12" (valid), i=3 pairs "22" (valid), i=4 pairs "26" (valid).',
    },
    {
      question: 'What is dp[2] for the prefix "12" of the demo?',
      options: ['1', '2', '3', '5'],
      answer: 1,
      explanation:
        '"12" decodes two ways: 1|2 (A|B) and 12 (L) — one-digit ways 1 plus two-digit ways 1 gives dp[2] = 2.',
    },
  ],

  // 2-SAT (Phase 34) — demo clauses "1,2;-1,3;-2,-3;2,3"
  // (3 vars, 6 literal nodes, 8 implication edges); SCCs
  // {1,2,5} and {0,3,4}; assignment x1=F, x2=T, x3=F
  // ([0,1,0]); 8 steps.
  '2-SAT': [
    {
      question: 'Which assignment satisfies the demo formula (x1∨x2) ∧ (¬x1∨x3) ∧ (¬x2∨¬x3) ∧ (x2∨x3)?',
      options: ['x1=T, x2=T, x3=F', 'x1=F, x2=T, x3=F', 'x1=F, x2=F, x3=T', 'x1=T, x2=F, x3=T'],
      answer: 1,
      explanation:
        'x1=F forces x2=T (clause 1), and x2=T forces x3=F (clause 3); clause 4 (x2∨x3) then holds via x2. The assignment is [0,1,0].',
    },
    {
      question: 'Clause (a ∨ b) adds which implication edges?',
      options: ['a→b and b→a', '¬a→b and ¬b→a', 'a→¬b and b→¬a', 'only ¬a→b'],
      answer: 1,
      explanation:
        '(a ∨ b) is equivalent to (¬a → b) and also to (¬b → a): if one literal is false, the other must be true. Each clause adds both edges.',
    },
    {
      question: 'When is a 2-SAT formula unsatisfiable?',
      options: [
        'When any SCC has more than 2 nodes',
        'When some variable x and its negation ¬x land in the same SCC',
        'When the implication graph contains any cycle',
        'When a variable appears in no clause',
      ],
      answer: 1,
      explanation:
        'x and ¬x in one SCC means x → ¬x and ¬x → x: the variable would have to be both true and false. Cycles among other literals are fine.',
    },
    {
      question: 'What are the SCCs of the demo implication graph (nodes: ¬x1=0, x1=1, ¬x2=2, x2=3, ¬x3=4, x3=5)?',
      options: ['{0,1,2} and {3,4,5}', '{1,2,5} and {0,3,4}', 'One SCC with all 6 nodes', 'Six singleton SCCs'],
      answer: 1,
      explanation:
        'Kosaraju finds {1,2,5} first, then {0,3,4}. No variable shares an SCC with its negation, so the formula is satisfiable.',
    },
    {
      question: 'How is x2 read as true in the demo?',
      options: [
        'It has the most outgoing edges',
        'Its component comes after ¬x2\'s component in Kosaraju order (comp[x2] > comp[¬x2])',
        'It appears in the first clause',
        'Majority vote over the clauses',
      ],
      answer: 1,
      explanation:
        'x2 is node 3 (in {0,3,4}, the second SCC found) and ¬x2 is node 2 (in {1,2,5}, the first). The later component wins: x2 = true.',
    },
  ],

  // Hamiltonian Cycle (Phase 34) — demo edges
  // (0,1),(0,2),(1,3),(2,3),(3,4),(1,4); backtracking
  // from 0, neighbours ascending; 3 backtracks (removing
  // 2, 4, 3); cycle [0,1,4,3,2,0]; 13 steps.
  'Hamiltonian Cycle': [
    {
      question: 'Which Hamiltonian cycle does the demo search find?',
      options: ['0,1,3,2', '0,1,4,3,2', '0,2,3,4,1', 'No cycle exists'],
      answer: 1,
      explanation:
        'After backtracking, the search settles on 0→1→4→3→2→0: every vertex once, and the last vertex 2 has an edge back to 0.',
    },
    {
      question: 'How many times does the demo search backtrack?',
      options: ['0', '1', '3', '5'],
      answer: 2,
      explanation:
        'Three backtracks: remove 2 (dead end at [0,1,3,2]), remove 4 (no edge 4→2 to close), then remove 3 before trying 1→4.',
    },
    {
      question: 'A full path (all n vertices) is accepted as a Hamiltonian cycle when...',
      options: [
        'It visits vertices in ascending order',
        'The last vertex has an edge back to the start vertex',
        'Every vertex has degree at least 2',
        'The path is the first one tried',
      ],
      answer: 1,
      explanation:
        'Length n alone gives a Hamiltonian path. The cycle additionally needs the closing edge from the last vertex back to vertex 0.',
    },
    {
      question: 'In which order are neighbours tried in the demo?',
      options: ['Random', 'Descending id', 'Ascending id', 'By degree'],
      answer: 2,
      explanation:
        'Ascending id makes the search deterministic: from 1 it tries 3 before 4, which is why the [0,1,3,...] branch is explored (and abandoned) first.',
    },
    {
      question: 'Worst-case running time of naive backtracking for Hamiltonian cycle?',
      options: ['O(V + E)', 'O(V²)', 'O(V!)', 'O(V log V)'],
      answer: 2,
      explanation:
        'In the worst case the search enumerates permutations of the vertices — factorial. (A DP over subsets improves this to O(2^V · V²).)',
    },
  ],

  // Max Independent Set (Phase 34) — demo tree
  // (0,1),(0,2),(1,3),(1,4),(2,5), root 0; post-order
  // [3,4,1,5,2,0]; values 3:(1,0), 4:(1,0), 1:(1,2),
  // 5:(1,0), 2:(1,1), 0:(4,3); chosen {0,3,4,5}, size 4;
  // 8 steps.
  'Max Independent Set': [
    {
      question: 'What is the size of the maximum independent set in the demo tree?',
      options: ['3', '4', '5', '2'],
      answer: 1,
      explanation:
        'The chosen set is {0, 3, 4, 5} — no two adjacent — and the root values are include[0]=4, exclude[0]=3, so the optimum is 4.',
    },
    {
      question: 'What are (include[1], exclude[1]) in the demo?',
      options: ['(2, 1)', '(1, 2)', '(3, 2)', '(1, 1)'],
      answer: 1,
      explanation:
        'include[1] = 1 + exclude[3] + exclude[4] = 1 + 0 + 0 = 1; exclude[1] = max(1,0) + max(1,0) = 2. Skipping 1 and taking both leaves is better.',
    },
    {
      question: 'The recurrence for include[v] is...',
      options: [
        '1 + Σ max(include, exclude)[children]',
        '1 + Σ exclude[children]',
        'Σ include[children]',
        '1 + Σ include[children]',
      ],
      answer: 1,
      explanation:
        'Taking v forbids all its children, so each child must contribute its exclude value; the +1 counts v itself.',
    },
    {
      question: 'During reconstruction, vertex v is taken when...',
      options: [
        'include[v] > exclude[v], always',
        'Its parent was not taken and include[v] ≥ exclude[v]',
        'v is a leaf',
        'exclude[v] = 0',
      ],
      answer: 1,
      explanation:
        'A vertex can only be taken if its parent is out; among free vertices the DP values decide, ties going to include. Node 2 (1,1) loses to its parent 0.',
    },
    {
      question: 'Why is maximum independent set polynomial on trees but NP-hard on general graphs?',
      options: [
        'Trees are always smaller',
        'On a tree each subtree interacts with the rest only through its root, so two values per node suffice',
        'Trees have maximum degree 3',
        'It is NP-hard on trees too',
      ],
      answer: 1,
      explanation:
        'Cycles create interactions the DP cannot summarise locally. On a tree, include/exclude per node captures everything — O(n) total.',
    },
  ],

  // Dominating Set (Phase 34) — demo path
  // (0,1),(1,2),(2,3),(3,4),(4,5),(5,6); greedy picks
  // 1, 4, 5; covered snapshots [0,1,2] → [0,1,2,3,4,5] →
  // [0,1,2,3,4,5,6]; 5 steps.
  'Dominating Set': [
    {
      question: 'Which dominating set does the greedy algorithm pick on the demo path of 7 vertices?',
      options: ['{1, 4}', '{1, 4, 5}', '{0, 2, 4, 6}', '{2, 5}'],
      answer: 1,
      explanation:
        'Picks: 1 covers {0,1,2}, 4 covers {3,4,5}, and 5 finishes {6} (tie with 6 broken by lower id). The set is {1, 4, 5}.',
    },
    {
      question: 'A vertex in a dominating set dominates...',
      options: ['Only its neighbours', 'Itself and its neighbours', 'Its whole connected component', 'Vertices at distance 2'],
      answer: 1,
      explanation:
        'Domination means every vertex is either in the set or adjacent to a member — a chosen vertex covers itself plus its neighbours.',
    },
    {
      question: 'After the first greedy pick (vertex 1), which vertices are covered?',
      options: ['{1}', '{0, 1, 2}', '{0, 1, 2, 3}', '{1, 2}'],
      answer: 1,
      explanation:
        'Vertex 1 covers itself and its path neighbours 0 and 2 — 3 vertices, the best possible first gain on this path.',
    },
    {
      question: 'Each greedy round picks the vertex that...',
      options: [
        'Has the highest degree in the whole graph',
        'Covers the most still-uncovered vertices (ties: lowest id)',
        'Is the middle vertex',
        'Has the lowest id overall',
      ],
      answer: 1,
      explanation:
        'Raw degree is misleading once vertices are covered; the gain that matters is newly covered vertices. The final pick 5 vs 6 ties at gain 1, so the lower id wins.',
    },
    {
      question: 'What is the size of a minimum dominating set of a 7-vertex path?',
      options: ['2', '3', '4', '5'],
      answer: 1,
      explanation:
        'Each vertex dominates at most 3 path vertices, so 2 vertices cover at most 6 < 7. Three suffice (e.g. {1, 3, 5}) — and greedy also achieves 3 here.',
    },
  ],

  // Regex Matching (Phase 34) — demo s = "aab", p = "c*a*b"
  // → true; table [[1,0,1,0,1,0],[0,0,0,1,1,0],
  // [0,0,0,0,1,0],[0,0,0,0,0,1]]; dp[3][5] = 1; 15 cells;
  // 17 steps.
  'Regex Matching': [
    {
      question: 'Does the pattern "c*a*b" match the string "aab"?',
      options: ['No', 'Yes', 'Only with "." in the pattern', 'Only partially'],
      answer: 1,
      explanation:
        'c* matches zero c\'s, a* matches "aa", and b matches "b" — the whole string is consumed, so dp[3][5] = 1.',
    },
    {
      question: 'In regex matching, "*" means...',
      options: [
        'Any single character',
        'Zero or more repetitions of the preceding element',
        'One or more repetitions',
        'End of the string',
      ],
      answer: 1,
      explanation:
        '"x*" matches "", "x", "xx", … — the star applies to the element right before it, and zero repetitions are allowed.',
    },
    {
      question: 'Why is dp[0][2] = 1 in the demo (empty string against "c*")?',
      options: [
        '"*" matches any character, including none',
        '"c*" can match zero c\'s, so dp[0][2] = dp[0][0] = 1',
        'The first row is initialised to 1',
        '"." matches the empty string',
      ],
      answer: 1,
      explanation:
        'The base row propagates through stars: dp[0][j] = dp[0][j-2] when p[j-1] is "*". "c*" and then "c*a*" both match the empty string.',
    },
    {
      question: 'When p[j-1] is "*", dp[i][j] is...',
      options: [
        'dp[i-1][j-1]',
        'dp[i][j-2] (use the star zero times) OR (dp[i-1][j] and the starred element matches s[i-1])',
        'dp[i-1][j] always',
        'Always false',
      ],
      answer: 1,
      explanation:
        'Two ways: skip the "x*" pair entirely, or let it consume s[i-1] (if x matches it, or x is ".") and stay in the same column to possibly consume more.',
    },
    {
      question: 'What is dp[3][5] in the demo — the full "aab" against the full "c*a*b"?',
      options: ['0', '1', '2', 'Undefined'],
      answer: 1,
      explanation:
        'The bottom-right cell is the answer: 1 (true). The last row is [0,0,0,0,0,1] — only the complete pattern matches the complete string.',
    },
  ],

  // Wildcard Matching (Phase 34) — demo s = "adceb",
  // p = "*a*b" → true; table [[1,1,0,0,0],[0,1,1,1,0],
  // [0,1,0,1,0],[0,1,0,1,0],[0,1,0,1,0],[0,1,0,1,1]];
  // 20 cells; 22 steps.
  'Wildcard Matching': [
    {
      question: 'Does the pattern "*a*b" match the string "adceb"?',
      options: ['No', 'Yes', 'Only "ab" would match', 'Only with "?" added'],
      answer: 1,
      explanation:
        'The first "*" matches "", "a" matches "a", the second "*" matches "dce", and "b" matches "b" — dp[5][4] = 1.',
    },
    {
      question: 'In wildcard matching, "*" matches...',
      options: [
        'The preceding character, repeated',
        'Any sequence of characters, including the empty sequence',
        'Exactly one character',
        'Only letters',
      ],
      answer: 1,
      explanation:
        'Unlike regex, the wildcard "*" stands alone: it absorbs any run of characters (possibly none). "?" is the single-character wildcard.',
    },
    {
      question: 'When p[j-1] is "*", dp[i][j] = ...',
      options: ['dp[i-1][j-1]', 'dp[i][j-1] OR dp[i-1][j]', 'dp[i][j-2]', 'dp[i-1][j] only'],
      answer: 1,
      explanation:
        'Either the "*" matches nothing more (dp[i][j-1]) or it absorbs s[i-1] and stays available (dp[i-1][j]).',
    },
    {
      question: 'How does wildcard "*" differ from regex "*"?',
      options: [
        'They are identical',
        'Regex "*" repeats the element before it; wildcard "*" by itself matches any run of characters',
        'Wildcard "*" must follow "?"',
        'Regex "*" matches only the empty string',
      ],
      answer: 1,
      explanation:
        'That is why the recurrences differ: regex looks back two columns (dp[i][j-2]) to skip an "x*" pair, wildcard looks back one (dp[i][j-1]).',
    },
    {
      question: 'What is dp[0][1] in the demo (empty string against "*")?',
      options: ['0', '1 — "*" matches the empty sequence', 'Undefined', '2'],
      answer: 1,
      explanation:
        'The base row propagates through leading stars: dp[0][j] = dp[0][j-1] when p[j-1] is "*", so dp[0][1] = dp[0][0] = 1.',
    },
  ],

  // Palindrome Partitioning (Phase 34) — demo s = "aab" →
  // 2 partitions ([a,a,b], [aa,b]); pal matrix
  // [[1,1,0],[0,1,0],[0,0,1]]; 7 cut checks; 9 steps.
  'Palindrome Partitioning': [
    {
      question: 'How many palindrome partitions does "aab" have?',
      options: ['1', '2', '3', '4'],
      answer: 1,
      explanation:
        'Two: [a, a, b] and [aa, b]. The whole string "aab" is not a palindrome, so there is no third partition.',
    },
    {
      question: 'Which substrings of "aab" are palindromes (pal[i][j] = 1)?',
      options: [
        'Only "aa"',
        'The single characters "a", "a", "b" and "aa" — pal[0][1] = 1 but pal[0][2] = 0',
        'All six substrings',
        'Only the single characters',
      ],
      answer: 1,
      explanation:
        'pal = [[1,1,0],[0,1,0],[0,0,1]]: length-1 substrings always qualify, "aa" qualifies, "ab" and "aab" do not.',
    },
    {
      question: 'The palindrome table is built efficiently by...',
      options: [
        'Two-pointer checking each substring from scratch',
        'pal[i][j] = (s[i] == s[j] and pal[i+1][j-1]), filled by increasing length',
        'Reversing the string once',
        'Manacher\'s algorithm only',
      ],
      answer: 1,
      explanation:
        'A substring is a palindrome when its ends match and the inside is a palindrome — O(1) per cell once shorter lengths are known.',
    },
    {
      question: 'In the DFS, the cut (start, end) recurses to end+1 when...',
      options: [
        'Always',
        'Only when pal[start][end] is true',
        'Only at the last character',
        'When end - start is odd',
      ],
      answer: 1,
      explanation:
        'Non-palindromic pieces are pruned immediately: of the 7 cut checks in the demo, (1,2) and (0,2) fail and never recurse.',
    },
    {
      question: 'How many cut checks does the demo make (steps between build and final)?',
      options: ['3', '5', '7', '9'],
      answer: 2,
      explanation:
        'Seven checks in DFS order: (0,0), (1,1), (2,2), (1,2), (0,1), (2,2), (0,2) — plus build and final makes 9 steps.',
    },
  ],

  // Distinct Subsequences (Phase 34) — demo s = "babgbag",
  // t = "bag" → 5; table [[1,0,0,0],[1,1,0,0],[1,1,1,0],
  // [1,2,1,0],[1,2,1,1],[1,3,1,1],[1,3,4,1],[1,3,4,5]];
  // 21 cells; 23 steps.
  'Distinct Subsequences': [
    {
      question: 'In how many ways does "bag" appear as a subsequence of "babgbag"?',
      options: ['3', '4', '5', '7'],
      answer: 2,
      explanation:
        'dp[7][3] = 5: choose one of the b\'s, then an a after it, then a g after that — five index triples work.',
    },
    {
      question: 'Why is dp[i][0] = 1 for every i?',
      options: [
        'The empty string t is a subsequence of every prefix in exactly one way',
        'The table is initialised to 1',
        's contains no repeated characters',
        'Only dp[0][0] is 1; the rest are 0',
      ],
      answer: 0,
      explanation:
        'Matching an empty target needs no characters at all — there is exactly one way (choose nothing), for any prefix of s.',
    },
    {
      question: 'When s[i-1] == t[j-1], dp[i][j] = ...',
      options: ['dp[i-1][j-1] only', 'dp[i-1][j] + dp[i-1][j-1]', 'dp[i-1][j] only', 'dp[i][j-1]'],
      answer: 1,
      explanation:
        'Two disjoint choices: skip s[i-1] (dp[i-1][j]) or use it to match t[j-1] (dp[i-1][j-1]). Both are counted.',
    },
    {
      question: 'When s[i-1] != t[j-1], dp[i][j] = ...',
      options: ['0', 'dp[i-1][j] (skip s[i-1])', 'dp[i-1][j-1]', 'dp[i][j-1]'],
      answer: 1,
      explanation:
        'A character that cannot match t[j-1] can only be skipped, carrying the count from the row above.',
    },
    {
      question: 'What is dp[3][1] in the demo (prefix "bab" against "b")?',
      options: ['1', '2', '3', '0'],
      answer: 1,
      explanation:
        '"bab" contains two b\'s, each a valid one-character subsequence: row 3 of the table is [1,2,1,0], so dp[3][1] = 2.',
    },
  ],

  // Matrix Exponentiation (Phase 34) — demo M = "1,1;1,0"
  // (Fibonacci matrix), n = 10 → [[89,55],[55,34]]; bit
  // steps (10,0), (5,1), (2,0), (1,1); 6 steps.
  'Matrix Exponentiation': [
    {
      question: 'What is [[1,1],[1,0]]^10 (the Fibonacci matrix to the 10th power)?',
      options: ['[[55,34],[34,21]]', '[[89,55],[55,34]]', '[[34,21],[21,13]]', '[[144,89],[89,55]]'],
      answer: 1,
      explanation:
        'M^n = [[F(n+1), F(n)],[F(n), F(n-1)]]. For n=10: F(11)=89, F(10)=55, F(9)=34 — so [[89,55],[55,34]].',
    },
    {
      question: 'The bits of 10 = 1010₂, processed least-significant first, are...',
      options: ['1, 0, 1, 0', '0, 1, 0, 1', '1, 1, 0, 0', '0, 0, 1, 1'],
      answer: 1,
      explanation:
        'The demo bit steps are (10,0), (5,1), (2,0), (1,1): read the exponent\'s bits from the bottom up — 0, 1, 0, 1.',
    },
    {
      question: 'When the current bit is 1, the algorithm...',
      options: [
        'Squares the result',
        'Multiplies the result by the base, then squares the base for the next bit',
        'Adds the base to the result',
        'Doubles the exponent',
      ],
      answer: 1,
      explanation:
        'result starts at the identity. A set bit folds the current base (M^(2^k)) into the result; the base is squared every step regardless.',
    },
    {
      question: 'After the second bit step (remaining exponent 5, bit 1), the result matrix is...',
      options: ['The identity [[1,0],[0,1]]', '[[2,1],[1,1]]', '[[5,3],[3,2]]', '[[89,55],[55,34]]'],
      answer: 1,
      explanation:
        'The first set bit multiplies the identity by base = M² = [[2,1],[1,1]]. The [[5,3],[3,2]] at that point is the squared base (M⁴), not the result.',
    },
    {
      question: 'Computing M^n by binary exponentiation takes how many matrix multiplications?',
      options: ['n', 'O(log n)', 'n²', '2^n'],
      answer: 1,
      explanation:
        'One squaring per bit plus one multiply per set bit: O(log n) multiplications instead of n. The demo needs 4 bit steps for n=10.',
    },
  ],

  // Spiral Generation (Phase 34) — demo n = 4; grid
  // [[1,2,3,4],[12,13,14,5],[11,16,15,6],[10,9,8,7]];
  // first cell (0,0,1), last (2,1,16); 16 cells; 18 steps.
  'Spiral Generation': [
    {
      question: 'In the generated 4×4 spiral, where does 16 land?',
      options: ['(1,1)', '(2,1)', '(2,2)', '(3,3)'],
      answer: 1,
      explanation:
        'The inner 2×2 ring is filled 13, 14, 15, 16 — the last value ends at row 2, column 1 (0-based).',
    },
    {
      question: 'What is the first row of the generated 4×4 spiral?',
      options: ['[1, 2, 3, 4]', '[12, 13, 14, 5]', '[1, 12, 11, 10]', '[4, 3, 2, 1]'],
      answer: 0,
      explanation:
        'The walk starts at the top-left and goes right: 1, 2, 3, 4 across the top, then down the right side with 5, 6, 7.',
    },
    {
      question: 'The walk order for each ring is...',
      options: [
        'Down, right, up, left',
        'Top row left→right, right column top→bottom, bottom row right→left, left column bottom→top',
        'Diagonals from the corners',
        'Columns first, then rows',
      ],
      answer: 1,
      explanation:
        'Clockwise from the top-left, shrinking the top/bottom/left/right boundaries after each side — that produces the spiral.',
    },
    {
      question: 'Why guard the bottom-row and left-column passes with top≤bottom / left≤right?',
      options: [
        'For speed',
        'So a single remaining row or column is not written twice',
        'To skip the corners',
        'They are optional micro-optimisations',
      ],
      answer: 1,
      explanation:
        'When the ring collapses to one row (odd n, centre), the bottom pass would retrace the top pass without the guard, overwriting values.',
    },
    {
      question: 'Cell (1,1) of the demo grid holds...',
      options: ['13', '16', '5', '12'],
      answer: 0,
      explanation:
        'Row 1 is [12, 13, 14, 5]: the inner ring starts at (1,1) with 13, right after the outer ring finishes at 12.',
    },
  ],

  // Reshape Matrix (Phase 34) — demo "1,2;3,4;5,6" (3×2)
  // reshaped to 2×3 → [[1,2,3],[4,5,6]]; 6 elements;
  // 8 steps.
  'Reshape Matrix': [
    {
      question: 'Reshaping [[1,2],[3,4],[5,6]] to 2×3 gives...',
      options: ['[[1,3,5],[2,4,6]]', '[[1,2,3],[4,5,6]]', '[[1,2],[3,4],[5,6]]', 'Invalid — shapes must match'],
      answer: 1,
      explanation:
        'Flatten row-major to [1,2,3,4,5,6], then refill a 2×3 grid row by row: [[1,2,3],[4,5,6]].',
    },
    {
      question: 'Flat index 4 (value 5) lands at which cell of the new 2×3 grid?',
      options: ['(0,4)', '(1,1)', '(2,0)', '(1,0)'],
      answer: 1,
      explanation:
        'Row = 4 // 3 = 1, column = 4 % 3 = 1. Value 5 sits at (1,1) in [[1,2,3],[4,5,6]].',
    },
    {
      question: 'A reshape is only valid when...',
      options: [
        'The new row count equals the old row count',
        'New rows × new cols equals the total element count',
        'The matrix is square',
        'New cols ≤ old cols',
      ],
      answer: 1,
      explanation:
        'Reshape only rearranges elements: 3×2 = 6 elements can become 2×3, 1×6 or 6×1, but never 2×2 or 4×2.',
    },
    {
      question: 'The flattening order used by reshape is...',
      options: ['Column-major', 'Row-major (row by row, left to right)', 'Spiral', 'Diagonal'],
      answer: 1,
      explanation:
        'Row-major order is preserved end to end: the k-th element of the flat list fills the k-th cell of the new grid in row-major order.',
    },
    {
      question: 'If the target shape does not match the element count, the classic problem says to...',
      options: ['Pad with zeros', 'Return the original matrix unchanged', 'Throw an exception', 'Truncate the extra elements'],
      answer: 1,
      explanation:
        'LeetCode 566: when the reshape is impossible, return the original matrix as-is. The visualizer rejects such input instead.',
    },
  ],

  // Toeplitz Check (Phase 34) — demo "1,2,3;4,1,2;5,4,1"
  // → true; 4 comparisons (1,1),(1,2),(2,1),(2,2);
  // false instance [[1,2],[2,2]]; 6 steps.
  'Toeplitz Check': [
    {
      question: 'Is [[1,2,3],[4,1,2],[5,4,1]] a Toeplitz matrix?',
      options: ['No', 'Yes — every descending diagonal is constant', 'Only the main diagonal is constant', 'Cannot tell without the transpose'],
      answer: 1,
      explanation:
        'Diagonals: 1,1,1 / 2,2 / 4,4 / 3 / 5 — each descending diagonal repeats one value, so the matrix is Toeplitz.',
    },
    {
      question: 'The check compares cell (r, c) with...',
      options: ['(r, c-1)', '(r-1, c-1)', '(r-1, c)', '(0, 0)'],
      answer: 1,
      explanation:
        '(r-1, c-1) is the previous cell on the same descending diagonal. Equality with the neighbour chains to the whole diagonal.',
    },
    {
      question: 'How many comparisons does the 3×3 demo make?',
      options: ['9', '4', '6', '8'],
      answer: 1,
      explanation:
        'Only cells with r≥1 and c≥1 are compared: (R-1)×(C-1) = 2×2 = 4 checks, all passing.',
    },
    {
      question: 'Which matrix is NOT Toeplitz?',
      options: ['[[1,2,3],[4,1,2],[5,4,1]]', '[[1,2],[2,2]]', '[[7]]', '[[1,2],[3,1]]'],
      answer: 1,
      explanation:
        'In [[1,2],[2,2]] the main diagonal is 1, 2 — cell (1,1)=2 ≠ cell (0,0)=1, so the check fails.',
    },
    {
      question: 'A matrix is Toeplitz when...',
      options: [
        'All rows are equal',
        'Every descending diagonal (top-left to bottom-right) is constant',
        'It is symmetric',
        'Only the main diagonal is constant',
      ],
      answer: 1,
      explanation:
        'Toeplitz means each diagonal parallel to the main one holds a single repeated value — the property the (r-1,c-1) comparison verifies.',
    },
  ],
};

export default QUIZ_DATA;
