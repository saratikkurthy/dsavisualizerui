// e-Lecture slides — short guided lessons per module, with a
// "Try it live" link that opens the matching visualizer with a
// pre-filled input. Keyed by module id; tryIt.module uses the
// App nav keys (note: 'list' for Linked List).
// Complexities are exactly as specified in PHASE4-DESIGN.md.

export const LECTURE_DATA = {
  sorting: {
    title: 'Sorting',
    slides: [
      {
        title: 'Why sorting matters',
        body: 'Sorting puts data in order so everything else gets faster: searching, merging, and finding the smallest or largest value all become easy once the array is sorted. Almost every real system sorts — search results, leaderboards, database indexes. The question is never whether to sort, but which algorithm fits the data.',
        bullets: [
          'Sorted data enables binary search in O(log n).',
          'Different algorithms trade speed, memory, and simplicity.',
          'No single sort is best for every input.',
        ],
      },
      {
        title: 'Bubble Sort',
        body: 'Bubble sort walks the array comparing neighbours and swapping any pair that is out of order. After each pass the largest unsorted element has bubbled to the end. It is simple to write and easy to follow, which is why it is usually the first sort people learn.',
        bullets: [
          'Time: O(n^2), best O(n) with an early exit when no swaps happen.',
          'Space: O(1) — sorts in place.',
          'Stable: equal elements keep their relative order.',
        ],
        tryIt: { module: 'sorting', input: '5,2,8,1,6,3' },
      },
      {
        title: 'Selection Sort',
        body: 'Selection sort splits the array into a sorted part and an unsorted part. Each pass finds the smallest element in the unsorted part and swaps it into place. It makes very few swaps — exactly one per pass — but it always scans the whole unsorted part, so it never gets faster on nearly-sorted data.',
        bullets: [
          'Time: O(n^2) in every case.',
          'Space: O(1) — sorts in place.',
          'Not stable: swapping can reorder equal elements.',
        ],
        tryIt: { module: 'sorting', input: '5,2,8,1,6,3' },
      },
      {
        title: 'Insertion Sort',
        body: 'Insertion sort builds the sorted part one element at a time: take the next element and slide it left until it sits between two values that belong around it. It is the sort humans use when sorting playing cards, and it is excellent on data that is already nearly sorted.',
        bullets: [
          'Time: O(n^2), best O(n) on sorted input.',
          'Space: O(1) — sorts in place.',
          'Stable, and fast for small or nearly-sorted arrays.',
        ],
        tryIt: { module: 'sorting', input: '5,2,8,1,6,3' },
      },
      {
        title: 'Merge Sort',
        body: 'Merge sort is divide and conquer: split the array in half, sort each half the same way, then merge the two sorted halves back together. Merging is linear — walk both halves and always take the smaller front element. It is the classic guaranteed-fast sort.',
        bullets: [
          'Time: O(n log n) in every case.',
          'Space: O(n) extra — merging needs a temporary array.',
          'Stable, and the go-to sort when worst-case time matters.',
        ],
        tryIt: { module: 'sorting', input: '5,2,8,1,6,3' },
      },
      {
        title: 'Quick Sort',
        body: 'Quick sort picks a pivot, partitions the array so everything smaller than the pivot goes left and everything larger goes right, then sorts each side the same way. On average it is the fastest comparison sort, which is why most standard libraries use a variant of it.',
        bullets: [
          'Time: O(n log n) average, O(n^2) worst (bad pivot every time).',
          'Space: O(log n) for the recursion stack.',
          'Not stable in the usual Lomuto/Hoare forms.',
        ],
        tryIt: { module: 'sorting', input: '5,2,8,1,6,3' },
      },
      {
        title: 'Counting Sort',
        body: 'Counting sort does not compare elements at all. It counts how many times each value appears, turns those counts into positions, then places each element from the end (which keeps it stable). It only works when the values are small non-negative integers — the count array is as long as the largest value.',
        bullets: [
          'Time: O(n + k), where k is the largest value.',
          'Space: O(k) for the count array.',
          'Only for small integer ranges — max 100 here.',
        ],
        tryIt: { module: 'sorting', input: '4,2,2,8,3,3,1' },
      },
      {
        title: 'Radix Sort',
        body: 'Radix sort also avoids comparisons: it sorts digit by digit, from the least significant digit to the most, using a stable sort (counting sort) at each digit. After the ones pass the numbers are ordered by ones digit; after the tens pass, by tens — and so on until the whole number is ordered.',
        bullets: [
          'Time: O(d(n + k)), where d is the number of digits.',
          'Space: O(n + k) for the buckets.',
          'Only for non-negative integers — max 999999 here.',
        ],
        tryIt: { module: 'sorting', input: '170,45,75,90,802,24,2,66' },
      },
      {
        title: 'Heap Sort',
        body: 'Heap sort turns the array into a max-heap — a tree where every parent is larger than its children — then repeatedly moves the largest element (the root) to the end of the array and fixes the heap on what remains. Each move puts one more element in its final place. It is the only comparison sort here that guarantees O(n log n) time while using no extra memory.',
        bullets: [
          'Time: O(n log n) — build the heap in O(n), then n extractions at O(log n) each.',
          'Space: O(1) — sorts in place.',
          'Not stable: equal elements can change order.',
        ],
        tryIt: { module: 'sorting', input: '4,10,3,5,1' },
      },
      {
        title: 'Shell Sort',
        body: 'Shell sort is insertion sort with a twist: instead of comparing neighbours, it compares elements a gap apart, starting with a wide gap (half the array) and shrinking it to 1. Wide gaps move out-of-place elements a long way in one swap, so by the time the gap is 1 the array is nearly sorted and the final pass is fast.',
        bullets: [
          'Time: about O(n log n) on average, O(n^2) worst.',
          'Space: O(1) — sorts in place.',
          'Not stable in general; the gap sequence decides the exact cost.',
        ],
        tryIt: { module: 'sorting', input: '5,2,8,1,6,3' },
      },
      {
        title: 'Bucket Sort',
        body: 'Bucket sort groups the values by size instead of comparing them. Each value goes into the bucket of its tens digit — bucket index is value // 10 — then each bucket is sorted on its own (insertion sort, since buckets are small) and the buckets are collected back in order. On [29, 25, 3, 49, 9, 37, 21, 43] there are 5 buckets: [3, 9], [], [29, 25, 21], [37], [49, 43] — sorting each and collecting gives [3, 9, 21, 25, 29, 37, 43, 49].',
        bullets: [
          'Bucket index is value // 10: 37 goes in bucket 3, 29 in bucket 2.',
          'Time: O(n + k) average, O(n^2) worst — when every value lands in one bucket it degrades to insertion sort.',
          'Space: O(n + k) for the buckets.',
          'Only for non-negative integers — max 99 here, at most 10 values.',
        ],
        tryIt: { module: 'sorting', input: '29,25,3,49,9,37,21,43' },
      },
      {
        title: 'QuickSelect: find the k-th smallest',
        body: 'QuickSelect finds the k-th smallest element without sorting the whole array. It partitions exactly like QuickSort — last element as pivot, everything smaller to the left — then looks at where the pivot landed. If the pivot is at index k − 1 (k is 1-based), that is the answer. If it landed further right, the answer is to the left; if further left, to the right — and only that side is searched. On [7, 10, 4, 3, 20, 15] with k = 3: partition with pivot 15 lands at index 4 (k is to the left); partition [0..3] with pivot 3 lands at index 0 (k is to the right); partition [1..3] with pivot 7 lands at index 2 — found: the 3rd smallest is 7.',
        bullets: [
          'Same partitions as QuickSort, but only one side is recursed into.',
          'Average O(n), worst O(n^2) — same as QuickSort.',
          'k is 1-based: k = 1 is the minimum.',
          'The found element renders green in the visualizer.',
        ],
        tryIt: { module: 'sorting', input: '7,10,4,3,20,15' },
      },
      {
        title: 'Complexity & when to use which',
        body: 'Comparison sorts cannot beat O(n log n) in the worst case — that is a proven lower bound. Merge sort guarantees it; quick sort usually beats it in practice. When the values are small integers, counting and radix sort break the bound by not comparing at all.',
        bullets: [
          'Small or nearly sorted: insertion sort.',
          'Guaranteed O(n log n): merge sort.',
          'Fastest in practice: quick sort.',
          'Guaranteed O(n log n) with no extra memory: heap sort.',
          'Small integer range: counting or radix sort.',
        ],
      },
    ],
  },

  stack: {
    title: 'Stack',
    slides: [
      {
        title: 'What a stack is',
        body: 'A stack is a last-in, first-out (LIFO) structure: the last thing pushed on is the first thing popped off, like a stack of plates. You only ever touch the top. Every function call your program makes lives on a stack — that is why this structure shows up everywhere.',
        bullets: [
          'Only two operations: push (add to top) and pop (remove from top).',
          'Real uses: undo, back button, function call stack, expression evaluation.',
        ],
      },
      {
        title: 'How push and pop work',
        body: 'Push adds a value on top of the stack. Pop removes the top value and hands it back. Peeking reads the top without removing it. If you pop an empty stack, that is an error — always check first.',
        bullets: [
          'Push: place the new value on top.',
          'Pop: take the top value off and return it.',
          'Peek: look at the top without removing it.',
        ],
        tryIt: { module: 'stack', input: '1,2,3' },
      },
      {
        title: 'Worked example',
        body: 'Start with the stack 1, 2, 3 (3 on top). Push 4 — the stack becomes 1, 2, 3, 4. Pop — 4 comes off and the stack is back to 1, 2, 3. Pop again — 3 comes off. The order values leave is the reverse of the order they arrived: that is LIFO in action.',
        bullets: [
          'Push 4 onto [1, 2, 3] → [1, 2, 3, 4].',
          'Pop → returns 4, stack is [1, 2, 3].',
          'Pop → returns 3, stack is [1, 2].',
        ],
        tryIt: { module: 'stack', input: '1,2,3' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'Push and pop are both O(1) — they only ever touch the top, so the size of the stack does not matter. Use a stack whenever the most recent item is the one you need next: undo history, matching brackets, depth-first traversal, or evaluating expressions.',
        bullets: [
          'Push: O(1). Pop: O(1).',
          'Use it when the last thing in is the first thing out.',
          'Do not use it when you need to reach into the middle.',
        ],
      },
      {
        title: 'Stack vs Queue',
        body: 'A stack is LIFO; a queue is FIFO — first in, first out. Undo needs a stack (undo the most recent action first). A print queue needs a queue (print the oldest job first). Pick the one whose removal order matches your problem.',
        bullets: [
          'Stack: undo, back button, recursion.',
          'Queue: print jobs, requests, breadth-first traversal.',
        ],
      },
    ],
  },

  queue: {
    title: 'Queue',
    slides: [
      {
        title: 'What a queue is',
        body: 'A queue is a first-in, first-out (FIFO) structure: the first thing enqueued is the first thing dequeued, like a line at a shop. New items join at the rear; items leave from the front. Every request your backend handles waits in a queue.',
        bullets: [
          'Only two operations: enqueue (add at rear) and dequeue (remove from front).',
          'Real uses: print jobs, web requests, task scheduling, breadth-first search.',
        ],
      },
      {
        title: 'How enqueue and dequeue work',
        body: 'Enqueue adds a value at the rear of the queue. Dequeue removes the front value and hands it back. Peeking reads the front without removing it. Dequeuing an empty queue is an error — always check first.',
        bullets: [
          'Enqueue: add at the rear.',
          'Dequeue: take from the front and return it.',
          'Peek: look at the front without removing it.',
        ],
        tryIt: { module: 'queue', input: '1,2,3' },
      },
      {
        title: 'Worked example',
        body: 'Start with the queue 1, 2, 3 (1 at the front). Enqueue 4 — the queue becomes 1, 2, 3, 4. Dequeue — 1 leaves and the queue is 2, 3, 4. Dequeue again — 2 leaves. Values leave in exactly the order they arrived: that is FIFO in action.',
        bullets: [
          'Enqueue 4 onto [1, 2, 3] → [1, 2, 3, 4].',
          'Dequeue → returns 1, queue is [2, 3, 4].',
          'Dequeue → returns 2, queue is [3, 4].',
        ],
        tryIt: { module: 'queue', input: '1,2,3' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'Enqueue and dequeue are both O(1) — they only ever touch the ends, so the size of the queue does not matter. Use a queue whenever the oldest item should be handled first: fair scheduling, buffering, or processing requests in arrival order.',
        bullets: [
          'Enqueue: O(1). Dequeue: O(1).',
          'Use it when the first thing in should be the first thing out.',
          'A circular array or linked list both give O(1) ends.',
        ],
      },
      {
        title: 'Queue vs Stack',
        body: 'A queue is FIFO; a stack is LIFO. A queue is fair — the earliest arrival is served first. A stack is recency-first — the latest arrival is served first. Breadth-first search uses a queue; depth-first search uses a stack.',
        bullets: [
          'Queue: breadth-first search, scheduling, buffering.',
          'Stack: depth-first search, undo, recursion.',
        ],
      },
    ],
  },

  linkedlist: {
    title: 'Linked List',
    slides: [
      {
        title: 'What a linked list is',
        body: 'A linked list is a chain of nodes: each node holds a value and a pointer to the next node. Unlike an array, the nodes do not sit side by side in memory — each one just knows where the next one is. That makes inserting and deleting cheap, because nothing has to shift.',
        bullets: [
          'Each node: a value + a next pointer.',
          'The list ends with a null pointer.',
          'No fixed size — it grows one node at a time.',
        ],
      },
      {
        title: 'How insert and delete work',
        body: 'To insert at the head, point the new node at the old head and make it the new head — no other node moves. To delete, bypass the node: point its predecessor at its successor. Inserting or deleting by index means walking to that position first, one node at a time.',
        bullets: [
          'Insert at head: rewire two pointers, done.',
          'Delete: bypass the node — point around it.',
          'By index: walk to the position, then rewire.',
        ],
        tryIt: { module: 'list', input: '1,2,3,4' },
      },
      {
        title: 'Worked example',
        body: 'Start with 1 → 2 → 3 → 4 → null. Insert 5 at index 1: walk to node 1, point the new node at 2, point node 1 at the new node — the list is now 1 → 5 → 2 → 3 → 4. Delete index 1: point node 1 at 2 and the list is back to 1 → 2 → 3 → 4.',
        bullets: [
          'Insert 5 at index 1 → 1 → 5 → 2 → 3 → 4.',
          'Delete index 1 → 1 → 2 → 3 → 4.',
          'Search for 3: check 1, 2, then find 3.',
        ],
        tryIt: { module: 'list', input: '1,2,3,4' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'Insert and delete at the head are O(1) — just rewire pointers. By index they are O(n), because you walk there first. Search is O(n) — there is no index to jump to, so you check nodes one by one. Use a linked list when you insert and delete a lot and rarely need random access.',
        bullets: [
          'Insert/delete at head: O(1). By index: O(n).',
          'Search: O(n).',
          'Arrays win on random access; lists win on inserts/deletes.',
        ],
      },
      {
        title: 'Array vs Linked List',
        body: 'Arrays give O(1) access by index but O(n) inserts in the middle, because everything after the gap shifts. Linked lists give O(1) inserts at the head but O(n) access, because you walk from the start. Pick the one whose expensive operation you do least.',
        bullets: [
          'Need index access: array.',
          'Need many inserts/deletes: linked list.',
          'Both are the building blocks of stacks, queues, and hash tables.',
        ],
      },
    ],
  },

  // Skip List (Phase 18) — module key 'skiplist'; the
  // PROGRESS_MODULES lectureKey in progress.js matches it
  // (added by the product agent this phase).
  skiplist: {
    title: 'Skip List',
    slides: [
      {
        title: 'The idea: a linked list with express lanes',
        body: 'A sorted linked list is slow to search — you walk node by node. A skip list adds express lanes: higher levels skip ahead, so a search descends like binary search, checking a few nodes per level. The bottom level is the full sorted list; every level above it is a sparser shortcut. In the demo, 12 reaches level 4, so it is the express lane; 3, 6 and 9 stop at level 1 and only appear on the bottom lane.',
        bullets: [
          'Level 1 is the full sorted list; higher levels are shortcuts.',
          'Search descends: move right while the next key is smaller, drop down when it is not.',
          'Each level skips about half the remaining keys.',
        ],
        tryIt: { module: 'skiplist', input: '3,6,7,9,12' },
      },
      {
        title: 'Random levels: flip a coin',
        body: "Each key's height is random — start at level 1, flip a coin: heads, go one level higher; tails, stop. Half the keys reach level 2, a quarter reach level 3, an eighth reach level 4, so the towers get rarer as they get taller. The demo uses a fixed seed (42) so the trace is reproducible: 3, 6 and 9 stop at 1, 7 reaches 3, 12 reaches 4. In a real skip list the heights differ on every run — the demo freezes them so you can follow the trace.",
        bullets: [
          'Start at level 1; heads = one level higher, tails = stop.',
          'Half reach level 2, a quarter reach level 3, an eighth reach level 4.',
          'Demo heights (seed 42): 3→1, 6→1, 7→3, 9→1, 12→4.',
        ],
      },
      {
        title: 'Search: descend the towers',
        body: 'Start at the header on the top level, move right while the next key is smaller than the target, and drop down a level when it is not — the same walk the visualizer shows for insert. Each level skips about half the remaining keys, so the expected walk is O(log n) steps, the same as a balanced tree. Searching for 7 in the demo: start at the header on level 4, drop to level 3 (12 is too big), move to 7 — found.',
        bullets: [
          'Move right while the next key is smaller; drop down when it is not.',
          'One level skips about half the keys — O(log n) expected.',
          'The header column is the starting point at every level.',
        ],
      },
      {
        title: 'Insert: link in at every level',
        body: 'Insert walks like a search, finding the predecessor at each level, then links the new key in at every level up to its height. Insert 7 (level 3): it links after 6 at level 1, and levels 2–3 start at the header — no earlier key reaches that high yet, so the header is the predecessor there. Insert 12 (level 4) later: it links after 9 at level 1, after 7 at levels 2–3, and level 4 starts at the header. Each level is just a linked-list insert once the predecessor is known.',
        bullets: [
          'Find the predecessor at each level, then link in.',
          'Insert 7 (level 3): after 6 at level 1; levels 2–3 start at the header.',
          'Insert 12 (level 4): after 9 at level 1, after 7 at levels 2–3.',
        ],
      },
      {
        title: 'Skip list vs balanced trees',
        body: 'A skip list gives the same expected O(log n) as an AVL or red-black tree, but the code is far simpler — no rotations, no rebalancing cases, just coin flips. The price is randomness: the worst case is O(n) if every key draws level 1 (vanishingly unlikely), and it uses more memory than a plain list — one cell per level per key. Redis and LevelDB use skip lists for their sorted sets, and the idea of "express lanes over a sorted list" is the same one behind unrolled linked lists and B-trees.',
        bullets: [
          'Same expected O(log n) as AVL / red-black, much simpler code.',
          'Worst case O(n) if every key draws level 1 — vanishingly unlikely.',
          'Used in Redis and LevelDB sorted sets.',
        ],
      },
    ],
  },

  bst: {
    title: 'Binary Search Tree',
    slides: [
      {
        title: 'What a BST is',
        body: 'A binary search tree keeps values ordered: for every node, everything in its left subtree is smaller and everything in its right subtree is larger. That ordering turns search into a walk down the tree — at each node you decide left or right and discard half the remaining tree.',
        bullets: [
          'Left subtree < node < right subtree, at every node.',
          'In-order traversal visits the values in sorted order.',
          'Built by inserting keys one at a time, in order.',
        ],
      },
      {
        title: 'How insert and search work',
        body: 'To insert, start at the root and compare: go left if the new value is smaller, right if it is larger, until you reach an empty spot — that is where the new node goes. Search is the same walk: go left or right until you find the value or reach an empty spot, which means it is not there.',
        bullets: [
          'Insert: walk down comparing, attach at the empty spot.',
          'Search: walk down comparing until found or empty.',
          'Duplicates: this implementation does not insert them twice.',
        ],
        tryIt: { module: 'bst', input: '5,3,7,2,4' },
      },
      {
        title: 'How delete works',
        body: 'Deleting a node from a BST has three cases. A leaf is simply removed. A node with one child is replaced by that child. A node with two children is replaced by its inorder successor — the smallest key in its right subtree — and the successor is then removed from its old spot. The successor is the only replacement that keeps the ordering rule intact.',
        bullets: [
          'Leaf: remove it. One child: the child takes its place.',
          'Two children: replace with the inorder successor.',
          'Successor = smallest key in the right subtree.',
        ],
        tryIt: { module: 'bst', input: '50,30,70,20,40,60,80' },
      },
      {
        title: 'Worked example',
        body: 'Insert 5, 3, 7, 2, 4 in order. 5 is the root. 3 goes left of 5; 7 goes right. 2 goes left of 3; 4 goes right of 3. Searching for 4: compare with 5 (go left), compare with 3 (go right), find 4 — three steps instead of scanning five values.',
        bullets: [
          'Insert order 5, 3, 7, 2, 4 → root 5, left 3, right 7.',
          'Search 4: 5 → 3 → 4, found in 3 steps.',
          'Search 6: 5 → 7 → empty, not found.',
        ],
        tryIt: { module: 'bst', input: '5,3,7,2,4' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'Insert and search are O(log n) on average, when the tree is balanced — each step discards half the tree, just like binary search. But if keys arrive already sorted, the tree degenerates into a line and both operations become O(n). That worst case is exactly what AVL trees fix.',
        bullets: [
          'Insert/search: O(log n) average, O(n) worst when unbalanced.',
          'Sorted input is the worst case for a plain BST.',
          'Use it for ordered data with frequent lookups — or use an AVL tree.',
        ],
      },
      {
        title: 'BST vs sorted array',
        body: 'A sorted array also gives O(log n) search, but inserting into it costs O(n) because elements shift. A BST inserts in O(log n) on average and keeps the order, so it wins when the data changes often. A hash table is faster for lookups but cannot give you the values in order.',
        bullets: [
          'Frequent inserts + ordered lookups: BST.',
          'Lookups only, no order needed: hash table.',
          'Static data, search only: sorted array.',
        ],
      },
    ],
  },

  heap: {
    title: 'Binary Heap',
    slides: [
      {
        title: 'What a heap is',
        body: 'A heap is a complete binary tree stored in an array, where every parent is smaller than its children (a min-heap) or larger (a max-heap). The smallest value is always at the root, so finding the minimum is instant. Heaps power priority queues and heap sort.',
        bullets: [
          'Min-heap: parent <= children, minimum at the root.',
          'Stored as an array: children of index i are 2i+1 and 2i+2.',
          'Complete tree — every level full except possibly the last.',
        ],
      },
      {
        title: 'How insert and extract-min work',
        body: 'Insert appends the new value at the end, then bubbles it up: while it is smaller than its parent, swap. Extract-min takes the root, moves the last element to the root, then bubbles it down: while it is larger than its smaller child, swap. Both walks follow one path down the tree.',
        bullets: [
          'Insert: append, then bubble up while smaller than the parent.',
          'Extract-min: remove root, move last to root, bubble down.',
          'Each bubble step moves one level — the tree is log n deep.',
        ],
        tryIt: { module: 'heap', input: '1,3,8,5,4' },
      },
      {
        title: 'Worked example',
        body: 'Heap [1, 3, 8, 5, 4]. Insert 2: append → [1, 3, 8, 5, 4, 2], bubble up — 2 is smaller than its parent 8, swap → [1, 3, 2, 5, 4, 8]. Extract-min: remove 1, move 8 to the root → [8, 3, 2, 5, 4], bubble down — 8 swaps with 2, then with 4 → [2, 3, 8, 5, 4].',
        bullets: [
          'Insert 2 into [1, 3, 8, 5, 4] → [1, 3, 2, 5, 4, 8].',
          'Extract-min → returns 1, heap becomes [2, 3, 8, 5, 4].',
          'The minimum is always the root — no search needed.',
        ],
        tryIt: { module: 'heap', input: '1,3,8,5,4' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'Insert and extract-min are both O(log n) — one path up or down a tree of height log n. Building a heap from an unsorted array is O(n), faster than inserting one by one. Use a heap whenever you repeatedly need the smallest (or largest) item: task schedulers, Dijkstra, top-k problems.',
        bullets: [
          'Insert: O(log n). Extract-min: O(log n).',
          'Build heap: O(n).',
          'Use it for priority queues and top-k problems.',
        ],
      },
      {
        title: 'Heap vs sorted array',
        body: 'A sorted array gives the minimum in O(1) too, but inserting into it costs O(n) because elements shift. A heap inserts in O(log n) and still hands you the minimum instantly. The trade-off: a heap cannot give you the whole order cheaply — extracting everything in order is heap sort, O(n log n).',
        bullets: [
          'Repeated min/max with inserts: heap.',
          'Whole order needed at once: sort the array.',
          'Heap sort = build heap (O(n)) + extract n times (O(n log n)).',
        ],
      },
    ],
  },

  segmenttree: {
    title: 'Segment Tree',
    slides: [
      {
        title: 'What a segment tree is',
        body: 'A segment tree answers range questions fast: the sum (or minimum, or maximum) over any interval, and point updates that change one value — both in O(log n). The trick is an array of size 2n: the leaves, at indices n..2n-1, hold the values themselves, and every internal node holds the sum of its two children. The root, tree[1], is the total of everything. A range sum is answered by walking down and adding the few nodes that exactly cover the range, instead of adding every value one by one.',
        bullets: [
          'Array of size 2n: leaves n..2n-1 hold the values.',
          'Internal node i = tree[2i] + tree[2i+1]; root is the total.',
          'Range sum and point update both touch O(log n) nodes.',
        ],
      },
      {
        title: 'How build works',
        body: 'Building starts with the leaves: copy the values into tree[n..2n-1]. Then work bottom-up, i = n-1 down to 1, setting tree[i] = tree[2i] + tree[2i+1] — each internal node is the sum of its two children. Every cell is written once, so building is O(n). For [1, 3, 5, 7, 9, 11] the leaves are tree[6..11] = 1, 3, 5, 7, 9, 11; then tree[5] = 9 + 11 = 20, tree[4] = 5 + 7 = 12, tree[3] = 1 + 3 = 4, tree[2] = 12 + 20 = 32, and the root tree[1] = 32 + 4 = 36.',
        bullets: [
          'Leaves first: tree[n..2n-1] = the values.',
          'Then i = n-1 down to 1: tree[i] = tree[2i] + tree[2i+1].',
          '[1,3,5,7,9,11] → tree [0, 36, 32, 4, 12, 20, 1, 3, 5, 7, 9, 11], root 36.',
          'Time: O(n) — every cell is written once.',
        ],
        tryIt: { module: 'segmenttree', input: '1,3,5,7,9,11' },
      },
      {
        title: 'Range-sum query',
        body: 'To sum positions l..r, shift both bounds into the leaves (l += n, r += n) and walk up: while l <= r, if l is odd, take tree[l] and move l right; if r is even, take tree[r] and move r left; then halve both. Each step moves up one level, so at most two nodes per level are taken — O(log n). For [1, 3, 5, 7, 9, 11], the range [1, 4] (values 3, 5, 7, 9) sums to 24, and the whole range [0, 5] is just the root, 36.',
        bullets: [
          'Shift into the leaves: l += n, r += n; walk up while l <= r.',
          'Odd l: take tree[l]. Even r: take tree[r]. Then halve both.',
          'At most two nodes per level — O(log n).',
          '[1, 4] → 24. [0, 5] → 36 (the root).',
        ],
        tryIt: { module: 'segmenttree', input: '1,3,5,7,9,11' },
      },
      {
        title: 'Point update',
        body: 'To change one value, write the new value into its leaf (position + n) and recompute every ancestor up to the root: each parent is the sum of its two children, so one path of O(log n) nodes changes and nothing else moves. For [1, 3, 5, 7, 9, 11], updating position 2 from 5 to 10 adds 5 to every ancestor — tree[8] becomes 10, tree[4] becomes 17, tree[2] becomes 37, and the root becomes 41. A query for [2, 2] afterwards returns 10, the new value.',
        bullets: [
          'Write the leaf, then recompute each ancestor to the root.',
          'One path changes — O(log n) nodes, the rest untouched.',
          'Update position 2 to 10 → new total 41.',
          'Query [2, 2] after the update → 10.',
        ],
      },
      {
        title: 'Complexity & when to use it',
        body: 'Build is O(n), query and update are O(log n), and the tree stores 2n numbers — O(n) memory. Compare with a prefix-sum array: it answers a range sum in O(1) but an update costs O(n), because every prefix after the change must be recomputed. Use a segment tree when the data changes often and range questions keep coming — live leaderboards, sliding-window sums, and range-minimum queries. When the data never changes, a prefix sum is simpler and faster.',
        bullets: [
          'Build O(n), query/update O(log n), memory O(n).',
          'Prefix sums: O(1) query but O(n) update — only for static data.',
          'Use a segment tree when values change and range questions keep coming.',
          'The same shape works for min, max, or any associative operation.',
        ],
      },
    ],
  },

  // Fenwick Tree (Phase 16) — a tab of the Segment Tree module,
  // not a nav module. The tryIt input is '5,12,7,19,3', NOT
  // '1,3,5,7,9,11': the design doc's '1,3,5,7,9,11' collides
  // with the segment-tree build/query slides' tryIt inputs, so
  // the visualizer could not tell them apart. '5,12,7,19,3' is
  // the other verified §A3 example (prefix(5) = 46) and is the
  // canonical Fenwick input the visualizer detects.
  fenwick: {
    title: 'Fenwick Tree',
    slides: [
      {
        title: 'What a Fenwick tree is',
        body: 'A Fenwick tree — also called a Binary Indexed Tree, or BIT — answers prefix sums and point updates in O(log n) each, with just one array of n + 1 numbers. It is the lightest structure that does both: a segment tree needs 2n cells, a prefix-sum array answers in O(1) but pays O(n) per update. The trick is that BIT[i] does not hold one value — it holds the sum of a block of values, and the block sizes follow the binary pattern of the index. One rule to remember first: the tree is 1-based. BIT[0] is unused and stays 0; positions 1..n hold the values. The rest of the app is 0-based, so say the index out loud as 1-based whenever you work with a BIT.',
        bullets: [
          'Prefix sums and point updates both in O(log n).',
          'One array of n + 1 numbers — lighter than a segment tree.',
          '1-based: BIT[0] is unused and stays 0; positions are 1..n.',
          'Use it for running totals, frequency tables, and inversion counts.',
        ],
      },
      {
        title: 'How build works',
        body: 'Building a BIT adds each value once with the update walk: to add a value at position i, add it to BIT[i], then jump to i + lowbit(i) — add the lowest set bit — and repeat until past the end. lowbit(i) is i & −i: the largest power of two dividing i. For [1, 3, 5, 7, 9, 11]: adding 1 touches BIT[1], BIT[2], BIT[4]; adding 3 touches BIT[2], BIT[4]; adding 5 touches BIT[3], BIT[4]; adding 7 touches BIT[4]; adding 9 touches BIT[5], BIT[6]; adding 11 touches BIT[6]. The result is BIT [0, 1, 4, 5, 16, 9, 20]: BIT[2] = 1 + 3 = 4, BIT[4] = 1 + 3 + 5 + 7 = 16, BIT[6] = 9 + 11 = 20.',
        bullets: [
          'Add each value with the update walk: i += i & −i.',
          'lowbit(i) = i & −i — the largest power of two dividing i.',
          '[1,3,5,7,9,11] → BIT [0, 1, 4, 5, 16, 9, 20].',
          'Build is O(n log n) by repeated updates (an O(n) build exists too).',
        ],
        tryIt: { module: 'segmenttree', input: '5,12,7,19,3' },
      },
      {
        title: 'Prefix sums',
        body: 'A prefix sum walks the other way: to sum positions 1..i, add BIT[i], then strip the lowest set bit (i −= i & −i) and repeat until i reaches 0. Each step jumps to the next block boundary, so at most O(log n) cells are read. For [1, 3, 5, 7, 9, 11], prefix(4) adds BIT[4] = 16 and stops — 4 − lowbit(4) = 0 — so it visits only index 4. prefix(3) adds BIT[3] = 5, then 3 − 1 = 2, adds BIT[2] = 4, then 2 − 2 = 0: 5 + 4 = 9. A range sum is two prefix sums: positions 2..4 are prefix(4) − prefix(1) = 16 − 1 = 15.',
        bullets: [
          'prefix(i): add BIT[i], then i −= i & −i until 0.',
          'prefix(4) = 16 — visits only index 4.',
          'prefix(3) = 9 — visits 3, then 2 (5 + 4).',
          'Range sum [l..r] = prefix(r) − prefix(l − 1).',
        ],
        tryIt: { module: 'segmenttree', input: '5,12,7,19,3' },
      },
      {
        title: 'Point update',
        body: 'To add a delta to one position, walk up the same way build does: add the delta to BIT[i], then i += i & −i until past the end. Only O(log n) cells change — the blocks that contain the position. For [1, 3, 5, 7, 9, 11], adding +2 at index 2 touches BIT[2] (4 → 6) and BIT[4] (16 → 18), then 4 + 4 = 8 is past the end — the new BIT is [0, 1, 6, 5, 18, 9, 20]. prefix(4) afterwards is 18, which is right: the values are now [1, 5, 5, 7, 9, 11] and 1 + 5 + 5 + 7 = 18. A delta of 0 is rejected — it would change nothing and the walk would still run.',
        bullets: [
          'Add the delta to BIT[i], then i += i & −i.',
          'Only the blocks containing the position change — O(log n).',
          'Index 2, delta +2 → touches [2, 4]; BIT [0, 1, 6, 5, 18, 9, 20].',
          'Delta 0 is rejected; a point set is an update by the difference.',
        ],
        tryIt: { module: 'segmenttree', input: '5,12,7,19,3' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'A Fenwick tree answers prefix sums and point updates in O(log n) each, stores n + 1 numbers, and is a few lines of code — the smallest structure that does both. A segment tree does the same plus arbitrary range queries (min, max, sum over any interval) but needs 2n cells and more code; a plain prefix-sum array answers in O(1) but pays O(n) per update. Reach for a Fenwick tree when you need running totals that change: frequency tables, inversion counting, and order statistics (find the k-th element by walking the BIT). When you need range minimums or maximums, or sums over arbitrary intervals, take the segment tree instead.',
        bullets: [
          'Prefix sum and point update: O(log n). Memory: O(n).',
          'Simpler and smaller than a segment tree; less general.',
          'Prefix sums: O(1) query but O(n) update — only for static data.',
          'Classic uses: running totals, inversion counts, order statistics.',
        ],
      },
    ],
  },

  // LRU Cache (Phase 17) — module key 'lru'; the
  // PROGRESS_MODULES lectureKey in progress.js matches it.
  lru: {
    title: 'LRU Cache',
    slides: [
      {
        title: 'What an LRU cache is',
        body: 'An LRU cache holds a fixed number of items and, when it is full, throws out the least recently used one to make room. "Recently used" means read or written most recently — every get and every put refreshes an item. The idea is simple and everywhere: a cache only helps if it keeps the items you are about to ask for again, and recency is the best cheap predictor of that.',
        bullets: [
          'Fixed capacity; full means something must be evicted.',
          'Eviction victim: the least recently used item.',
          'Every get and put counts as "using" the item.',
        ],
      },
      {
        title: 'Hash map + doubly linked list',
        body: 'An LRU cache is two structures working together. A hash map goes from key to node in O(1), so a get never searches. A doubly linked list keeps the nodes in recency order — most recently used at the front, least recently used at the back. Moving a node to the front is O(1) because a doubly linked list can unlink and relink a node when you already hold it. That is why get and put are both O(1), with no walk ever needed.',
        bullets: [
          'Hash map: key → node in O(1).',
          'Doubly linked list: recency order, front = MRU, back = LRU.',
          'Moving a node to the front is O(1) — no list walk.',
        ],
      },
      {
        title: 'Get: hit moves to the front',
        body: 'Capacity 3. Put 1 → 10, put 2 → 20, put 3 → 30: the cache is [3, 2, 1], most recent first. Get 1 is a hit returning 10 — and 1 moves to the front, so the cache becomes [1, 3, 2]. That move is the whole point: 1 was just used, so it is now the safest item in the cache. A get of a missing key is a miss and changes nothing.',
        bullets: [
          'Hit: return the value and move the key to the front.',
          'After get(1): [1, 3, 2].',
          'Miss: the cache is unchanged.',
        ],
        tryIt: { module: 'lru', input: 'put 1 10,put 2 20,put 3 30,get 1,put 4 40' },
      },
      {
        title: 'Put and eviction',
        body: 'Put has three cases. A new key goes at the front; if the cache is over capacity, the back item — the least recently used — is evicted. An existing key updates its value and moves to the front, with no eviction. From [1, 3, 2], put 4 → 40 inserts 4 at the front and evicts 2, giving [4, 1, 3]. A later get(2) is a miss: 2 is gone. Then put 5 → 50 evicts 3, giving [5, 4, 1]; get(3) misses, and get(4) hits and moves 4 to the front: [4, 5, 1].',
        bullets: [
          'New key: insert at the front; evict the LRU if over capacity.',
          'Existing key: update the value, move to the front.',
          'put(4, 40) evicts 2; put(5, 50) evicts 3.',
        ],
        tryIt: { module: 'lru', input: 'put 1 10,put 2 20,put 3 30,get 1,put 4 40' },
      },
      {
        title: 'Complexity & where it is used',
        body: 'Get and put are O(1) — the hash map plus the doubly linked list make every operation constant time, and the worst case is O(capacity) only if the list is walked, which it is not. Space is O(capacity): one node per cached item. Real uses: database buffer pools, web caches, operating-system page caches, and memoizing expensive function calls. The capacity is the trade-off: bigger means more hits and more memory.',
        bullets: [
          'Get and put: O(1). Space: O(capacity).',
          'Used in database buffer pools, web caches, page caches.',
          'Capacity trades hit rate against memory.',
        ],
      },
    ],
  },

  // B-Tree (Phase 17) — module key 'btree'; the
  // PROGRESS_MODULES lectureKey in progress.js matches it.
  btree: {
    title: 'B-Tree',
    slides: [
      {
        title: 'Why B-trees: disk access',
        body: 'A B-tree is a search tree built for disk. Reading from disk is slow — each node read is one seek — so the tree must be as shallow as possible. A binary tree holding a million keys is about 20 levels deep; a B-tree with up to 3 keys per node is about 10 levels deep, and with the wider nodes real databases use (hundreds of keys), it is 3 or 4. Fewer levels means fewer disk reads, which is why databases and filesystems index with B-trees.',
        bullets: [
          'Disk reads are slow — one node read is one seek.',
          'Wide nodes make the tree shallow: fewer seeks per lookup.',
          'Used in database indexes and filesystems.',
        ],
      },
      {
        title: 'The t = 2 rules',
        body: 'This visualizer uses minimum degree t = 2. Every node holds at most 2t − 1 = 3 keys and at least t − 1 = 1 key, except the root, which may hold just 1. Keys inside a node are sorted, and the children sit between them: a child between keys a and b holds keys greater than a and less than b. Every leaf is at the same depth — the tree grows by splitting, never by growing one side longer.',
        bullets: [
          'At most 3 keys per node, at least 1 (except the root).',
          'Keys sorted inside a node; children sit between keys.',
          'All leaves at the same depth — the tree stays balanced.',
        ],
      },
      {
        title: 'Insert: find the leaf',
        body: 'Inserting a key walks down from the root, choosing the child between the keys at each node, until it reaches a leaf — then the key is inserted into the leaf in sorted order. Insert 10, then 20: the root is [10, 20]. Insert 5: the root becomes [5, 10, 20]. As long as the leaf has room, an insert is just a sorted insert into one node.',
        bullets: [
          'Walk down, following the child between keys.',
          'Insert into the leaf in sorted order.',
          'Insert 10, 20, 5 → root [5, 10, 20].',
        ],
        tryIt: { module: 'btree', input: '10,20,5,6,12,30,7,17' },
      },
      {
        title: 'Split: the median moves up',
        body: 'A full node (3 keys) cannot take another key, so it splits around its median. Insert 6 into the full root [5, 10, 20]: the median 10 moves up into a new root [10], with children [5, 6] and [20]. The tree grows taller only by splitting the root. Later, inserting 17 fills [12, 20, 30], which splits around 20 — 20 moves up into the root, making it [10, 20], with children [5, 6, 7], [12, 17] and [30].',
        bullets: [
          'A full node splits around its median key.',
          'The median moves up to the parent; the root split grows a new root.',
          '[5, 10, 20] splits around 10; [12, 20, 30] splits around 20.',
        ],
        tryIt: { module: 'btree', input: '10,20,5,6,12,30,7,17' },
      },
      {
        title: 'Search & complexity',
        body: 'Searching a B-tree starts at the root, binary-searches inside the node (at most 3 keys here), and follows the child between the keys — one node read per level. The height is log_t(n), so search, insert and delete are all O(log n), and the tree stays balanced because growth happens only through splits. The same idea with wider nodes (t in the hundreds) is the B+ tree that real database indexes use.',
        bullets: [
          'Search: binary search inside each node, one level at a time.',
          'Height is log_t(n); search, insert and delete are O(log n).',
          'Wider nodes (large t) are what real database indexes use.',
        ],
      },
      // B-Tree search & delete (Phase 18) — tree built from
      // 10, 20, 5, 6, 12, 30, 7, 17: [10, 20] | [5, 6, 7]
      // [12, 17] [30].
      {
        title: 'Search: walk down one node at a time',
        body: 'Searching starts at the root: binary-search inside the node (at most 3 keys here), then follow the child between the keys — one node per level, one disk read per level. Search for 17 in [10, 20] | [5, 6, 7] [12, 17] [30]: 17 is greater than 10 and less than 20, so follow the middle child to [12, 17], where 17 is the second key — found at position 1. Search for 15 the same way: it would sit between 12 and 17, but the leaf is reached without finding it, so 15 is not in the tree.',
        bullets: [
          'Binary search inside the node, follow the child between keys.',
          '17: root [10, 20] → middle child [12, 17] → found at index 1.',
          '15: same path, leaf reached — not found.',
        ],
        tryIt: { module: 'btree', input: '10,20,5,6,12,30,7,17,17' },
      },
      {
        title: 'Delete from a leaf',
        body: 'Deleting a key that sits in a leaf is the easy case: just remove it, as long as the leaf keeps at least 1 key. Delete 6 from the tree: 6 is in leaf [5, 6, 7], so removing it leaves [5, 7] and the tree becomes [10, 20] | [5, 7] [12, 17] [30]. Nothing else changes — no split, no merge, no key moves up. The rule that makes this safe is the same one that makes it hard elsewhere: every node except the root must keep at least t − 1 = 1 key.',
        bullets: [
          'Leaf delete: remove the key if the leaf keeps at least 1 key.',
          'Delete 6 from [5, 6, 7] → [5, 7].',
          'No other node changes.',
        ],
        tryIt: { module: 'btree', input: '10,20,5,6,12,30,7,17,6' },
      },
      {
        title: 'Delete an internal key: use the predecessor',
        body: 'A key in an internal node cannot just vanish — it separates two subtrees, so something must take its place. The replacement is its predecessor: the largest key in its left subtree. Delete 20 from the root [10, 20]: its predecessor is 17 (the largest key in the left subtree, in [12, 17]). 17 moves up into the root, and then 17 is deleted from its leaf, which becomes [12]. The tree is now [10, 17] | [5, 6, 7] [12] [30]. (The successor works too when the left child is short — the predecessor is the path this demo uses.)',
        bullets: [
          'Internal key: replace it with its predecessor.',
          'Delete 20 → predecessor 17 moves up; delete 17 from [12, 17] → [12].',
          'The tree stays balanced and every node keeps its keys.',
        ],
      },
      {
        title: 'Borrow: a short leaf takes from a sibling',
        body: 'A leaf with 1 key cannot lose it — it would be empty, breaking the t − 1 rule. So it borrows from a sibling that has at least 2 keys. Delete 30: its leaf [30] has only 1 key, and its left sibling [12, 17] has 2. The sibling lends a key through the parent: 17 moves up into the root (replacing 20) and 20 moves down into the leaf, which becomes [20]. The tree is now [10, 17] | [5, 6, 7] [12] [20] — same height, every node legal.',
        bullets: [
          'A 1-key leaf borrows from a sibling with 2+ keys.',
          'Delete 30: 17 moves up, 20 moves down → leaf [20].',
          'Borrowing rotates one key through the parent.',
        ],
      },
      {
        title: 'Merge: when both siblings are short',
        body: 'When the leaf and both of its siblings have only 1 key each, there is nothing to borrow — so they merge. Values 10, 20, 5, 6, 7, 3 build [6, 10] | [3, 5] [7] [20] (inserting 3 splits [5, 6, 7] around 6). Now delete 10 from the root: both of its children, [7] and [20], hold only 1 key each, so the merge rule applies — [7], 10 and [20] join into one leaf [7, 10, 20], and then 10 is deleted from that leaf, leaving [7, 20]. The root loses 10 and becomes [6]. Final tree: [6] | [3, 5] [7, 20]. A merge can empty the root — if the root ever loses its last key, its single child becomes the new root and the tree gets shorter, the only way a B-tree loses height.',
        bullets: [
          'No sibling to borrow from: merge the leaf, the parent key and the sibling.',
          'Delete 10: [7], 10 and [20] merge into [7, 10, 20], then 10 is removed → [7, 20].',
          'A merge can empty the root — the only way the tree shrinks.',
        ],
      },
    ],
  },

  hash: {
    title: 'Hash Table',
    slides: [
      {
        title: 'What a hash table is',
        body: 'A hash table stores key-value pairs in buckets: a hash function turns a key into a bucket index, and the value lives in that bucket. A good hash spreads keys evenly, so most buckets hold one item and lookups are nearly instant. Dictionaries, caches, and sets are all hash tables underneath.',
        bullets: [
          'Hash function: key → bucket index.',
          'This visualizer uses h(v) = v mod capacity, capacity 11.',
          'Keys already in the table are placed by hashing, not by position.',
        ],
      },
      {
        title: 'How linear probing works',
        body: 'Two keys can hash to the same bucket — that is a collision. Linear probing resolves it by walking forward to the next empty bucket. Searching works the same way: hash the key, then probe forward until you find it or hit an empty bucket, which proves it is not there.',
        bullets: [
          'Collision: probe the next bucket, then the next, until empty.',
          'Search stops at the first empty bucket — nothing past it can match.',
          'Keys 5 and 16 both hash to 5 (mod 11), so 16 lands in bucket 6.',
        ],
        tryIt: { module: 'hash', input: '5,16,27' },
      },
      {
        title: 'Worked example',
        body: 'Capacity 11. Insert 5: h(5) = 5, bucket 5 is empty — place it. Insert 16: h(16) = 5, bucket 5 holds 5 — probe to bucket 6, empty — place it. Insert 27: h(27) = 5 again, probe 6 (holds 16), probe 7 — place it. Search 16: hash to 5, probe 6 — found.',
        bullets: [
          'Insert 5 → bucket 5. Insert 16 → bucket 6. Insert 27 → bucket 7.',
          'Search 16: check bucket 5, probe bucket 6 — found.',
          'Search 99: hash to 0, bucket 0 is empty — not found.',
        ],
        tryIt: { module: 'hash', input: '5,16,27' },
      },
      {
        title: 'Complexity, load factor & when to use it',
        body: 'Insert and search are O(1) on average — one hash and usually one probe. The worst case is O(n): when many keys collide into one long probe chain. The load factor (items / capacity) controls that: as it grows, collisions grow, so real tables resize (rehash into a bigger table) when it passes a threshold like 0.7.',
        bullets: [
          'Insert/search: O(1) average, O(n) worst.',
          'Load factor = items / capacity; resize when it gets high.',
          'Use it for lookups by key: caches, indexes, sets, counting.',
        ],
      },
      {
        title: 'Hash table vs BST',
        body: 'A hash table is faster for lookups (O(1) vs O(log n)) but has no order — you cannot ask for the smallest key or the keys in sequence. A BST is slower per lookup but keeps everything ordered. Pick the hash table when you only need lookups by key; pick the tree when order matters.',
        bullets: [
          'Lookups by key, no order: hash table.',
          'Ordered keys, range queries: BST / AVL.',
          'A bad hash function makes the table degrade to a list.',
        ],
      },
      // Bloom Filter (Phase 17) — 16 bits, 2 hashes. The tryIt
      // input is comma-separated with the LAST item the check
      // word: everything before it is inserted.
      {
        title: 'The Bloom filter idea',
        body: 'A Bloom filter answers one question — "have I seen this word before?" — with just 16 bits and no storage of the words themselves. It hashes each word to a couple of bit positions and sets those bits. Checking a word reads the same bits: if any is 0, the word was definitely never inserted; if all are 1, it was probably inserted. Probably, not certainly — that one-way uncertainty is the whole trade-off.',
        bullets: [
          '16 bits stand in for a whole set of words.',
          'Insert: set the hashed bits. Check: read the hashed bits.',
          'A 0 bit proves absence; all-1 bits only suggest presence.',
        ],
      },
      {
        title: 'The two hash functions',
        body: 'This filter uses two hashes, both modulo 16. h1(w) adds up the character codes: for apple, 97 + 112 + 112 + 108 + 101 = 530, and 530 % 16 = 2. h2(w) is a weighted sum — the first character counts once, the second twice, and so on: for apple that is 97×1 + 112×2 + 112×3 + 108×4 + 101×5 = 1594, and 1594 % 16 = 10. Two different hashes spread the bits out so unrelated words rarely collide on both.',
        bullets: [
          'h1(w) = sum of char codes % 16.',
          'h2(w) = weighted sum (char × (position + 1)) % 16.',
          "apple: h1 = 2, h2 = 10 — bits {2, 10}.",
        ],
      },
      {
        title: 'Inserting words',
        body: "Inserting a word sets its two bit positions to 1. Insert apple: bits 2 and 10 turn on. Insert banana: h1 = 1 and h2 = 14, so bits 1 and 14 turn on too. The filter now holds bits {1, 2, 10, 14} — four bits for two words, and the words themselves are gone. Bits are never cleared by an insert; once a bit is 1 it stays 1, which is why the filter can never say a word is absent once its bits are set by others.",
        bullets: [
          'Insert sets the two hashed bits to 1.',
          "apple sets {2, 10}; banana adds {1, 14}.",
          'Bits are never cleared — the filter only grows.',
        ],
      },
      {
        title: 'Checking, and false positives',
        body: "To check a word, read its two bits. Check peach: h1 = 1 and h2 = 1 — both land on bit 1, which banana already set. The filter says possibly present, but peach was never inserted: a false positive. Two hashes make this rarer than one, but it can never be eliminated — any 16-bit filter holding enough words will eventually have all its bits set. The guarantee runs one way only: a 0 bit is proof of absence.",
        bullets: [
          "peach: h1 = h2 = 1, bit 1 is set — possibly present, but a false positive.",
          'False positives are possible; false negatives are not.',
          'More bits and more hashes reduce the false-positive rate.',
        ],
        tryIt: { module: 'hash', input: 'apple,banana,peach' },
      },
      {
        title: 'Definitely absent, and where it is used',
        body: "Check grape: h1 = 15 and h2 = 7 — both bits are 0, so the filter answers definitely not present, with certainty. That certain 'no' is what makes Bloom filters useful: a database checks the filter before reading from disk and skips the read when the answer is no; a web cache checks before fetching; a spell checker flags a word as misspelled when the filter says no. You pay a few bits and accept occasional false positives to avoid expensive work most of the time.",
        bullets: [
          "grape: h1 = 15, h2 = 7 — both bits 0, definitely absent.",
          'Use it to skip expensive work: disk reads, network fetches.',
          'Cost: a few bits per item, plus some false positives.',
        ],
        tryIt: { module: 'hash', input: 'apple,banana,grape' },
      },
      // Open Addressing (Phase 19) — same 11-slot table, three
      // probe rules. Keys 23, 45, 12, 34, 56 all hash to 1.
      {
        title: 'Open addressing: one table, no chains',
        body: 'Open addressing stores every key in the table itself — there are no chains. When the home bucket is taken, the probe rule decides where to look next: linear probing walks to the next bucket, quadratic probing jumps by 1, 4, 9…, and double hashing jumps by a second hash of the key. Searching works the same way: probe until you find the key or hit an empty bucket, which proves it is not there.',
        bullets: [
          'No chains — every key lives in a table slot.',
          'A collision means probing for the next empty slot.',
          'Search stops at the first empty bucket.',
        ],
      },
      {
        title: 'Linear probing — and clustering',
        body: 'Linear probing checks h, h+1, h+2… until it finds an empty slot. It is simple, but it clusters: keys that hash near each other pile into one long run, and every new key in the run has to walk past all of them. Insert 23, 45, 12, 34, 56 — all five hash to 1 — and they land in slots 1, 2, 3, 4, 5, taking 1, 2, 3, 4, 5 probes: 15 in total. The cluster grows by one with every insert.',
        bullets: [
          'Probe rule: h, h+1, h+2, … (mod 11).',
          '23, 45, 12, 34, 56 → slots 1–5, 15 probes.',
          'Clusters grow: each new key walks the whole run.',
        ],
        tryIt: { module: 'hash', input: 'linear:23,45,12,34,56' },
      },
      {
        title: 'Quadratic probing — jumping away',
        body: 'Quadratic probing jumps by squares: h, h+1, h+4, h+9… The jumps spread keys out, so two keys that collide at first do not necessarily walk the same path afterwards. On the same five keys it also takes 15 probes here (1, 2, 3, 4, 5) — 56 has to probe slots 2, 5 and 10 before landing in 6 — but the final layout is different: {1: 23, 2: 45, 5: 12, 6: 56, 10: 34}. Same cost this time, less clustering next time.',
        bullets: [
          'Probe rule: h, h+1, h+4, h+9, … (mod 11).',
          'Same keys: 15 probes, slots {1: 23, 2: 45, 5: 12, 6: 56, 10: 34}.',
          'Keys that collide first diverge on the second probe.',
        ],
      },
      {
        title: 'Double hashing — a second hash',
        body: 'Double hashing jumps by a second hash of the key: h2(k) = 7 − (k % 7), so the probe sequence is h, h+h2, h+2·h2… Every key gets its own stride, so collisions spread out instead of piling up. The same five keys take only 9 probes (1, 2, 2, 2, 2): 45 jumps 4 to slot 5, 12 jumps 2 to slot 3, 34 jumps 1 to slot 2, 56 jumps 7 to slot 8. The layout is {1: 23, 2: 34, 3: 12, 5: 45, 8: 56}.',
        bullets: [
          'Probe rule: h, h+h2, h+2·h2, … with h2(k) = 7 − (k % 7).',
          'Same keys: 9 probes — 34 lands in slot 2.',
          'Different strides per key means almost no clustering.',
        ],
      },
      {
        title: 'Clustering vs spreading',
        body: 'The three rules are a trade-off between simplicity and spreading. Linear probing is the simplest and the most cache-friendly — neighbours sit next to each other — but it clusters worst. Quadratic probing breaks the clustering with jumps, at the cost of a subtler pattern. Double hashing spreads best and behaves closest to random probing, but needs a second hash function. All three are O(1) on average and O(n) worst case, when the table fills up and every probe walks the table.',
        bullets: [
          'Linear: simplest, worst clustering (15 probes here).',
          'Quadratic: jumps spread keys (15 probes, different layout).',
          'Double hashing: best spreading (9 probes here).',
        ],
      },
    ],
  },

  graph: {
    title: 'Graph Algorithms',
    slides: [
      {
        title: 'What a graph is',
        body: 'A graph is nodes connected by edges — the model for maps, networks, friendships, and dependencies. A node can connect to any number of others, and edges can be directed or undirected. This visualizer uses undirected graphs: every edge goes both ways.',
        bullets: [
          'Nodes (vertices) + edges (connections).',
          'Undirected here: an edge 0-1 connects both ways.',
          'Real uses: maps, social networks, web links, build order.',
        ],
      },
      {
        title: 'How BFS works',
        body: 'Breadth-first search explores level by level: visit the start node, then all its neighbours, then all of their neighbours, and so on. A queue keeps the order — neighbours discovered first are visited first. BFS finds the shortest path (fewest edges) in an unweighted graph.',
        bullets: [
          'Use a queue: visit in discovery order.',
          'Discovers nodes level by level from the start.',
          'Finds shortest paths in unweighted graphs.',
        ],
        tryIt: { module: 'graph', input: '0-1,0-2,1-3,1-4,2-5,3-5' },
      },
      {
        title: 'How DFS works',
        body: 'Depth-first search goes deep first: visit the start node, follow one neighbour as far as it goes, backtrack when stuck, then try the next neighbour. A stack keeps the order (or recursion, which is a stack). DFS is the natural fit for exploring mazes, checking connectivity, and topological sorting.',
        bullets: [
          'Use a stack: follow one path to the end, then backtrack.',
          'Visits deep nodes before wide ones.',
          'Natural for mazes, connectivity, and topological sort.',
        ],
        tryIt: { module: 'graph', input: '0-1,0-2,1-3,1-4,2-5,3-5' },
      },
      {
        title: "Dijkstra's shortest path",
        body: "Dijkstra's algorithm finds the shortest path from a start node to every other node in a weighted graph. It settles nodes in order of increasing distance: always pick the unsettled node with the smallest known distance, then relax its edges. Once a node is settled its distance never changes — which is why the algorithm needs non-negative weights.",
        bullets: [
          'Time: O((V + E) log V) with a heap, O(V^2) without.',
          'Needs non-negative edge weights.',
          'Settles nodes in order of distance from the start.',
        ],
        tryIt: { module: 'graph', input: '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3' },
      },
      {
        title: "Prim's minimum spanning tree",
        body: "Prim's algorithm grows a minimum spanning tree — the cheapest set of edges that connects all the nodes. Start from any node and keep the tree; repeatedly add the cheapest edge that connects a new node to the tree. The key of a node is the cheapest single edge into the tree, not the distance from the start — that is what makes Prim's different from Dijkstra's.",
        bullets: [
          'Time: O((V + E) log V) with a heap.',
          'Key = cheapest edge into the MST, not a path distance.',
          'On the example graph the MST weighs 13.',
        ],
        tryIt: { module: 'graph', input: '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3' },
      },
      {
        title: "Kruskal's minimum spanning tree",
        body: "Kruskal's algorithm also builds a minimum spanning tree, but it works edge by edge instead of node by node. Sort all edges by weight, then take them in order, adding each one unless it would form a cycle. A union-find structure tracks which nodes are already connected, so the cycle check is nearly free.",
        bullets: [
          'Time: O(E log E), dominated by sorting the edges.',
          'Union-find tracks the connected components.',
          'No start node needed — it works on the edges alone.',
        ],
        tryIt: { module: 'graph', input: '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3' },
      },
      {
        title: 'Union-Find (disjoint sets)',
        body: 'Union-find tracks which elements belong to the same set — the answer to "are these two connected?" It keeps a parent array: every element points at a parent, and the root of each tree is the representative of its set. Two elements are in the same set exactly when following parents from both ends at the same root. Kruskal’s algorithm uses it to test whether an edge would form a cycle: if its two ends are already in the same set, the edge is skipped. The structure starts with every element its own parent — n sets of one.',
        bullets: [
          'Parent array: parent[i] is the parent of i; a root is its own parent.',
          'find(x) follows parents to the root — that root names the set.',
          'Same root = same set. Kruskal skips an edge whose ends share a root.',
        ],
      },
      {
        title: 'Union by rank + path compression',
        body: 'Two tricks keep union-find almost constant-time. Union by rank attaches the shorter tree under the root of the taller one, so no tree ever grows taller than O(log n) — the rank is an upper bound on the height, kept per root. Path compression flattens the tree during find: every node on the path is rewired to point straight at the root, so the next find is one hop. Together they make find and union cost the inverse Ackermann function — for any input you will ever see, effectively O(1). Example: elements 0 to 5, unions 0-1, 2-3, 4-5, 1-3, 3-5. At the last union, find(3) walks 3 → 2 → 0 and rewires 3 to point at 0, and the parent array ends as [0, 0, 0, 0, 0, 4] — one set.',
        bullets: [
          'Union by rank: shorter tree under the taller root — height stays O(log n).',
          'Path compression: find rewires every node on the path to the root.',
          'Together: amortised near-O(1) — the inverse Ackermann function.',
          'Example: unions 0-1, 2-3, 4-5, 1-3, 3-5 → parent [0, 0, 0, 0, 0, 4].',
        ],
      },
      {
        title: 'Bellman-Ford shortest path',
        body: "Bellman-Ford finds shortest paths even when edges have negative weights — the case Dijkstra's cannot handle. It relaxes every edge, over and over: V − 1 passes over all the edges, and each pass can only improve distances. On the example graph, Dijkstra settles node 2 at distance 2 and never revisits it, so it misses the cheaper path 0 → 1 → 2 = 1 that the negative edge 1 → 2 (weight −3) makes possible. Bellman-Ford finds distance 1. After the V − 1 passes, one more pass checks for a negative cycle: if any edge can still be relaxed, the graph has a cycle whose total weight is negative and no shortest path exists.",
        bullets: [
          'Time: O(V · E) — V − 1 passes over E edges.',
          'Handles negative weights; Dijkstra does not.',
          'One extra pass detects a negative cycle.',
        ],
        tryIt: { module: 'graph', input: '0-1:4,0-2:2,1-2:-3,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3' },
      },
      {
        title: 'Topological sort',
        body: "Topological sort orders the nodes of a directed graph so that every edge points forward: if there is an edge u → v, u comes before v. It is the order you do things in when tasks depend on each other — build steps, course prerequisites, spreadsheet cells. Kahn's algorithm does it with in-degrees: start with the nodes that have no incoming edges, output one, lower the in-degree of its neighbours, and repeat. If the graph has a cycle, some nodes never reach in-degree 0 and no order exists.",
        bullets: [
          'Time: O(V + E).',
          "Kahn's algorithm: repeatedly output a node with in-degree 0.",
          'Only works on a directed acyclic graph — a cycle means no order exists.',
          'Edges are typed u → v (directed); the drawing shows them as plain lines.',
        ],
        tryIt: { module: 'graph', input: '0-1,0-2,1-3,2-3,3-4,3-5,4-5' },
      },
      {
        title: 'A* pathfinding',
        body: "A* finds the shortest path on a grid — it is Dijkstra's search with a sense of direction. Each cell gets a score f = g + h: g is the cost paid so far from the start, h is a heuristic estimate of the cost left to the goal. A* always expands the cell with the smallest f, so it heads straight for the goal instead of spreading in all directions. The heuristic must never overestimate the true cost (admissible) — on a 4-directional grid the Manhattan distance counts the minimum steps ignoring walls, so it never overestimates, and A* with that heuristic finds the shortest path. With h = 0, A* is exactly Dijkstra.",
        bullets: [
          'f = g + h: cost so far + heuristic estimate to the goal.',
          'Heuristic: Manhattan distance (never overestimates on a grid).',
          'With an admissible heuristic, A* finds the shortest path.',
          'Time: O(E) with a good heuristic; worst case O(b^d).',
        ],
      },
      {
        title: 'Worked example',
        body: 'Edges 0-1, 0-2, 1-3, 1-4, 2-5, 3-5, start at 0. BFS visits 0, then its neighbours 1 and 2, then 3, 4, 5 — order 0, 1, 2, 3, 4, 5. DFS follows 0 → 1 → 3 → 5 → 2 → 4 (neighbours in ascending order, smallest first) — order 0, 1, 3, 5, 2, 4. Same graph, different order.',
        bullets: [
          'BFS from 0: 0, 1, 2, 3, 4, 5.',
          'DFS from 0: 0, 1, 3, 5, 2, 4.',
          'Both visit every reachable node exactly once.',
        ],
        tryIt: { module: 'graph', input: '0-1,0-2,1-3,1-4,2-5,3-5' },
      },
      {
        title: 'Floyd-Warshall (all-pairs shortest paths)',
        body: 'Dijkstra finds the shortest paths from ONE start node. Floyd-Warshall finds the shortest path between EVERY pair of nodes, all at once, in a single table. It starts with the direct edge weights (infinity where two nodes are not connected, 0 on the diagonal) and then, for each node k in turn, asks: is the route from i to j shorter going through k? If so, update dist[i][j] = dist[i][k] + dist[k][j]. After k has run through every node, every possible intermediate has been tried, so the table holds the true shortest paths. The edges are two-way, like everywhere else in this app, so the matrix is symmetric. Negative weights are allowed in the input — but in an undirected graph a negative edge is itself a negative cycle (travel it back and forth and the cost keeps dropping), so the answer is "Negative cycle detected" and it shows up as a negative number on the diagonal (a path from a node back to itself that costs less than 0). Example: edges 0-1:3, 0-2:6, 1-2:4, 1-3:5, 2-3:2. The final matrix is row 0 [0, 3, 6, 8], row 1 [3, 0, 4, 5], row 2 [6, 4, 0, 2], row 3 [8, 5, 2, 0]. Node 0 to node 3 is 8: straight through the middle costs more (0 → 1 → 2 → 3 is 3 + 4 + 2 = 9), but 0 → 1 → 3 is 3 + 5 = 8 (and 0 → 2 → 3 is 6 + 2 = 8 too).',
        bullets: [
          'One table, every pair: dist[i][j] is the shortest path from i to j.',
          'For each k: dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]).',
          'Final matrix: row 0 [0, 3, 6, 8], row 1 [3, 0, 4, 5], row 2 [6, 4, 0, 2], row 3 [8, 5, 2, 0].',
          'Negative diagonal entry = negative cycle.',
          'Time: O(V³). A negative edge is a negative cycle here (edges are two-way).',
        ],
        tryIt: { module: 'graph', input: '0-1:3,0-2:6,1-2:4,1-3:5,2-3:2' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'BFS and DFS both visit every node and every edge once, so both are O(V + E) — V nodes, E edges. Pick BFS when you need the shortest path or the nearest nodes first. Pick DFS when you need to explore fully, detect cycles, or order things by dependency.',
        bullets: [
          'BFS: O(V + E). DFS: O(V + E).',
          'Shortest path / nearest first: BFS.',
          'Explore fully / cycles / dependencies: DFS.',
          "Dijkstra's / Prim's: O((V + E) log V) with a heap. Kruskal's: O(E log E).",
          "Bellman-Ford: O(V · E). Topological sort: O(V + E).",
          'A*: O(E) with a good heuristic; worst case O(b^d).',
          "Floyd-Warshall: O(V³) — all pairs at once.",
          'Union-find: near-O(1) amortised (inverse Ackermann).',
        ],
      },
    ],
  },

  // Phase 19 — Kosaraju's strongly connected components.
  // Demo edges: 0-1, 1-2, 2-0, 1-3, 3-4, 4-5, 5-3, 6-5, 6-7, 7-6.
  // Finish order [2, 5, 4, 3, 1, 0, 7, 6]; SCCs
  // [[6, 7], [0, 1, 2], [3, 4, 5]].
  scc: {
    title: 'Strongly Connected Components',
    slides: [
      {
        title: 'What a strongly connected component is',
        body: 'A strongly connected component (SCC) is a set of nodes where every node can reach every other node — there is a directed path both ways. In the demo graph, 0, 1 and 2 form one component because 0→1→2→0 is a cycle; 3, 4 and 5 form another; 6 and 7 form a third, pointing at each other. Node 1 can reach 3, but 3 cannot reach 1, so they are in different components. SCCs are the "tight knots" of a directed graph.',
        bullets: [
          'Every node reaches every other node in the component.',
          'Demo: {0, 1, 2}, {3, 4, 5}, {6, 7} — 3 components.',
          '1 reaches 3, but 3 cannot reach 1 — different components.',
        ],
        tryIt: { module: 'scc', input: '0-1,1-2,2-0,1-3,3-4,4-5,5-3,6-5,6-7,7-6' },
      },
      {
        title: 'Kosaraju pass 1: finish times',
        body: 'Kosaraju runs DFS and records when each node finishes — the order in which the recursion unwinds. Start at the lowest unvisited node (0), dive as deep as possible, and write down each node as it finishes. In the demo the finish order is [2, 5, 4, 3, 1, 0, 7, 6]: 2 finishes first because it has nowhere left to go, and 6 finishes last because it is only reached after everything else is done.',
        bullets: [
          'DFS from the lowest unvisited node, neighbours ascending.',
          'Finish order: [2, 5, 4, 3, 1, 0, 7, 6].',
          'The last node to finish is the "most upstream" one.',
        ],
      },
      {
        title: 'The reversed graph',
        body: 'Now reverse every edge: an edge 0→1 becomes 1→0. Reversing does not change the components — a cycle stays a cycle when every arrow flips — but it changes which nodes can reach which. That is the trick: on the reversed graph, a node can only reach the nodes in its own component from the highest finish time, because every edge leaving the component now points the other way.',
        bullets: [
          'Flip every arrow; the components stay the same.',
          'Reachability changes: exits become entrances.',
          'The reversed graph is what makes pass 2 work.',
        ],
      },
      {
        title: 'Kosaraju pass 2: one DFS per component',
        body: 'Walk the finish order backwards — highest first — and run DFS on the reversed graph from each unvisited node. Each DFS tree is exactly one component: from 6 (highest finish time) you reach only 7, so {6, 7} is the first SCC; from 0 you reach 1 and 2, so {0, 1, 2} is the second; from 3 you reach 4 and 5, so {3, 4, 5} is the third. Three DFS runs, three components, and every node is visited exactly once.',
        bullets: [
          'Reverse finish order: 6, 0, 3 — one DFS each.',
          'First SCC found: {6, 7}; then {0, 1, 2}; then {3, 4, 5}.',
          'Two DFS passes total: O(V + E).',
        ],
      },
      {
        title: 'Where SCCs are used',
        body: 'SCCs show up wherever direction matters. A compiler groups mutually recursive functions into SCCs to compile them together; a package manager finds circular dependencies the same way; a web crawler treats a set of pages that all link to each other as one cluster. Condensing each SCC into a single node turns any directed graph into a DAG — a graph with no cycles — which can then be topologically sorted.',
        bullets: [
          'Compilers: mutually recursive functions.',
          'Package managers: circular dependencies.',
          'Condense each SCC to one node → the graph becomes a DAG.',
        ],
      },
    ],
  },

  pathfinding: {
    title: 'Pathfinding',
    slides: [
      {
        title: 'What pathfinding is',
        body: 'Pathfinding finds a route from a start to a goal on a grid or a map — the problem behind game characters walking around obstacles, robots navigating a floor, and GPS routing. The grid is cells: free cells you can step on, walls you cannot. The shortest path is the fewest steps from start to goal, and the question is how to find it without looking at every cell.',
        bullets: [
          'Grid of cells: free or wall. Start and goal are two cells.',
          'Shortest path = fewest steps.',
          'Used in games, robotics, and maps.',
        ],
      },
      {
        title: 'How A* works',
        body: 'A* keeps two sets: an open set of cells discovered but not yet expanded, and a closed set of cells already expanded. It always pops the open cell with the smallest f = g + h, where g is the cost from the start and h estimates the cost left to the goal. Expanding a cell adds its free neighbours to the open set. When the goal is popped, the path is traced back through the parent of each cell.',
        bullets: [
          'Open set: discovered, not yet expanded. Closed set: expanded.',
          'Pop the smallest f = g + h, expand its neighbours.',
          'When the goal is popped, trace the path back.',
        ],
      },
      {
        title: 'The heuristic',
        body: 'The heuristic h is a guess at the remaining cost — and the whole algorithm hangs on it being honest. It must never overestimate the true cost (admissible). On a 4-directional grid the Manhattan distance — |row difference| + |column difference| — counts the steps ignoring walls, so walls can only add steps, never remove them: it never overestimates. A better (larger but still admissible) heuristic explores fewer cells; h = 0 makes A* exactly Dijkstra.',
        bullets: [
          'h must never overestimate (admissible) for the shortest path.',
          'Manhattan distance: |Δrow| + |Δcol|, ignoring walls.',
          'h = 0 → A* is Dijkstra. Bigger admissible h → fewer cells visited.',
        ],
      },
      {
        title: 'The grid states',
        body: 'While A* runs, every cell is in one state: free (never seen), wall (cannot be stepped on), open (discovered, waiting in the open set), closed (expanded, settled), current (the cell being expanded right now), or path (part of the final route). Watching the colours is watching the algorithm think: the open set spreads toward the goal, the closed set fills in behind it, and the path lights up at the end.',
        bullets: [
          'Free, wall, open, closed, current, path — six states.',
          'Open spreads toward the goal; closed fills in behind.',
          'If the open set empties, no path exists.',
        ],
      },
      {
        title: 'Weighted A* (cheapest, not shortest)',
        body: 'So far every step costs 1, so the shortest path (fewest steps) is also the cheapest. On a weighted grid each cell costs something to ENTER — 1, 3 or 5 here — and the goal is the cheapest total, not the fewest steps. A* barely changes: g now accumulates entry costs, and the heuristic stays the Manhattan distance × 1, the cheapest possible cost per step, so it still never overestimates and A* still finds the cheapest path. Example: a 3×3 grid where the middle column costs 5. Going straight through the middle column costs 8 (5 + 1 + 1 + 1), but going around the bottom row costs only 4 (1 + 1 + 1 + 1) — so the cheapest path is the longer one: (0,0) → (1,0) → (2,0) → (2,1) → (2,2).',
        bullets: [
          'g accumulates entry costs; h is still Manhattan × 1 (admissible).',
          'Cheapest ≠ shortest: the 3×3 example goes around the cost-5 column.',
          'Cost 4 via the bottom row vs 8 straight through.',
          'Click a cell in Weighted mode to cycle 1 → 3 → 5 → wall.',
          'Time: O(E) with a good heuristic; worst case O(b^d) — same as A*.',
        ],
      },
      {
        title: 'Complexity & when to use it',
        body: 'With a good heuristic A* visits roughly the cells on and near the shortest path, so it is O(E) in practice — far less than Dijkstra, which expands in all directions. The worst case is O(b^d): branching factor b to depth d, when the heuristic misleads it into exploring almost everything. Use A* whenever you have a goal and a decent heuristic — grids, maps, games. Use Dijkstra when there is no goal to aim at, or no heuristic you trust.',
        bullets: [
          'Time: O(E) with a good heuristic; worst case O(b^d).',
          'Weighted A*: same bounds — the costs change g, not the complexity.',
          'Use A* with a goal and a good heuristic.',
          'Use Dijkstra with no goal, or no trustworthy heuristic.',
        ],
      },
    ],
  },

  avl: {
    title: 'AVL Tree',
    slides: [
      {
        title: 'What an AVL tree is',
        body: 'An AVL tree is a binary search tree that stays balanced: after every insert it checks the balance factor (left height minus right height) at each node and rotates when the difference exceeds 1. The result is a tree whose height is always O(log n) — no degenerate lines, ever.',
        bullets: [
          'A BST that rebalances itself after every insert.',
          'Balance factor = height(left) − height(right), must stay in {−1, 0, 1}.',
          'Named after Adelson-Velsky and Landis.',
        ],
      },
      {
        title: 'How rotations work',
        body: 'When a node becomes unbalanced there are four cases. Left-left or right-right: one rotation fixes it. Left-right or right-left: two rotations — first rotate the child, then the node. A rotation rewires three pointers and keeps the in-order sequence (the sorted order) exactly the same.',
        bullets: [
          'LL: right rotation. RR: left rotation.',
          'LR: left rotation on the child, then right rotation.',
          'RL: right rotation on the child, then left rotation.',
        ],
        tryIt: { module: 'avl', input: '10,20,30' },
      },
      {
        title: 'How delete works',
        body: 'Deleting from an AVL tree starts exactly like deleting from a BST — the same three cases, with the inorder successor replacing a node with two children. The difference is the way back up: every ancestor is checked, its height updated, and if any node is unbalanced it is rotated. Unlike insert, which unbalances at most one node, a delete can unbalance several ancestors, so rotations may happen at more than one level.',
        bullets: [
          'Delete like a BST first, then check ancestors on the way up.',
          'Each ancestor: update its height, rotate if unbalanced.',
          'Delete can rotate more than once; insert needs at most one rotation.',
        ],
        tryIt: { module: 'avl', input: '10,20,30,40,50' },
      },
      {
        title: 'Worked example',
        body: 'Insert 10, 20, 30. After 10 and 20 the tree leans right; inserting 30 makes node 10 right-heavy by 2 — the RR case. A left rotation at 10 makes 20 the root, 10 its left child, 30 its right child. Balanced again, height 2. Inserting 30, 10, 20 instead triggers the LR case and also ends with 20 at the root.',
        bullets: [
          'Insert 10, 20, 30 → left rotation at 10, root becomes 20.',
          'Insert 30, 10, 20 → left-right rotation, root becomes 20.',
          'Rotations never change the sorted order of the keys.',
        ],
        tryIt: { module: 'avl', input: '10,20,30' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'Insert and search are O(log n) guaranteed — the balance invariant caps the height, so there is no worst-case line. The price is extra work on insert: updating heights and rotating. Use an AVL tree when lookups dominate and must stay fast no matter what order keys arrive in.',
        bullets: [
          'Insert/search: O(log n) guaranteed.',
          'Rotations keep the height at O(log n) after every insert.',
          'Use it for lookup-heavy ordered data with unpredictable insert order.',
        ],
      },
      {
        title: 'AVL vs plain BST',
        body: 'A plain BST is simpler and faster per insert when the input is random — but sorted input turns it into a line and lookups become O(n). An AVL tree pays a small rotation cost on insert to guarantee O(log n) lookups always. In practice, red-black trees (a looser cousin) are more common in libraries; AVL is stricter and slightly faster to search.',
        bullets: [
          'Random input, few lookups: plain BST is fine.',
          'Lookups must stay fast: AVL.',
          'Libraries usually use red-black trees; AVL is the teaching classic.',
        ],
      },
    ],
  },

  rbt: {
    title: 'Red-Black Tree',
    slides: [
      {
        title: 'What a red-black tree is',
        body: 'A red-black tree is a binary search tree where every node is coloured red or black, and five rules about the colours keep the tree roughly balanced. It is the looser cousin of the AVL tree: it allows a taller tree (up to about twice the height of a perfectly balanced one) in exchange for fewer rotations on insert. That trade is why it is the default ordered map in many standard libraries — Java TreeMap and C++ std::map are red-black trees.',
        bullets: [
          'A BST where every node is red or black.',
          'Five colour rules keep the height O(log n).',
          'Java TreeMap and C++ std::map use red-black trees.',
        ],
        tryIt: { module: 'rbt', input: '10,20,30,40,50' },
      },
      {
        title: 'The five properties',
        body: 'The rules: (1) every node is red or black; (2) the root is black; (3) every leaf — the null children — is black; (4) a red node has black children (no red node has a red child); (5) every root-to-leaf path has the same number of black nodes. Rule 5 is the key: if the longest path has b black nodes it can have at most b red ones, so no path is more than twice as long as any other — and the height is at most 2 · log(n + 1).',
        bullets: [
          'Root is black; leaves (nulls) are black.',
          'No red node has a red child.',
          'Every root-to-leaf path has the same black-height.',
          'Height is at most 2 · log(n + 1).',
        ],
        tryIt: { module: 'rbt', input: '10,20,30,40,50' },
      },
      {
        title: 'Insert + fix-up',
        body: 'Insert exactly as in a BST, and colour the new node red. Red is the safe choice: it keeps every root-to-leaf black count unchanged, so only rule 4 (no red-red) can break — and only near the new node. Fix it by recolouring the parent, uncle and grandparent, or by rotating. A red uncle means recolour and move up; a black uncle means rotate (left or right) and recolour. At most two rotations per insert, and the root is recoloured black at the end.',
        bullets: [
          'New node is red — only the red-red rule can break.',
          'Red uncle: recolour and move up.',
          'Black uncle: rotate and recolour (at most two rotations).',
          'Root is always recoloured black.',
        ],
        tryIt: { module: 'rbt', input: '10,20,30,40,50' },
      },
      {
        title: 'Worked example',
        body: 'Insert 10, 20, 30. 10 becomes the black root; 20 goes right, red; 30 goes right of 20, red — a red node with a red child, and the uncle (null) is black, so rotate left at 10. Now 20 is the black root, 10 red on the left, 30 red on the right. Insert 40: red, right of 30; the uncle 10 is red, so recolour — 20 stays black, 10 and 30 turn black, 40 stays red. Insert 50: red, right of 40; black uncle again, so rotate left at 30 — 40 turns black, 30 red on its left, 50 red on its right. Every root-to-leaf path still has exactly 2 black nodes.',
        bullets: [
          'Insert 10, 20, 30 → rotate left at 10; root 20 (black).',
          'Insert 40 → red uncle, recolour.',
          'Insert 50 → rotate left at 30; root still 20 (black).',
          'Black-height is 2 on every path.',
        ],
        tryIt: { module: 'rbt', input: '10,20,30,40,50' },
      },
      {
        title: 'Delete',
        body: 'Deleting starts like a BST delete: find the key, then remove it. A leaf just goes; a node with one child is replaced by that child; a node with two children is replaced by its successor (the smallest key in its right subtree), and the successor\'s old spot is removed. The colour rules decide what happens next: deleting a red node changes no black count, so there is nothing to fix. Deleting a black node shortens the black-height on one path, creating a "double-black" that the fix-up repairs by recolouring and rotating — at most three rotations — until every path is equal again and the root is black. Example: in the tree built from 10, 20, 30, 40, 50, deleting the black leaf 10 triggers the fix-up — the sibling 40 is black with a red child 50, so a left rotation at 20 makes 40 the new root, 30 stays red as the right child of 20, and 50 turns black.',
        bullets: [
          'Leaf: remove it. One child: replace it with the child. Two children: replace it with its successor.',
          'Deleting a red node needs no fix-up — no black count changes.',
          'Deleting a black node creates a double-black; recolour and rotate to fix it (at most three rotations).',
          'Delete 10 from [10,20,30,40,50] → root becomes 40 (black).',
        ],
        tryIt: { module: 'rbt', input: '10,20,30,40,50' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'Insert and search are O(log n) — the height bound guarantees it, and fix-up is at most two rotations, so insert is O(log n) with a small constant. Compared with AVL, red-black is less strictly balanced: searches are a touch slower, but inserts rotate less, so it wins when inserts are frequent. Use it for ordered data that changes a lot — maps, sets, and anything that needs sorted keys with fast updates.',
        bullets: [
          'Insert/search: O(log n). At most two rotations per insert.',
          'Delete: O(log n) — at most three rotations in the fix-up.',
          'Less strict than AVL: faster inserts, slightly slower searches.',
          'Use it for ordered maps and sets with frequent updates.',
        ],
      },
    ],
  },

  trie: {
    title: 'Trie (Prefix Tree)',
    slides: [
      {
        title: 'What a Trie is',
        body: 'A Trie — short for reTRIEval, pronounced "try" — is a tree where each edge is a character. The root represents the empty string; following edges spells out a word. Words that share a prefix share a path: "cat" and "car" both walk c → a, then split at "t" and "r". A node marked as a word end means a complete word stops there.',
        bullets: [
          'Each edge is one character; each node is a prefix.',
          'Words with a shared prefix share a path.',
          'A node marked as a word end means a word ends there.',
        ],
        tryIt: { module: 'trie', input: 'cat,car,cap' },
      },
      {
        title: 'How insert works',
        body: 'To insert a word, start at the root and walk one node per character, following the child that matches. If the child is missing, create it. When the last character is reached, mark that node as a word end. Inserting "car" into a trie that already has "cat" only creates the new "r" node — the "ca" path is reused.',
        bullets: [
          'Walk one node per character, creating missing children.',
          'Mark the last node as a word end.',
          'Shared prefixes are never duplicated.',
        ],
        tryIt: { module: 'trie', input: 'cat,car,cap' },
      },
      {
        title: 'How search works',
        body: 'To search for a word, walk one node per character like insert, but never create anything. If a child is missing, the word is not there. If the walk finishes, the answer depends on the last node: if it is marked as a word end, the word exists; if not, the word is only a prefix of longer words — "ca" in a trie with "cat" and "car" is a prefix, not a word.',
        bullets: [
          'Missing child → not found.',
          'Walk finishes on a word-end node → found.',
          'Walk finishes on a plain node → prefix, not a word.',
        ],
        tryIt: { module: 'trie', input: 'cat,car,cap' },
      },
      {
        title: 'How delete works',
        body: 'To delete a word, walk down one node per character — if a child is missing, the word is not there and nothing changes. If the walk finishes, unmark the last node as a word end, then prune on the way back up: a node is removed only when it has no children left and is not itself a word end. Deleting "car" from a trie holding cat, car and card only unmarks the "r" node — the node stays, because "card" still passes through it — so "cat" and "card" are still found. Deleting "cat" prunes its "t" node, which has no children and ends no other word.',
        bullets: [
          'Walk down; a missing child means the word is not there.',
          'Unmark the word end, then prune empty leaves on the way back.',
          'A node is pruned only when it has no children and ends no word.',
          'Shared prefixes are never removed — "card" keeps the "r" node after "car" is deleted.',
        ],
        tryIt: { module: 'trie', input: 'cat,car,cap' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'Insert and search both cost O(m), where m is the length of the word — each character is one step down the tree, and the cost does not grow with the number of words stored. That makes a Trie the right choice when many words share prefixes: autocomplete, spell checkers, and IP routing tables all use it.',
        bullets: [
          'Insert/search: O(m), where m is the word length.',
          'Autocomplete: all words with a prefix sit under one node.',
          'Trade-off: one node per character — more memory than a list of words.',
        ],
      },
    ],
  },

  string: {
    title: 'String Matching',
    slides: [
      {
        title: 'What string matching is',
        body: 'String matching finds where a pattern occurs inside a text — the search box, "find in page", DNA sequencing, and plagiarism detection are all the same problem. The naive way slides the pattern along the text and compares from the start at every position: on text "AAAA" and pattern "AAAB" it compares almost every pair, O(n · m) in the worst case. KMP — Knuth-Morris-Pratt — does the same job in O(n + m) by never re-examining a text character.',
        bullets: [
          'Find every occurrence of a pattern in a text.',
          'Naive: compare from the start at every position — O(n · m) worst case.',
          'KMP: O(n + m) — each text character is examined once.',
        ],
      },
      {
        title: 'The LPS array',
        body: 'KMP starts by preprocessing the pattern into the LPS array — the prefix function. lps[i] is the length of the longest proper prefix of pattern[..i] that is also a suffix of it: "proper" means shorter than the whole prefix. For "ABABCABAB" the array is [0, 0, 1, 2, 0, 1, 2, 3, 4]. Take position 3, "ABAB": its prefixes are "A", "AB", "ABA" and its suffixes are "B", "AB", "BAB" — "AB" is in both, length 2, so lps[3] = 2. Position 4, "ABABC", has no prefix that is also a suffix, so lps[4] = 0.',
        bullets: [
          'lps[i] = longest proper prefix of pattern[..i] that is also its suffix.',
          '"ABABCABAB" → [0, 0, 1, 2, 0, 1, 2, 3, 4].',
          'lps[3] = 2 ("AB" is a prefix and a suffix of "ABAB"). lps[4] = 0.',
          'Building the LPS array is O(m).',
        ],
      },
      {
        title: 'How KMP searches',
        body: 'KMP walks the text with i and the pattern with j. When text[i] equals pattern[j], both advance. On a mismatch, instead of sliding the pattern one step and starting over, KMP sets j = lps[j - 1] — the longest prefix that already matches what was just seen — and tries again at the same i. The text pointer never moves backwards, so every text character is examined at most once and the search is O(n). When j reaches the pattern length, the pattern was found ending at i, and the search continues from lps[j - 1] to find further matches.',
        bullets: [
          'Match: advance i and j. Mismatch: j = lps[j - 1], i stays put.',
          'The text pointer never moves backwards — O(n) search.',
          'j == m means a match ending at i; continue from lps[m - 1].',
          'The fall-back is what the LPS array was built for.',
        ],
      },
      {
        title: 'Worked example',
        body: 'Text "ABABDABACDABABCABAB", pattern "ABABCABAB" (LPS [0, 0, 1, 2, 0, 1, 2, 3, 4]). The first four characters match — "ABAB" — then text[4] is "D" and pattern[2] is "A": a mismatch at i=4, j=2. Naive matching would shift by one and compare from the start; KMP falls back to lps[1] = 0, so j goes to 0 and the comparison resumes at the same i. The search continues without re-reading any text, and the whole pattern lines up at index 10 — the text from 10 is "ABABCABAB".',
        bullets: [
          'Mismatch at i=4, j=2: fall back to lps[1] = 0, keep i where it is.',
          'No text character is re-examined.',
          'Match at index 10: the text from 10 is "ABABCABAB".',
          'Naive matching would have restarted from scratch at i=1.',
        ],
      },
      {
        title: 'Rabin-Karp: hashing instead of comparing',
        body: 'Rabin-Karp compares hashes instead of characters. With base 256 and mod 101, the pattern "ABABCABAB" hashes to 88, and each window of the text gets a rolling hash — the next window reuses the previous hash instead of starting over, so sliding costs O(1). When a window hash equals 88, the characters still have to be checked: a hash match is only a candidate. Window 6 has hash 88, but the text there is "ABACDABAC", not the pattern — a spurious hit, so the search rejects it and keeps scanning. The real match is at window 10, where the hash and the characters both agree. The same text and pattern also defeat naive matching — "AAAA" vs "AAAB" has pattern hash 26 and window hash 25, so no window even matches.',
        bullets: [
          'Rolling hash: each window costs O(1) after the first.',
          'Pattern hash 88; window hashes 56, 17, 5, 89, 55, 91, 88, 1, 75, 83, 88.',
          'Window 6 matches the hash but not the text — a spurious hit; verify, then keep scanning.',
          'Match at window 10: hash and characters both agree.',
          'Time: O(n + m) average, O(n · m) worst (many spurious hits). Space: O(1).',
        ],
      },
      {
        title: 'Boyer-Moore: skip from the right',
        body: 'Boyer-Moore compares the pattern from the right, not the left — and when it mismatches, it jumps instead of sliding by one. Two rules propose a shift: the bad-character rule looks at the mismatching text character and jumps past its last occurrence in the pattern (j − last[x]); the good-suffix rule uses the suffix that already matched. The shift taken is the larger of the two (and at least 1). On text "ABAAABCD" and pattern "ABC": at window 0 the mismatch at j = 2 proposes bad-character 2 and good-suffix 1, so the pattern jumps 2; at window 2 the same, and at window 4 the pattern matches. The bad-character rule can even propose a negative shift — on "AAABBBBBAA" with pattern "BAB", at window 1 it proposes −1, because the last "A" sits right of the mismatch — and the good-suffix rule (2) saves the day.',
        bullets: [
          'Compare from the right; jump, never slide by one.',
          'Shift = max(bad-character, good-suffix, 1).',
          'Best case O(n/m) — sublinear: it skips characters without reading them.',
          'Worst case O(n·m) when the text is highly repetitive.',
        ],
        tryIt: { module: 'string', input: 'ABAAABCD,ABC' },
      },
      {
        title: 'The Z-algorithm: one array, all matches',
        body: 'The Z-algorithm builds one array, Z, on the string S = pattern + "#" + text. Z[i] is the length of the longest prefix of S that starts at i — how much of the pattern matches there. It is built in one linear pass: the [l, r] window remembers the rightmost match so far, and inside the window Z[i] starts from Z[i − l] instead of from scratch. A match is any position with Z[i] equal to the pattern length. For pattern "aab" and text "aabcaabxaaaz", S is "aab#aabcaabxaaaz" and Z is [16, 1, 0, 0, 3, 1, 0, 0, 3, 1, 0, 0, 2, 2, 1, 0] — Z[4] = 3 and Z[8] = 3, so the pattern occurs at text indices 0 and 4.',
        bullets: [
          'Z[i] = longest prefix match starting at i.',
          'One linear pass — O(n + m) time, O(n + m) space.',
          'Match = Z[i] equals the pattern length.',
          'The "#" separator keeps the pattern from matching itself across the boundary.',
        ],
        tryIt: { module: 'string', input: 'aabcaabxaaaz,aab' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'KMP costs O(m) to build the LPS array and O(n) to search, so O(n + m) overall — linear in the input, with no dependence on how repetitive the text is. Naive matching is O(n · m) in the worst case and only fast when mismatches happen early. Use KMP for substring search in long texts — log scanning, DNA matching, and anywhere the same pattern is searched in many texts (build the LPS once, reuse it). When the pattern is short and mismatches come quickly, naive matching is simpler and fast enough in practice.',
        bullets: [
          'Time: O(n + m). Memory: O(m) for the LPS array.',
          'Naive: O(n · m) worst case — "AAAA" vs "AAAB".',
          'Build the LPS once, reuse it across many texts.',
          'Short patterns with early mismatches: naive is fine.',
        ],
      },
    ],
  },

  // Suffix Array (Phase 18) — module key 'suffixarray'; the
  // PROGRESS_MODULES lectureKey in progress.js matches it
  // (added by the product agent this phase).
  suffixarray: {
    title: 'Suffix Array',
    slides: [
      {
        title: 'What a suffix array is',
        body: "The suffix array of a word is the list of the starting indices of all its suffixes, sorted alphabetically. For 'banana' the suffixes are banana(0), anana(1), nana(2), ana(3), na(4), a(5); sorted they are a(5), ana(3), anana(1), banana(0), na(4), nana(2) — so the suffix array is [5, 3, 1, 0, 4, 2]. It is just an array of numbers, but it turns a text into a searchable index: once it is built, any pattern can be found by binary search.",
        bullets: [
          'One entry per suffix: its starting index, in alphabetical order.',
          "'banana' → [5, 3, 1, 0, 4, 2]: a, ana, anana, banana, na, nana.",
          'Build it once, search it many times.',
        ],
        tryIt: { module: 'suffixarray', input: 'banana' },
      },
      {
        title: 'Sorting the suffixes',
        body: "Sorting suffixes is just sorting strings: compare them character by character, and a shorter suffix that is a prefix of a longer one comes first ('a' before 'ana'). The naive way compares suffixes, each up to n characters long, so it costs O(n² log n) — fine for a demo word, too slow for a genome. Prefix-doubling sorts by 1 character, then 2, then 4, then 8, doubling the compared prefix each round, and builds the array in O(n log n).",
        bullets: [
          'Compare character by character; a prefix comes first.',
          'Naive sort: O(n² log n) — each comparison costs up to n.',
          'Prefix-doubling: O(n log n) — double the prefix each round.',
        ],
      },
      {
        title: 'LCP: neighbours share prefixes',
        body: "The LCP array records, for each pair of neighbouring suffixes in sorted order, how many characters they share. For 'banana' it is [1, 3, 0, 0, 2]: 'a' and 'ana' share 1 ('a'), 'ana' and 'anana' share 3, 'anana' and 'banana' share 0, 'banana' and 'na' share 0, 'na' and 'nana' share 2. LCP[1] = 3 is the longest shared prefix in the whole array — it tells you 'ana' and 'anana' are near-duplicates of each other.",
        bullets: [
          'LCP[r]: shared prefix length of the suffixes at ranks r and r + 1.',
          "'banana' LCP: [1, 3, 0, 0, 2]; LCP[1] = 3 is the longest.",
          'LCP is computed in O(n) by the Kasai algorithm.',
        ],
      },
      {
        title: 'Searching with a suffix array',
        body: 'Because the suffixes are sorted, a pattern is found by binary search: compare the pattern with the middle suffix, discard half, repeat — O(m log n) for a pattern of length m. Every suffix starting with the pattern is an occurrence, so one search finds all matches, not just the first. The LCP array speeds the comparisons up further by skipping characters already known to match. Searching "ana" in "banana" finds the suffixes at ranks 1 and 2 — indices 3 and 1.',
        bullets: [
          'Binary search the sorted suffixes for the pattern as a prefix.',
          'One search finds every occurrence, not just the first.',
          'LCP skips characters already known to match.',
        ],
      },
      {
        title: 'Where suffix arrays are used',
        body: 'Anywhere a text is searched many times, building the index once pays off: text search in editors and grep-like tools, genomics (finding a short DNA read inside a whole genome), data compression (the Burrows-Wheeler transform is a suffix array in disguise), and plagiarism detection (long shared substrings between documents are neighbouring suffixes). A suffix array plus its LCP array is the classic companion to a suffix tree — the same information, in a plain array that fits in memory.',
        bullets: [
          'Text search, genomics, compression, plagiarism detection.',
          'Build once, search many times.',
          'Same information as a suffix tree, in a plain array.',
        ],
      },
    ],
  },

  // Phase 19 — Huffman coding. 'banana': codes a=0, b=10, n=11;
  // encoded 100110110, 9 bits vs 48. 'mississippi': s=0, m=100,
  // p=101, i=11; 21 bits vs 88.
  huffman: {
    title: 'Huffman Coding',
    slides: [
      {
        title: 'Prefix codes: no code is a prefix of another',
        body: 'A prefix code gives every character a bit string such that no code is the start of another code — so the encoded text decodes unambiguously, one bit at a time, with no separators. The trick is a binary tree: every character is a leaf, and its code is the path of left (0) and right (1) turns from the root. A leaf can never sit on the path to another leaf, so no code can be a prefix of another.',
        bullets: [
          'Every character is a leaf; its code is the root-to-leaf path.',
          'Left = 0, right = 1.',
          "'banana': a=0, b=10, n=11 — no code prefixes another.",
        ],
        tryIt: { module: 'huffman', input: 'banana' },
      },
      {
        title: 'The frequency table',
        body: 'Huffman coding starts by counting: how often does each character appear? In "banana", a appears 3 times, n twice, b once. Frequent characters deserve short codes, rare ones long codes — that is the whole optimisation. The frequencies decide the shape of the tree before a single merge happens, and the most frequent character always ends up closest to the root.',
        bullets: [
          "'banana': a=3, n=2, b=1.",
          "'mississippi': i=4, s=4, p=2, m=1.",
          'Frequent characters get short codes.',
        ],
      },
      {
        title: 'Merging the two smallest',
        body: 'Build the tree bottom-up: take the two smallest frequencies, merge them into a node whose frequency is their sum, and put it back. Repeat until one node is left. For "banana": merge b(1) + n(2) into a node of 3, then merge a(3) + that node(3) into the root of 6 — 2 merges for 3 distinct characters. For "mississippi": m(1) + p(2) → 3, then node(3) + i(4) → 7, then s(4) + node(7) → 11 — 3 merges for 4 characters.',
        bullets: [
          'Always merge the two smallest frequencies.',
          "'banana': (b:1 + n:2 → 3), then (a:3 + node:3 → 6).",
          'k distinct characters need k − 1 merges.',
        ],
      },
      {
        title: 'Reading codes off the tree',
        body: 'Once the tree is built, read each code by walking from the root to the leaf: left is 0, right is 1. In the "banana" tree, a is the left child of the root (code 0), b is left-then-right (10), and n is right-then-right (11). The encoded word is b-a-n-a-n-a = 10 0 11 0 11 0 = 100110110 — 9 bits, against 48 bits for plain 8-bit ASCII. In "mississippi" the codes are s=0, m=100, p=101, i=11, and the word takes 21 bits against 88.',
        bullets: [
          "'banana': a=0, b=10, n=11 → 100110110 (9 bits vs 48).",
          "'mississippi': s=0, m=100, p=101, i=11 (21 bits vs 88).",
          'Decoding walks the tree bit by bit until a leaf is hit.',
        ],
      },
      {
        title: 'Compression ratio',
        body: 'Huffman coding is optimal among prefix codes: no other prefix code can beat its average length for the same frequencies. But it can only do so much — it squeezes out the redundancy in frequencies, not in patterns. Text with skewed frequencies ("banana", mostly a and n) compresses well; text where every character is equally likely barely compresses at all. Real compressors (ZIP, PNG, JPEG) use Huffman as one stage, after other stages have found the patterns.',
        bullets: [
          'Optimal among prefix codes for the given frequencies.',
          "'banana': 9 bits vs 48 — about 5× smaller.",
          'Skewed frequencies compress well; uniform ones do not.',
        ],
      },
    ],
  },

  dp: {
    title: 'Dynamic Programming',
    slides: [
      {
        title: 'What dynamic programming is',
        body: 'Dynamic programming solves a problem by breaking it into smaller subproblems that overlap — the same subproblem shows up many times — and remembering each answer instead of recomputing it. The knapsack table is the memory: one cell per subproblem, filled in once, read many times. If the subproblems did not overlap, remembering would not help; if they cannot be broken down, there is nothing to remember. DP is a technique, not an algorithm: the table shape changes with the problem.',
        bullets: [
          'Break the problem into overlapping subproblems.',
          'Store each answer; never recompute it.',
          'The table IS the memory — one cell per subproblem.',
        ],
        tryIt: { module: 'dp', input: '2,3,4,5' },
      },
      {
        title: 'The knapsack table',
        body: 'The 0/1 knapsack asks: with a bag that holds W weight, which items give the most value, taking each item at most once? The table has one row per item (plus a row for zero items) and one column per capacity from 0 to W. Cell dp[i][w] is the best value using the first i items with capacity w. Row 0 is all zeros — with no items you can take nothing. Each row builds on the one above it, and the answer is the bottom-right cell.',
        bullets: [
          'Rows = items (row 0 = no items), columns = capacity 0..W.',
          'dp[i][w] = best value with the first i items, capacity w.',
          'Row 0 is all zeros. The answer is dp[n][W].',
        ],
        tryIt: { module: 'dp', input: '2,3,4,5' },
      },
      {
        title: 'How the recurrence works',
        body: 'For each cell, there are exactly two choices: skip item i, or take it. Skipping gives dp[i−1][w] — the best value without this item. Taking it gives values[i] + dp[i−1][w − weights[i]] — the item’s value plus the best value for the remaining capacity, using only earlier items. The cell takes the bigger of the two. If the item does not fit (weights[i] > w), taking it is impossible and the cell just copies the one above.',
        bullets: [
          'Skip it: dp[i][w] = dp[i−1][w].',
          'Take it: values[i] + dp[i−1][w − weights[i]] (if it fits).',
          'The cell is the max of the two choices.',
        ],
        tryIt: { module: 'dp', input: '2,3,4,5' },
      },
      {
        title: 'Worked example',
        body: 'Weights [2,3,4,5], values [3,4,5,6], capacity 5. Row 1 (item 0: weight 2, value 3) is [0,0,3,3,3,3] — the item fits from capacity 2 on. Row 2 (item 1: weight 3, value 4) is [0,0,3,4,4,7] — at capacity 5, taking both items gives 3 + 4 = 7, better than 4 alone. Rows 3 and 4 cannot beat 7: item 2 (weight 4, value 5) plus item 0 is weight 6, too heavy; item 3 (weight 5, value 6) alone is 6. So the answer is 7, items 0 and 1. Trace back from the bottom-right cell to find which items were taken.',
        bullets: [
          'Row 1: [0,0,3,3,3,3]. Row 2: [0,0,3,4,4,7].',
          'Rows 3 and 4 stay at 7 — nothing beats the pair.',
          'Answer 7, items 0 and 1. Trace back from dp[4][5] to find them.',
        ],
        tryIt: { module: 'dp', input: '2,3,4,5' },
      },
      {
        title: 'Longest common subsequence',
        body: 'The longest common subsequence (LCS) of two strings is the longest sequence of characters that appears in both, in order — not necessarily next to each other. "ABCBDAB" and "BDCABA" share "BCBA" (length 4). The table has one row per character of s1 (plus an empty row) and one column per character of s2. Cell dp[i][j] is the LCS length of the first i characters of s1 and the first j of s2. If the characters match, they are both in the LCS: dp[i][j] = dp[i−1][j−1] + 1. If not, the answer skips a character from one side: dp[i][j] = max(dp[i−1][j], dp[i][j−1]). Trace back from the bottom-right cell to read the LCS: match means take the character, otherwise move toward the larger neighbour (up on a tie).',
        bullets: [
          'dp[i][j] = LCS length of s1[..i] and s2[..j].',
          'Match: dp[i−1][j−1] + 1. No match: max(dp[i−1][j], dp[i][j−1]).',
          '"ABCBDAB" and "BDCABA" → length 4, LCS "BCBA".',
          'Table rows: [0,0,0,0,0,0,0], [0,0,0,0,1,1,1], [0,1,1,1,1,2,2], [0,1,1,2,2,2,2], [0,1,1,2,2,3,3], [0,1,2,2,2,3,3], [0,1,2,2,3,3,4], [0,1,2,2,3,4,4].',
          'Time: O(m·n) for strings of length m and n.',
        ],
      },
      {
        title: 'Coin change (minimum coins)',
        body: 'Coin change asks for the fewest coins that add up to an amount. Greedy — always take the biggest coin — works for US coins [1,5,10,25], but not in general: with coins [1,3,4] and amount 6, greedy takes 4 + 1 + 1 = 3 coins, while 3 + 3 = 2 is better. The DP array fixes it: dp[a] is the fewest coins for amount a (infinity when impossible), and dp[a] = min over coins c of 1 + dp[a − c]. For [1,5,10,25] and amount 30 the answer is 2 coins: 25 + 5. Trace back from dp[amount] to find which coins were used.',
        bullets: [
          'dp[a] = fewest coins for amount a (∞ if impossible).',
          'dp[a] = min over coins c of 1 + dp[a − c].',
          'Greedy fails on [1,3,4] / 6: it takes 3 coins, the answer is 2.',
          '[1,5,10,25] / 30 → 2 coins: 25 + 5.',
          'Time: O(amount · coins).',
        ],
      },
      {
        title: 'Edit distance',
        body: 'Edit distance is the smallest number of edits — insert, delete, substitute — that turns one string into another. "kitten" becomes "sitting" in 3 edits: substitute k→s, substitute e→i, insert g. The table has one row per character of s1 (plus an empty row) and one column per character of s2. Cell dp[i][j] is the edit distance between the first i characters of s1 and the first j of s2. Row 0 and column 0 are the base cases: turning an empty string into j characters takes j insertions, and deleting i characters takes i deletions. If the characters match, no edit is needed: dp[i][j] = dp[i−1][j−1]. If they differ, one edit plus the best of the three ways to get there: delete dp[i−1][j], insert dp[i][j−1], substitute dp[i−1][j−1]. Trace back from the bottom-right cell to read the operations.',
        bullets: [
          'dp[i][j] = edits to turn s1[..i] into s2[..j].',
          'Match: dp[i−1][j−1]. Differ: 1 + min(delete, insert, substitute).',
          '"kitten" → "sitting": 3 edits (substitute k→s, e→i, insert g).',
          '"flaw" → "lawn": 2 edits. Identical strings: 0.',
          'Time: O(m·n).',
        ],
      },
      {
        title: 'Longest palindromic subsequence',
        body: 'A palindrome reads the same forwards and backwards. The longest palindromic subsequence (LPS) of a string is the longest subsequence — characters in order, not necessarily next to each other — that is a palindrome. For "BBABCBCAB" the length is 7: "BACBCAB" is one such subsequence (and "BABCBAB" is another — the exact answer depends on tie-breaking, but the length is always 7). The table has one row and one column per character. Cell dp[i][j] is the LPS length of the substring s[i..j]. The diagonal is 1 — a single character is a palindrome of length 1 — and cells below the diagonal are empty (i > j means an empty substring). If the two ends match, they are both in the answer: dp[i][j] = 2 + dp[i+1][j−1]. If they do not match, the answer skips one end: dp[i][j] = max(dp[i+1][j], dp[i][j−1]). Trace back from dp[0][n−1] to read the subsequence.',
        bullets: [
          'dp[i][j] = LPS length of s[i..j].',
          'Ends match: 2 + dp[i+1][j−1]. Differ: max(dp[i+1][j], dp[i][j−1]).',
          '"BBABCBCAB" → length 7 ("BACBCAB"; "BABCBAB" also valid).',
          'Diagonal is 1; below the diagonal is empty.',
          'Time: O(n²).',
        ],
      },
      {
        title: 'Longest increasing subsequence',
        body: 'The longest increasing subsequence (LIS) is the longest subsequence — in order, not necessarily next to each other — that strictly increases. On [10, 9, 2, 5, 3, 7, 101, 18] the answer has length 4. The array dp[i] is the LIS length of a subsequence ending exactly at i: dp[i] = 1 + the biggest dp[j] over all earlier j with a[j] < a[i], or 1 when no earlier element is smaller. That gives dp [1, 1, 1, 2, 2, 3, 4, 4]. Trace back from the last index with the maximum dp, following the prev links, and the subsequence is [2, 5, 7, 18] — note [2, 3, 7, 18] is also length 4, but the trace-back rule builds [2, 5, 7, 18].',
        bullets: [
          'dp[i] = 1 + max dp[j] over j < i with a[j] < a[i]; 1 when nothing earlier is smaller.',
          '[10, 9, 2, 5, 3, 7, 101, 18] → dp [1, 1, 1, 2, 2, 3, 4, 4], length 4.',
          'Trace back from the last index with max dp: [2, 5, 7, 18].',
          'Time: O(n²), space: O(n) — one more pass over earlier elements per new element.',
          'An O(n log n) version exists, using binary search on the tail values.',
        ],
        tryIt: { module: 'dp', input: '10,9,2,5,3,7,101,18' },
      },
      {
        title: 'Matrix chain multiplication',
        body: 'Multiplying matrices is associative — the order of the multiplications does not change the result — but the cost depends on where the parentheses go. With dims [1, 2, 3, 4] there are three matrices, A1 (1×2), A2 (2×3) and A3 (3×4). The table m[i][j] is the cheapest cost of multiplying matrices i through j: m[i][j] = min over split k of m[i][k] + m[k+1][j] + p[i−1]·p[k]·p[j], where p is the dims array. The cheapest way is ((A1A2)A3): A1A2 costs 1·2·3 = 6, then the result times A3 costs 1·3·4 = 12, for 18 in total. The other split, (A1(A2A3)), costs 2·3·4 + 1·2·4 = 24 + 8 = 32.',
        bullets: [
          'm[i][j] = min over k of m[i][k] + m[k+1][j] + p[i−1]·p[k]·p[j].',
          'The split table records which k won — that is how the parentheses are rebuilt.',
          '[1, 2, 3, 4] → minimum cost 18, ((A1A2)A3).',
          'Time: O(n³) — chain length, start, split point. Space: O(n²).',
          'Parenthesization matters: the wrong split costs 32 here, not 18.',
        ],
        tryIt: { module: 'dp', input: '1,2,3,4' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'The table has n·W cells and each cell is one max of two lookups, so the running time is O(n·W) — and the memory is the same table. That is why the capacity is capped at 30 here: the table grows with W, so a huge capacity makes a huge table. Use DP when a greedy choice can be wrong and the problem breaks into overlapping subproblems. When the greedy choice is always safe — like the cheapest edge into a spanning tree — greedy is simpler and faster.',
        bullets: [
          'Time: O(n·W). Memory: O(n·W) for the full table.',
          'Capacity is capped at 30 here — the table grows with W.',
          'Greedy is better when the locally best choice is always safe.',
          'LCS: O(m·n). Coin change: O(amount · coins).',
          'Edit distance: O(m·n). LPS: O(n²).',
        ],
      },
    ],
  },

  backtracking: {
    title: 'Backtracking',
    slides: [
      {
        title: 'What backtracking is',
        body: 'Backtracking solves a problem by trying choices one at a time and undoing the ones that lead nowhere. Picture a decision tree: each level is a choice, each branch is an option, and a dead end means walking back up and trying the next branch. The "undo" is the whole idea — a plain recursive search keeps its choices, but backtracking takes a wrong choice back. N-Queens is the classic example: place queens row by row, and when a row has nowhere safe to go, remove the last queen and try the next column in that row.',
        bullets: [
          'Try a choice, recurse, undo it when it fails.',
          'The decision tree: each level is a choice, each branch an option.',
          'Dead end = walk back up and try the next branch.',
        ],
      },
      {
        title: 'N-Queens',
        body: 'Place n queens on an n×n board so no two attack each other: no two share a row, a column, or a diagonal. The search places one queen per row, rows in order, trying columns ascending. A square is safe when no queen already placed shares its column or either diagonal — the row is safe by construction, since each row gets exactly one queen. When a row has no safe column, the search backtracks: it removes the queen from the previous row and tries the next column in that row.',
        bullets: [
          'One queen per row, rows in order, columns ascending.',
          'Safe = no queen shares the column or either diagonal.',
          'No safe column → remove the last queen, try the next column in that row.',
        ],
        tryIt: { module: 'backtracking', input: '4' },
      },
      {
        title: 'How the search works',
        body: 'The trace walks the decision tree depth-first. Each step places a queen in the next row at the first safe column (amber cell), or removes one when the row is stuck. Watch the queens appear and disappear: a placement that looked good can be undone several rows later, when a row below it has no safe square at all. The trace stops at the FIRST complete board — but the service keeps counting in the background, so the final message also reports the total number of solutions.',
        bullets: [
          'Depth-first: place in the next row, or backtrack when stuck.',
          'A placement can be undone rows later — the trap is below it.',
          'The trace shows the first solution; the message reports the total.',
        ],
      },
      {
        title: 'Worked example',
        body: 'For n = 4, the first solution (rows in order, columns ascending) is [1, 3, 0, 2]: row 0 in column 1, row 1 in column 3, row 2 in column 0, row 3 in column 2. There are 2 solutions in total — the other is the mirror image, [2, 0, 3, 1]. For n = 8 there are 92. For n = 2 and n = 3 there is no solution at all: with two queens on a 2×2 board they always share a row, column or diagonal, and on 3×3 the same trap closes after the first two rows.',
        bullets: [
          'n = 4: first solution [1, 3, 0, 2]; 2 solutions total.',
          'n = 8: 92 solutions.',
          'n = 2, n = 3: no solution exists.',
          'n = 1: one solution — a single queen alone.',
        ],
      },
      {
        title: 'Complexity & when to use it',
        body: 'Row 0 has n choices, row 1 has n − 1, and so on, so the worst case is O(n!) — but the safety check prunes most branches before they are explored: a queen in an attacked column is never placed, so the explored tree is far smaller than n! and n = 8 finishes instantly. Use backtracking for constraint problems where the answer is a combination and wrong choices must be undone: Sudoku, permutations, subsets, and graph colouring all have the same shape — try, check, undo.',
        bullets: [
          'Worst case O(n!), but the safety check prunes most branches.',
          'n = 8 finishes instantly despite 8! = 40,320 leaves.',
          'Use it for constraint problems: Sudoku, permutations, subsets, colouring.',
          'The shape is always: try, check, undo.',
        ],
      },
    ],
  },

  search: {
    title: 'Searching',
    slides: [
      {
        title: 'What searching is',
        body: 'Searching finds a target value in a collection — or proves it is not there. The two fundamental approaches are linear search (check everything) and binary search (halve the range each time). Which one you can use depends on whether the data is sorted.',
        bullets: [
          'Linear search: works on any array, sorted or not.',
          'Binary search: needs sorted input, much faster.',
          'The same trade-off — sorting cost vs search speed — drives database indexes.',
        ],
      },
      {
        title: 'How linear search works',
        body: 'Linear search checks each element in order, from the first to the last, until it finds the target or runs out of elements. It is the only option when the data is unsorted, and it is fine for small arrays — but the cost grows with every element.',
        bullets: [
          'Check index 0, then 1, then 2, until found or out of elements.',
          'Time: O(n) — worst case checks everything.',
          'Use it on small or unsorted arrays.',
        ],
        tryIt: { module: 'search', input: '1,2,5,8,11,14' },
      },
      {
        title: 'How binary search works',
        body: 'Binary search only works on sorted input. Look at the middle element: if it is the target, done; if the target is smaller, search the left half; if larger, the right half. Each step discards half the remaining range, so even a million elements take about 20 steps.',
        bullets: [
          'Needs sorted input — that is the precondition.',
          'Each step halves the search range.',
          'Time: O(log n).',
        ],
        tryIt: { module: 'search', input: '1,2,5,8,11,14' },
      },
      {
        title: 'Worked example',
        body: 'Array [1, 2, 5, 8, 11, 14], target 8. Linear search checks 1, 2, 5, then finds 8 at index 3 — four checks. Binary search checks the middle (5), target is larger so search the right half [8, 11, 14]; middle is 11, target is smaller so search [8]; middle is 8 — found in three checks. On bigger arrays the gap grows fast.',
        bullets: [
          'Linear search for 8: checks 1, 2, 5, 8 — 4 checks.',
          'Binary search for 8: checks 5, 11, 8 — 3 checks.',
          'On 1,000,000 elements binary search takes ~20 checks.',
        ],
        tryIt: { module: 'search', input: '1,2,5,8,11,14' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'Linear search is O(n) — simple, universal, and slow on big data. Binary search is O(log n) but needs sorted input, so you pay the sorting cost once and reap fast searches forever. That is exactly how database indexes work: sort once, search fast many times.',
        bullets: [
          'Linear search: O(n), works on anything.',
          'Binary search: O(log n), needs sorted input.',
          'Search once on unsorted data: linear. Search often: sort, then binary.',
        ],
      },
    ],
  },
  complexity: {
    title: 'Complexity',
    slides: [
      {
        title: 'How to read Big-O',
        body: 'Big-O describes how the work grows as the input grows — not the exact number of steps, but the shape of the growth. n usually means the number of elements (array size, keys in a tree); V and E mean vertices and edges in a graph; m means a word or string length; W means the knapsack capacity. O(1) means the work stays flat no matter how big the input gets; O(log n) means doubling the input adds about one step; O(n) means the work doubles with the input; O(n²) means doubling the input quadruples the work.',
        bullets: [
          'O(1): flat — one step, any size.',
          'O(log n): doubling the input adds about one step.',
          'O(n): work grows with the input. O(n²): doubling the input quadruples the work.',
          'n = elements, V/E = vertices/edges, m = string length, W = knapsack capacity.',
        ],
      },
      {
        title: 'Sorting: best, average, worst',
        body: 'Most sorts have one number, but the comparison sorts split into cases. Bubble and insertion sort are O(n) when the input is already sorted — one pass finds nothing to do — but O(n²) on average and in the worst case. Quick sort is O(n log n) on average, but O(n²) when the pivot is always the smallest or largest element, because then each partition only removes one element. Merge sort and heap sort are O(n log n) in every case: merge sort always splits in half, and heap sort always extracts from a heap.',
        bullets: [
          'Bubble / insertion: O(n) best, O(n²) average and worst.',
          'Quick sort: O(n log n) average, O(n²) worst — bad pivots.',
          'Merge sort / heap sort: O(n log n) always.',
          'Counting sort O(n + k) and radix sort O(d·(n + b)) beat the comparison sorts — but only for integers.',
        ],
      },
      {
        title: 'Graphs: why O(V+E), Dijkstra vs Bellman-Ford',
        body: 'BFS and DFS each visit every vertex once and look at every edge once, so they cost O(V+E) — the size of the graph itself. Dijkstra does the same walk but keeps a priority queue, so each edge can cost a log step: O((V+E) log V) with a binary heap. Bellman-Ford is the slow one: it relaxes every edge V−1 times, which is O(V·E) — but that repetition is exactly what lets it handle negative weights, which Dijkstra cannot. Floyd-Warshall compares every pair through every intermediate vertex: O(V³).',
        bullets: [
          'BFS / DFS: O(V+E) — visit each vertex, look at each edge once.',
          'Dijkstra: O((V+E) log V) — the heap adds a log step per edge.',
          'Bellman-Ford: O(V·E) — slow, but it handles negative weights.',
          "Prim's: O((V+E) log V). Kruskal's: O(E log E) — sorting the edges dominates.",
        ],
      },
      {
        title: 'DP, strings and trees: the table is the time',
        body: 'In dynamic programming the table IS the cost: the knapsack table has n rows and W columns, so it costs O(n·W) time and O(n·W) space. LCS and edit distance each fill an m-by-n table: O(m·n). The longest palindromic subsequence fills an n-by-n table: O(n²). KMP is different — it never builds a table, just the LPS array, so it costs O(n + m) time and O(m) space. A segment tree stores 2n values, so it costs O(n) space, and a query or update walks one path down: O(log n).',
        bullets: [
          'Knapsack: O(n·W). LCS / edit distance: O(m·n). LPS: O(n²).',
          'KMP: O(n + m) time, O(m) space — only the LPS array.',
          'Segment tree: O(n) space, O(log n) query and update.',
          'N-Queens: O(n!) — the search tree itself is the cost.',
        ],
      },
      {
        title: 'How to use the Complexity card',
        body: 'Every visualizer now shows a Complexity card next to the animation: the Time and Space for the algorithm you are watching. Use it as a drill: before you press play, say the complexity out loud — merge sort, O(n log n) time, O(n) space — then check the card. When you switch algorithms, the card switches with them, so comparing two sorts side by side also compares their costs. And when you want the whole picture at once, open the Complexity cheat sheet: every algorithm, one table.',
        bullets: [
          'Say the complexity out loud before you press play, then check the card.',
          'Switch algorithms and watch the card change with them.',
          'Compare mode compares costs too — two sorts, two cards.',
          'Use the cheat sheet to revise the whole table in one place.',
        ],
      },
    ],
  },
  // Phase 20 — Max Flow (CLRS demo: max flow 23; paths [0,1,3,5]
  // bottleneck 12, [0,2,4,5] bottleneck 4, [0,2,4,3,5]
  // bottleneck 7; 21 steps).
  maxflow: {
    title: 'Max Flow',
    slides: [
      {
        title: 'What max flow is',
        body: 'A flow network has a source that produces flow, a sink that consumes it, and directed edges with capacities — the most flow each edge can carry. The max flow is the largest total that can be pushed from source to sink without exceeding any capacity. In the CLRS demo network, source 0 feeds sink 5 through 10 edges, and the answer is 23 units.',
        bullets: [
          'Source produces, sink consumes, edges cap the flow.',
          'Demo: CLRS network, source 0 → sink 5, max flow 23.',
          'Flow on an edge can never exceed its capacity.',
        ],
        tryIt: { module: 'maxflow', input: '0-1:16,0-2:13,1-2:10,1-3:12,2-1:4,2-4:14,3-2:9,3-5:20,4-3:7,4-5:4' },
      },
      {
        title: 'Residual networks and reverse edges',
        body: 'After pushing flow along an edge, the forward residual capacity shrinks by that amount — and a reverse residual edge grows by the same amount. The reverse edge is the key idea: it records flow that a later path is allowed to "undo" and reroute. In the demo, pushing 12 along 0→1→3→5 creates reverse capacity 12 on 1→0, 3→1 and 5→3, and the third augmenting path uses a reverse edge to reroute flow through 4→3.',
        bullets: [
          'Forward residual = capacity − flow; reverse residual = flow.',
          'Reverse edges let later paths reroute earlier flow.',
          'The third demo path relies on a reverse edge (4→3).',
        ],
      },
      {
        title: 'Edmonds-Karp: BFS finds the path',
        body: 'Edmonds-Karp is Ford-Fulkerson with one rule: every augmenting path is found by BFS, so it is the shortest path (fewest edges) in the residual network. The bottleneck of a path is the smallest residual capacity along it — that is how much flow the path can carry, and at least one edge saturates. BFS stops as soon as the sink is first discovered, so the path is the shortest one available.',
        bullets: [
          'BFS = shortest augmenting path, fewest edges.',
          'Bottleneck = smallest residual on the path.',
          'At least one edge saturates on every augmentation.',
        ],
      },
      {
        title: 'The three augmenting paths',
        body: 'The demo runs in three rounds. Path one, [0,1,3,5], is limited by 1→3 (capacity 12) and pushes 12. Path two, [0,2,4,5], is limited by 4→5 (capacity 4) and pushes 4 — running flow 16. Path three, [0,2,4,3,5], is limited by 4→3 (capacity 7) and pushes 7 — running flow 23. A final BFS finds no path to the sink, so 23 is maximal.',
        bullets: [
          '[0,1,3,5] by 12 — edge 1→3 saturates.',
          '[0,2,4,5] by 4 — edge 4→5 saturates; flow 16.',
          '[0,2,4,3,5] by 7 — edge 4→3 saturates; flow 23.',
        ],
      },
      {
        title: 'Why it stops, and the cost',
        body: 'When BFS cannot reach the sink, no augmenting path exists — and the max-flow min-cut theorem says the flow is then maximal: the saturated edges form a cut whose capacity equals the flow. The cost is O(V·E²): BFS is O(E), and the shortest-path rule bounds the number of augmentations to O(V·E). Plain DFS (Ford-Fulkerson) has no such bound, which is why the BFS rule matters.',
        bullets: [
          'No path left → the flow is maximal (max-flow min-cut).',
          'O(V·E²): O(E) per BFS × O(V·E) augmentations.',
          'DFS-based Ford-Fulkerson has no such bound.',
        ],
      },
    ],
  },
  // Phase 20 — LFU Cache (LeetCode 460 demo, capacity 2: get
  // returns [1, -1, 3, -1, 3, 4]; evictions [None, None, 2, 1];
  // final cache {3: (3, 3), 4: (4, 2)}; 11 steps).
  lfu: {
    title: 'LFU Cache',
    slides: [
      {
        title: 'What LFU evicts',
        body: 'LFU — Least Frequently Used — evicts the key that has been used fewest times. When several keys tie at the lowest frequency, the least-recently-used of them goes. That is the whole difference from LRU: LRU only remembers recency, LFU remembers counts. In the LeetCode 460 demo (capacity 2), "put 3 3" evicts key 2, not key 1, because get 1 had bumped key 1 to frequency 2 while key 2 sat at 1.',
        bullets: [
          'Evict the lowest frequency; ties → least recently used.',
          'Demo: put 3 evicts key 2 (freq 1), not key 1 (freq 2).',
          'LRU remembers recency only; LFU remembers counts.',
        ],
        tryIt: { module: 'lfu', input: 'put 1 1,put 2 2,get 1,put 3 3,get 2,get 3,put 4 4,get 1,get 3,get 4' },
      },
      {
        title: 'Frequency lists',
        body: 'The classic implementation keeps one list per frequency: all keys used once sit in the freq-1 list, all keys used twice in the freq-2 list, and so on, each list ordered by recency. A minFreq pointer tracks the lowest frequency that still has keys, so the eviction victim is always the head of the minFreq list — O(1), no scan. Every get or put moves the key to the next frequency list.',
        bullets: [
          'One list per frequency, each ordered by recency.',
          'minFreq points at the lowest non-empty list.',
          'The victim is the head of the minFreq list — O(1).',
        ],
      },
      {
        title: 'Get bumps frequency',
        body: 'A get-hit returns the value and bumps the key to the next frequency list — the key becomes safer, not more exposed. A get-miss returns -1 and changes nothing: no frequency is bumped, no order changes, nothing is evicted. In the demo, "get 2" after the eviction returns -1 and the cache is untouched; "get 3" later returns 3 and moves key 3 to frequency 3.',
        bullets: [
          'Get-hit: return the value, bump the frequency.',
          'Get-miss: return -1, change nothing.',
          'Demo: get 3 bumps key 3 to freq 3.',
        ],
      },
      {
        title: 'Put evicts, put updates',
        body: 'A put for a new key into a full cache evicts the LFU victim first, then inserts the key at frequency 1. A put for a key that is already there is an update, not an insertion: the value is replaced, the frequency bumps, and nothing is evicted, because the cache does not grow. That distinction is the most common LFU interview trap — candidates who evict on an update get the demo wrong.',
        bullets: [
          'Put new into a full cache: evict, then insert at freq 1.',
          'Put existing key: update the value, bump frequency.',
          'An update never evicts — the size does not grow.',
        ],
      },
      {
        title: 'LFU vs LRU',
        body: 'LFU beats LRU when the same keys are hot over a long time: a one-time scan of new keys cannot flush the hot set, because the newcomers sit at frequency 1 and are evicted first. LRU wins on simplicity and on workloads where recency is the signal — a key used once long ago is still "frequently" used under LFU. Both are O(1) per operation. LeetCode 460 (LFU Cache) is a Hard precisely because the frequency lists and the minFreq pointer are fiddly to get right.',
        bullets: [
          'LFU resists one-hit scans; LRU is simpler.',
          'Both get and put are O(1).',
          'LeetCode 460 is a Hard — the minFreq pointer is the fiddly part.',
        ],
      },
    ],
  },
  // Phase 20 — Sudoku Solver (Norvig easy puzzle with (1,5)
  // blanked: 52 empties, 55 tries, 3 backtracks, 59 steps;
  // unique solution).
  sudoku: {
    title: 'Sudoku Solver',
    slides: [
      {
        title: 'The puzzle and the rules',
        body: 'A Sudoku grid is 9×9. Every row, every column and every 3×3 box must contain the digits 1–9 exactly once. The solver is given a partial grid — the givens, shown bold — and must fill the rest. The demo puzzle is the classic Norvig "easy" with one extra cell blanked at (1,5): 52 empty cells, one unique solution.',
        bullets: [
          'Rows, columns and 3×3 boxes each hold 1–9 once.',
          'Demo: 52 empty cells, one unique solution.',
          'Bold digits are givens; plain digits are the solver’s.',
        ],
        tryIt: { module: 'sudoku', input: '530070000600190000098000060800060003400803001700020006060000280000419005000080079' },
      },
      {
        title: 'MRV: the most constrained cell first',
        body: 'The solver does not fill cells left-to-right. It picks the empty cell with the fewest candidates — the Minimum Remaining Values heuristic. A cell with one candidate is forced; a cell with two candidates branches only twice. Trying the tightest cell first finds dead ends early, before the search has invested in a dozen placements that all have to be undone.',
        bullets: [
          'MRV = fewest candidates first, not left-to-right.',
          'A one-candidate cell is forced — no branching.',
          'Dead ends are found early, before deep investment.',
        ],
      },
      {
        title: 'Try, recurse, backtrack',
        body: 'For the chosen cell, the solver tries each candidate digit in order 1–9: place it, recurse on the new grid. If the recursion solves the puzzle, that digit stays. If every digit for some later cell fails, the solver erases the digit it just placed and tries the next one — that erase is a backtrack, and it is the only way the search escapes a wrong guess.',
        bullets: [
          'Place a digit, recurse; keep it if the recursion solves.',
          'A dead end erases the digit — that is a backtrack.',
          'Digits are tried in order 1–9.',
        ],
      },
      {
        title: 'The demo: 55 tries, 3 backtracks',
        body: 'The demo solves in 55 placement tries and 3 backtracks — 59 steps including the final solved step. The 3 backtracks are the point of the demo: the plain Norvig easy puzzle solves with 0 backtracks under MRV, so it would never show an undo. Blanking (1,5) as well forces the solver down a wrong branch three times while keeping the solution unique.',
        bullets: [
          '55 tries + 3 backtracks + final step = 59 steps.',
          'The plain puzzle has 0 backtracks — no undo to show.',
          'The extra blank at (1,5) forces 3 wrong branches.',
        ],
      },
      {
        title: 'Complexity',
        body: 'Worst case is O(9^m) with m empty cells — each empty cell tries up to 9 digits, so the tree branches 9 ways per cell. In practice MRV plus the row/column/box checks prune that tree to almost nothing on real puzzles: the demo finishes in 55 tries, not 9^52. The solver stops at the first solution, and a 5000-step safety cap stops runaway searches on adversarial grids.',
        bullets: [
          'O(9^m): 9 digits per empty cell, m empty cells.',
          'Demo: 55 tries, not 9^52 — MRV prunes hard.',
          'Stops at the first solution; 5000-step safety cap.',
        ],
      },
    ],
  },
  ahocorasick: {
    title: 'Aho-Corasick',
    slides: [
      {
        title: 'What Aho-Corasick solves',
        body: 'One text, many patterns: checking each pattern separately costs O(n · m), and re-reading the text for every pattern is the waste. Aho-Corasick builds one automaton from all the patterns and scans the text exactly once, reporting every match as it passes. The demo text is "ushers" with the classic patterns he, she, his, hers — three matches in one six-character scan.',
        bullets: [
          'Many patterns, one pass over the text.',
          'Demo: "ushers" against he, she, his, hers — 3 matches.',
          'Cost is O(n + m + z): text + patterns + matches.',
        ],
        tryIt: { module: 'ahocorasick', input: 'ushers,he,she,his,hers' },
      },
      {
        title: 'The trie, with terminal nodes',
        body: 'The patterns share prefixes in a trie: "he" and "hers" share the h→e path, "she" branches off the root on s. Ten nodes hold four patterns, and each node that ends a pattern is marked terminal — node 2 ends "he", node 5 ends "she", node 7 ends "his", node 9 ends "hers". Building the trie is the first nine steps of the trace.',
        bullets: [
          'Shared prefixes share nodes — 10 nodes for 4 patterns.',
          'Terminal nodes: 2 → he, 5 → she, 7 → his, 9 → hers.',
          'Building the trie costs O(m), total pattern length.',
        ],
      },
      {
        title: 'Failure links: the automaton',
        body: 'A failure link answers "if the next character does not match here, where should I be?" — it points to the node for the longest proper suffix of the current string that is also a trie prefix. Node 4 ("sh") fails to node 1 ("h"); node 5 ("she") fails to node 2 ("he"), which is why reading "she" also reports "he". The links are computed by BFS from the root, one per node.',
        bullets: [
          'fail[v] = longest proper suffix of v that is a trie prefix.',
          'fail[4] = 1 ("sh" → "h"); fail[5] = 2 ("she" → "he").',
          'Computed by BFS — nine links, one step each.',
        ],
      },
      {
        title: 'Scanning: one character at a time',
        body: 'The scan keeps a state node and reads each character once. If the state has no edge for the character, it follows failure links until one does — or reaches the root. At index 3 the state is node 5 and both "she" and "he" are reported by following output links from the state. At index 4 ("r") the state falls back from 5 to 2, which has the r-edge to node 8, and at index 5 "hers" matches.',
        bullets: [
          'One character, one state move — the text is never re-read.',
          'A mismatch follows failure links, never restarts.',
          'Index 3 reports two matches via output links.',
        ],
      },
      {
        title: 'Why it is O(n + m + z)',
        body: 'Three costs add: O(m) to build the trie, O(n) to scan the text, O(z) to report the matches. The subtle part is the failure-link follows: each one moves to a strictly shorter suffix, and each character can only extend the state by one, so the total number of follows across the whole scan is O(n), not O(n · patterns). That is the whole point of the automaton — the naive approach re-scans; this one never does.',
        bullets: [
          'O(m) build + O(n) scan + O(z) matches.',
          'Failure follows total O(n) — each moves to a shorter suffix.',
          'Compare: naive multi-pattern search is O(n · m).',
        ],
      },
    ],
  },
  bridges: {
    title: 'Bridges & Articulation Points',
    slides: [
      {
        title: 'Bridges and articulation points',
        body: 'A bridge is an edge whose removal disconnects the graph; an articulation point is a node whose removal does. Both are the graph’s weak spots — the single points of failure a network or a road map cannot afford. The demo has two triangles (0-1-2 and 3-4-5) joined by one edge 1–3, plus a leaf 3–6: the bridges are (1, 3) and (3, 6), and the articulation points are 1 and 3.',
        bullets: [
          'Bridge: removing the edge disconnects the graph.',
          'Articulation point: removing the node disconnects it.',
          'Demo: bridges (1, 3), (3, 6); articulation points 1, 3.',
        ],
        tryIt: { module: 'bridges', input: '0-1,1-2,2-0,1-3,3-4,4-5,5-3,3-6' },
      },
      {
        title: 'Discovery times and low values',
        body: 'One DFS tracks two numbers per node. disc[u] is the step when u was first visited. low[u] is the earliest discovery time reachable from u by following tree edges down and at most one back edge up — it answers "how far up can I get from here without using the edge to my parent?" The trace shows disc/low under every node as the DFS runs.',
        bullets: [
          'disc[u]: when u was first visited.',
          'low[u]: earliest disc reachable via tree edges + one back edge.',
          'low starts equal to disc and only ever decreases.',
        ],
      },
      {
        title: 'The bridge test: low[v] > disc[u]',
        body: 'For a tree edge (u, v) with v the child, if low[v] > disc[u] then nothing in v’s subtree reaches u or above — the edge is the only connection, so it is a bridge. In the demo, low[3] = 3 > disc[1] = 1 makes (1, 3) a bridge, and low[6] = 6 > disc[3] = 3 makes (3, 6) one. Inside the triangles the test fails: low[2] = 0 reaches back to the root, so (1, 2) is safe.',
        bullets: [
          'low[v] > disc[u] means v’s subtree cannot reach u any other way.',
          'Demo: (1, 3) and (3, 6) pass the test; triangle edges do not.',
          'The test runs on the return from each child — one step per return.',
        ],
      },
      {
        title: 'The articulation test',
        body: 'A non-root node u is an articulation point when some child v has low[v] >= disc[u] — that child’s subtree cannot reach above u, so removing u isolates it. Node 3 qualifies twice over (children 4 and 6), and node 1 qualifies through child 3. The root is different: it is an articulation point only with more than one DFS child. Node 0 has one child, so it is not one — removing it leaves the rest connected.',
        bullets: [
          'Child v with low[v] >= disc[u] isolates v’s subtree if u goes.',
          'Demo: 3 qualifies via children 4 and 6; 1 via child 3.',
          'Root rule: more than one DFS child — 0 has one, so it is safe.',
        ],
      },
      {
        title: 'Why one DFS is enough',
        body: 'Discovery times, low values, bridges, and articulation points all come out of a single depth-first search — O(V + E) time, O(V) space. The brute-force alternative (remove each edge or node and re-check connectivity) costs O(E · (V + E)) and is the right way to verify the answer, not to compute it. The same low-value idea powers strongly connected components: Tarjan’s SCC algorithm is this DFS with a stack.',
        bullets: [
          'One DFS: O(V + E) time, O(V) space.',
          'Brute force verifies; it does not scale.',
          'Same idea, plus a stack, gives Tarjan’s SCC algorithm.',
        ],
      },
    ],
  },
  manacher: {
    title: "Manacher's Algorithm",
    slides: [
      {
        title: 'Longest palindromic substring',
        body: 'The naive approach expands around every centre and costs O(n²). Manacher’s algorithm does it in O(n) with two radius arrays: d1[i] is the radius of the longest odd palindrome centred at i, d2[i] the radius of the longest even palindrome centred between i-1 and i. The demo string "forgeeksskeegfor" exercises both — its longest palindrome is the even "geeksskeeg" (3–12), length 10.',
        bullets: [
          'Naive centre expansion is O(n²); Manacher is O(n).',
          'd1: odd radii; d2: even radii.',
          'Demo: "forgeeksskeegfor" — longest is "geeksskeeg", length 10.',
        ],
        tryIt: { module: 'manacher', input: 'forgeeksskeegfor' },
      },
      {
        title: 'd1: odd palindromes',
        body: 'd1[i] counts the palindromes centred at i, including the single character: the palindrome is s[i-d1[i]+1 .. i+d1[i]-1], of length 2·d1[i]-1. In the demo every d1[i] is 1 — "forgeeksskeegfor" has no odd palindrome longer than one character, so the d1 pass is 16 steps that all say the same thing, and that is itself the lesson: the odd pass alone finds nothing here.',
        bullets: [
          'd1[i]: radius of the longest odd palindrome at centre i.',
          'Length is 2·d1[i]-1.',
          'Demo: all d1 are 1 — no odd palindrome longer than 1.',
        ],
      },
      {
        title: 'd2: even palindromes',
        body: 'd2[i] counts even palindromes centred on the boundary between i-1 and i: the palindrome is s[i-d2[i] .. i+d2[i]-1], of length 2·d2[i]. The demo’s d2 is almost all zeros except three places: d2[5] = 1 ("ee" at 4–5), d2[11] = 1 ("ee" at 10–11), and d2[8] = 5 — "geeksskeeg" (3–12), the answer.',
        bullets: [
          'd2[i]: radius of the longest even palindrome at boundary i.',
          'Length is 2·d2[i].',
          'Demo: d2[8] = 5 is "geeksskeeg"; the two 1s are "ee".',
        ],
      },
      {
        title: 'The mirror shortcut',
        body: 'Keep (l, r), the rightmost palindrome found so far. A centre i inside (l, r) mirrors to j = l + r - i, whose radius is already known — so i starts expanding from min(d[j], r - i + 1) instead of from scratch. Centre 8 in the demo starts from its mirror’s radius and only needs to confirm the outer characters. The right boundary r only ever moves forward, so the total expansion work is O(n).',
        bullets: [
          'Inside (l, r), start from the mirror’s radius.',
          'r only moves forward — total expansion is O(n).',
          'Without the shortcut this is the O(n²) centre expansion.',
        ],
      },
      {
        title: 'Reading the answer off d1 and d2',
        body: 'The longest palindrome is the max of 2·d1[i]-1 over all i and 2·d2[i] over all i. In the demo the d1 max is 1 and the d2 max is 2·5 = 10 at centre 8, so the answer is s[3..12] = "geeksskeeg". The visualizer tracks the best span as it goes — the "Best so far" line updates exactly twice, at centre 5 ("ee") and centre 8 ("geeksskeeg").',
        bullets: [
          'Longest = max(2·d1[i]-1, 2·d2[i]).',
          'Demo: d1 max 1, d2 max 10 at centre 8.',
          'Best updates twice: centre 5, then centre 8.',
        ],
      },
    ],
  },
  systemdesign: {
    title: 'System Design',
    slides: [
      {
        title: 'Caching: cache-aside, write-through, eviction',
        body: 'A cache trades stale data for speed. In cache-aside the application owns the cache: on a miss it reads the database and writes the result back, and on a write it invalidates the entry. In write-through every write goes through the cache to the database, so reads never miss stale data — but writes get slower. Either way entries need a TTL and an eviction policy (usually LRU), because an unbounded cache is a memory leak with extra steps.',
        bullets: [
          'Cache-aside: the application fills the cache on a miss.',
          'Write-through: writes go through the cache; reads stay fresh.',
          'TTL + eviction (usually LRU) bound staleness and memory.',
        ],
      },
      {
        title: 'Load balancing: L4 vs L7',
        body: 'A Layer 4 balancer routes on IP and port — fast, dumb, and enough when every backend is identical. A Layer 7 balancer terminates the request and reads the HTTP content, so it can route /api to one pool and /static to another, pin a user to a backend by cookie, and reject bad requests early. Common algorithms are round-robin, least-connections, and consistent hashing; all of them need health checks, or the balancer will keep sending traffic to a dead backend.',
        bullets: [
          'L4: IP + port only; L7: paths, headers, cookies.',
          'Algorithms: round-robin, least-connections, consistent hash.',
          'Health checks are not optional — dead backends must drop out.',
        ],
      },
      {
        title: 'Sharding and partitioning',
        body: 'One database stops scaling, so the data is split across shards by a partition key. Range sharding keeps neighbouring keys together, which makes range queries cheap — and makes the shard holding the hot key range melt. Hash sharding spreads load evenly but scatters ranges across every shard. Either way, rebalancing (splitting a hot shard, moving ranges) is the hard operational problem, and a bad partition key choice is paid for forever.',
        bullets: [
          'Range sharding: cheap ranges, hot shards.',
          'Hash sharding: even load, scattered ranges.',
          'The partition key is the decision that matters most.',
        ],
      },
      {
        title: 'CAP theorem: what it actually says',
        body: 'CAP is narrower than it sounds. It says: during a network partition, a distributed store must choose between consistency (every read sees the latest write) and availability (every request gets an answer). Partition tolerance is not a choice — the network will partition. So the real design question is per-operation: a payment ledger is CP, a "likes" counter is AP, and most real systems are both, for different operations.',
        bullets: [
          'Only under partition does the choice bite.',
          'CP: refuse rather than answer stale. AP: answer, possibly stale.',
          'Most systems mix: CP for money, AP for counters.',
        ],
      },
      {
        title: 'Consistent hashing',
        body: 'Hash sharding breaks when the shard count changes: adding a node remaps almost every key. Consistent hashing puts nodes and keys on the same ring, so a key belongs to the next node clockwise — adding or removing a node only moves the keys adjacent to it. Virtual nodes give each physical node many small ring segments, which evens out load and keeps a join or leave from shifting one huge chunk.',
        bullets: [
          'Keys belong to the next node clockwise on the ring.',
          'A join/leave moves only neighbouring keys.',
          'Virtual nodes even out load and shrink each move.',
        ],
      },
    ],
  },
  bidijkstra: {
    title: 'Bidirectional Dijkstra',
    slides: [
      {
        title: 'Searching from both ends',
        body: 'Plain Dijkstra grows one frontier from the source until it reaches the target, exploring a whole ball around the start. Bidirectional Dijkstra grows two frontiers — one from the source, one from the target — and they meet in the middle. Each side only explores its own half of the graph, so the explored area is far smaller. The demo street network settles 5 nodes (forward 0, 1, 2 and backward 5, 4) where plain Dijkstra settles all 8, including the side-street nodes 6 and 7 that can never be on the route.',
        bullets: [
          'Two frontiers: forward from the source, backward from the target.',
          'Each side explores only its own half of the graph.',
          'Demo: 5 settled nodes vs Dijkstra’s 8.',
        ],
        tryIt: { module: 'bidijkstra', input: '0-1:2,0-2:4,1-2:1,1-3:5,2-3:1,2-4:4,2-6:1,3-4:2,3-5:6,4-5:1,6-7:1' },
      },
      {
        title: 'Alternating settles',
        body: 'The two searches take turns: settle the smallest unsettled forward node, relax its edges, then settle the smallest unsettled backward node and relax its edges. Forward-first is the convention, and the alternation matters — each side’s distances are needed to evaluate the meeting condition. A node settled by the forward search is final for that direction (its distF never improves again), exactly as in plain Dijkstra, and the same holds backward.',
        bullets: [
          'Forward settle, relax, backward settle, relax — then repeat.',
          'A settled distance is final in its own direction.',
          'Ties break by smallest (distance, node id).',
        ],
      },
      {
        title: 'mu: the best path seen so far',
        body: 'After each settle, mu is the best complete path found so far: the minimum over every edge (u, v) of distF[u] + w + distB[v], where both endpoint distances are known. In the demo mu improves 13 → 11 → 9 → 8 → 7 as the frontiers learn more — first via edge (1, 3), then (2, 3), then (2, 4), then (2, 4) again with better distances, and finally (2, 3) at 7. Each improvement also records the path through that edge, which is the best path so far.',
        bullets: [
          'mu = min over edges with both ends known of distF[u] + w + distB[v].',
          'Demo: mu improves 13 → 11 → 9 → 8 → 7.',
          'Every improvement records the path through its edge.',
        ],
      },
      {
        title: 'When to stop',
        body: 'The search stops when minF + minB >= mu, where minF and minB are the smallest unsettled distances on each side. Any undiscovered path must pass through an unsettled forward node (at least minF away from the source) and an unsettled backward node (at least minB from the target), so it is at least minF + minB long — and once that bound reaches mu, nothing undiscovered can beat the path already found. Stopping when the frontiers first touch is the classic bug: the first meeting edge is not necessarily on the shortest path.',
        bullets: [
          'Stop when minF + minB >= mu — the bound proves mu is optimal.',
          'First touch is not enough: the meeting edge may be a bad one.',
          'Demo: the search stops after settling node 2 forward.',
        ],
      },
      {
        title: 'Reading the answer off the meeting edge',
        body: 'The final path goes through the meeting edge (2, 3): the forward chain back to the source (2 → 1 → 0) plus the backward chain forward to the target (3 → 4 → 5) gives 0 → 1 → 2 → 3 → 4 → 5, length 7. The worst case is still O((V + E) log V) — both frontiers can visit the whole graph — but on a road network the explored area shrinks so much that this is how real maps route: Google Maps runs bidirectional searches (and contraction hierarchies on top) rather than plain Dijkstra.',
        bullets: [
          'Path = forward chain to the meeting edge + backward chain from it.',
          'Demo: 0 → 1 → 2 → 3 → 4 → 5, length 7, meeting edge (2, 3).',
          'Same asymptotic bound as Dijkstra; the win is the explored area.',
        ],
      },
    ],
  },
  ch: {
    title: 'Contraction Hierarchies',
    slides: [
      {
        title: 'Preprocess once, query fast',
        body: 'A map cannot run Dijkstra from scratch for every route — the graph is far too big. Contraction hierarchies move most of the work offline: preprocessing contracts nodes one by one in rank order, adding shortcuts that preserve shortest paths, and then each live query only climbs the hierarchy. The demo graph has 9 edges; preprocessing adds just 3 shortcuts — (0, 1, 3), (0, 3, 8), (3, 5, 5) — and the query then settles 3 nodes instead of Dijkstra’s 6.',
        bullets: [
          'Preprocessing is offline and once; queries are live and many.',
          'Shortcuts preserve every shortest path through contracted nodes.',
          'Demo: 3 shortcuts, query settles 3 nodes vs Dijkstra’s 6.',
        ],
        tryIt: { module: 'ch', input: '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3' },
      },
      {
        title: 'Contracting a node',
        body: 'To contract node x, look at every pair (u, v) of its neighbours. If the best u–v path that avoids x is longer than w(u,x) + w(x,v), add a shortcut edge (u, v) with that weight — otherwise the shortcut is unnecessary and is skipped. Contracting node 2 in the demo examines pairs among {0, 1, 3, 4} and adds exactly one shortcut: (0, 1, 3), because 0–2–1 costs 3 and the direct edge costs 4. The witness search that finds the best path without x is a Dijkstra that simply never visits x or any already-contracted node.',
        bullets: [
          'Contract x: shortcut each neighbour pair whose detour via x is best.',
          'The witness search is Dijkstra with x removed.',
          'Demo: contracting 2 adds (0, 1, 3); contracting 1 adds (0, 3, 8).',
        ],
      },
      {
        title: 'Ranks and the up-down shape',
        body: 'A node’s rank is its position in the contraction order — the demo order [2, 1, 4, 0, 3, 5] gives ranks {2: 0, 1: 1, 4: 2, 0: 3, 3: 4, 5: 5}. A shortcut is always added between neighbours of the contracted node, and the contracted node has the lowest rank of the three, so every shortcut climbs in rank from its lower endpoint. That forces a shape on shortest paths: in the augmented graph, any shortest path rises in rank to a peak and then falls — it never goes down and then up again.',
        bullets: [
          'Rank = position in the contraction order.',
          'Shortcuts always climb: the contracted node is the lowest-ranked.',
          'Shortest paths are up-then-down, never down-then-up.',
        ],
      },
      {
        title: 'The upward query',
        body: 'The query runs two Dijkstra searches that only follow upward edges — to higher-ranked nodes — one from the source and one from the target, alternating forward-first. After each settle, mu is the best length through a node known from both sides (distF[v] + distB[v]). In the demo the forward search settles 0 then 3, the backward search settles 5, and mu becomes 13 at node 5 (13 + 0). A side stops when its smallest unsettled key reaches mu, because no node it could still reach can improve the answer.',
        bullets: [
          'Upward only: edges to higher-ranked nodes.',
          'mu = min over nodes known from both sides of distF[v] + distB[v].',
          'Demo: meeting node 5, mu 13, settles 3 (forward 2, backward 1).',
        ],
      },
      {
        title: 'Unpacking the shortcuts',
        body: 'The query finds a distance and a meeting node, but its path may run over shortcuts — edges that are not real roads. Each shortcut remembers the node it goes via, so the path is unpacked by expanding every shortcut into the two edges it stands for, recursively. The demo’s forward chain to node 5 uses shortcut (0, 3, 8) via 1, which expands to 0–2–1–3, and the backward chain is the real edge 5–4–3 via shortcut (3, 5, 5) via 4, giving the real route 0 → 2 → 1 → 3 → 4 → 5, length 13. The query costs O((V + E) log V); the preprocessing cost is paid once.',
        bullets: [
          'Shortcuts remember their via node; unpacking is recursive.',
          'Demo: (0, 3, 8) via 1 becomes 0–2–1–3; (3, 5, 5) via 4 becomes 3–4–5.',
          'Unpacked path: 0 → 2 → 1 → 3 → 4 → 5, length 13.',
        ],
      },
    ],
  },
  geohash: {
    title: 'Geohash',
    slides: [
      {
        title: 'A string that names a cell',
        body: 'A geohash turns a latitude/longitude into a short string that names a grid cell. The world is bisected again and again — longitude first, then latitude, alternating — and each bit records which half the point fell in. Every 5 bits become one base32 character. The demo point (33.236, -96.786), Prosper, TX, encodes to 9vgjjd at precision 6: 30 bits narrowing the world to a cell about 1.0 km × 0.6 km. The hash does not store the point — many nearby points share it, which is what makes it an index.',
        bullets: [
          'Alternate bisections: longitude, latitude, longitude, …',
          '5 bits = 1 base32 character; precision 6 = 30 bits.',
          'Demo: (33.236, -96.786) → 9vgjjd.',
        ],
        tryIt: { module: 'geohash', input: '33.236,-96.786' },
      },
      {
        title: 'Interleaving: longitude first',
        body: 'Bit 0 bisects the longitude range [-180, 180]: -96.786 is in the lower half, so the bit is 0 and the range becomes [-180, 0]. Bit 1 bisects latitude [-90, 90]: 33.236 is in the upper half, so the bit is 1 and the range becomes [0, 90]. The first 6 bits of the demo are [0, 1, 0, 0, 1, 1], and the first 5 of them (01001) are the character 9. Getting the order wrong — latitude first — produces a valid-looking hash for the wrong cell, which is the most common geohash bug.',
        bullets: [
          'Even bits: longitude. Odd bits: latitude.',
          'Bit 1 means "in the upper half" of the current range.',
          'Demo first 6 bits: [0, 1, 0, 0, 1, 1]; first char 9.',
        ],
      },
      {
        title: 'Prefixes mean "nearby"',
        body: 'Each character fixes 5 more bisections, so a longer shared prefix means a smaller shared cell. Two places with the same 6-character hash are in the same ~1 km cell; two sharing only 4 characters are in the same ~20 km cell. That turns "places near me" into a prefix lookup: index every place by its hash and fetch the rows whose hash starts with the user’s prefix, instead of computing the distance to every place on Earth. One more character shrinks the cell by a factor of 32.',
        bullets: [
          'Shared prefix = shared cell = nearby.',
          'Longer prefix, smaller cell, fewer candidates.',
          'Each extra character shrinks the cell 32×.',
        ],
      },
      {
        title: 'The edge case: neighbours',
        body: 'Cell boundaries are arbitrary, so two cafés a metre apart on either side of one can have completely different hashes — the classic geohash trap. A "nearby" query that only checks the user’s own cell misses them. The fix is to compute all 8 neighbours by re-encoding the adjacent cell centres (never by editing the hash string — at a boundary the string trick breaks). The demo’s neighbours are N 9vgjje, S 9vgjj9, E 9vgjjf, W 9vgjj6, NE 9vgjjg, NW 9vgjj7, SE 9vgjjc, SW 9vgjj3.',
        bullets: [
          'A metre apart, different cells, different hashes.',
          'Always query the 8 neighbouring cells too.',
          'Compute neighbours by re-encoding centres, not by string edits.',
        ],
      },
      {
        title: 'Precision is a trade-off',
        body: 'Precision 1 is a ~5,000 km cell — useless for "nearby" but perfect for bucketing a whole region. Precision 6 is ~1 km, good for a neighbourhood search. Precision 12 is centimetres — a unique cell per parking spot, but the index is huge and a "nearby" query needs many cells. The right precision depends on the query: coarse for region filters, fine for exact lookup, and usually one precision for the index plus neighbour cells for the edge case. The cost is O(precision) bits either way — the algorithm is linear in the hash length.',
        bullets: [
          'Coarse: region filters. Fine: exact lookup.',
          'Precision 6 ≈ 1 km; precision 12 ≈ centimetres.',
          'Cost is O(precision) — linear in the hash length.',
        ],
      },
    ],
  },
  googlemaps: {
    title: 'Google Maps',
    slides: [
      {
        title: 'Map tiles and quadtrees',
        body: 'The map you see is not one image: at each zoom level the world is pre-rendered into 256×256-pixel tiles, and a quadtree maps your viewport to exactly the tiles it covers — zoom 0 is one tile, zoom 1 is four, and each level quadruples the count. Panning or zooming fetches a small set of static, cacheable images from a CDN instead of re-rendering anything. Tiles are the presentation layer; routing and search run on the separate road graph and spatial index underneath, so a tile server never answers a route query.',
        bullets: [
          '256×256 tiles per zoom level; each level has 4× the tiles.',
          'A quadtree maps a viewport to its tiles.',
          'Tiles are static and cacheable; routing is a different system.',
        ],
      },
      {
        title: 'Routing with contraction hierarchies',
        body: 'A continental road network has on the order of 10^8 edges, so running Dijkstra from scratch per query — seconds each, at Maps’ volume — is impossible. Contraction hierarchies move the work offline: nodes are contracted in rank order with shortcuts preserving shortest paths, and a live query only climbs the hierarchy from both ends to a peak. The demo query settles 3 nodes instead of Dijkstra’s 6; on a real network the gap is millions of nodes versus thousands, which is what makes a route answer in milliseconds.',
        bullets: [
          'Preprocess once offline; query live in milliseconds.',
          'Shortcuts preserve shortest paths through contracted nodes.',
          'Demo: 3 settled nodes vs Dijkstra’s 6.',
        ],
      },
      {
        title: 'Geohash and nearby search',
        body: 'Places are bucketed by the spatial cell they fall in — a geohash string or an S2 cell id — so "restaurants near me" is a prefix or range lookup over the user’s cell and its neighbours, not a scan of every place. The geohash edge case is a real production bug: a place just across a cell boundary has a different prefix, so the neighbour cells are always queried too. The same cell idea powers the map itself: the visible tiles are the cells at the current zoom, and the places drawn on them are the ones indexed into those cells.',
        bullets: [
          '"Near me" is an index lookup over cells, not a scan.',
          'Always query the 8 neighbouring cells.',
          'Tiles and places share the same cell idea.',
        ],
      },
      {
        title: 'ETA and traffic',
        body: 'A route’s ETA is not distance divided by the speed limit: each road segment carries a travel-time profile that varies by time of day, built from historical speeds and live probe data from phones on the road. Routing runs on that time-dependent graph — a segment that takes 2 minutes at noon can take 9 at 5 pm — and the ETA sums the time-dependent weights along the chosen route. As live conditions change, the search re-runs and the ETA (and sometimes the route) updates.',
        bullets: [
          'Edge weights are travel times, not distances.',
          'Weights vary by departure time: live + historical speeds.',
          'The ETA is the sum along the route; it re-computes as traffic changes.',
        ],
      },
      {
        title: 'Geocoding and place search',
        body: 'Geocoding turns "1600 Amphitheatre Parkway" into coordinates, and place search turns "coffee near me" into a ranked list. Both sit on indexes, not scans: addresses are matched against a street index (with fuzzy matching for typos and abbreviations), and places are ranked by a mix of distance, relevance, and popularity from the spatial index. The result is then drawn on tiles, routed over the hierarchy, and timed on the traffic graph — the four systems from the previous slides, composed into one answer.',
        bullets: [
          'Geocoding: text → coordinates, via a street index.',
          'Place search: spatial index + ranking by distance and relevance.',
          'One answer composes tiles, routing, search, and ETA.',
        ],
      },
    ],
  },
};

export const LECTURE_MODULES = Object.keys(LECTURE_DATA);
