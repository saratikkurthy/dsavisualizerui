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
};

export default QUIZ_DATA;
