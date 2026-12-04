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

  // Phase 26: range queries v2 — after the 'segmenttree' module.
  sqrtdecomp: {
    title: 'Sqrt Decomposition',
    slides: [
      {
        title: 'What sqrt decomposition is',
        body: 'Sqrt decomposition answers range queries with a deliberately simple idea: split the array into blocks of about √n and store one aggregate per block — the sum, the minimum, whatever the query needs. A range query then adds the whole blocks inside the range by their block sums and only walks element by element through the two partial blocks at the ends. A point update rewrites one element and adjusts its block sum by the delta, so it costs O(1). It is slower than a segment tree (O(√n) vs O(log n) per query) but far less code — and the block idea is the same one Mo\'s algorithm and sqrt-decomposition tricks build on.',
        bullets: [
          'Blocks of ⌈√n⌉ with one aggregate (sum, min, …) each.',
          'Query: whole blocks by block sum, partial blocks element by element.',
          'Update: rewrite one element, adjust its block sum by the delta — O(1).',
          'Simpler than a segment tree; slower per query (O(√n) vs O(log n)).',
        ],
      },
      {
        title: 'Blocks and block sums',
        body: 'For [3, 1, 4, 1, 5, 9, 2, 6] with n = 8, the block size is ⌈√8⌉ = 3: block 0 is indices 0–2, block 1 is indices 3–5, block 2 is indices 6–7. The last block is short — only 2 elements — and that is fine, it is still one sum. The block sums are 3 + 1 + 4 = 8, 1 + 5 + 9 = 15, and 2 + 6 = 8: [8, 15, 8]. Building is O(n): one pass that adds each element to its block sum.',
        bullets: [
          'Block size ⌈√n⌉ = 3 for n = 8; blocks [0–2], [3–5], [6–7].',
          'Block sums [8, 15, 8]: 3+1+4, 1+5+9, 2+6.',
          'The last block may be short — still one sum.',
          'Build is O(n): one pass over the array.',
        ],
        tryIt: { module: 'sqrtdecomp', input: '3,1,4,1,5,9,2,6' },
      },
      {
        title: 'How a query works',
        body: 'To answer [2, 6]: index 2 is the tail of block 0, so it is a partial block — add a[2] = 4 directly. Indices 3–5 are the whole of block 1 — add its block sum, 15, without looking inside. Index 6 is the head of block 2, another partial block — add a[6] = 2. Total: 4 + 15 + 2 = 21. A query touches at most two partial blocks (up to 2√n elements) plus the whole blocks between them (at most √n blocks), so it is O(√n).',
        bullets: [
          '[2, 6] = a[2] + block 1 + a[6] = 4 + 15 + 2 = 21.',
          'Partial blocks: add elements. Whole blocks: add the block sum.',
          'At most two partial blocks and √n whole blocks per query.',
          'Time: O(√n).',
        ],
        tryIt: { module: 'sqrtdecomp', input: '3,1,4,1,5,9,2,6' },
      },
      {
        title: 'How an update works',
        body: 'To change a[3] from 1 to 7: write 7 into the array, then adjust block 1 by the delta (+6) — its sum goes from 15 to 21. The other two block sums are untouched, and no other element moves. That is the whole update: O(1). Run the same query [2, 6] afterwards and it is now 4 + 21 + 2 = 27. If you recomputed the block sum from scratch instead of adding the delta, the update would cost O(√n) — the delta is what makes it constant time.',
        bullets: [
          'a[3] = 7 (was 1): delta +6, block 1 sum 15 → 21.',
          'Other blocks untouched; nothing else moves.',
          'Query [2, 6] afterwards: 4 + 21 + 2 = 27.',
          'The delta trick is what makes the update O(1).',
        ],
      },
      {
        title: 'Complexity & when to use it',
        body: 'Build is O(n), a query is O(√n), an update is O(1) with the delta, and the memory is O(n) for the array plus O(√n) block sums. Compare with a segment tree: O(log n) per query and update, but more code and a 2n array. Use sqrt decomposition when the queries are simple, the code must stay short, or the operation is not easily expressed as a tree (range mode, for example, is a classic sqrt-decomposition problem). When the data never changes, a prefix sum answers in O(1) and is simpler still.',
        bullets: [
          'Build O(n), query O(√n), update O(1), memory O(n).',
          'Segment tree: O(log n) per query — faster, more code.',
          'Good for simple queries and operations that resist a tree.',
          'Static data → prefix sums (O(1) query) instead.',
        ],
      },
    ],
  },
  mos: {
    title: "Mo's Algorithm",
    slides: [
      {
        title: "What Mo's algorithm is",
        body: "Mo's algorithm answers many range queries offline — all the ranges are known before you start. The trick is to sort the queries so that one sliding window can travel from one query to the next with as few moves as possible, adding or removing one element at either end per move. A frequency map over the window keeps the answer (distinct count, mode, and similar) up to date in O(1) per move. It never builds a tree or a table: the whole algorithm is a sort plus a window.",
        bullets: [
          'Offline: all queries known up front.',
          'Sort the queries, then slide one window between them.',
          'One add/remove per move; a frequency map tracks the answer.',
          'No tree, no table — a sort plus a window.',
        ],
      },
      {
        title: 'Sorting the queries',
        body: 'With block size 3, sort by the block of the left bound; inside a block, sort by the right bound — ascending in even blocks, descending in odd blocks (the odd-even trick). For the demo queries (4,7), (0,3), (1,6), (2,5) in input order: (0,3), (1,6) and (2,5) have l in block 0, (4,7) has l in block 1. Inside block 0 the right ends ascend: (0,3), (2,5), (1,6). Block 1 comes last: (4,7). In input-order indices the processing order is [1, 3, 2, 0].',
        bullets: [
          'Sort by block of l; r ascending in even blocks, descending in odd.',
          'Demo: (0,3), (2,5), (1,6), (4,7) — indices [1, 3, 2, 0].',
          'The input order is deliberately unsorted so the sort does visible work.',
          'Odd-even keeps the right end from sweeping back between blocks.',
        ],
        tryIt: { module: 'mos', input: '1,2,1,3,2,1,4,2' },
      },
      {
        title: 'Sliding the window',
        body: 'The window starts empty, [0, −1]. To reach (0,3) add a[0], a[1], a[2], a[3] at the right — 4 moves, distinct 3. To reach (2,5) add a[4], a[5] at the right, then remove a[0], a[1] at the left — 4 more moves, distinct 3. To reach (1,6) add a[1] at the left and a[6] at the right — 2 moves, distinct 4. To reach (4,7) add a[7] at the right, then remove a[1], a[2], a[3] at the left — 4 moves, distinct 3. Total: 14 moves for 4 queries.',
        bullets: [
          '(0,3): 4 adds right → distinct 3.',
          '(2,5): 2 adds right, 2 removes left → distinct 3.',
          '(1,6): 1 add left, 1 add right → distinct 4.',
          '(4,7): 1 add right, 3 removes left → distinct 3. Total 14 moves.',
        ],
        tryIt: { module: 'mos', input: '1,2,1,3,2,1,4,2' },
      },
      {
        title: 'The frequency map',
        body: 'The window [1, 6] holds 2, 1, 3, 2, 1, 4. The frequency map is 1×2, 2×2, 3×1, 4×1 — four keys, so the distinct count is 4. Adding an element increments its counter (a new key means distinct + 1); removing decrements it (a counter reaching 0 means distinct − 1). The map is the whole query answer: the window itself is just the interval, and the map is what you read the answer from. The same idea answers other questions — the mode (the most frequent key), or how many values appear exactly twice.',
        bullets: [
          'Window [1, 6] → 1×2, 2×2, 3×1, 4×1 → distinct 4.',
          'Add: counter + 1 (new key → distinct + 1).',
          'Remove: counter − 1 (key hits 0 → distinct − 1).',
          'The map answers distinct count, mode, and more.',
        ],
      },
      {
        title: 'Complexity & when to use it',
        body: 'With block size √n, the total movement is O((n + q)√n) for q queries over n elements — each move is O(1) with the frequency map, and the sort costs O(q log q). It is slower than a segment tree for a handful of queries, but it shines when there are many queries and the answer is a property of the multiset (distinct count, mode) that no tree stores cheaply. The hard limit: it is offline only. If the queries arrive one at a time, you cannot sort them — use a segment tree or a sqrt decomposition instead.',
        bullets: [
          'Total: O((n + q)√n) moves, O(1) per move, sort O(q log q).',
          'Best for many queries about the multiset (distinct, mode).',
          'Offline only — queries must all be known up front.',
          'Online queries → segment tree or sqrt decomposition.',
        ],
      },
    ],
  },
  sparsetable: {
    title: 'Sparse Table',
    slides: [
      {
        title: 'What a sparse table is',
        body: 'A sparse table precomputes the answer for every interval whose length is a power of two: st[k][i] is the minimum (or maximum, or GCD) over [i, i + 2^k). Building takes O(n log n) — one level per k, each level one pass. Then any query [l, r] is answered in O(1): take k = ⌊log2(len)⌋ and return min(st[k][l], st[k][r − 2^k + 1]) — two overlapping intervals that cover the range exactly. The overlap is the catch: it only works for operations where doing the same part twice changes nothing.',
        bullets: [
          'st[k][i] = the aggregate over [i, i + 2^k).',
          'Build O(n log n); query O(1) with two overlapping intervals.',
          'k = ⌊log2(len)⌋; intervals [l, l + 2^k − 1] and [r − 2^k + 1, r].',
          'Only idempotent operations: min, max, GCD — not sum.',
        ],
      },
      {
        title: 'Building the levels',
        body: 'For [3, 1, 4, 1, 5, 9, 2, 6]: st[0] is the array itself. st[1][i] = min(a[i], a[i+1]): [1, 1, 1, 1, 5, 2, 2]. st[2][i] = min(st[1][i], st[1][i+2]): [1, 1, 1, 1, 2]. st[3][0] = min(st[2][0], st[2][4]) = min(1, 2) = 1. Each level halves in length (8, 7, 5, 1), so the whole table holds n log n numbers — the O(n log n) memory is the price of O(1) queries.',
        bullets: [
          'st[0] = [3, 1, 4, 1, 5, 9, 2, 6].',
          'st[1] = [1, 1, 1, 1, 5, 2, 2]; st[2] = [1, 1, 1, 1, 2]; st[3] = [1].',
          'st[k][i] = min(st[k−1][i], st[k−1][i + 2^(k−1)]).',
          'Memory O(n log n) — the price of O(1) queries.',
        ],
        tryIt: { module: 'sparsetable', input: '3,1,4,1,5,9,2,6' },
      },
      {
        title: 'Answering a query',
        body: 'Query [2, 6]: the length is 5, so k = 2 (2² = 4). The two intervals are [2, 5] and [3, 6]. Their minima are st[2][2] = 1 and st[2][3] = 1, so the answer is min(1, 1) = 1. The intervals overlap on [3, 5] — that overlap is exactly why the operation must be idempotent: the 1 at index 3 is counted in both intervals, and min(1, 1) is still 1. A sum would count it twice and give the wrong answer.',
        bullets: [
          '[2, 6]: length 5, k = 2, intervals [2, 5] and [3, 6].',
          'min(st[2][2], st[2][3]) = min(1, 1) = 1.',
          'The intervals overlap on [3, 5] — harmless for min.',
          'A sum would double-count the overlap.',
        ],
        tryIt: { module: 'sparsetable', input: '3,1,4,1,5,9,2,6' },
      },
      {
        title: 'The coinciding-intervals edge case',
        body: 'Query [0, 7]: the length is 8, so k = 3 and 2³ = 8. Both intervals are [0, 7] — they coincide exactly, and the overlap is total. The answer is st[3][0] = 1 either way. This is the edge case to remember when you implement it: the second interval starts at r − 2^k + 1 = 0, the same as the first, and nothing breaks — but it is also the clearest proof that the method only works for idempotent operations, because here the entire range is counted twice.',
        bullets: [
          '[0, 7]: length 8, k = 3, both intervals [0, 7].',
          'The overlap is total — min is still 1.',
          'Second interval starts at r − 2^k + 1 = 0.',
          'The clearest proof that only idempotent operations work.',
        ],
      },
      {
        title: 'Complexity & limits',
        body: 'Build O(n log n), query O(1), memory O(n log n). Compare with a segment tree: O(log n) per query, O(n) memory, and it handles updates — a sparse table cannot be updated without rebuilding, so it is for static data only. Compare with sqrt decomposition: O(√n) per query, O(n) memory, updates O(1). Use a sparse table when the data never changes, the queries are range minima/maxima/GCD, and there are so many of them that O(1) per query matters — classic examples are LCA via Euler tour + RMQ, and offline range-minimum benchmarks.',
        bullets: [
          'Build O(n log n), query O(1), memory O(n log n).',
          'Static data only — no updates without a rebuild.',
          'Segment tree: O(log n) query, O(n) memory, updates work.',
          'Classic use: LCA via Euler tour + RMQ.',
        ],
      },
    ],
  },
  // Phase 27: range queries v3 — after the 'sparsetable' module.
  lazyseg: {
    title: 'Lazy Segment Tree',
    slides: [
      {
        title: 'What lazy propagation is',
        body: 'A plain segment tree answers a range query in O(log n), but a range update that rewrites every leaf in the range costs O(n) — the update has to visit the leaves. Lazy propagation fixes that with one idea: when an update fully covers a node, update that node in place (its sum grows by add × segment length) and leave a lazy tag on it, then stop — do not visit the children at all. The tag is a promise: "my children are all add behind". It is pushed down only when a later operation actually needs the children. A query that meets a tagged node just uses its (already correct) sum.',
        bullets: [
          'A fully covered node is updated in place and tagged; the children are never visited.',
          'The tag is pushed down only when a later operation needs the children.',
          'A query meeting a tagged node uses its sum directly.',
          'Range update and range query both become O(log n).',
        ],
      },
      {
        title: 'The demo update: +10 to [2, 5]',
        body: 'On [1, 2, 3, 4, 5, 6, 7, 8] the tree has root 36, [0, 3] = 10 and [4, 7] = 26. Adding +10 to [2, 5] descends from the root: node 2 ([0, 3]) is only partly in range, so it descends to node 5 ([2, 3]), which is fully inside — sum 7 → 27, lazy 10. Node 3 ([4, 7]) is partly in range, so it descends to node 6 ([4, 5]), fully inside — sum 11 → 31, lazy 10. Nodes 4 and 7 are outside the range and are never touched. The pulls on the way back up are node 2 → 30 (3 + 27), node 3 → 46 (31 + 15), root → 76.',
        bullets: [
          'FULL nodes: 5 ([2,3]: 7 → 27, lazy 10) and 6 ([4,5]: 11 → 31, lazy 10).',
          'Pulls: node 2 → 30, node 3 → 46, root → 76.',
          'Nodes 4 and 7 are outside [2, 5] and are never touched.',
          'The array is now [1, 2, 13, 14, 15, 16, 7, 8].',
        ],
        tryIt: { module: 'lazyseg', input: '1,2,3,4,5,6,7,8' },
      },
      {
        title: 'Pushing a tag down',
        body: 'A lazy tag is a debt. When an operation descends into a tagged node, it first pushes the tag: each child\'s sum grows by tag × child length and each child\'s own lazy tag grows by tag, then the parent\'s tag is cleared to 0. The push is what makes the children correct again — until the push, the children still hold their old sums and the parent holds the only correct total. In the demo the tags on nodes 5 and 6 are never pushed during the two queries, because both queries are answered by the tagged nodes themselves without descending into them.',
        bullets: [
          'Push: child sum += tag × child length; child lazy += tag; parent lazy = 0.',
          'Until the push, only the tagged node holds the correct sum.',
          'The demo queries never push — nodes 5 and 6 answer them directly.',
          'Forgetting to push before descending is the classic lazy-tree bug.',
        ],
      },
      {
        title: 'Answering the demo queries',
        body: 'Query sum [0, 7] is the whole array, so it is answered by the root alone: 76. Query sum [2, 5] is exactly nodes 5 ([2, 3]) and 6 ([4, 5]) — both are fully inside the range, so their sums are added: 27 + 31 = 58. Neither query descends below a tagged node, which is the whole point: the lazy tags did the work at update time, and the queries reap it. If the query had been [2, 4] instead, it would have descended into node 5 (pushing its tag first) and node 6, visiting three nodes instead of two.',
        bullets: [
          'sum [0, 7] = 76 — answered by the root alone.',
          'sum [2, 5] = 27 + 31 = 58 — nodes 5 and 6.',
          'Neither query descends below a tagged node.',
          'A narrower query would push first, then descend.',
        ],
        tryIt: { module: 'lazyseg', input: '1,2,3,4,5,6,7,8' },
      },
      {
        title: 'Complexity & limits',
        body: 'Build O(n), range update O(log n), range query O(log n), memory O(n) — the tree plus one lazy tag per node. Lazy propagation works for any operation that distributes over the segment: range add with range sum (the demo), range add with range min/max, range assign with range sum. It does not work when the update does not distribute — for example a range "set to x" combined with a range sum needs a different lazy value (an assignment flag, not an addition), and a range multiply needs care with the existing tags. The segment tree beats sqrt decomposition (O(log n) vs O(√n)) at the cost of more code — and the lazy version is the one interviewers ask for.',
        bullets: [
          'Build O(n); range update and query O(log n); memory O(n).',
          'Works when the update distributes over the segment (add, assign-with-flag, multiply).',
          'Segment tree beats sqrt decomposition (O(log n) vs O(√n)) with more code.',
          'The lazy version is the one interviewers ask for.',
        ],
      },
    ],
  },
  pstkth: {
    title: 'Persistent Segment Tree: K-th Smallest',
    slides: [
      {
        title: 'One version per prefix',
        body: 'A persistent segment tree keeps every version of the tree: version i is the tree over the first i elements. Building version i from version i−1 copies only the O(log n) nodes on the path to the new element and shares all the rest — so n versions cost O(n log n) nodes instead of O(n²). On the demo [3, 1, 4, 1, 5, 9, 2, 6] the values compress to [1, 2, 3, 4, 5, 6, 9] (7 distinct values, so the tree has 7 leaves), the version roots are [0, 1, 5, 9, 13, 17, 21, 24, 28], and the whole structure holds 32 nodes. Version 8 — the tree over the whole array — has 13 nodes.',
        bullets: [
          'Version i = the tree over the first i elements.',
          'Each update copies O(log n) nodes on the path; the rest is shared.',
          'Demo roots: [0, 1, 5, 9, 13, 17, 21, 24, 28]; 32 nodes total.',
          'Version 8 has 13 nodes; the values compress to [1, 2, 3, 4, 5, 6, 9].',
        ],
      },
      {
        title: 'The k-th smallest trick',
        body: 'The k-th smallest in [l, r] is found by walking two versions side by side: version r+1 (the prefix up to r) and version l (the prefix before l). At each node, leftCount = count(left[v]) − count(left[u]) is how many elements of [l, r] fall in the left half. If k ≤ leftCount, the answer is in the left half — go left with k unchanged. Otherwise it is in the right half — go right with k − leftCount. One level per step, O(log n) steps, and the walk never visits a node outside the two versions.',
        bullets: [
          'Walk versions r+1 and l side by side.',
          'leftCount = count(left[v]) − count(left[u]).',
          'k ≤ leftCount → go left; else go right with k − leftCount.',
          'O(log n) steps; the left version is never drawn, only subtracted.',
        ],
        tryIt: { module: 'pstkth', input: '3,1,4,1,5,9,2,6' },
      },
      {
        title: 'Demo query 1: 3rd smallest in [1, 5]',
        body: 'The range [1, 5] is [1, 4, 1, 5, 9], so the walk uses versions 6 and 1. At the root [1, 9], leftCount = 3 (the values 1, 4, 1 fall in [1, 4]) and k = 3 — k ≤ 3, so go left with k = 3. At [1, 4], leftCount = 2 (the values 1, 1 fall in [1, 2]) and k = 3 — k > 2, so go right with k = 3 − 2 = 1. At [3, 4], leftCount = 0, so go right again with k = 1 — the leaf [4, 4] is the answer: 4. Sorted, [1, 5] is [1, 1, 4, 5, 9], whose 3rd element is indeed 4.',
        bullets: [
          'Walk versions 6 and 1: (0,6,left=3) → (0,3,left=2) → (2,3,left=0).',
          'Root: k = 3 ≤ leftCount 3 → go left.',
          '[1, 4]: k = 3 > leftCount 2 → go right, k = 1.',
          'Leaf [4, 4] → the 3rd smallest is 4.',
        ],
      },
      {
        title: 'Demo query 2: 6th smallest in [0, 7]',
        body: 'The whole array sorted is [1, 1, 2, 3, 4, 5, 6, 9], so the 6th smallest is 5 — the walk confirms it. The walk uses versions 8 and 0 (the empty version). At the root [1, 9], leftCount = 5 (five elements fall in [1, 4]) and k = 6 — k > 5, so go right with k = 6 − 5 = 1. At [5, 9], leftCount = 2 and k = 1 — go left. At [5, 6], leftCount = 1 and k = 1 — go left again, to the leaf [5, 5]. The answer is 5.',
        bullets: [
          'Walk versions 8 and 0: (0,6,left=5) → (4,6,left=2) → (4,5,left=1).',
          'Root: k = 6 > leftCount 5 → go right, k = 1.',
          '[5, 9]: k = 1 ≤ leftCount 2 → go left; [5, 6]: k = 1 ≤ 1 → go left.',
          'Leaf [5, 5] → the 6th smallest is 5.',
        ],
        tryIt: { module: 'pstkth', input: '3,1,4,1,5,9,2,6' },
      },
      {
        title: 'Complexity & uses',
        body: 'Build is O(n log n) time and nodes; each k-th query is O(log n). The same two-version trick answers other questions: the count of elements ≤ x in [l, r] (walk down accumulating left counts), the median (k = half the length), and the k-th smallest with point updates (a Fenwick tree of persistent segment trees — the classic "dynamic k-th" structure). The price is memory: O((n + q) log n) nodes, which is why the demo\'s 8 elements already need 32 nodes. In interviews the k-th smallest in a static range is the canonical persistent-segment-tree question — know the leftCount subtraction cold.',
        bullets: [
          'Build O(n log n); k-th query O(log n); memory O((n + q) log n).',
          'Same trick: count ≤ x, median, k-th with updates (Fenwick of PSTs).',
          'The price is memory — 8 elements already need 32 nodes.',
          'The canonical persistent-segment-tree interview question.',
        ],
      },
    ],
  },
  sqrtdecomp2: {
    title: 'Sqrt Decomposition v2',
    slides: [
      {
        title: 'Range add with lazy tags per block',
        body: 'Sqrt decomposition v1 did range sums with point updates. v2 does range adds with a lazy tag per block: a partial block is updated element by element and its block min recomputed; a fully covered block is never touched element by element — it only gets lazy[b] += x and blockMin[b] += x. The stored values in a fully covered block go stale, so the visualizer shows the TRUE values (stored + lazy[block]). The query is a range minimum: the min of the partial elements (plus their block\'s lazy tag) and the fully covered blocks\' block mins.',
        bullets: [
          'Partial block: update elements, recompute the block min.',
          'Fully covered block: lazy[b] += x, blockMin[b] += x — no element touched.',
          'True value = stored + lazy[block]; stored values go stale on purpose.',
          'Range min: partial elements + lazy, and whole-block block mins.',
        ],
      },
      {
        title: 'The demo update: +2 to [1, 7]',
        body: 'On [3, 1, 4, 1, 5, 9, 2, 6] with block size 3, the block mins start at [1, 1, 2] and all lazy tags are 0. Adding +2 to [1, 7]: block 0 is partial (indices 1 and 2 grow by 2; a[0] = 3 is outside the range), so its stored block becomes [3, 3, 6] and its min becomes 3. Block 1 (indices 3, 4, 5) is fully covered — lazy[1] becomes 2 and blockMin[1] becomes 1 + 2 = 3. Block 2 is partial (indices 6 and 7 grow by 2), so its stored block becomes [4, 8] and its min becomes 4. Block mins after: [3, 3, 4]; lazy [0, 2, 0].',
        bullets: [
          'Block 0 partial: a[1], a[2] += 2 — stored [3, 3, 6], min 3.',
          'Block 1 fully covered: lazy[1] = 2, min 1 → 3.',
          'Block 2 partial: a[6], a[7] += 2 — stored [4, 8], min 4.',
          'Block mins after: [3, 3, 4]; lazy [0, 2, 0].',
        ],
        tryIt: { module: 'sqrtdecomp2', input: '3,1,4,1,5,9,2,6' },
      },
      {
        title: 'Stored vs true values',
        body: 'After the update the stored array is [3, 3, 6, 1, 5, 9, 4, 8] — block 1 still reads [1, 5, 9] because it was never touched element by element. The true array is [3, 3, 6, 3, 7, 11, 4, 8]: a[3] is 1 + 2 = 3, a[4] is 5 + 2 = 7, a[5] is 9 + 2 = 11, each the stored value plus lazy[1] = 2. This is the same idea as the lazy segment tree, one level simpler: the tag lives on the block, not on a tree node, and it is applied when the value is read, not when the block is written.',
        bullets: [
          'Stored: [3, 3, 6, 1, 5, 9, 4, 8] — block 1 still reads [1, 5, 9].',
          'True: [3, 3, 6, 3, 7, 11, 4, 8] — stored + lazy[block].',
          'The tag is applied when the value is read, not when written.',
          'Same idea as the lazy segment tree, one level simpler.',
        ],
      },
      {
        title: 'Answering the demo queries',
        body: 'Query min [0, 7]: block 0 is partial (elements 0, 1, 2 → true values 3, 3, 6, min 3), block 1 is fully covered (block min 3), block 2 is partial (elements 6, 7 → true values 4, 8, min 4) — the answer is min(3, 3, 4) = 3. Query min [4, 7]: block 1 is partial (elements 4, 5 → true values 7, 11, min 7) and block 2 is partial (elements 6, 7 → 4, 8, min 4) — the answer is min(7, 4) = 4. The 3 at a[0] and a[1] never enters the second query: a range query only ever looks inside its own range.',
        bullets: [
          'min [0, 7] = min(3, 3, 4) = 3.',
          'min [4, 7] = min(7, 4) = 4.',
          'Partial blocks use true values (stored + lazy).',
          'A range query only looks inside its own range.',
        ],
        tryIt: { module: 'sqrtdecomp2', input: '3,1,4,1,5,9,2,6' },
      },
      {
        title: 'Complexity & limits',
        body: 'Range add O(√n) — at most two partial blocks (≤ 2√n elements) plus O(√n) fully covered blocks, each O(1) to tag. Range min O(√n) for the same reason. Memory O(n). Compare with the lazy segment tree: O(log n) per operation, more code, and the tags live on tree nodes instead of blocks. Compare with v1 (range sum, point update): the point update was O(1) because it touched one element; the range add needs the lazy tag to stay O(√n). The block size is still ⌈√n⌉ — the same balance that makes both the partial work and the block count √n.',
        bullets: [
          'Range add and range min: O(√n); memory O(n).',
          'Lazy segment tree: O(log n) per operation, more code.',
          'v1 point update was O(1); the range add needs the lazy tag to stay O(√n).',
          'Block size stays ⌈√n⌉ — partial work and block count both √n.',
        ],
      },
    ],
  },
  // Phase 28: range queries v4 — merged after the Phase 27 modules.
  bit2d: {
    title: '2D Fenwick Tree',
    slides: [
      {
        title: 'One BIT cell, one sub-rectangle',
        body: 'A 2D BIT is the 1D Fenwick tree in both directions at once. The cell BIT[i][j] (1-indexed) holds the sum of the sub-rectangle ending at (i, j) with sides lowbit(i) and lowbit(j): rows i−lowbit(i)+1..i and columns j−lowbit(j)+1..j. BIT[1][1] is a single cell; BIT[4][4] covers the whole matrix, so it holds the total. On the demo 4x4 matrix 1..16 the BIT rows are [1, 3, 3, 10], [6, 14, 10, 36], [9, 19, 11, 42], [28, 60, 36, 136] — BIT[4][4] = 136 is the sum of all sixteen cells.',
        bullets: [
          'BIT[i][j] sums the sub-rectangle ending at (i, j), sides lowbit(i) × lowbit(j).',
          '1-indexed by convention, exactly like the 1D BIT.',
          'Demo BIT rows: [1, 3, 3, 10], [6, 14, 10, 36], [9, 19, 11, 42], [28, 60, 36, 136].',
          'BIT[4][4] = 136 is the total of the whole matrix.',
        ],
      },
      {
        title: 'Point update: walk up and right',
        body: 'Adding delta to A[x][y] touches every BIT cell whose rectangle contains (x, y): walk i = x+1, then j = y+1, each stepping by its own lowest set bit (i += i&-i, j += j&-j). On the demo, +5 at (1,1) starts at BIT cell (2,2) and touches (2,2), (2,4), (4,2), (4,4) — four cells, each growing by 5. BIT[4][4] goes 136 → 141, and the source cell A[1][1] goes 6 → 11. Each step doubles the covered area in one direction, so the walk visits O(log² n) cells.',
        bullets: [
          'Update walks i += i&-i, j += j&-j from (x+1, y+1).',
          '+5 at (1,1) touches (2,2), (2,4), (4,2), (4,4) — four cells.',
          'BIT[4][4] 136 → 141; A[1][1] 6 → 11.',
          'O(log² n) cells per update — one log factor per dimension.',
        ],
        tryIt: { module: 'bit2d', input: '1,2,3,4;5,6,7,8;9,10,11,12;13,14,15,16' },
      },
      {
        title: 'Prefix sums: walk down and left',
        body: 'The prefix sum sum(x, y) — the rectangle (0,0)-(x,y) — walks the other way: i = x+1, j = y+1, each stepping down by its lowest set bit (i −= i&-i, j −= j&-j). On the demo, sum(2,2) starts at BIT cell (3,3) and reads (3,3), (3,2), (2,3), (2,2) = 11 + 19 + 10 + 14 = 54. Brute force agrees: rows 0–2, columns 0–2 are 1+2+3+5+6+7+9+10+11 = 54. The walk reads O(log² n) cells and never visits a cell twice.',
        bullets: [
          'Prefix sum walks i −= i&-i, j −= j&-j from (x+1, y+1).',
          'sum(2,2) reads (3,3), (3,2), (2,3), (2,2) = 11 + 19 + 10 + 14 = 54.',
          'Brute force: 1+2+3+5+6+7+9+10+11 = 54.',
          'O(log² n) cells read, none twice.',
        ],
      },
      {
        title: 'Rectangle sums: four prefix sums',
        body: 'A rectangle (x1,y1)-(x2,y2) is four prefix sums by inclusion-exclusion: sum(x2,y2) − sum(x1−1,y2) − sum(x2,y1−1) + sum(x1−1,y1−1). The last term adds back the top-left corner, which was subtracted twice. On the demo, the second query (1,1)-(3,3) is sum(3,3) = 141 (the new total after the update) − sum(0,3) = 10 (row 0: 1+2+3+4) − sum(3,0) = 28 (column 0: 1+5+9+13) + sum(0,0) = 1 = 104. The first query (0,0)-(2,2) is simpler: its x1−1 and y1−1 terms are empty, so it is just sum(2,2) = 54.',
        bullets: [
          'rect = sum(x2,y2) − sum(x1−1,y2) − sum(x2,y1−1) + sum(x1−1,y1−1).',
          'Query 2: 141 − 10 − 28 + 1 = 104.',
          'Query 1: the strip terms are empty, so it is just sum(2,2) = 54.',
          'The corner term is added back because it was subtracted twice.',
        ],
        tryIt: { module: 'bit2d', input: '1,2,3,4;5,6,7,8;9,10,11,12;13,14,15,16' },
      },
      {
        title: 'Complexity & uses',
        body: 'Point update O(log² n), rectangle sum O(log² n) (four prefix sums), space O(n²) for an n×n matrix. Compare with a 2D prefix-sum array: O(1) queries but O(n²) per point update, because the whole suffix of the prefix table must be rebuilt. The 2D BIT is the dynamic version — the right structure when the matrix changes between queries. Typical uses: dynamic 2D range sums (image processing, game grids, spreadsheets), counting points in a rectangle, and the 2D BIT of order statistics (a BIT of sorted vectors) behind offline rectangle-count queries.',
        bullets: [
          'Update and rectangle sum: O(log² n); space O(n²).',
          '2D prefix sums: O(1) query but O(n²) per update — the BIT is the dynamic version.',
          'Uses: dynamic grids, point counting in rectangles, offline queries.',
          'One log factor per dimension — the same pattern generalises to 3D.',
        ],
      },
    ],
  },
  implicittreap: {
    title: 'Implicit Treap',
    slides: [
      {
        title: 'A BST keyed by position',
        body: 'An implicit treap is a BST whose key is the position in the array, not the value: the inorder traversal IS the array. The heap order comes from a priority per node — here pinned per value so the shape is deterministic: {1:5, 2:2, 3:8, 4:1, 5:6, 6:3, 7:7, 8:4}, smaller = higher. Value 4 has the smallest priority (1), so it is the root; 2 (priority 2) is its left child and 6 (priority 3) its right child. Split by size and merge by priority are the only two operations — everything else (insert, delete, reverse a range) is built from them.',
        bullets: [
          'Inorder is the array — the key is the position.',
          'Heap order by priority; smaller = higher.',
          'Demo priorities: {1:5, 2:2, 3:8, 4:1, 5:6, 6:3, 7:7, 8:4}; root is 4.',
          'Split and merge are the only primitives; the rest is built from them.',
        ],
      },
      {
        title: 'Build by merge-append',
        body: 'The tree is built by appending values one at a time with merge: merging the tree so far with a single new node. Merge keeps the smaller priority at the root and recurses into the side the new node belongs to, updating subtree sizes on the way back. After appending 1 the tree is just [1]; appending 2 (priority 2, smaller than 1’s 5) makes 2 the root with 1 as its left child; appending 3 goes right of 2; appending 4 (priority 1) becomes the new root with the whole tree as its left child. After all eight appends the root is 4, left 2 (left 1, right 3), right 6 (left 5, right 8 with left 7).',
        bullets: [
          'Append = merge(tree, new node); smaller priority wins the root.',
          'Append 2 beats 1 (priority 2 < 5); append 4 beats everything (priority 1).',
          'Built root 4, left 2 (1, 3), right 6 (5, 8 with left 7).',
          'Each append is O(log n) expected; the build is O(n log n).',
        ],
        tryIt: { module: 'implicittreap', input: '1,2,3,4,5,6,7,8' },
      },
      {
        title: 'Split by size',
        body: 'split(t, k) sends the first k nodes (in inorder) to the left tree and the rest to the right: push the lazy flag, then if the left subtree has at least k nodes, split it and keep the root on the right; otherwise split the right subtree with k minus the left size minus one. On the demo, split@3 gives left [1, 2, 3] (root 2) and right [4, 5, 6, 7, 8] (root 4). Two more splits isolate the range to reverse: split@1 peels off [1], and split@5 (on the rest) peels off [2, 3, 4, 5], leaving [6, 7, 8]. Three splits, each O(log n) expected, and the range is its own tree.',
        bullets: [
          'split(t, k): first k nodes left, rest right — recurse by left-subtree size.',
          'split@3 → [1, 2, 3] | [4, 5, 6, 7, 8].',
          'split@1 then split@5 isolate [2, 3, 4, 5] as its own tree.',
          'Each split is O(log n) expected.',
        ],
      },
      {
        title: 'Lazy reverse: one flag',
        body: 'Reversing [2, 5] costs O(1) once the range is its own tree: toggle the REV flag on its root (node 4). The flag means "this subtree reads reversed" — nothing is re-linked. When a later operation descends into the flagged node, push() swaps its children and passes the flag to them, so the reversal materialises lazily, one level at a time. The two merges that reattach the pieces then push the flag down as they go: the final tree reads [1, 5, 4, 3, 2, 6, 7, 8], with the REV flags still visible on nodes 5 and 3 until a push reaches them.',
        bullets: [
          'Reverse = split out the range, toggle REV on its root — O(1).',
          'Nothing is re-linked; the flag is the whole operation.',
          'push() swaps children and passes the flag down when needed.',
          'Final array: [1, 5, 4, 3, 2, 6, 7, 8].',
        ],
        tryIt: { module: 'implicittreap', input: '1,2,3,4,5,6,7,8' },
      },
      {
        title: 'Complexity & uses',
        body: 'Split and merge are O(log n) expected (the priorities keep the tree balanced in expectation, the same argument as randomised quicksort). A range reverse is two splits, one flag toggle, and two merges — O(log n) expected. The same two primitives give insert/delete at a position, range add (a lazy add flag, like the lazy segment tree), and range sum (subtree sums). The classic use is a rope: a text editor’s buffer, where split/merge make cut, paste, and reverse O(log n) instead of O(n) array shifts.',
        bullets: [
          'Split, merge, range reverse: O(log n) expected.',
          'Same primitives: insert/delete by position, range add, range sum.',
          'Classic use: ropes (text editor buffers) — cut/paste/reverse in O(log n).',
          'Priorities are pinned here for a deterministic demo; real treaps randomise them.',
        ],
      },
    ],
  },
  cartesiantree: {
    title: 'Cartesian Tree',
    slides: [
      {
        title: 'Inorder + heap = Cartesian tree',
        body: 'The Cartesian tree of an array is the unique binary tree with two properties: its inorder traversal is the array, and it satisfies the heap property on values — every parent is ≤ its children (min version). The root is therefore the minimum of the whole array, its left subtree is the Cartesian tree of the elements before it, and its right subtree the tree of the elements after it. On the demo [3, 1, 4, 1, 5, 9, 2, 6] the minimum is 1, at indices 1 and 3 — the first minimum (index 1) becomes the root, so index 0 (value 3) is its left child and everything from index 2 on is its right subtree.',
        bullets: [
          'Inorder is the array; heap property on values.',
          'Root is the minimum; left = before it, right = after it.',
          'Demo root: index 1 (value 1) — the first minimum wins on ties.',
          'The tree is unique for a given array (with a tie-break rule).',
        ],
      },
      {
        title: 'The monotone stack build',
        body: 'The O(n) build keeps a stack of increasing values — the path from the root to the rightmost node. For each new element x: pop while the stack top is larger than x (each popped node becomes part of x’s left subtree), then attach x as the right child of the new stack top (or the new root if the stack is empty), make the last popped node x’s left child, and push x. Every node is pushed once and popped at most once, so the build is O(n). The stack sizes on the demo are [1, 1, 2, 2, 3, 4, 3, 4] — the stack is exactly the right spine of the tree after each insertion.',
        bullets: [
          'Pop while the stack top is larger than x.',
          'Attach x as the right child of the new top; the last popped node is x’s left child.',
          'Each node is pushed once, popped at most once — O(n).',
          'Demo stack sizes: [1, 1, 2, 2, 3, 4, 3, 4]; the stack is the right spine.',
        ],
        tryIt: { module: 'cartesiantree', input: '3,1,4,1,5,9,2,6' },
      },
      {
        title: 'Demo insertions 0–3',
        body: 'Insert a[0] = 3: the stack is empty, so 3 is the root; stack [0]. Insert a[1] = 1: pop 3 (3 > 1), the stack is empty so 1 is the new root and 3 becomes its left child; stack [1]. Insert a[2] = 4: the top (1) is not larger, so 4 becomes the right child of 1; stack [1, 2]. Insert a[3] = 1: pop 4 (4 > 1), the top is 1 (not larger), so the second 1 becomes the right child of the first 1 and takes 4 as its left child; stack [1, 3]. The equal values never pop each other — only strictly larger tops are popped, which is what makes the first minimum the root.',
        bullets: [
          'a[0] = 3: root; stack [0].',
          'a[1] = 1: pops 3, new root, 3 is its left child; stack [1].',
          'a[2] = 4: right child of 1; stack [1, 2].',
          'a[3] = 1: pops 4, right child of 1, takes 4 as left child; stack [1, 3].',
        ],
      },
      {
        title: 'Demo insertions 4–7',
        body: 'Insert a[4] = 5: the top (1) is smaller, so 5 is the right child of the second 1; stack [1, 3, 4]. Insert a[5] = 9: right child of 5; stack [1, 3, 4, 5]. Insert a[6] = 2: pop 9, pop 5, stop at 1 — 2 becomes the right child of the second 1 and takes 5 (with 9 as its right child) as its left child; stack [1, 3, 6]. Insert a[7] = 6: the top (2) is smaller, so 6 is the right child of 2; stack [1, 3, 6, 7]. The final parents are {0:1, 2:3, 3:1, 4:6, 5:4, 6:3, 7:6} — and the inorder walk reads the array back.',
        bullets: [
          'a[4] = 5, a[5] = 9: extend the right spine; stack [1, 3, 4, 5].',
          'a[6] = 2: pops 9 and 5, right child of 1, takes 5 as left child.',
          'a[7] = 6: right child of 2; final stack [1, 3, 6, 7].',
          'Parents: {0:1, 2:3, 3:1, 4:6, 5:4, 6:3, 7:6}.',
        ],
        tryIt: { module: 'cartesiantree', input: '3,1,4,1,5,9,2,6' },
      },
      {
        title: 'Complexity & uses',
        body: 'Build is O(n) time and O(n) space — each element is pushed and popped at most once. The Cartesian tree turns range minimum queries into lowest-common-ancestor queries: RMQ(l, r) is the LCA of nodes l and r, which is O(1) with an Euler tour + sparse table, so the tree is the standard O(n) preprocessing for O(1) RMQ. It is also the treap of the array when the priorities are the values themselves: a Cartesian tree built from (value, position) pairs is exactly the treap you get by inserting in position order with those priorities.',
        bullets: [
          'Build O(n); space O(n).',
          'RMQ(l, r) = LCA of l and r — O(1) with Euler tour + sparse table.',
          'A Cartesian tree is a treap whose priorities are the values.',
          'Uses: RMQ preprocessing, nearest smaller elements, treap construction.',
        ],
      },
    ],
  },
  hld: {
    title: 'Heavy-Light Decomposition',
    slides: [
      {
        title: 'What heavy-light decomposition is',
        body: 'Heavy-light decomposition (HLD) turns a tree into chains so a path question becomes a few range questions. The heavy child of a node is the child with the largest subtree; following heavy children down from the root forms a heavy path, and every light child starts a new chain of its own. Each chain is stored as one contiguous range in a single base array, so the tree paths become intervals you can query with a segment tree or a Fenwick tree.',
        bullets: [
          'Heavy child = the child with the largest subtree (first wins ties).',
          'Heavy paths are chains; every light child starts a new chain.',
          'Each chain is one contiguous range in the base array.',
          'A path query becomes a few range queries, one per chain crossed.',
        ],
      },
      {
        title: 'Subtree sizes and the heavy child',
        body: 'The first pass is a post-order DFS that computes subtree sizes: size[u] = 1 + the sizes of its children. A leaf has size 1. On the demo tree 0:[1,2], 1:[3,4], 2:[5], 4:[6,7], the sizes are 3: 1, 6: 1, 7: 1, 4: 3, 1: 5, 5: 1, 2: 2, 0: 8. The heavy child is the largest child: 0 → 1 (5 vs 2), 1 → 4 (3 vs 1), 2 → 5, and 4 → 6 (1 vs 1 — first wins the tie). Leaves have no heavy child.',
        bullets: [
          'Post-order DFS: size[u] = 1 + sum of the children\'s sizes.',
          'Demo sizes: {0: 8, 1: 5, 2: 2, 3: 1, 4: 3, 5: 1, 6: 1, 7: 1}.',
          'Heavy children: 0 → 1, 1 → 4, 2 → 5, 4 → 6 (tie broken first).',
          'One pass, O(n) — every node is visited once.',
        ],
        tryIt: { module: 'hld', input: '0-1;0-2;1-3;1-4;2-5;4-6;4-7' },
      },
      {
        title: 'Decomposition and the base array',
        body: 'The second pass is a heavy-first DFS that assigns each node a position and a chain head. From a node, visit the heavy child first (it keeps the head), then the light children (each starts a new chain headed by itself). On the demo the visit order is 0, 1, 4, 6, 7, 3, 2, 5, giving positions {0: 0, 1: 1, 4: 2, 6: 3, 7: 4, 3: 5, 2: 6, 5: 7} and chains head 0 → [0, 1, 4, 6], head 2 → [2, 5], head 3 → [3], head 7 → [7]. The base array, read by position, is [0, 1, 4, 6, 7, 3, 2, 5].',
        bullets: [
          'Heavy child first: it keeps the head; light children start new chains.',
          'Positions: {0: 0, 1: 1, 4: 2, 6: 3, 7: 4, 3: 5, 2: 6, 5: 7}.',
          'Chains: head 0 [0, 1, 4, 6], head 2 [2, 5], head 3 [3], head 7 [7].',
          'Base array by position: [0, 1, 4, 6, 7, 3, 2, 5].',
        ],
        tryIt: { module: 'hld', input: '0-1;0-2;1-3;1-4;2-5;4-6;4-7' },
      },
      {
        title: 'Path queries, chain by chain',
        body: 'To query the path between u and v, climb from both ends toward their lowest common ancestor, one chain at a time: while the heads differ, take the whole range from the deeper node up to its chain head, then jump to the head\'s parent. Each chain contributes one contiguous range, and the number of chains crossed is O(log n) — a light edge always at least doubles the subtree size, so a path has O(log n) light edges. On the demo, the path 7 → 5 (LCA 0) is 7 → 4 → 1 → 0 → 2 → 5 and crosses 3 segments: [7], [0, 1, 4] (head first), [2, 5].',
        bullets: [
          'Climb chain by chain toward the LCA; each chain is one range.',
          'A light edge at least doubles the subtree size — O(log n) chains per path.',
          'Demo path 7 → 5: [7], [0, 1, 4], [2, 5] — 3 segments.',
          'Segments are listed head-first, in chain order.',
        ],
        tryIt: { module: 'hld', input: '0-1;0-2;1-3;1-4;2-5;4-6;4-7' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'Building HLD is O(n): one DFS for sizes, one for positions. A path query crosses O(log n) chains and each chain is one O(log n) range query, so a query is O(log² n) — or O(log n) with a Fenwick tree or a segment tree that answers a range in O(log n) and the chain count folded in. Memory is O(n): the base array plus one head and one position per node. Reach for HLD when a tree keeps changing and path questions keep coming — path sums, path maximums, and subtree updates on trees too big to walk node by node. For a single static query, a plain DFS is simpler.',
        bullets: [
          'Build O(n); path query O(log² n); memory O(n).',
          'Path maximums and path sums on a changing tree.',
          'Subtree queries are one range too — a subtree is contiguous in the base array.',
          'Static single query? A plain DFS is simpler.',
        ],
      },
    ],
  },

  centroid: {
    title: 'Centroid Decomposition',
    slides: [
      {
        title: 'What a centroid is',
        body: 'The centroid of a tree is the node whose removal leaves the smallest largest remaining component — the "middle" of the tree in the sense that no piece left behind is bigger than half the tree. Centroid decomposition recurses on that idea: pick the centroid, remove it, and decompose each remaining component the same way. The centroids form a new tree — the centroid tree — whose height is O(log n), because every level at least halves the largest piece.',
        bullets: [
          'Centroid = the node whose removal leaves the smallest largest piece.',
          'Recurse on each remaining component; the centroid becomes their parent.',
          'The centroid tree is O(log n) tall — every level halves the largest piece.',
          'A query climbs from a node to the centroid root: O(log n) centroids.',
        ],
      },
      {
        title: 'Finding the first centroid',
        body: 'To find a centroid, check every node: remove it and measure the largest component left. On the demo tree (8 nodes), removing 1 leaves {0, 2, 5} (size 3), {3} (size 1) and {4, 6, 7} (size 3) — largest 3. Removing 0 leaves {1, 3, 4, 6, 7} (size 5), which is worse, and removing 4 leaves {1, 0, 2, 3, 5} (size 5). So node 1 is the centroid, the root of the centroid tree at level 0. Checking all nodes costs O(n) per level, so the whole build is O(n log n).',
        bullets: [
          'Removing 1 leaves a largest piece of 3; removing 0 or 4 leaves 5.',
          'Node 1 is the first centroid — level 0, root of the centroid tree.',
          'Finding one centroid costs O(n); the build is O(n log n).',
          'Every component after removal is at most half the tree.',
        ],
        tryIt: { module: 'centroid', input: '0-1;0-2;1-3;1-4;2-5;4-6;4-7' },
      },
      {
        title: 'Recursing into the pieces',
        body: 'After picking 1, the components are {0, 2, 5}, {3} and {4, 6, 7}, taken in the adjacency order of 1. Each is decomposed the same way: {0, 2, 5} gives centroid 2 (level 1), then its pieces {0} and {5} give 0 and 5 (level 2); {3} gives 3 (level 1); {4, 6, 7} gives 4 (level 1), then 6 and 7 (level 2). The pick order is 1, 2, 0, 5, 3, 4, 6, 7, and the levels are {1: 0, 2: 1, 3: 1, 4: 1, 0: 2, 5: 2, 6: 2, 7: 2}.',
        bullets: [
          'Components after 1: {0, 2, 5}, {3}, {4, 6, 7} — adjacency order.',
          'Pick order: 1, 2, 0, 5, 3, 4, 6, 7.',
          'Levels: {1: 0, 2: 1, 3: 1, 4: 1, 0: 2, 5: 2, 6: 2, 7: 2}.',
          'Each level halves the largest piece, so the depth is O(log n).',
        ],
        tryIt: { module: 'centroid', input: '0-1;0-2;1-3;1-4;2-5;4-6;4-7' },
      },
      {
        title: 'The centroid tree',
        body: 'The centroid parents link each centroid to the centroid of the component it came from: {2: 1, 3: 1, 4: 1, 0: 2, 5: 2, 6: 4, 7: 4}. That is the centroid tree: root 1, children 2, 3, 4; 2 has children 0 and 5; 4 has children 6 and 7. It is a different tree from the original — an edge in the centroid tree means "was the centroid of a piece containing this node", not "was adjacent". Any node\'s ancestors in the centroid tree are the centroids of the ever-shrinking pieces that contained it, and there are O(log n) of them.',
        bullets: [
          'Centroid parents: {2: 1, 3: 1, 4: 1, 0: 2, 5: 2, 6: 4, 7: 4}.',
          'Root 1; children 2, 3, 4; 2 → 0, 5; 4 → 6, 7.',
          'A centroid-tree edge is not an original edge — it is a "piece contained" edge.',
          'Every node has O(log n) centroid ancestors.',
        ],
      },
      {
        title: 'Complexity & when to use it',
        body: 'Building the decomposition is O(n log n): O(n) to find each centroid, O(log n) levels. A query that climbs the centroid ancestors is O(log n) steps, each usually O(1) or O(log n) of its own work. Memory is O(n): one parent and one level per node. Reach for centroid decomposition when queries span the whole tree and keep coming — counting pairs at a distance, nearest red node with colour flips, and dynamic path queries on a tree that a plain DFS would walk end to end. For a single static query, one DFS is simpler.',
        bullets: [
          'Build O(n log n); query O(log n) centroid ancestors; memory O(n).',
          'Classic uses: counting pairs at distance k, nearest coloured node.',
          'Dynamic problems: flip a node\'s colour, answer from its centroid ancestors.',
          'Static single query? A plain DFS is simpler.',
        ],
      },
    ],
  },

  persistentseg: {
    title: 'Persistent Segment Tree',
    slides: [
      {
        title: 'What persistence means',
        body: 'A persistent data structure keeps every old version usable after an update. A persistent segment tree does it cheaply: a point update changes only the O(log n) nodes on the path from the root to the changed leaf, so the new version copies just those nodes and shares the rest with the old version. The old root still points at the old tree, so any version can be queried afterwards — the history of the array is a row of roots, one per version.',
        bullets: [
          'An update copies O(log n) nodes — the path to the changed leaf.',
          'Every other node is shared with the old version.',
          'Each version is one root; old roots still answer queries.',
          'The cost of history is O(log n) new nodes per update, not a whole copy.',
        ],
      },
      {
        title: 'Building v0',
        body: 'Version v0 is an ordinary segment tree: over n values it has 2n − 1 nodes, each storing the sum of its interval. For [3, 1, 4, 1, 5] that is 9 nodes: the root [0,4] = 14, its children [0,2] = 8 and [3,4] = 6, then [0,1] = 4, [2,2] = 4, [3,3] = 1, [4,4] = 5, and the leaves [0,0] = 3 and [1,1] = 1. The node ids are creation order, 0 to 8, and every later version reuses these ids for the nodes it does not copy.',
        bullets: [
          'v0 over [3, 1, 4, 1, 5]: 9 nodes (2n−1), total 14.',
          'Root [0,4] = 14; [0,2] = 8, [3,4] = 6.',
          'Leaves [0,0] = 3, [1,1] = 1, [2,2] = 4, [3,3] = 1, [4,4] = 5.',
          'Node ids are creation order — later versions share the untouched ids.',
        ],
        tryIt: { module: 'persistentseg', input: '3,1,4,1,5' },
      },
      {
        title: 'Updating: copy only the path',
        body: 'Update 1 changes index 2 from 4 to 9. The path from the root to leaf [2,2] is root [0,4] → [0,2] → [2,2], so v1 copies exactly those 3 nodes (ids 9, 10, 11) and shares the other 6 — the tree grows from 9 to 12 nodes, and v1 totals 19 while v0 stays 14. Update 2 changes index 0 from 3 to 7: the path is root → [0,2] → [0,1] → [0,0], 4 new nodes (ids 12–15), the tree grows to 16 nodes, and v2 totals 23 while v1 stays 19.',
        bullets: [
          'Update 1 (index 2 → 9): copies root, [0,2], [2,2] — 3 nodes, 12 total.',
          'Update 2 (index 0 → 7): copies root, [0,2], [0,1], [0,0] — 4 nodes, 16 total.',
          'Totals: v0 14, v1 19, v2 23 — old versions never change.',
          'Each update costs O(log n) time and O(log n) new nodes.',
        ],
        tryIt: { module: 'persistentseg', input: '3,1,4,1,5' },
      },
      {
        title: 'Querying any version',
        body: 'A query walks the root of the version it is asked about, exactly like an ordinary segment-tree query — the version is just a choice of root. The demo query is the range [1, 3]: on v0 the values are 1, 4, 1, so the answer is 6; on v1 the 4 became 9, so it is 1 + 9 + 1 = 11; on v2 the changed position is 0, outside the range, so it is still 11. The same range on three versions gives three answers from one shared structure.',
        bullets: [
          'Query [1,3]: v0 = 6, v1 = 11, v2 = 11.',
          'A query is an ordinary segment-tree walk from the version\'s root.',
          'v1 differs because position 2 changed; v2 does not — position 0 is outside [1,3].',
          'Use the version buttons to switch between v0, v1 and v2.',
        ],
        tryIt: { module: 'persistentseg', input: '3,1,4,1,5' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'Building is O(n). An update or a query is O(log n), and each update adds O(log n) nodes, so q updates over n values use O((n + q) log n) memory — the price of keeping history. Reach for a persistent segment tree when the past matters: range queries over an array as it was at some earlier time, k-th smallest in a subarray (build one version per prefix and subtract two roots), and offline queries answered by version. When only the latest array matters, an ordinary segment tree is smaller and simpler.',
        bullets: [
          'Build O(n); update/query O(log n); memory O((n + q) log n).',
          'Classic use: k-th smallest in a subarray (one version per prefix).',
          'Range queries over the array as it was at an earlier time.',
          'Only the latest array matters? An ordinary segment tree is simpler.',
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
  suffixtrie: {
    title: 'Suffix Trie',
    slides: [
      {
        title: 'What a suffix trie is',
        body: 'Take a word and insert every one of its suffixes into a single trie — that is the suffix trie. Each root-to-node path spells a prefix of some suffix, which is just a substring of the word. For "ababa" the trie has 10 nodes (root + 9): it holds all 9 distinct non-empty substrings, and every substring query becomes a walk down the tree.',
        bullets: [
          'One trie holding every suffix of the word.',
          'Every root-to-node path is a substring.',
          'Demo: "ababa" → 10 nodes, 9 distinct substrings.',
        ],
        tryIt: { module: 'suffixtrie', input: 'ababa' },
      },
      {
        title: 'Inserting suffixes',
        body: 'Insert the suffixes one at a time, longest first. Suffix 0 ("ababa") builds a chain of 5 new nodes; suffix 1 ("baba") branches off the root on "b" and builds 4 more. Each insertion walks the existing trie and creates only the nodes it is missing — shared prefixes are never duplicated.',
        bullets: [
          'Insert suffixes longest-first, one node per character.',
          'Create only missing nodes; reuse shared prefixes.',
          'Demo: suffix 0 creates 5 nodes, suffix 1 creates 4.',
        ],
        tryIt: { module: 'suffixtrie', input: 'ababa' },
      },
      {
        title: 'Suffixes that add nothing',
        body: 'Suffixes 2 ("aba"), 3 ("ba") and 4 ("a") create no new nodes at all — their paths already exist, because each is a prefix of an earlier suffix. "aba" is a prefix of "ababa", "ba" is a prefix of "baba", and "a" is a prefix of both. The trace marks these steps "already present": the trie is complete after two insertions.',
        bullets: [
          'A suffix that is a prefix of an earlier suffix adds nothing.',
          'Demo: suffixes 2, 3, 4 are "already present".',
          'The trie is complete after suffixes 0 and 1.',
        ],
        tryIt: { module: 'suffixtrie', input: 'ababa' },
      },
      {
        title: 'What it is good for',
        body: 'Substring search becomes a walk: follow the pattern\'s characters from the root — if you fall off the trie, the pattern is absent; if you reach a node, it occurs. Counting distinct substrings is just counting non-root nodes (9 for "ababa"), and the longest repeated substring is the deepest node with more than one suffix passing through it.',
        bullets: [
          'Substring search in O(m) — one walk down the trie.',
          'Distinct substrings = non-root nodes.',
          'Deepest shared node = longest repeated substring.',
        ],
        tryIt: { module: 'suffixtrie', input: 'ababa' },
      },
      {
        title: 'Complexity & the catch',
        body: 'Building costs O(n²) time and space in the worst case — a word with all-distinct substrings, like "abcde", needs 1 + 5 + 4 + 3 + 2 + 1 = 16 nodes for 5 letters. That quadratic blow-up is why real systems compress it: a suffix tree merges chains into single edges, and a suffix automaton merges equivalent states (the SAM of "ababc" needs just 6 states). The trie is the idea; the tree and the automaton are the engineering.',
        bullets: [
          'Worst case O(n²) nodes — one per substring-prefix.',
          'Suffix tree: compress chains into single edges.',
          'Suffix automaton: merge equivalent states (6 for "ababc").',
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

  // Suffix Automaton (Phase 26) — module key 'sam'; demo
  // 'baaba': 7 states, one clone (state 4 of state 2), 11
  // distinct substrings.
  sam: {
    title: 'Suffix Automaton',
    slides: [
      {
        title: 'What a suffix automaton is',
        body: "A suffix automaton (SAM) is the smallest automaton that recognises every substring of a word. It has one state per set of end positions: two substrings share a state exactly when they end at the same positions in the word. For 'baaba' the automaton has just 7 states, yet it recognises all 11 distinct substrings — a trie of the same substrings would need far more. The root is the empty string; every other state has a longest string and a length interval.",
        bullets: [
          'Smallest automaton recognising every substring.',
          "One state per set of end positions — 'baaba' needs 7 states.",
          'Every state has a longest string and a len interval.',
        ],
        tryIt: { module: 'sam', input: 'baaba' },
      },
      {
        title: 'Extending one character at a time',
        body: "A SAM is built by extending one character at a time: each new character adds one new state for the whole prefix so far, plus transitions from the states that lack one. The new state's suffix link points to the state of its longest proper suffix that is itself a state. For 'baaba', the first two characters just add states 1 ('b') and 2 ('ba'), both linking back to the root — nothing interesting happens until the pattern repeats.",
        bullets: [
          'One new state per character, for the whole prefix.',
          'Transitions are added from every state that lacks one.',
          'The suffix link points to the longest proper suffix state.',
        ],
      },
      {
        title: 'The clone: when a split is needed',
        body: "The teaching moment in 'baaba' is the 3rd character, 'a'. The split needs a state of length 1 for 'a', but state 2 ('ba', len 2) is too long — so the automaton clones state 2 into state 4, a copy of its transitions with len 1. States 2 and 3 then link to the clone instead of the root. A clone is never a new substring: it just separates two endpos sets that used to share a state. Clones are why a SAM stays linear — at most 2n − 1 states for a word of length n.",
        bullets: [
          "3rd 'a': state 2 ('ba', len 2) is too long for the split.",
          'Clone state 4 copies state 2 with len 1; states 2 and 3 link to it.',
          'A clone adds no new substring — it separates endpos sets.',
        ],
      },
      {
        title: 'Counting distinct substrings',
        body: "Each state contributes exactly len[v] − len[link[v]] distinct substrings: the lengths in the interval (len[link[v]], len[v]] all end at the state's positions and nowhere else. Summing over all states gives the distinct-substring count with no enumeration: for 'baaba' the contributions are 1, 1, 2, 1, 3, 3 — 11 in total. State 6 ('baaba', link 2 'ba') contributes 5 − 2 = 3: 'baaba', 'aaba', 'aba'.",
        bullets: [
          'State v contributes len[v] − len[link[v]] substrings.',
          "'baaba': 1 + 1 + 2 + 1 + 3 + 3 = 11 distinct substrings.",
          'No enumeration needed — the count falls out of the links.',
        ],
      },
      {
        title: 'Where suffix automata are used',
        body: "Anywhere substrings are the question, a SAM is the index: counting distinct substrings, finding the longest common substring of two strings (walk one string through the other's automaton), finding the longest repeated substring, and substring search in O(m) for a pattern of length m — just follow the transitions, no backtracking. They are the compact cousin of the suffix trie and the suffix tree, and the standard tool when the text is fixed and the queries are substrings.",
        bullets: [
          'Distinct substrings, longest common/repeated substring.',
          'Substring search in O(m) — follow transitions, no backtracking.',
          'Compact cousin of the suffix trie and suffix tree.',
        ],
      },
    ],
  },
  samlcs: {
    title: 'Longest Common Substring',
    slides: [
      {
        title: 'The problem',
        body: 'Given two strings S1 and S2, find the longest string that appears in both. The naive way compares every substring of S1 against S2 — O(n · m · min(n, m)) — but a suffix automaton turns the whole problem into a single walk: build the automaton of S1 once, then walk S2 through it and remember the longest match seen.',
        bullets: [
          'Longest string that is a substring of both S1 and S2.',
          'Naive: compare every substring — far too slow.',
          'The SAM turns it into one walk of S2.',
        ],
        tryIt: { module: 'samlcs', input: 'ababc,babc' },
      },
      {
        title: 'Build the SAM of S1',
        body: 'The suffix automaton of S1 recognises exactly the substrings of S1 — every path from the root is a substring, and every substring is a path. For S1 = "ababc" the automaton has just 6 states and 0 clones: each character adds one state, and no split is ever needed. Building it costs O(n).',
        bullets: [
          'The SAM of S1 recognises exactly the substrings of S1.',
          'Demo: "ababc" → 6 states, 0 clones.',
          'Build cost O(n).',
        ],
        tryIt: { module: 'samlcs', input: 'ababc,babc' },
      },
      {
        title: 'Walk S2 through it',
        body: 'Read S2 one character at a time, following transitions. The matched length l grows by 1 on every step that has an edge; on a miss, follow suffix links until a state with the edge is found (l drops to len[link] + 1) — or fall back to the root with l = 0. For S2 = "babc" the walk never misses: states 2 → 3 → 4 → 5, l = 1, 2, 3, 4.',
        bullets: [
          'Follow transitions; on a miss, take suffix links.',
          'l grows by 1 per match, shrinks to len[link] + 1 on a miss.',
          'Demo: the walk matches all 4 characters of "babc".',
        ],
        tryIt: { module: 'samlcs', input: 'ababc,babc' },
      },
      {
        title: 'The best so far is the answer',
        body: 'Keep a running best: whenever l beats it, record both the length and where the match ends. At the end of the walk, best is the length of the longest common substring, and the substring itself is the last best characters of S2. For the demo, best reaches 4 at the last character, so the LCS is "babc" — the whole of S2.',
        bullets: [
          'best = the longest match seen so far.',
          'The LCS ends where best was achieved.',
          'Demo: best = 4 at the last character → LCS "babc".',
        ],
        tryIt: { module: 'samlcs', input: 'ababc,babc' },
      },
      {
        title: 'Complexity & uses',
        body: 'O(n + m) time and O(n) space: O(n) to build the SAM of S1, O(m) to walk S2 (the suffix-link follows amortise to O(m), the same argument as KMP). The same walk powers diff tools and plagiarism checkers (longest shared passage), and in bioinformatics the longest common substring of two DNA reads.',
        bullets: [
          'O(n + m) time, O(n) space.',
          'Diff tools, plagiarism checkers, DNA reads.',
          'The same idea finds the longest repeated substring — walk the string through its own SAM.',
        ],
      },
    ],
  },

  // Palindromic Tree (Phase 26) — module key 'eertree'; demo
  // 'ababa': 5 distinct palindromes, longest 'ababa'.
  eertree: {
    title: 'Palindromic Tree',
    slides: [
      {
        title: 'What a palindromic tree is',
        body: "A palindromic tree (eertree) keeps one node per distinct palindromic substring of a word, plus two roots. For 'ababa' there are just 5 distinct palindromes — 'a', 'b', 'aba', 'bab', 'ababa' — so the tree has 5 nodes plus the two roots. A next-edge adds the same character on both sides of a palindrome; a suffix link points to the longest proper palindromic suffix. The tree is built in one left-to-right pass, one step per character.",
        bullets: [
          'One node per distinct palindrome, plus two roots.',
          "'ababa': 5 palindromes — a, b, aba, bab, ababa.",
          'Next-edges add a character on both sides; suffix links point to the longest proper palindromic suffix.',
        ],
        tryIt: { module: 'eertree', input: 'ababa' },
      },
      {
        title: 'The two roots',
        body: "The tree has two roots because palindromes come in two parities: the length −1 root is the parent of all odd-length palindromes, and the empty (length 0) root is the parent of all even-length palindromes. The −1 root looks strange, but it makes the extension arithmetic work: adding a character c to the −1 root gives a palindrome of length 1 — a single character — with no special case. Single characters ('a', 'b') hang off the −1 root; their suffix link is the empty root.",
        bullets: [
          'Length −1 root: parent of odd-length palindromes.',
          'Empty root: parent of even-length palindromes.',
          "The −1 root makes 'c alone is a palindrome' need no special case.",
        ],
      },
      {
        title: 'Adding a character',
        body: "To add a character c, walk suffix links from the longest suffix-palindrome until one can be extended by c on both sides — that is, the character before it in the word is also c. The new palindrome is that palindrome with c wrapped around it. For 'ababa', the 4th character 'b' extends 'a' (node 2) into 'bab' (node 5); the 5th character 'a' extends 'bab' into 'ababa' (node 6). Each step adds at most one node, so the tree has at most n + 2 nodes.",
        bullets: [
          'Walk suffix links until a palindrome extends by c on both sides.',
          "'ababa': 'b' extends 'a' into 'bab'; 'a' extends 'bab' into 'ababa'.",
          'At most one new node per character — at most n + 2 nodes.',
        ],
      },
      {
        title: 'Suffix links',
        body: "A node's suffix link points to its longest proper palindromic suffix — the longest palindrome that is both a prefix and a suffix of it, shorter than the node itself. Node 6 ('ababa') links to node 4 ('aba'); node 4 links to node 2 ('a'); node 2 links to the empty root. The links form a chain that ends at the empty root, and the walk that finds where a new character attaches follows exactly this chain. The longest palindromic suffix of the whole word is always the last node's chain head.",
        bullets: [
          "Node 6 ('ababa') → 4 ('aba') → 2 ('a') → empty root.",
          'The link chain is the walk that places each new character.',
          'The longest suffix-palindrome is the last node added.',
        ],
      },
      {
        title: 'Where palindromic trees are used',
        body: "Counting distinct palindromic substrings is the headline use — a naive scan would re-find the same palindrome many times, but the tree stores each once. The same structure answers the longest palindromic substring, the number of palindromic suffixes at each position, and the longest palindromic prefix, all in one linear pass. It is the palindromic counterpart of the suffix automaton: where a SAM indexes substrings, an eertree indexes palindromes.",
        bullets: [
          'Count distinct palindromes — each stored once, not re-found.',
          'Longest palindromic substring, prefix, and suffix counts.',
          'The palindromic counterpart of the suffix automaton.',
        ],
      },
    ],
  },

  // Suffix Array & LCP (Phase 26) — module key 'lcpkasai';
  // demo 'banana': SA [5, 3, 1, 0, 4, 2], LCP [0, 1, 3, 0,
  // 0, 2], longest repeated substring 'ana'.
  lcpkasai: {
    title: 'Suffix Array & LCP',
    slides: [
      {
        title: 'The suffix array, recap',
        body: "The suffix array lists the starting index of every suffix, sorted alphabetically. For 'banana' it is [5, 3, 1, 0, 4, 2] — the suffixes a, ana, anana, banana, na, nana. The array on its own answers 'where does this pattern occur' by binary search, but it says nothing about how similar neighbouring suffixes are. That is what the LCP array adds: for each pair of neighbouring suffixes in sorted order, how many characters they share.",
        bullets: [
          "'banana' SA: [5, 3, 1, 0, 4, 2] — a, ana, anana, banana, na, nana.",
          'The SA answers where a pattern occurs; the LCP says how similar neighbours are.',
          'LCP[r]: shared prefix of the suffixes at ranks r and r + 1.',
        ],
        tryIt: { module: 'lcpkasai', input: 'banana' },
      },
      {
        title: 'LCP: neighbours share prefixes',
        body: "The LCP array records, for each pair of neighbouring suffixes in sorted order, how many characters they share. For 'banana' it is [0, 1, 3, 0, 0, 2]: 'a' and 'ana' share 1, 'ana' and 'anana' share 3, 'anana' and 'banana' share 0, 'banana' and 'na' share 0, 'na' and 'nana' share 2. The maximum, LCP[2] = 3, is the longest repeated substring of the whole word — 'ana', shared by 'anana' and 'ana'.",
        bullets: [
          "'banana' LCP: [0, 1, 3, 0, 0, 2]; the maximum is 3 at rank 2.",
          'The longest repeated substring is the max LCP: "ana".',
          'LCP[0] = 0 by convention — rank 0 has no neighbour above it.',
        ],
      },
      {
        title: 'The Kasai walk',
        body: "Kasai's algorithm computes the whole LCP array in one walk over the suffixes in text order (i = 0..n−1), not rank order. For each i it compares suffix i with the suffix one rank above it, character by character — but it does not start from 0. It starts from h, the match length left over from the previous suffix, because the suffix at i+1 shares all but the first character of the suffix at i. For 'banana': i=0 compares 'banana' with 'anana' (0), i=1 compares 'anana' with 'ana' (3), i=2 compares 'nana' with 'na' (2).",
        bullets: [
          'Walk i = 0..n−1; compare suffix i with the suffix one rank above it.',
          'Start each comparison from h, not from 0.',
          "'banana': i=0 → 0, i=1 → 3, i=2 → 2.",
        ],
      },
      {
        title: 'Why h only drops by 1',
        body: "The whole trick is that h never decreases by more than 1 between successive suffixes. Suffix i+1 is suffix i without its first character, so any match of length h between suffix i and its neighbour gives a match of length h−1 between suffix i+1 and its neighbour — the neighbour also lost its first character. So h drops by at most 1 per step and only grows by actual matches, which means the total number of character comparisons across the whole walk is O(n), even though a single comparison can scan far.",
        bullets: [
          'Suffix i+1 is suffix i minus its first character — so h−1 of the match survives.',
          'h drops by at most 1 per step; it only grows by real matches.',
          'Total comparisons O(n) — each character is compared at most twice.',
        ],
      },
      {
        title: 'Longest repeated substring',
        body: "The longest repeated substring of a word is the longest common prefix of any two of its suffixes — and the longest such prefix always belongs to two neighbouring suffixes in sorted order, because neighbours are the most similar pair. So it is just the maximum of the LCP array. For 'banana' the maximum is 3 at rank 2, between 'anana' and 'ana', giving 'ana'. The same fact powers plagiarism detection (long shared substrings are neighbouring suffixes) and data compression (repeats are LCP maxima).",
        bullets: [
          'The longest repeated substring is the max of the LCP array.',
          "'banana': max 3 at rank 2 → 'ana'.",
          'Plagiarism detection and compression both read repeats off the LCP.',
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
  // Phase 25 — Hopcroft-Karp (demo: edges 0-3, 0-4, 1-4, 1-5,
  // 2-3; matching {0:4, 1:5, 2:3}, size 3 in 2 phases).
  hopcroftkarp: {
    title: 'Hopcroft-Karp',
    slides: [
      {
        title: 'Matching in a bipartite graph',
        body: 'A bipartite graph has two sides — left vertices and right vertices — and every edge runs between the sides. A matching is a set of edges with no shared endpoints, and the maximum matching is the largest such set. In the demo, left L1..L3 connect to right R1..R3 through 5 edges, and the answer is a matching of size 3: L1–R2, L2–R3, L3–R1.',
        bullets: [
          'Two sides; every edge runs left to right.',
          'A matching never reuses a vertex.',
          'Demo: 3 left, 3 right, 5 edges — max matching 3.',
        ],
        tryIt: { module: 'hopcroftkarp', input: '0-3,0-4,1-4,1-5,2-3' },
      },
      {
        title: 'Augmenting paths grow the matching',
        body: 'An augmenting path starts at a free left vertex, alternates between unmatched and matched edges, and ends at a free right vertex. Flipping every edge along it — matched become unmatched, unmatched become matched — grows the matching by exactly one. Berge’s theorem says a matching is maximum exactly when no augmenting path exists, so the whole algorithm is a hunt for these paths.',
        bullets: [
          'Free left → alternate → free right.',
          'Flipping the path grows the matching by 1.',
          'No augmenting path left means maximum (Berge).',
        ],
      },
      {
        title: 'BFS layers, DFS augments — a whole phase at once',
        body: 'Plain augmenting-path matching (Kuhn) finds one path per DFS and costs O(V·E). Hopcroft-Karp does better: one BFS from all free left vertices builds distance layers, then DFS augments along every shortest path in that layered graph before the next BFS. A phase costs O(E) and finds many paths at once — in the demo, phase 1 finds two (L1→R2 and L2→R3).',
        bullets: [
          'BFS builds layers from every free left vertex.',
          'DFS augments every shortest path in the layers.',
          'Demo phase 1 finds 2 paths in a single phase.',
        ],
      },
      {
        title: 'The demo, phase by phase',
        body: 'Phase 1: BFS layers from L1, L2, L3, then DFS augments L1→R2 and L2→R3 — matching size 2. Phase 2: only L3 is free, so BFS layers from L3 alone and DFS augments L3→R1 — size 3. The final BFS starts from no free left vertex at all (every left vertex is matched) and finds nothing, which proves size 3 is maximum.',
        bullets: [
          'Phase 1: L1→R2, L2→R3 — size 2.',
          'Phase 2: L3→R1 — size 3.',
          'Final BFS finds nothing — maximum proven.',
        ],
      },
      {
        title: 'Why it is O(E√V)',
        body: 'Each phase costs O(E) — one BFS plus DFS that visits each edge at most once. The key bound: after O(√V) phases, every remaining augmenting path is longer than √V, and there can be at most O(√V) of those (each one consumes a distinct free vertex, and the paths are vertex-disjoint). So the total is O(E√V) — the standard choice for large bipartite matching, from job assignment to dating apps.',
        bullets: [
          'One phase costs O(E): BFS + one DFS sweep.',
          'Only O(√V) phases are ever needed.',
          'Total O(E√V) — the large-matching workhorse.',
        ],
      },
    ],
  },
  // Phase 25 — Min-Cost Max-Flow (demo: s=0, a=1, b=2, t=3;
  // augment 1: 0→1→3 by 2, cost 4; augment 2: 0→2→3 by 2,
  // cost 12; max flow 4, min cost 12).
  mincostflow: {
    title: 'Min-Cost Max-Flow',
    slides: [
      {
        title: 'Flow with a price tag',
        body: 'A flow network can have a cost per unit on every edge, on top of its capacity. Min-cost max-flow asks for the maximum flow — and among all maximum flows, the cheapest one. In the demo, s feeds t through a and b: pushing along 0→1→3 costs 2 a unit, along 0→2→3 costs 4 a unit, and the answer is flow 4 at total cost 12.',
        bullets: [
          'Maximum flow first, cheapest among them second.',
          'Every edge has a capacity and a cost per unit.',
          'Demo: flow 4, min cost 12.',
        ],
        tryIt: { module: 'mincostflow', input: '0-1:2/1,0-2:2/3,1-3:2/1,2-3:2/1,1-2:1/1' },
      },
      {
        title: 'Successive shortest paths',
        body: 'The algorithm is Edmonds-Karp with a twist: instead of the shortest path by edges, each round finds the cheapest s→t path in the residual network and pushes its bottleneck. Augment 1 takes 0→1→3 (cost 2 a unit, bottleneck 2, total cost 4); augment 2 takes 0→2→3 (cost 4 a unit, bottleneck 2, total cost 12). When no s→t path remains, the flow is maximal — and because every augmentation was cheapest-first, it is also cheapest.',
        bullets: [
          'Each round: cheapest s→t path, push its bottleneck.',
          'Augment 1: 0→1→3 by 2 — cost 4.',
          'Augment 2: 0→2→3 by 2 — cost 12. Done.',
        ],
      },
      {
        title: 'Reverse edges carry negative costs',
        body: 'Pushing flow along an edge creates a reverse residual edge with the negative cost — pushing 2 along 0→1 (cost 1) creates 1→0 at cost −1. A later shortest path may use that reverse edge to "undo" flow and reroute it more cheaply. That is why the shortest-path search must handle negative edges: SPFA (Bellman-Ford style), never Dijkstra, which assumes non-negative costs.',
        bullets: [
          'Reverse residual = negative of the forward cost.',
          'Later paths can reroute flow through reverse edges.',
          'Dijkstra cannot handle negatives — use SPFA.',
        ],
      },
      {
        title: 'Why the 1→2 shortcut stays unused',
        body: 'Edge 1→2 (capacity 1, cost 1) looks tempting, but a unit sent 0→1→2→3 costs 1 + 1 + 1 = 3 — dearer than 0→1→3 at 2, so the shortest-path search never picks it while 0→1→3 is available. And after augment 1, edge 0→1 is saturated (flow 2 of capacity 2), so node 1 is unreachable from s in the residual network at all, and the shortcut can never be part of a cheapest path.',
        bullets: [
          '0→1→2→3 costs 3 a unit — dearer than 0→1→3 at 2.',
          'After augment 1, 0→1 is saturated.',
          'Node 1 is unreachable from s — the shortcut is dead.',
        ],
      },
      {
        title: 'Cost and where it is used',
        body: 'With SPFA each augmentation costs O(V·E), and there are F augmentations (F = max flow), so the total is O(F·E·V) — fine when flows are small, and capacity scaling or potentials (Johnson-style reweighting, which makes Dijkstra usable again) speed it up for large F. Min-cost flow is the model behind assignment, transportation, and airline crew scheduling — anywhere moving units has a price.',
        bullets: [
          'O(F·E·V): F augmentations × O(V·E) SPFA.',
          'Potentials + Dijkstra speed up large flows.',
          'Used for assignment, transport, crew scheduling.',
        ],
      },
    ],
  },
  // Phase 25 — Hungarian Algorithm (demo matrix
  // [[4,1,3],[2,0,5],[3,2,2]]; assignment (0,1),(1,0),(2,2),
  // cost 5).
  hungarian: {
    title: 'Hungarian Algorithm',
    slides: [
      {
        title: 'Assignment: one worker per job',
        body: 'A cost matrix has one row per worker and one column per job; cell (i,j) is what worker i charges for job j. The assignment problem picks one cell per row and column — a complete assignment — with minimum total cost. The demo matrix [[4,1,3],[2,0,5],[3,2,2]] has 6 possible assignments, and the cheapest is (0,1),(1,0),(2,2) at cost 1+2+2 = 5.',
        bullets: [
          'One cell per row, one per column.',
          'Minimum total cost over all assignments.',
          'Demo: (0,1),(1,0),(2,2) — cost 5.',
        ],
        tryIt: { module: 'hungarian', input: '4,1,3;2,0,5;3,2,2' },
      },
      {
        title: 'Row and column reduction',
        body: 'Subtracting a constant from a whole row (or column) shifts every assignment using that row by the same amount, so the optimal assignment does not change — but zeros appear. Row reduction subtracts each row minimum (1, 0, 2): [[3,0,2],[2,0,5],[1,0,0]]. Column reduction subtracts each column minimum (1, 0, 0): [[2,0,2],[1,0,5],[0,0,0]]. Now every row and column has a zero, and zeros are candidates for the assignment.',
        bullets: [
          'Row/column shifts never change the optimum.',
          'Row reduction: [[3,0,2],[2,0,5],[1,0,0]].',
          'Column reduction: [[2,0,2],[1,0,5],[0,0,0]].',
        ],
      },
      {
        title: 'Cover the zeros with the fewest lines',
        body: 'Try to assign using only zeros: draw the fewest horizontal and vertical lines that cover every zero. In the demo, column 1 plus row 2 covers all 5 zeros with 2 lines — and 2 is minimal. Kőnig’s theorem says the minimum cover equals the maximum number of independent zeros (no two sharing a row or column). Since 2 < n = 3, no complete assignment exists from these zeros yet — the matrix must be adjusted first.',
        bullets: [
          'Minimum cover: column 1 + row 2 = 2 lines.',
          '2 < 3, so no complete assignment from zeros yet.',
          'Kőnig: min cover = max independent zeros.',
        ],
      },
      {
        title: 'Adjust: uncover, cover, repeat',
        body: 'Take the minimum uncovered value (1) — subtract it from every uncovered cell and add it to every double-covered cell (the intersection, (2,1)). Covered-but-single cells stay. The matrix becomes [[1,0,1],[0,0,4],[0,1,0]], and a new zero appears at (1,0). The cover now needs 3 lines, which means 3 independent zeros exist: (0,1), (1,0), (2,2).',
        bullets: [
          'Min uncovered is 1: uncovered −1, double-covered +1.',
          'New zero appears at (1,0).',
          'Matrix: [[1,0,1],[0,0,4],[0,1,0]].',
        ],
      },
      {
        title: 'Assign, and the cost',
        body: 'With 3 lines covering the zeros, assign one zero per row and column: (0,1), (1,0), (2,2). The cost is read from the ORIGINAL matrix — 1 + 2 + 2 = 5 — not the reduced one, whose three assignment cells are all 0 after the reductions and the adjust step shifted them. The algorithm is O(n³) and is the standard exact solver for assignment, from matching drivers to riders to assigning reviewers to papers.',
        bullets: [
          'Assignment: (0,1),(1,0),(2,2).',
          'Cost 5 from the ORIGINAL matrix.',
          'O(n³) — the exact assignment solver.',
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
  ahocorasick2: {
    title: 'Aho-Corasick v2: Output Links',
    slides: [
      {
        title: 'One state, several matches',
        body: 'A state can end more than one pattern. In the demo, state 5 ends "she" — but "he" also ends at the same text position, because "he" is a suffix of "she". The plain Aho-Corasick scan reports the pattern of the state it lands in; the v2 scan also reports every pattern that is a suffix of that state\'s string. Without that, "he" would be silently missed at index 3.',
        bullets: [
          'A state can end several patterns at once.',
          'Demo: state 5 ends "she" and also reports "he".',
          'Suffix patterns are matches too, not just the longest.',
        ],
        tryIt: { module: 'ahocorasick2', input: 'ushers,he,she,his,hers' },
      },
      {
        title: 'The output link',
        body: 'The output link of a state points to the nearest failure ancestor that ends a pattern — or to nothing, when no such ancestor exists. In the demo there is exactly one: 5 → 2, because node 5\'s failure link is node 2 ("he"), which ends a pattern. Node 9 ("hers") has failure link 3 ("s"), which ends no pattern, so it has no output link.',
        bullets: [
          'Output link = nearest failure ancestor ending a pattern.',
          'Demo: exactly one output link, 5 → 2.',
          'Following it (and its own output link) lists every match.',
        ],
        tryIt: { module: 'ahocorasick2', input: 'ushers,he,she,his,hers' },
      },
      {
        title: 'Reading the scan',
        body: 'The trace reads "ushers" left to right: "u" stays at the root (state 0); "s" moves to state 3; "h" to state 4; "e" to state 5 — two matches, "she" (1–3) and, via the output link, "he" (2–3). Then "r" has no edge from state 5, so the scan follows fail[5] = 2 and takes the "r" edge to state 8; "s" takes state 8 to state 9 and reports "hers" (2–5). Three matches, one pass.',
        bullets: [
          'u → 0, s → 3, h → 4, e → 5 (two matches).',
          '"r" misses at 5, follows fail[5] = 2, then reaches 8.',
          '"s" reaches 9: "hers" (2–5). Three matches total.',
        ],
        tryIt: { module: 'ahocorasick2', input: 'ushers,he,she,his,hers' },
      },
      {
        title: 'Why not just walk failure links?',
        body: 'Walking the whole failure chain at every position to check for pattern ends would cost O(n · depth) in the worst case — a chain of nested patterns ("a", "aa", "aaa", …) makes every position walk the chain. The output link jumps straight to the next pattern-end, so reporting costs O(z) for z matches, and the scan stays O(n + m + z).',
        bullets: [
          'Walking failure chains at every position is O(n · depth).',
          'The output link jumps straight to the next pattern-end.',
          'Reporting costs O(z) — the scan stays linear.',
        ],
        tryIt: { module: 'ahocorasick2', input: 'ushers,he,she,his,hers' },
      },
      {
        title: 'Complexity & when it matters',
        body: 'O(n + m + z) time, O(m) space: O(m) to build the trie and its links, O(n) to scan, O(z) to report. Output links matter whenever patterns nest inside each other — "he" inside "she", or a dictionary of words where one is a suffix of another. In intrusion detection and content filtering, where pattern sets are large and nested, the output link is what makes reporting complete instead of longest-only.',
        bullets: [
          'O(n + m + z) time, O(m) space.',
          'Nested patterns ("he" in "she") need output links.',
          'Intrusion detection, content filtering, bioinformatics.',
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
  // Phase 24 (Track B): search & ranking.
  invertedindex: {
    title: 'Inverted Index',
    slides: [
      {
        title: 'From documents to a term → postings dictionary',
        body: 'Searching by scanning every document is O(documents × terms). An inverted index flips the mapping once, at build time: for each term, store the sorted list of documents containing it (the posting list). A lookup then jumps straight to the list. The demo corpus has 6 documents and 14 distinct terms — "tree" → [D1, D2, D5] is the biggest posting list, "shortest" → [D3] the smallest.',
        bullets: [
          'Index: term → sorted list of document ids (posting list).',
          'Build is one pass over the corpus; lookups are direct jumps.',
          'Demo: 6 docs, 14 terms; "tree" → [D1, D2, D5].',
        ],
        tryIt: { module: 'invertedindex', input: 'tree traversal' },
      },
      {
        title: 'Building: one step per document',
        body: 'Indexing is a single pass: for each document in input order, split it into terms and append the document id to each term\'s posting list. The trace shows this as 6 build steps — after D2, "binary" → [D1, D2] and "search" → [D1, D2]; after D5, "tree" has grown to [D1, D2, D5] and "traversal" to [D2, D5]. Posting lists stay sorted because documents are indexed in order.',
        bullets: [
          'One build step per document, in input order.',
          'Append the doc id to each of its terms\' lists.',
          'Lists stay sorted — docs are indexed in order.',
        ],
      },
      {
        title: 'AND queries: intersect the posting lists',
        body: 'A multi-term AND query looks up each term\'s posting list and intersects them. "tree traversal" looks up tree → [D1, D2, D5] and traversal → [D2, D5, D6]; the intersection is [D2, D5]. D1 drops out (it has no "traversal") and D6 drops out (no "tree"). Intersecting two sorted lists is a linear merge — no document is ever read.',
        bullets: [
          'AND = intersect the posting lists (sorted merge).',
          'Demo: [D1, D2, D5] ∩ [D2, D5, D6] = [D2, D5].',
          'No document is read during the query.',
        ],
      },
      {
        title: 'When AND returns nothing',
        body: '"binary graph" intersects [D1, D2] with [D3, D6] and gets the empty set — no document contains both terms. That is correct for AND, but it is also why real search engines rarely stop at AND: they fall back to OR, or to ranked retrieval (TF-IDF), so a query with no exact match still returns something useful instead of an empty page.',
        bullets: [
          'AND can return the empty set — correctly.',
          'Real engines fall back to OR or ranked retrieval.',
          'The next module (TF-IDF) is that ranked fallback.',
        ],
      },
      {
        title: 'What the index costs',
        body: 'The index stores one posting entry per term occurrence — the same size as the corpus itself, O(total terms). That is the trade: build time and memory in exchange for query time. Updates are the hard part — adding a document appends to a few lists (cheap), but deleting one means finding and removing its id from every list it appears in, which is why production indexes are built in segments and merged.',
        bullets: [
          'Space is O(total term occurrences) — the corpus size.',
          'Adds are cheap appends; deletes need list surgery.',
          'Production indexes use segments + merges.',
        ],
      },
    ],
  },
  tfidf: {
    title: 'TF-IDF Ranking',
    slides: [
      {
        title: 'From matching to ranking: tf × idf',
        body: 'An inverted index answers "which documents match"; TF-IDF answers "which match most". Each term contributes tf × idf: tf = count / doc length (how much of this document is the term) and idf = ln(N/df) (how rare the term is across the corpus). The demo query "binary tree" scores D1 0.597, D2 0.448, D5 0.173, and the rest 0.',
        bullets: [
          'tf = count / doc length; idf = ln(N/df).',
          'Score = sum over query terms of tf × idf.',
          'Demo: "binary tree" → D1 0.597, D2 0.448, D5 0.173.',
        ],
        tryIt: { module: 'tfidf', input: 'binary tree' },
      },
      {
        title: 'Term frequency: shorter docs win ties',
        body: 'D1 and D2 both contain "binary" and "tree" exactly once, yet D1 (0.597) outranks D2 (0.448). The difference is length: D1 has 3 terms, D2 has 4, so D1\'s tf is 1/3 on both terms against D2\'s 1/4. Length normalisation is the point of dividing by doc length — without it, long documents would win every query just by containing more words.',
        bullets: [
          'Same counts, different lengths → different tf.',
          'D1: 1/3 per term; D2: 1/4 per term.',
          'Dividing by length stops long docs winning by bulk.',
        ],
      },
      {
        title: 'Inverse document frequency: rare terms count more',
        body: '"binary" appears in 2 of 6 docs (idf ln 3 ≈ 1.099); "tree" in 3 of 6 (idf ln 2 ≈ 0.693). A match on "binary" is worth more because it is more discriminating — it narrows the field to 2 documents instead of 3. A term in every document would have idf ln 1 = 0 and contribute nothing at all, which is exactly right: it tells you nothing about which document to pick.',
        bullets: [
          '"binary": df 2, idf 1.099; "tree": df 3, idf 0.693.',
          'Rarer terms are more discriminating.',
          'A term in every doc has idf 0 — it contributes nothing.',
        ],
      },
      {
        title: 'Partial matches still score',
        body: 'D5 contains "tree" but not "binary", and still scores 0.173 (1/4 × ln 2). That is the ranked-retrieval advantage over AND: a document matching half the query is not discarded, it is just ranked lower. The second query "graph traversal" shows the same shape — D6 scores on both terms (0.448) and beats D3 (0.366), which matches only "graph".',
        bullets: [
          'D5 matches half the query: 0.173, not 0.',
          '"graph traversal": D6 0.448 (both terms) beats D3 0.366 (one).',
          'Ranking degrades gracefully where AND returns empty.',
        ],
      },
      {
        title: 'Ties and determinism',
        body: 'D2 and D5 tie at 0.173 for "graph traversal" — each has "traversal" once in 4 terms. The ranking breaks ties by document id, so D2 comes first. That determinism matters: the same query on the same corpus must produce the same ranking every time, or the trace (and the search results) would not be reproducible.',
        bullets: [
          'Ties break by document id — D2 before D5.',
          'Same query + same corpus = same ranking, always.',
          'Scores are shown to 3 decimals; the trace keeps millis.',
        ],
      },
    ],
  },
  pagerank: {
    title: 'PageRank',
    slides: [
      {
        title: 'Links are votes',
        body: 'PageRank treats every link as a vote: a page\'s rank is the sum of the ranks of the pages linking to it, split by how many out-links each voter has. In the demo graph, C receives links from A, B, D and E — the most in-links of any page — and ends first at 0.3745. F receives no links at all and sits last at 0.0291, the teleport floor.',
        bullets: [
          'A link is a vote; rank flows along links.',
          'C has 4 in-links → ranks first (0.3745).',
          'F has no in-links → last (0.0291).',
        ],
        tryIt: { module: 'pagerank', input: '0-1,0-2,1-2,2-0,3-2,4-3,4-2' },
      },
      {
        title: 'Power iteration: start uniform, repeat 10 times',
        body: 'Every page starts at 1/6. Each iteration recomputes every rank from the previous iteration\'s ranks: r = (1-d)/N + d × (link share + dangling/N), with damping d = 0.85 fixed. Iteration 1 jumps C to 0.4736 (four pages each hand it a sixth of their rank); by iteration 10 the values have settled to C 0.3745, A 0.3496, B 0.1761, D 0.0415, E 0.0291, F 0.0291.',
        bullets: [
          'Start uniform 1/6; 10 fixed iterations.',
          'Iter 1: C 0.4736. Iter 10: C 0.3745, A 0.3496.',
          'Each iteration recomputes all ranks from the last.',
        ],
        tryIt: { module: 'pagerank', input: '0-1,0-2,1-2,2-0,3-2,4-3,4-2' },
      },
      {
        title: 'Damping: the random surfer teleports',
        body: 'With probability 0.15 the surfer teleports to a random page instead of following a link. That 15% is what guarantees every page keeps at least (1-d)/N = 0.025 rank and that the iteration converges to a unique ranking even with cycles (A → C → A) and dangling pages (F). Without it, rank could pool in a cycle forever and never reach the rest of the graph.',
        bullets: [
          'd = 0.85; 15% teleport to a random page.',
          'Every page keeps at least 0.025 rank.',
          'Teleporting is what makes convergence unique.',
        ],
      },
      {
        title: 'Dangling pages: the teleport fix',
        body: 'F has no out-links, so its rank would drain out of the system — its mass goes nowhere. The fix redistributes a dangling page\'s rank equally to all pages each iteration (dangling/N added to every page\'s link share). In iteration 1, F\'s 0.1667 is spread as 0.0278 to each page, which is why E and F end at 0.0486 rather than the 0.025 floor.',
        bullets: [
          'Dangling = no out-links; rank would leak away.',
          'Fix: spread the dangling mass over all pages.',
          'Iter 1: F\'s 0.1667 becomes 0.0278 per page.',
        ],
      },
      {
        title: 'Oscillation before settling',
        body: 'C leads after iteration 1, but A leads after iterations 2 and 5 — the two pass the lead back and forth because C links only to A, so C\'s big first jump flows straight back to A in the next step. The lead changes shrink each round (the largest change falls from 0.307 to 0.004 by iteration 10) as the pair converges to C 0.3745, A 0.3496. Watching the ranking flip is the lesson: early iterations are not the answer.',
        bullets: [
          'A leads at iterations 2 and 5; C leads the rest.',
          'Largest change: 0.307 (iter 1) → 0.004 (iter 10).',
          'Early iterations are not the answer — let it settle.',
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
  yen: {
    title: "Yen's K-Shortest Paths",
    slides: [
      {
        title: 'One shortest path is not enough',
        body: 'A map never shows you one route — it shows three, and lets you pick. Yen’s algorithm finds the K shortest simple paths in order: the shortest first, then the next best, and so on. The demo graph is the same one contraction hierarchies used, K=3 gives 13 via 0 → 2 → 1 → 3 → 4 → 5, then 14 via 0 → 1 → 3 → 4 → 5, then 14 via 0 → 2 → 1 → 3 → 5. The two 14s tie on length, so the lexicographically smaller node sequence wins the earlier slot.',
        bullets: [
          'K paths in increasing length; ties break by the smallest node sequence.',
          'Demo: 13, then 14 via 0 → 1 → 3 → 4 → 5, then 14 via 0 → 2 → 1 → 3 → 5.',
          'Every path is simple — no node repeats.',
        ],
        tryIt: { module: 'yen', input: '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3' },
      },
      {
        title: 'Spur nodes and root paths',
        body: 'For each path found so far, Yen’s tries every node on it as a spur node. The root path — the prefix up to the spur node — is frozen: its nodes (except the spur node itself) are banned, and for every earlier path that shares the root, the edge leaving the spur node on that path is banned too. Then Dijkstra runs from the spur node to the target. Each successful spur run is a candidate: root path + spur path. Banning is what forces a genuinely different deviation instead of the same path again.',
        bullets: [
          'Root = the prefix up to the spur node; root nodes except the spur are banned.',
          'For each earlier path sharing the root, ban the edge out of the spur node on it.',
          'Spur Dijkstra + root path = one candidate for the pool.',
        ],
      },
      {
        title: 'The candidate pool carries losers',
        body: 'Candidates go into a pool B, and each round takes the minimum by (length, node sequence). A candidate that loses one round stays in the pool and can win the next — the demo’s third path (14 via 0 → 2 → 1 → 3 → 5) was generated in round 2, lost the tie-break to 14 via 0 → 1 → 3 → 4 → 5, and then won round 3 against the new candidates 18 and 15. Discarding losers would break the ordering: the K-th shortest path is often an old candidate, not a fresh one.',
        bullets: [
          'min(B) by (length, path) is the next path; losers stay in B.',
          'Demo: path 3 was generated in round 2 and chosen in round 3.',
          'The pool is why the algorithm never repeats a path.',
        ],
      },
      {
        title: 'When a spur finds nothing',
        body: 'Not every spur node yields a candidate. In round 2, spur node 1 has nowhere to go: its neighbours are 0 and 2 (both root nodes, banned) and 3, and edge 1–3 is banned because the first path uses it after the shared root. In round 3, spur node 0 has both its edges banned (0–2 from the first path, 0–1 from the second), and spur node 4 is boxed in the same way. A dead spur is skipped, not an error — the round continues with the next spur node.',
        bullets: [
          'Dead spur: every neighbour is banned or every exit edge is banned.',
          'Demo: spur 1 in round 2; spur 0 and spur 4 in round 3.',
          'The round continues — one dead spur does not end the search.',
        ],
      },
      {
        title: 'Cost: K × V Dijkstras',
        body: 'Each of the K−1 rounds tries up to V spur nodes and runs a Dijkstra from each, so Yen’s costs O(K·V·(E log V)). The demo runs 9 spur Dijkstras for K=3 and produces 22 trace steps. If the graph has fewer than K distinct simple paths, the candidate pool empties and the algorithm stops early with fewer than K paths. Real maps keep K small — three routes on screen — and precompute most of the work, which is why contraction hierarchies and Yen’s are usually combined rather than run raw.',
        bullets: [
          'O(K·V·(E log V)): up to V spur Dijkstras per path.',
          'Demo: 9 spur Dijkstras, 22 steps, 3 paths.',
          'Pool empty → stop early with fewer than K paths.',
        ],
      },
    ],
  },
  traffic: {
    title: 'Traffic-Aware Routing',
    slides: [
      {
        title: 'The same trip, a different road',
        body: 'Leave at 8:00 and the map sends you 0 → 1 → 2 → 4 → 5; leave at 10:00 and it sends you 0 → 1 → 2 → 3 → 4 → 5. Same start, same destination, same roads — the difference is traffic. The main roads slow down at rush hour and the 2–3 road jams, so the route that is shortest on the empty map stops being shortest. This module is about how a router prices that in: one Dijkstra per departure hour, on weights that depend on when you leave.',
        bullets: [
          '8:00 → 0 → 1 → 2 → 4 → 5, length 9 (the jammed 2–3 avoided).',
          '10:00 → 0 → 1 → 2 → 3 → 4 → 5, length 7 (the plain shortest path).',
          'Same graph, same start and target — only the hour changes.',
        ],
        tryIt: { module: 'traffic', input: '0-1:2,0-2:4,1-2:1,1-3:5,2-3:1,2-4:4,2-6:1,3-4:2,3-5:6,4-5:1,6-7:1' },
      },
      {
        title: 'The snapshot model',
        body: 'The router does not model traffic changing minute by minute. It takes a snapshot: each edge’s weight is fixed for the whole trip, looked up once from the departure hour — if 7 ≤ hour ≤ 9 the edge costs base × its rush factor, otherwise base × 1. With static weights Dijkstra is exact, so one run per departure hour is a correct shortest path for that snapshot. The approximation is that traffic is frozen at departure: on a three-hour drive the jam that forms at 8:30 is invisible to an 8:00 departure, which is why real routers use time-dependent weights with the FIFO property instead.',
        bullets: [
          'Weight = base × rush factor in 7:00–9:00, else base × 1.',
          'Static weights per run → Dijkstra stays exact.',
          'Breaks on long trips: traffic changes mid-trip.',
        ],
      },
      {
        title: 'Reading the effective weights',
        body: 'The edge labels show effective weights, not base weights — that is the only way the settled order makes sense. At 8:00, 0–1 reads 3 (base 2 × 1.5), 0–2 reads 6 (base 4 × 1.5), 1–3 reads 15 (base 5 × 3) and 2–3 reads 5 (base 1 × 5). The factor is shown next to the weight when it is not ×1. The road that looks cheapest on the base map, 2–3 at weight 1, is the jammed one — which is exactly why the 8:00 route avoids it.',
        bullets: [
          '0–1: 2 × 1.5 = 3; 0–2: 4 × 1.5 = 6; 1–3: 5 × 3 = 15; 2–3: 1 × 5 = 5.',
          'Edge labels show the effective weight; the factor shows when ≠ ×1.',
          'The cheapest-looking road (2–3, base 1) is the jammed one.',
        ],
      },
      {
        title: 'Why 2–3 is avoided at 8:00',
        body: 'Run the numbers. Through 2–3, the route costs 3 + 1 + 5 + 2 + 1 = 12; through 2–4 it costs 3 + 1 + 4 + 1 = 9. Dijkstra settles node 4 at 8 before node 3 at 9, so the target is reached via 4 first. At 10:00 the factors are all 1, node 3 settles at 4 and the plain shortest path wins. The visualizer runs the same trip at the other hour and shows both routes side by side, so the two runs can be compared directly.',
        bullets: [
          '8:00 via 2–3: 3 + 1 + 5 + 2 + 1 = 12; via 2–4: 3 + 1 + 4 + 1 = 9.',
          'Node 4 settles at 8, node 3 at 9 — the detour wins.',
          '10:00: factors all 1, node 3 settles at 4, plain path wins.',
        ],
      },
      {
        title: 'Rush hour vs off-peak, side by side',
        body: 'After a trace loads, the visualizer fetches the same trip at the other departure hour — rush compares against 10:00, off-peak against 8:00 — and shows both routes with their lengths: "8:00 rush: 9 via 0-1-2-4-5 · 10:00 off-peak: 7 via 0-1-2-3-4-5". Both routes are read off the traces (the final step’s path and the target’s arrival time), never parsed out of a message, and the line hides itself if the second fetch fails. It is the same compare pattern as the bidirectional Dijkstra visualizer’s "Dijkstra settled 8 · bidirectional settled 5".',
        bullets: [
          'Same trip, other hour: rush ↔ 10:00, off-peak ↔ 8:00.',
          'Both routes and lengths come from the traces, not message text.',
          'Demo: "8:00 rush: 9 via 0-1-2-4-5 · 10:00 off-peak: 7 via 0-1-2-3-4-5".',
        ],
      },
    ],
  },
  tsp: {
    title: 'TSP — Nearest Neighbour + 2-Opt',
    slides: [
      {
        title: 'Greedy first: nearest neighbour',
        body: 'A delivery driver starts at the depot and always drives to the closest unvisited stop. That is nearest neighbour: no lookahead, no planning, just the cheapest next leg. On the demo points it produces A → B → F → C → E → D at 312.6 — and it jumps across the map twice, because from B the closest stop is F in the middle (42.4), and from F the three-way tie at 42.4 (C, D, E) breaks alphabetically to C. Greedy is fast and wrong in exactly the way you would expect.',
        bullets: [
          'Start at the depot; always take the closest unvisited stop.',
          'Demo: A → B → F → C → E → D, length 312.6.',
          'Tie at F (C, D, E all 42.4) breaks alphabetically to C.',
        ],
        tryIt: { module: 'tsp', input: '10,50;20,20;20,80;80,20;80,80;50,50' },
      },
      {
        title: 'Why greedy jumps across the map',
        body: 'The greedy tour’s problem is the closing edge: D → A alone costs 76.2, more than any other single leg, because the tour ends at the far corner and has to come all the way home. Every greedy choice was locally cheapest — B from A (31.6, tied with C), F from B (42.4, beating C and D at 60) — and the total is 312.6 against an optimum of 268.1. That gap is the price of no lookahead, and it is what 2-opt exists to close.',
        bullets: [
          'Closing edge D → A costs 76.2 — the longest single leg.',
          'Greedy: 312.6. Optimum: 268.1. The gap is the price of no lookahead.',
          'Every step was locally cheapest; the total still is not.',
        ],
      },
      {
        title: '2-opt: reverse a segment',
        body: '2-opt improves a tour by reversing one segment of it. The first swap (i=2, j=5) reverses F–C–E–D into D–E–C–F, giving A → B → D → E → C → F. It cuts the two edges at the segment’s ends — (B, F) at 42.4 and (D, A) at 76.2 — and reconnects them crossed: (B, D) at 60 and (F, A) at 40. Removed length 118.6 against added length 100.0 is a saving of 18.6, taking the tour from 312.6 to 294.0. Reversal is what untangles a crossing: the old tour crossed itself, the new one does not.',
        bullets: [
          'Swap 1 (i=2, j=5): reverse F–C–E–D → D–E–C–F.',
          'Removes (B, F) + (D, A) = 118.6; adds (B, D) + (F, A) = 100.0.',
          '312.6 → 294.0: a saving of 18.6.',
        ],
      },
      {
        title: 'Swap 2 and the optimum',
        body: 'The second swap (i=4, j=5) reverses just the adjacent pair [C, F] into [F, C], giving A → B → D → E → F → C. It removes (E, C) at 60 and (F, A) at 40 and adds (E, F) at 42.4 and (C, A) at 31.6 — 100.0 out against 74.0 in, a saving of 26.0, taking the tour from 294.0 to 268.1. A full 2-opt pass after that finds no improving swap, so the tour is 2-optimal. And 268.1 is also the brute-force optimum over all 120 tours — 2-opt happened to reach it here, which is luck, not a guarantee.',
        bullets: [
          'Swap 2 (i=4, j=5): reverse [C, F] → [F, C]; 294.0 → 268.1.',
          'A full pass then finds nothing — the tour is 2-optimal.',
          '268.1 = the brute-force optimum over all 120 tours.',
        ],
      },
      {
        title: 'Cost and limits',
        body: 'One full 2-opt pass examines every (i, j) pair with 1 ≤ i < j ≤ n−1 — 15 pairs for the demo’s n=6 — and each reversal’s effect is a constant-time delta (two edges out, two in), so a pass is O(n²) and the loop repeats passes until one finds nothing. Nearest neighbour itself is O(n²). The visualizer caps the input at 12 points so the trace stays short and the canvas stays readable. Real delivery routing builds on this skeleton with time windows, vehicle capacity and live traffic — but the untangling idea is the same.',
        bullets: [
          'One pass: 15 pairs for n=6; each reversal is an O(1) delta.',
          'Nearest neighbour is O(n²); the loop repeats until a pass finds nothing.',
          'Visualizer caps at 12 points; real routing adds time windows and capacity.',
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
  quadtree: {
    title: 'Quadtree',
    slides: [
      {
        title: 'Tiles and quadrants',
        body: 'A quadtree divides a map into four quadrants — north-west, north-east, south-west, south-east — and keeps dividing any node that holds more than capacity points. The demo map is a fixed 100×100 plane with capacity 2: six points (A–F) build a tree two levels deep. The same structure indexes map tiles: each zoom level quarters every tile, so the tree maps a viewport to exactly the tiles it covers.',
        bullets: [
          'Split a leaf when it holds more than capacity points.',
          'Four children per split: NW, NE, SW, SE (y up = north).',
          'Demo: 6 points, capacity 2, two splits.',
        ],
        tryIt: { module: 'quadtree', input: '10,10;20,80;70,20;80,80;55,55;60,60' },
      },
      {
        title: 'The split rule',
        body: 'Inserting a point walks down to the leaf it belongs in. A and B fit in the root (2 points = capacity). C is the third point, so the root splits: NW=[B], NE=[], SW=[A], SE=[C]. D and E store in the north-east node, and F is its third point, so that node splits into NW=[], NE=[D], SW=[E,F], SE=[]. A point on a boundary goes east (x >= mx) or north (y >= my) — never duplicated, never lost.',
        bullets: [
          'C splits the root; F splits the north-east node.',
          'Boundary rule: x >= mx goes east, y >= my goes north.',
          'Empty quadrants are real nodes — the tree keeps them.',
        ],
      },
      {
        title: 'Region queries prune',
        body: 'A region query walks the tree and, at each node, tests whether the node’s bounds overlap the rectangle. A miss prunes the whole subtree — it cannot contain a matching point. The demo query (50,50)–(100,100) visits 9 nodes (6 visits, 3 prunes) and returns E, F and D, without ever looking at A, B or C. The work is proportional to the answer plus the nodes on the boundary, not to the size of the map.',
        bullets: [
          'Visit: bounds overlap the rectangle. Prune: they miss.',
          'Demo query: 9 node steps, 3 points found.',
          'Cost follows the answer size, not the map size.',
        ],
      },
      {
        title: 'Capacity is the trade-off',
        body: 'Capacity is the one knob. Too low and the tree is deep, with many nearly-empty nodes and a long walk down for every query. Too high and each leaf is a long linear scan — set it to 10,000 and the tree is one flat list, so the index stops helping at all. Capacity 2 in the demo makes the splits visible; a real map picks a capacity that balances tree depth against the per-leaf scan, usually in the tens to hundreds.',
        bullets: [
          'Too low: deep tree, many empty nodes.',
          'Too high: leaves become flat scans.',
          'Real maps use capacities in the tens to hundreds.',
        ],
      },
      {
        title: 'Quadtrees run the map',
        body: 'The visible map is the same idea at planetary scale: at each zoom level the world is pre-rendered into 256×256-pixel tiles, and a quadtree maps your viewport to the tiles it covers — zoom 0 is one tile, zoom 1 is four, each level quadruples the count. Panning or zooming fetches a small set of static images from a CDN. Tiles are the presentation layer; the places drawn on them are indexed into the same cells by the spatial index underneath.',
        bullets: [
          '256×256 tiles per zoom level; each level has 4× the tiles.',
          'A viewport lookup is a region query on the tile tree.',
          'Tiles are static; routing and search run underneath.',
        ],
      },
    ],
  },
  kdtree: {
    title: 'K-d Tree',
    slides: [
      {
        title: 'One nearest place',
        body: 'A k-d tree answers "what is the single nearest place?" by organising points into a search tree: sort by the current axis, take the lower median as the node, and recurse left and right, alternating the axis — x at depth 0, y at depth 1, x at depth 2, and so on. The demo builds from (2,3) (5,4) (9,6) (4,7) (8,1) (7,2): the root is (5,4), its left child (2,3) with right child (4,7), its right child (7,2) with left (8,1) and right (9,6).',
        bullets: [
          'Lower median on the current axis, axis alternates by depth.',
          'Sorting ties break by the other coordinate.',
          'Demo root: (5,4) on x.',
        ],
        tryIt: { module: 'kdtree', input: '2,3;5,4;9,6;4,7;8,1;7,2' },
      },
      {
        title: 'The demo tree',
        body: 'Reading the tree top-down: (5,4) splits on x — everything with x < 5 goes left, x >= 5 goes right. (2,3) splits on y — (4,7) is above y = 3, so it is the right child. (7,2) splits on y — (8,1) is below y = 2 (left child) and (9,6) is above (right child). Each node owns a rectangular region: the root owns the whole plane, and each child owns one half of its parent’s region, cut at the parent’s point along the parent’s axis.',
        bullets: [
          'Each node owns a region, cut by its parent’s split.',
          'Left is the low side of the axis, right is the high side.',
          'The tree is balanced by the median split.',
        ],
      },
      {
        title: 'Walk down, then unwind',
        body: 'A search first walks greedily down: at each node it goes to the side the query falls on, and measures the distance to the node’s point on the way. The demo query (9,2) visits (5,4) at 4.472, then (7,2) at 2.000, then (9,6) at 4.000 — the best so far is 2.000 when it reaches the leaf. The greedy descent matters because it finds a good best early, and a good best is what makes the pruning on the way back up work.',
        bullets: [
          'Greedy descent first: follow the query’s side at each node.',
          'Every visit can only improve the best distance.',
          'Demo descent: (5,4) → (7,2) → (9,6), best 2.000.',
        ],
      },
      {
        title: 'The prune test',
        body: 'On the way back up, each node asks: could the far side hold a closer point? It can only if the distance from the query to the splitting plane is less than the best distance so far. At (7,2) the plane is y = 2 and the query is on it, so the far side is searched — and (8,1) becomes the new best at 1.414. At the root the plane is x = 5, the query is 4 away, and 4 >= 1.414, so the entire left subtree — (2,3) and (4,7) — is pruned in a single test, never visited.',
        bullets: [
          'Prune when |q[axis] − point[axis]| >= best distance.',
          'Demo: (8,1) found on the unwind, left subtree pruned at the root.',
          'One comparison can cut a whole subtree.',
        ],
      },
      {
        title: 'When pruning fails',
        body: 'Average search is O(log n) when the data spreads out and the prune test fires. But the median split guarantees balance, not pruning: if the points are arranged so the plane test almost never fires — points on a circle around the query, all at nearly the best distance — the search visits nearly every node and degrades to O(n). That is why production nearest-neighbour systems (like the ones behind "nearest restaurant") use approximate methods or a different index when the data is adversarial.',
        bullets: [
          'Average O(log n), worst O(n) when pruning never fires.',
          'Balance is not pruning — they are different properties.',
          'Adversarial data pushes production systems to approximate search.',
        ],
      },
    ],
  },
  rtree: {
    title: 'R-Tree',
    slides: [
      {
        title: 'Boxes inside boxes',
        body: 'An R-tree indexes rectangles — the bounding boxes of roads, buildings, and places — by nesting them: each leaf holds up to M rectangles, and each internal node holds the minimum bounding rectangle (MBR) of its children. A query visits only the nodes whose MBR overlaps the rectangle. This is the index a real map database uses: PostGIS stores its spatial index as an R-tree, and "places in this area" is a walk down the MBRs.',
        bullets: [
          'Leaves hold rectangles; internal nodes hold MBRs of children.',
          'A query descends only into overlapping MBRs.',
          'PostGIS uses an R-tree for its spatial index.',
        ],
        tryIt: { module: 'rtree', input: '10,10,20,20;15,15,25,25;60,10,70,20;65,15,75,25;10,60,20,70;60,60,70,70' },
      },
      {
        title: 'The linear split',
        body: 'When a leaf overflows (M=4 in the demo), the linear split seeds the two new groups with the pair that is farthest apart: per dimension, separation is (max low − min high) / width, and the dimension with the max wins. In x that is (65 − 20) / 65 = 0.69 (R4 has the highest low-x, R1 the lowest high-x); in y it is 0.67. So x wins, R4 and R1 seed the groups, and the split gives [R4,R3] and [R1,R2,R5].',
        bullets: [
          'Seeds: the pair with the greatest normalized separation.',
          'Demo: 0.69 in x beats 0.67 in y; seeds R4 and R1.',
          'Groups: [R4,R3] and [R1,R2,R5].',
        ],
      },
      {
        title: 'Least enlargement',
        body: 'After seeding, each remaining rectangle goes to the group whose MBR needs the least enlargement to include it. Ties break by smaller area, then fewer entries, then the first group. And m = max(1, M//2) = 2 is the minimum fill: if giving an entry to the other group would leave this group below m, this group takes it — the force-fill rule. That keeps every node at least half full, so the tree stays shallow and balanced.',
        bullets: [
          'Least enlargement first; ties: area, then entries, then group 1.',
          'Force-fill protects the minimum fill m = 2.',
          'Minimum fill keeps the tree shallow: height O(log n).',
        ],
      },
      {
        title: 'Stale MBRs hide data',
        body: 'An internal node stores a copy of each child’s MBR, and that copy does not update itself. Inserting R6 (60,60,70,70) into the leaf (60,10,75,25) grows that leaf’s MBR to (60,10,75,70) — but the parent’s stored copy still says (60,10,75,25) until adjust-tree refreshes it. Before that fix, the query (55,55,80,80) tested the stale MBR, found no overlap, never descended, and returned [] — a silent wrong answer, not an error. The sim caught this exact bug.',
        bullets: [
          'Parent MBRs are copies — they go stale on insert.',
          'Adjust-tree refreshes every ancestor after each insert.',
          'A stale MBR hides data silently: the query returned [].',
        ],
      },
      {
        title: 'Queries prune whole subtrees',
        body: 'The demo query (12,12,30,30) visits 2 nodes: the root overlaps, so it descends; the child leaf (60,10,75,70) does not overlap, so its whole subtree is skipped in one comparison; the child leaf (10,10,25,70) does overlap, so it is visited and R1, R2 are collected. Two node visits instead of six rectangle checks — and the gap grows with the data, because each MBR test can prune an entire subtree at once.',
        bullets: [
          'Demo query: 2 node visits, 2 rectangles found.',
          'One MBR comparison can prune a whole subtree.',
          'The gap over a flat scan grows with the data size.',
        ],
      },
    ],
  },
  // Phase 24: computational geometry (Track A).
  convexhull: {
    title: 'Convex Hull',
    slides: [
      {
        title: 'Graham scan in one picture',
        body: 'The convex hull is the smallest convex polygon containing every point — stretch a rubber band around the points and it takes the hull’s shape. Graham scan finds it in three moves: pick the lowest point, sort the rest by polar angle around it, then walk the sorted points keeping only left turns. A right turn pops the last hull point, because a convex polygon never turns right. On the demo the hull has 6 points and two points get popped.',
        bullets: [
          'Lowest point first, then sort by polar angle.',
          'Walk the sorted points, keeping only left turns.',
          'A right turn pops the last hull point.',
        ],
        tryIt: { module: 'convexhull', input: '1,1;2,4;4,6;6,5;7,2;5,1;3,3;4,2' },
      },
      {
        title: 'Sorting by polar angle',
        body: 'The lowest point (1,1) — lowest y, then lowest x — is the anchor: every other point is seen from it at some angle, and sorting by that angle gives the order the scan walks. Points on the same ray tie by distance, nearer first, so a farther point on the same ray pops the nearer one later. The demo order is (1,1), (5,1), (7,2), (4,2), (6,5), (3,3), (4,6), (2,4).',
        bullets: [
          'Anchor: the lowest point, then lowest x.',
          'Sort key is (angle, distance).',
          'Ties by distance put the nearer collinear point first.',
        ],
      },
      {
        title: 'The turn test',
        body: 'The whole scan is one test: the cross product of the last two hull edges. For the last two hull points A, B and the new point P, cross(A, B, P) > 0 is a left turn (keep B), cross <= 0 is a right turn or collinear (pop B and test again). The <= matters: it also pops collinear points, so each hull edge runs from one extreme point to the next with no redundant vertex in the middle.',
        bullets: [
          'cross > 0: left turn, keep the point.',
          'cross <= 0: right turn or collinear, pop it.',
          'The test is O(1) — just integer arithmetic.',
        ],
      },
      {
        title: 'The demo’s two pops',
        body: 'When (6,5) arrives, the turn at (7,2) → (4,2) → (6,5) has cross product −9, a right turn, so (4,2) pops — it sits inside the hull, below the edge from (7,2) to (6,5). When (4,6) arrives, the turn at (6,5) → (3,3) → (4,6) has cross −7, so (3,3) pops too. Everything else is a left turn, so the hull ends as (1,1), (5,1), (7,2), (6,5), (4,6), (2,4), closed back to (1,1).',
        bullets: [
          '(4,2) pops on (6,5): cross −9.',
          '(3,3) pops on (4,6): cross −7.',
          'Final hull: 6 points, closed.',
        ],
      },
      {
        title: 'Cost and uses',
        body: 'Sorting dominates at O(n log n); the scan itself is linear, because each point is pushed once and popped at most once. The hull is the starting point for collision detection (two objects can only touch if their hulls do), for GIS boundaries around a set of places, and for shape simplification — the hull is the coarsest convex outline of a point set.',
        bullets: [
          'O(n log n) total; the scan is O(n).',
          'Collision detection starts from hulls.',
          'GIS and shape simplification use hulls as outlines.',
        ],
      },
    ],
  },
  closestpair: {
    title: 'Closest Pair',
    slides: [
      {
        title: 'Split, recurse, check the strip',
        body: 'The closest pair of points can be found without testing every pair: sort by x, split in half, recurse on each half, then check the strip around the split. A pair straddling the split that beats the best must lie within the best distance of the split line, and only a constant number of neighbours per point need checking — so the merge is linear and the whole thing is O(n log n). On the demo the answer is (7,2)–(8,1) at 1.414.',
        bullets: [
          'Split at the median x; recurse on both halves.',
          'Only the strip around the split can hide a better pair.',
          'The merge is linear — at most 7 neighbours per point.',
        ],
        tryIt: { module: 'closestpair', input: '2,3;5,4;9,6;4,7;8,1;7,2' },
      },
      {
        title: 'Sorting by x and the split',
        body: 'Sorted by x the demo points are (2,3), (4,7), (5,4), (7,2), (8,1), (9,6). The split falls between the two middle x values, 5 and 7, at x=6: the left half is (2,3), (4,7), (5,4) and the right half is (7,2), (8,1), (9,6). Each half has 3 points, so each base case is just 3 comparisons — the recursion bottoms out immediately on this demo.',
        bullets: [
          'Split at x=6, the midpoint of 5 and 7.',
          'Left: (2,3), (4,7), (5,4). Right: (7,2), (8,1), (9,6).',
          'Three points per half means 3 comparisons each.',
        ],
      },
      {
        title: 'Base cases',
        body: 'The left half compares (2,3)–(4,7) at 4.472, then (2,3)–(5,4) at 3.162, then (4,7)–(5,4) at 3.162 — a tie, and the first pair stays because the best only changes on a strictly smaller distance. The right half compares (7,2)–(8,1) at 1.414, then (7,2)–(9,6) at 4.472, then (8,1)–(9,6) at 5.099. The right best, 1.414, becomes the overall best going into the strip.',
        bullets: [
          'Left best 3.162 — the tie keeps the first pair.',
          'Right best 1.414 — (7,2) to (8,1).',
          'Best only changes on a strictly smaller distance.',
        ],
      },
      {
        title: 'The strip',
        body: 'The strip is |x − 6| < 1.414: any cross-split pair closer than 1.414 must have both points inside it, because the distance between two points is at least their x-distance. Only (5,4) and (7,2) qualify, and they are 2.828 apart — worse than the best. So the strip finds nothing, and the answer stays (7,2)–(8,1) at 1.414.',
        bullets: [
          'Strip: |x − 6| < 1.414.',
          'Only (5,4) and (7,2) are inside it.',
          'Their distance 2.828 loses to 1.414.',
        ],
      },
      {
        title: 'Why it is O(n log n)',
        body: 'The recurrence is T(n) = 2T(n/2) + O(n): two half-size recursions plus a linear strip merge. The merge is linear because strip points are compared with only the next few in y-order — a packing argument shows at most 7 neighbours can fit inside the best-distance box, so the work per point is constant. With the O(n log n) sort up front, the total is O(n log n), far better than the O(n²) brute force.',
        bullets: [
          'T(n) = 2T(n/2) + O(n).',
          'At most 7 neighbours per strip point.',
          'O(n log n) beats the O(n²) brute force.',
        ],
      },
    ],
  },
  linesweep: {
    title: 'Line Sweep',
    slides: [
      {
        title: 'Sweep a line, keep a status',
        body: 'Finding every segment intersection by testing all pairs is O(n²). A sweep line does better: move a vertical line left to right, keep the segments it crosses in y-order (the status), and test only neighbours in the status. Two segments that cross must become neighbours before they cross, so neighbour tests find every intersection — and each test is O(log n) status work. On the demo, 3 segments cross 3 times.',
        bullets: [
          'Sweep left to right; the status is the active segments in y-order.',
          'Only neighbours in the status are tested.',
          'A crossing pair must become adjacent first.',
        ],
        tryIt: { module: 'linesweep', input: '1,1,6,6;1,6,6,1;2,0,2,7' },
      },
      {
        title: 'Events in x order',
        body: 'The sweep is driven by events: a segment start, a segment end, and a crossing. Events sort by x, and events at the same x sort by y. At x=2 four events happen in y order — S3 starts at (2,0), S1×S3 crosses at (2,2), S2×S3 crosses at (2,5), S3 ends at (2,7) — and the order matters: the crossings are only found because S3 is already active when the sweep reaches them.',
        bullets: [
          'Events: starts, ends, crossings.',
          'Sort by x; same x sorts by y.',
          'At x=2: start, cross, cross, end.',
        ],
      },
      {
        title: 'The status',
        body: 'The status holds the active segments sorted by their y at the sweep x. After S1 starts it holds [S1]; after S2 starts, [S1, S2]; after S3 starts at x=2, [S1, S3, S2] in y-order. A start inserts the segment and tests its new neighbours; an end removes it and tests the two neighbours that become adjacent; a crossing swaps the pair and tests their new neighbours. That is the whole algorithm.',
        bullets: [
          'Active segments, in y-order at the sweep x.',
          'Start: insert and test new neighbours.',
          'End: remove and test the neighbours that meet.',
        ],
      },
      {
        title: 'The demo’s 3 crossings',
        body: 'S1×S3 cross at (2,2), S2×S3 at (2,5), and S1×S2 at (3.5,3.5). The vertical S3 is what makes the demo interesting: it spans y=0 to y=7 at x=2, so it meets both diagonals at the same sweep x, and its start and end are events of their own. After S3 ends at (2,7) only S1 and S2 stay active, and they cross at (3.5,3.5) before ending at x=6.',
        bullets: [
          'S1×S3 at (2,2); S2×S3 at (2,5); S1×S2 at (3.5,3.5).',
          'S3 is vertical, so it meets both diagonals at x=2.',
          'After S3 ends, S1 and S2 still cross.',
        ],
      },
      {
        title: 'Cost',
        body: 'With n segments and k intersections, the sweep is O((n + k) log n): sorting 2n endpoints is O(n log n), and each of the 2n endpoint events and k crossing events does O(log n) status work. When k is small the sweep is barely more than sorting — and it reports intersections in x order, which is exactly what map overlays, CAD tools, and collision detection want.',
        bullets: [
          'O((n + k) log n) total.',
          '2n endpoint events + k crossing events.',
          'Used in map overlays, CAD, and collision detection.',
        ],
      },
    ],
  },
  voronoi: {
    title: 'Voronoi Diagram',
    slides: [
      {
        title: 'One cell per site',
        body: 'A Voronoi diagram splits the plane into one cell per site: every point in a cell is nearer to that cell’s site than to any other. It is the answer to “which is my nearest hospital, warehouse, or cell tower?” for every point at once. Each cell is built by clipping the bounding box with the perpendicular bisector against every other site. On the demo the four cells tile the [0,0,10,10] box and their areas sum to 100.',
        bullets: [
          'Every point belongs to its nearest site’s cell.',
          'Each cell is the box clipped by n−1 bisectors.',
          'The four demo cells tile the box exactly.',
        ],
        tryIt: { module: 'voronoi', input: '2,2;8,2;5,8;5,5' },
      },
      {
        title: 'Bisectors',
        body: 'A cell boundary is where the nearest site changes — points on it are equally near to two sites. The set of points equidistant from two sites is exactly their perpendicular bisector: the line through the midpoint, perpendicular to the segment joining them. So every Voronoi edge is a piece of a bisector, and every vertex is where two bisectors cross.',
        bullets: [
          'Equidistant points form the perpendicular bisector.',
          'Every cell edge lies on a bisector.',
          'Vertices are where two bisectors meet.',
        ],
      },
      {
        title: 'Half-plane intersection',
        body: 'To build one cell, start with the whole box and clip it against each other site in turn: keep the half-plane on the site’s side of the bisector, cut the rest away. Each clip is a Sutherland–Hodgman pass over the polygon — O(vertices) — and with 4 sites × 3 others the demo trace has 12 clip steps. Clipping is the simplest Voronoi construction; production code uses Fortune’s sweep instead, at O(n log n).',
        bullets: [
          'Start from the box; clip by each bisector.',
          'Keep the half-plane containing the site.',
          '12 clips for 4 sites; Fortune’s sweep is O(n log n).',
        ],
      },
      {
        title: 'The demo’s cells',
        body: 'Cell A is (0,0), (5,0), (5,2), (0.5,6.5), (0,6.75); B is its mirror; C takes the top; and D, sitting in the middle at (5,5), gets the bounded triangle (0.5,6.5), (5,2), (9.5,6.5). The areas are 22.44, 22.44, 34.88 and 20.25 — summing to 100, the box area, which is the check that the clipping tiled the box with no gaps and no overlaps.',
        bullets: [
          'D is interior, so its cell is a bounded triangle.',
          'A and B mirror each other at x=5.',
          'Areas: 22.44, 22.44, 34.88, 20.25 — sum 100.',
        ],
      },
      {
        title: 'Uses',
        body: 'Voronoi diagrams answer nearest-site questions everywhere: the nearest hospital or fire station on a map, the coverage area of a cell tower, the delivery zone of a warehouse. They also drive mesh generation (Delaunay triangulation is the dual — connect sites whose cells share an edge), computer graphics, and the famous 1854 cholera map, where John Snow’s Voronoi cells around the water pumps pointed at the Broad Street pump.',
        bullets: [
          'Nearest-facility zones on a map.',
          'Delaunay triangulation is the dual graph.',
          'Mesh generation, graphics, epidemiology.',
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
  mapsscale: {
    title: 'Google Maps at Scale',
    slides: [
      {
        title: 'Tiles and quadtrees at planet scale',
        body: 'Zoom z has 4^z tiles, so zoom 15 alone is about 1.07 billion 256×256 images — nobody renders that live. The tile pipeline pre-renders every tile once, stores it on a CDN, and serves only the tiles in the user’s viewport. A quadtree maps a viewport to exactly those tiles, so panning or zooming is a handful of cacheable fetches, not a render. The cost is paid offline, in batch, and the hot path is a static file server — the cheapest scaling trick in the system.',
        bullets: [
          '4^z tiles per zoom level; zoom 15 is ~1 billion tiles.',
          'Pre-render once, serve from a CDN; the client fetches only its viewport.',
          'A quadtree maps the viewport to its tiles.',
        ],
      },
      {
        title: 'Sharding by geohash',
        body: 'The place index is sharded by geohash prefix (or S2 cell id), not by name or by city: places that are near each other share a long prefix, so they land on the same shard. A "near me" query routes to the shard owning the user’s cell, plus the neighbouring cells’ shards, and each shard answers from its local index. No shard ever sees a global scan, and adding capacity means splitting a hot prefix range, not rethinking the query. The same idea shards the road graph: a region’s junctions and edges live together.',
        bullets: [
          'Shard key is the geohash prefix: neighbours stay together.',
          'A "near me" query hits one shard (plus neighbours), never all of them.',
          'Hot regions scale by splitting a prefix range.',
        ],
      },
      {
        title: 'The ETA pipeline',
        body: 'An ETA is not distance divided by the speed limit. The pipeline merges two feeds per road segment: live speeds from phones on the road right now, and a historical profile for that segment and time of day. Those become time-dependent edge weights — a segment that takes 2 minutes at noon can take 9 at 5 pm — and the route search runs on that graph, so the ETA is the sum along the chosen route. As live conditions change, the search re-runs and the ETA, and sometimes the route, updates. Sparse segments fall back to history, so a quiet road still has an ETA.',
        bullets: [
          'Live probe speeds + historical profiles per segment and hour.',
          'Time-dependent edge weights: the same road costs different minutes at different hours.',
          'Re-run the search as conditions change; the ETA follows.',
        ],
      },
      {
        title: 'Place search and ranking',
        body: 'Place search is two systems, not one: retrieval, then ranking. Retrieval is the spatial index — the user’s geohash cell and its 8 neighbours — which returns candidates in milliseconds. Ranking scores each candidate on distance, textual relevance to the query, and popularity from ratings, visits, and hours. The closest café is not always first: a better-rated one a minute further away usually wins, because the blend models what the user would actually pick. The index makes the query fast; the ranker makes the answer useful.',
        bullets: [
          'Retrieval: the spatial index over the user’s cell + 8 neighbours.',
          'Ranking: distance × relevance × popularity.',
          'Fast retrieval is useless without a ranker that models choice.',
        ],
      },
      {
        title: 'Live traffic ingestion',
        body: 'Live traffic starts as anonymized probe data: phones running Maps report speed samples as they move, and the ingestion pipeline aggregates them into a current speed per road segment, second by second, across the whole planet. That stream is merged with the historical profile, fed into the ETA pipeline and the route search, and also rendered as the green-yellow-red overlay on the tiles. The pipeline is append-only and idempotent — a late or duplicate probe is just another sample — and the serving layer reads snapshots, so a slow ingest never blocks a route query.',
        bullets: [
          'Probe data from phones, aggregated per segment in real time.',
          'Merged with history, then fed to routing, ETAs, and the traffic overlay.',
          'Append-only ingestion; serving reads snapshots, never the live stream.',
        ],
      },
    ],
  },

  // Burrows–Wheeler Transform (Phase 28) — module key 'bwt';
  // demo 'banana' → BWT "annb$aa"; 7 rotations, sorted order
  // [6,5,3,1,0,4,2].
  bwt: {
    title: 'Burrows–Wheeler Transform',
    slides: [
      {
        title: 'The problem',
        body: 'Compression works best when equal characters sit together — a run of the same letter compresses to almost nothing. The Burrows–Wheeler Transform rearranges a string so that characters with similar contexts group together, without losing any information: the transform is fully reversible. bzip2 is BWT plus move-to-front plus Huffman coding.',
        bullets: [
          'Rearrange so similar contexts group together.',
          'Fully reversible — no information is lost.',
          'The core of bzip2.',
        ],
        tryIt: { module: 'bwt', input: 'banana' },
      },
      {
        title: 'Rotations and the sentinel',
        body: 'Append a sentinel $ that sorts before every letter, then list every rotation of the word — one per starting position. For "banana" that is 7 rotations: "banana$", "anana$b", "nana$ba", "ana$ban", "na$bana", "a$banan", "$banana". The sentinel marks the end of the string, which is what makes the transform reversible.',
        bullets: [
          'One rotation per starting position.',
          'The sentinel $ sorts before \'a\'.',
          'Demo: "banana" → 7 rotations of "banana$".',
        ],
        tryIt: { module: 'bwt', input: 'banana' },
      },
      {
        title: 'Sort the rotations',
        body: 'Sort the rotations alphabetically. The sentinel leads, so "$banana" is first; then "a$banan", "ana$ban", "anana$b", "banana$", "na$bana", "nana$ba" — start indices [6, 5, 3, 1, 0, 4, 2]. Sorting is the whole cost: O(n log n) for n rotations.',
        bullets: [
          'Alphabetical order of the full rotations.',
          'Demo order: [6, 5, 3, 1, 0, 4, 2].',
          'Sorting dominates: O(n log n).',
        ],
        tryIt: { module: 'bwt', input: 'banana' },
      },
      {
        title: 'Read the last column',
        body: 'The BWT is the last character of each sorted rotation. For "banana" that is "annb$aa": a from "$banana", n from "a$banan", n from "ana$ban", b from "anana$b", $ from "banana$", a from "na$bana", a from "nana$ba". Characters that followed the same context in the original now sit together.',
        bullets: [
          'BWT = the last column of the sorted table.',
          'Demo: "banana" → "annb$aa".',
          'Similar contexts group together.',
        ],
        tryIt: { module: 'bwt', input: 'banana' },
      },
      {
        title: 'Why it compresses, and reversing it',
        body: 'The BWT groups repeats, so run-length or move-to-front coding shrinks it dramatically — that is why bzip2 beats plain Huffman on text. Reversing it is the clever part: the first column is just the sorted BWT, and the LF-mapping (last column → first column) walks the original string back, starting from the row ending in $.',
        bullets: [
          'Grouped repeats compress far better than the original.',
          'Reversible via the LF-mapping.',
          'Used in bzip2 and in DNA aligners (the FM-index).',
        ],
      },
    ],
  },

  // LZ77 Compression (Phase 28) — module key 'lz77';
  // demo 'abracadabra' → 6 tokens; last token (7,4,END).
  lz77: {
    title: 'LZ77 Compression',
    slides: [
      {
        title: 'The problem',
        body: 'Text repeats itself — "abracadabra" contains "abra" twice. LZ77 compresses by replacing each repeat with a pointer back to where it already occurred: (offset, length, next character). The decoder just copies from the text it has already written, so it needs no dictionary at all.',
        bullets: [
          'Replace a repeat with a pointer back to it.',
          'No dictionary to store or send.',
          'The core of DEFLATE (gzip, zip, PNG).',
        ],
        tryIt: { module: 'lz77', input: 'abracadabra' },
      },
      {
        title: 'The token format',
        body: 'Each token is (offset, length, next): offset says how far back to look, length says how many characters to copy, next is the literal character that follows the copy. A brand-new character has nothing to copy, so it is (0, 0, c). If the input ends inside a copy, the last token ends with END instead of a literal.',
        bullets: [
          '(offset, length, next) — copy, then one literal.',
          '(0, 0, c) for a character seen for the first time.',
          'END when the input ends inside a copy.',
        ],
        tryIt: { module: 'lz77', input: 'abracadabra' },
      },
      {
        title: 'The demo, token by token',
        body: '"abracadabra" becomes 6 tokens. The first three characters are new: (0,0,\'a\'), (0,0,\'b\'), (0,0,\'r\'). At position 3 the \'a\' repeats from 3 back, then \'c\': (3,1,\'c\'). At position 5 the \'a\' repeats from 2 back, then \'d\': (2,1,\'d\'). At position 7 the whole "abra" repeats from 7 back and the input ends: (7,4,END).',
        bullets: [
          '6 tokens for 11 characters.',
          'Token 4 copies \'a\' from 3 back, then \'c\'.',
          'Token 6 copies "abra" from 7 back, then END.',
        ],
        tryIt: { module: 'lz77', input: 'abracadabra' },
      },
      {
        title: 'Longest match, smallest offset',
        body: 'At each position the encoder takes the longest match in the text so far — a longer copy saves more than a shorter one. When several offsets give the same longest match, the smallest offset wins: at position 5 both offset 2 and offset 5 copy the same \'a\', so the token is (2,1,\'d\'). Overlap is allowed: a match may run into the text being copied, which is how "aaaaa" compresses to almost nothing.',
        bullets: [
          'Longest match wins at each position.',
          'Ties go to the smallest offset.',
          'Overlap allowed — matches may copy themselves.',
        ],
        tryIt: { module: 'lz77', input: 'abracadabra' },
      },
      {
        title: 'Complexity & uses',
        body: 'A naive search is O(n²) in the worst case — every position scans the whole window — while a hash table of recent substrings makes it near-linear in practice. Decoding is O(n): one pass, copying as it goes. LZ77 plus Huffman coding is DEFLATE, which powers gzip, zip files, and PNG images.',
        bullets: [
          'Naive O(n²); hashed windows are near-linear.',
          'Decoding is a single O(n) pass.',
          'DEFLATE = LZ77 + Huffman (gzip, zip, PNG).',
        ],
      },
    ],
  },

  // Bitap (Shift-Or) (Phase 28) — module key 'bitap';
  // demo pattern 'abc' in text 'xabcy': masks a=110, b=101,
  // c=011; match at [1,3], ends at index 3 (S = 011).
  bitap: {
    title: 'Bitap (Shift-Or)',
    slides: [
      {
        title: 'The problem',
        body: 'Finding a short pattern in a long text is usually done one character at a time (KMP, Boyer-Moore). Bitap does it bit-parallel: the whole pattern state fits in one machine word, so each text character costs a single shift and a single OR. It is the algorithm behind agrep and the fuzzy matching in many editors.',
        bullets: [
          'Bit-parallel matching: one word holds the whole state.',
          'One shift + one OR per text character.',
          'Used in agrep and editor fuzzy search.',
        ],
        tryIt: { module: 'bitap', input: 'xabcy,abc' },
      },
      {
        title: 'The masks',
        body: 'Build one mask per pattern character: bit i is 0 where the character matches pattern position i, with the least-significant bit as position 0. For "abc": \'a\' matches position 0, so 110; \'b\' matches position 1, so 101; \'c\' matches position 2, so 011. Any other letter matches nothing, so its mask is all 1s (111).',
        bullets: [
          'Bit i = 0 where the character matches position i.',
          'Demo: a=110, b=101, c=011, other=111.',
          'm bits per mask, m = pattern length.',
        ],
        tryIt: { module: 'bitap', input: 'xabcy,abc' },
      },
      {
        title: 'The scan',
        body: 'S starts at all 1s. For each text character, shift S left by one and OR the character\'s mask. In the demo: \'x\' keeps S = 111, \'a\' gives 110, \'b\' gives 101, \'c\' gives 011, \'y\' gives 111. The shift moves the running match along; the mask kills the bit for every position the character does not match.',
        bullets: [
          'S = (S << 1) | mask[c] at each character.',
          'Demo S: 111, 110, 101, 011, 111.',
          'A 1 bit means "this prefix does not match here".',
        ],
        tryIt: { module: 'bitap', input: 'xabcy,abc' },
      },
      {
        title: 'Spotting the match',
        body: 'A match ends at index i exactly when the top bit of S — bit m−1 — is 0. In the demo only index 3 has S = 011, so "abc" ends at index 3 and starts at 3 − 3 + 1 = 1: the match is [1,3]. At every other index the top bit is 1, so no match ends there.',
        bullets: [
          'Top bit 0 ⟺ a match ends at this index.',
          'Demo: only index 3 matches, S = 011.',
          'Match start = i − m + 1.',
        ],
        tryIt: { module: 'bitap', input: 'xabcy,abc' },
      },
      {
        title: 'Complexity & uses',
        body: 'When the pattern fits in one machine word the scan is O(n) time and O(m) space — the whole state is a single integer. Longer patterns need ⌈m/w⌉ words per character, so the cost is O(n·⌈m/w⌉). The same bit-parallel idea extends to approximate matching: allow k errors by keeping k+1 state words (Myers\' algorithm), which is how agrep does fuzzy search.',
        bullets: [
          'O(n) time when the pattern fits in one word.',
          'O(m) space for the masks.',
          'Extends to approximate matching (Myers) with k+1 words.',
        ],
      },
    ],
  },

  // Rotate Matrix (Phase 28) — module key 'rotatematrix';
  // demo 4×4 → [[13,9,5,1],[14,10,6,2],[15,11,7,3],
  // [16,12,8,4]] in 4 cycles.
  rotatematrix: {
    title: 'Rotate Matrix',
    slides: [
      {
        title: 'The problem',
        body: 'Rotate a square matrix 90° clockwise in place — no second matrix allowed. A naive copy is easy, but in-place rotation is the interview classic: the trick is that each cell moves to exactly one new home, and the homes form small cycles of four.',
        bullets: [
          '90° clockwise, in place.',
          'Each cell moves to exactly one new home.',
          'The homes form cycles of four.',
        ],
        tryIt: { module: 'rotatematrix', input: '1,2,3,4;5,6,7,8;9,10,11,12;13,14,15,16' },
      },
      {
        title: 'One 4-cycle',
        body: 'Take the four corners: (0,0) → (0,3) → (3,3) → (3,0) → (0,0). Rotating the cycle means each cell takes the previous cell\'s value: (0,0) gets 13 from (3,0), (0,3) gets 1 from (0,0), (3,3) gets 4 from (0,3), (3,0) gets 16 from (3,3). One temporary variable holds the first value while the other three move.',
        bullets: [
          'A cycle is top → right → bottom → left → top.',
          'Each cell takes the previous cell\'s value.',
          'One temporary variable per cycle.',
        ],
        tryIt: { module: 'rotatematrix', input: '1,2,3,4;5,6,7,8;9,10,11,12;13,14,15,16' },
      },
      {
        title: 'Layer by layer',
        body: 'Work inward layer by layer: the outer layer of a 4×4 has 3 cycles, the inner layer 1 — 4 cycles in total, one per group of four cells. Each layer is a ring; peeling it off leaves a smaller square to rotate the same way. A 3×3 has one layer of 2 cycles plus a centre cell that never moves.',
        bullets: [
          'Outer layers first, then inner.',
          'Demo: 3 outer cycles + 1 inner = 4 cycles.',
          'The centre of an odd matrix never moves.',
        ],
        tryIt: { module: 'rotatematrix', input: '1,2,3,4;5,6,7,8;9,10,11,12;13,14,15,16' },
      },
      {
        title: 'The result',
        body: 'After the 4 cycles the 4×4 demo reads [[13,9,5,1],[14,10,6,2],[15,11,7,3],[16,12,8,4]]. Check a corner: the old (3,0) = 13 is now at (0,0), and the old (0,0) = 1 is now at (0,3) — exactly what a 90° clockwise turn does to the picture.',
        bullets: [
          'Demo result: [[13,9,5,1],[14,10,6,2],[15,11,7,3],[16,12,8,4]].',
          '13 moves from (3,0) to (0,0).',
          '1 moves from (0,0) to (0,3).',
        ],
        tryIt: { module: 'rotatematrix', input: '1,2,3,4;5,6,7,8;9,10,11,12;13,14,15,16' },
      },
      {
        title: 'Complexity & the transpose trick',
        body: 'Every cell moves once, so the time is O(n²) and the extra space is O(1) — one temporary variable. The same rotation can also be done as transpose-then-reverse-each-row: transposing swaps (r,c) with (c,r), and reversing each row finishes the 90° turn. The cycle version is one pass; the transpose version is two passes but easier to remember.',
        bullets: [
          'O(n²) time, O(1) extra space.',
          'Alternative: transpose, then reverse each row.',
          '90° counter-clockwise is transpose, then reverse each column.',
        ],
      },
    ],
  },

  // Spiral Order (Phase 28) — module key 'spiralorder';
  // demo 3×4 → [1,2,3,4,8,12,11,10,9,5,6,7] in 5 boundaries.
  spiralorder: {
    title: 'Spiral Order',
    slides: [
      {
        title: 'The problem',
        body: 'Read a matrix in spiral order: start at the top-left, walk right along the top, down the right side, left along the bottom, up the left side — then do the same for the smaller matrix left inside. It is a boundary walk, not a search: every cell is visited exactly once, in a fixed order.',
        bullets: [
          'Walk the outside in, one layer at a time.',
          'Every cell visited exactly once.',
          'A boundary walk, not a search.',
        ],
        tryIt: { module: 'spiralorder', input: '1,2,3,4;5,6,7,8;9,10,11,12' },
      },
      {
        title: 'Four edges',
        body: 'Keep four edges — top, bottom, left, right — and walk them in order: top row left-to-right, right column top-to-bottom, bottom row right-to-left, left column bottom-to-top. After each edge, move it one step inward. The edges are the whole state; there is no visited set.',
        bullets: [
          'Four edges: top, bottom, left, right.',
          'Walk top, right, bottom, left — then shrink.',
          'No visited set needed.',
        ],
        tryIt: { module: 'spiralorder', input: '1,2,3,4;5,6,7,8;9,10,11,12' },
      },
      {
        title: 'The demo, boundary by boundary',
        body: 'The 3×4 demo walks 5 boundaries. Top row: 1,2,3,4. Right column: 8,12. Bottom row right-to-left: 11,10,9. Left column bottom-to-top: 5. The inner matrix is now a single row, 6,7 — the final top boundary. The full order is [1,2,3,4,8,12,11,10,9,5,6,7].',
        bullets: [
          'Top: 1,2,3,4. Right: 8,12. Bottom: 11,10,9.',
          'Left: 5. Inner top: 6,7.',
          'Full order: [1,2,3,4,8,12,11,10,9,5,6,7].',
        ],
        tryIt: { module: 'spiralorder', input: '1,2,3,4;5,6,7,8;9,10,11,12' },
      },
      {
        title: 'When to stop',
        body: 'Stop when the edges cross: top passes bottom, or left passes right. The crossing test matters for single-row and single-column remainders — without it the last row would be walked twice (once as the top, once as the bottom). The demo\'s last boundary is a lone top row, and the loop ends as soon as top moves past bottom.',
        bullets: [
          'Stop when top > bottom or left > right.',
          'Guards the single-row / single-column remainder.',
          'Without it the last row is walked twice.',
        ],
        tryIt: { module: 'spiralorder', input: '1,2,3,4;5,6,7,8;9,10,11,12' },
      },
      {
        title: 'Complexity & uses',
        body: 'O(m·n) time — every cell is visited once — and O(1) extra space besides the output list. The same boundary walk generates a spiral matrix from a list (fill the edges instead of reading them), and it shows up in image processing (spiral scans) and in matrix interview questions of every flavour.',
        bullets: [
          'O(m·n) time, O(1) extra space.',
          'Reversed, it fills a matrix in spiral order.',
          'Same idea, transposed: walk columns first for a vertical spiral.',
        ],
      },
    ],
  },

  // Matrix Multiplication (Phase 28) — module key 'matrixmult';
  // demo A(2×3) × B(3×2) = [[22,28],[49,64]].
  matrixmult: {
    title: 'Matrix Multiplication',
    slides: [
      {
        title: 'The problem',
        body: 'Multiply A (2×3) by B (3×2) to get C (2×2). Each cell C[i][j] is the dot product of row i of A and column j of B: multiply the matching pairs and add them. The inner dimensions must agree — A\'s columns (3) must equal B\'s rows (3) — and C takes A\'s rows and B\'s columns.',
        bullets: [
          'C[i][j] = dot product of row i of A and column j of B.',
          'A columns must equal B rows.',
          'C is A rows × B columns.',
        ],
        tryIt: { module: 'matrixmult', input: '1,2,3;4,5,6|1,2;3,4;5,6' },
      },
      {
        title: 'One cell, worked out',
        body: 'C[0][0] pairs row 0 of A, [1,2,3], with column 0 of B, [1,3,5]: 1×1 + 2×3 + 3×5 = 1 + 6 + 15 = 22. Each product is one A cell times the B cell in the same shared position, and the sum is the answer for that cell.',
        bullets: [
          'C[0][0] = 1×1 + 2×3 + 3×5 = 22.',
          'One product per shared dimension.',
          'The sum is the cell.',
        ],
        tryIt: { module: 'matrixmult', input: '1,2,3;4,5,6|1,2;3,4;5,6' },
      },
      {
        title: 'The full product',
        body: 'Four cells, three products each: C[0][0] = 1+6+15 = 22, C[0][1] = 2+8+18 = 28, C[1][0] = 4+15+30 = 49, C[1][1] = 8+20+36 = 64. So C = [[22,28],[49,64]] — 12 scalar multiplications in total.',
        bullets: [
          'C[0][1] = 2+8+18 = 28; C[1][0] = 4+15+30 = 49.',
          'C[1][1] = 8+20+36 = 64.',
          'C = [[22,28],[49,64]]; 12 multiplications total.',
        ],
        tryIt: { module: 'matrixmult', input: '1,2,3;4,5,6|1,2;3,4;5,6' },
      },
      {
        title: 'Why the shapes must agree',
        body: 'The dot product pairs the k-th element of A\'s row with the k-th element of B\'s column, so the row and the column must be the same length — that is the A-columns-equals-B-rows rule. A 2×3 times a 3×2 works; a 2×3 times a 2×3 does not. The result keeps A\'s row count and B\'s column count.',
        bullets: [
          'Row and column must be the same length.',
          '2×3 × 3×2 works; 2×3 × 2×3 does not.',
          'Result: A rows × B columns.',
        ],
        tryIt: { module: 'matrixmult', input: '1,2,3;4,5,6|1,2;3,4;5,6' },
      },
      {
        title: 'Complexity & faster ways',
        body: 'The naive triple loop is O(n³) for n×n matrices — n² cells, n products each. Strassen\'s algorithm trades 8 multiplications for 7 (plus additions) per block and reaches O(n^2.81); the current best is near O(n^2.37). In practice, cache-friendly blocking matters more than the exponent, which is why BLAS libraries are so fast.',
        bullets: [
          'Naive: O(n³) time, O(n²) space.',
          'Strassen: O(n^2.81); best known near O(n^2.37).',
          'In practice, cache blocking (BLAS) wins.',
        ],
      },
    ],
  },

  // Search a 2D Matrix (Phase 29) — module key 'search2d';
  // demo 3×4, target 3 found at (0,1) in 4 probes.
  search2d: {
    title: 'Search a 2D Matrix',
    slides: [
      {
        title: 'The problem',
        body: 'Search for a target in an m×n matrix where each row is sorted ascending and each row starts after the previous row ends. A plain scan is O(m·n), but the ordering is stronger than it looks: the whole matrix is sorted, not just the rows.',
        bullets: [
          'Each row sorted ascending.',
          'Each row starts after the previous row ends.',
          'The whole matrix is sorted — not just the rows.',
        ],
        tryIt: { module: 'search2d', input: '1,3,5,7;10,11,16,20;23,30,34,60|3' },
      },
      {
        title: 'One flat list',
        body: 'Flatten the matrix row by row: [1,3,5,7,10,11,16,20,23,30,34,60]. That list is sorted, so binary search applies directly. A flat index mid maps back to (mid/C, mid%C) — divide by the column count for the row, modulo for the column.',
        bullets: [
          'Flatten row-major: one sorted list of m·n values.',
          'mid maps to (mid/C, mid%C).',
          'No extra array needed — the mapping is arithmetic.',
        ],
        tryIt: { module: 'search2d', input: '1,3,5,7;10,11,16,20;23,30,34,60|3' },
      },
      {
        title: 'The demo, probe by probe',
        body: 'Target 3, range [0,11]: mid 5 is 11, too big, so hi becomes 4. Range [0,4]: mid 2 is 5, too big, hi becomes 1. Range [0,1]: mid 0 is 1, too small, lo becomes 1. Range [1,1]: mid 1 is 3 — found at (0,1). Four probes for 12 cells.',
        bullets: [
          'Probe 1: mid 5 = 11 > 3, hi = 4.',
          'Probe 2: mid 2 = 5 > 3, hi = 1.',
          'Probe 3: mid 0 = 1 < 3, lo = 1. Probe 4: mid 1 = 3, found.',
        ],
        tryIt: { module: 'search2d', input: '1,3,5,7;10,11,16,20;23,30,34,60|3' },
      },
      {
        title: 'Why the invariant matters',
        body: 'Flattening only gives a sorted list when each row starts after the previous row ends. If row 2 started at 4 while row 1 ended at 20, the flattened list would jump backwards and binary search would miss targets. The visualizer rejects such matrices before sending them — the sorted invariant is a precondition, not a detail.',
        bullets: [
          'Row i’s first element must exceed row i−1’s last.',
          'Without it, the flattened list is not sorted.',
          'The validator rejects unsorted input up front.',
        ],
        tryIt: { module: 'search2d', input: '1,3,5,7;10,11,16,20;23,30,34,60|3' },
      },
      {
        title: 'Complexity & the 2D alternative',
        body: 'Binary search over m·n cells costs O(log(m·n)) time and O(1) space. The classic alternative starts at the top-right corner and walks down or left — each step discards a row or a column — in O(m+n) time; it needs only row-and-column ordering, not the full flattened invariant, so it works on more matrices.',
        bullets: [
          'O(log(m·n)) time, O(1) space.',
          'Alternative: top-right walk, O(m+n), weaker precondition.',
          'The top-right walk cannot binary-search a row.',
        ],
      },
    ],
  },

  // Set Matrix Zeroes (Phase 29) — module key 'setzeroes';
  // demo 3×3, zero at (1,1) -> [[1,0,1],[0,0,0],[1,0,1]].
  setzeroes: {
    title: 'Set Matrix Zeroes',
    slides: [
      {
        title: 'The problem',
        body: 'Given a matrix, set the entire row and column of every zero cell to zero — in place. The demo has one zero, at (1,1), so row 1 and column 1 become zeroes and the answer is [[1,0,1],[0,0,0],[1,0,1]]. The catch is doing it without extra storage.',
        bullets: [
          'Every zero cell zeroes its whole row and column.',
          'In place — no second matrix.',
          'Demo: zero at (1,1) → [[1,0,1],[0,0,0],[1,0,1]].',
        ],
        tryIt: { module: 'setzeroes', input: '1,1,1;1,0,1;1,1,1' },
      },
      {
        title: 'The naive way',
        body: 'The straightforward fix keeps two sets — which rows hold a zero, which columns do — then zeroes them. That is O(m+n) extra space. The sets are the right idea; the trick is finding somewhere they already exist inside the matrix itself.',
        bullets: [
          'Two sets: zero rows, zero columns.',
          'O(m+n) extra space — correct but not optimal.',
          'The sets already exist inside the matrix.',
        ],
        tryIt: { module: 'setzeroes', input: '1,1,1;1,0,1;1,1,1' },
      },
      {
        title: 'Markers in the first row and column',
        body: 'The first row records which columns hold a zero, the first column records which rows do. The demo zero at (1,1) writes two markers: (0,1) = 0 for column 1 and (1,0) = 0 for row 1. The mark step is a write, not a highlight — the matrix changes to [1,0,1, 0,0,1, 1,1,1] before anything is zeroed.',
        bullets: [
          'First row = column markers; first column = row markers.',
          'Zero at (1,1) writes (0,1) and (1,0).',
          'The mark step writes — the values change.',
        ],
        tryIt: { module: 'setzeroes', input: '1,1,1;1,0,1;1,1,1' },
      },
      {
        title: 'Zero the rows, then the columns',
        body: 'Walk the markers: row 1 is marked, so every cell in row 1 becomes 0 — [1,0,1, 0,0,0, 1,1,1]. Then column 1 is marked, so every cell in column 1 becomes 0 — [1,0,1, 0,0,0, 1,0,1]. Rows first, then columns, in ascending order; the order between them does not matter because a cell zeroed twice is still zero.',
        bullets: [
          'Zero marked rows first, then marked columns.',
          'Row 1 → [1,0,1, 0,0,0, 1,1,1].',
          'Column 1 → [1,0,1, 0,0,0, 1,0,1].',
        ],
        tryIt: { module: 'setzeroes', input: '1,1,1;1,0,1;1,1,1' },
      },
      {
        title: 'Complexity & the edge case',
        body: 'O(m·n) time — the scan plus two zeroing passes — and O(1) extra space. The edge case is a zero in the first row or first column itself: the markers live there, so two boolean flags (firstRowHasZero, firstColHasZero) remember whether the first row and column need zeroing at the end, after the markers have been read.',
        bullets: [
          'O(m·n) time, O(1) extra space.',
          'Zeroes in row 0 / column 0 need two flags.',
          'Zero the first row/column last, from the flags.',
        ],
      },
    ],
  },

  // Word Search (Phase 29) — module key 'wordsearch'; demo
  // board A,B,C,E;S,F,C,S;A,D,E,E, word "ABCCED" found along
  // (0,0),(0,1),(0,2),(1,2),(2,2),(2,1), 3 dead ends.
  wordsearch: {
    title: 'Word Search',
    slides: [
      {
        title: 'The problem',
        body: 'Given a board of letters and a word, decide whether the word can be traced on the board: adjacent cells (up, down, left, right — never diagonal), each cell used at most once. The demo asks for "ABCCED" on a 3×4 board — and it is there, though not along the obvious top row.',
        bullets: [
          'Adjacent cells only, never diagonal.',
          'Each cell used at most once.',
          'Demo: "ABCCED" on A,B,C,E;S,F,C,S;A,D,E,E.',
        ],
        tryIt: { module: 'wordsearch', input: 'A,B,C,E;S,F,C,S;A,D,E,E|ABCCED' },
      },
      {
        title: 'DFS from the first letter',
        body: 'Start a depth-first search at every cell matching the first letter — the demo starts at (0,0), the only A in the top row that can lead anywhere. From a cell, try the neighbours in a fixed order — up, right, down, left — looking for the next letter. A matching neighbour extends the path; a mismatch is a dead end.',
        bullets: [
          'Try every cell matching the first letter.',
          'Neighbours in a fixed order: up, right, down, left.',
          'Match → step in; mismatch → dead end.',
        ],
        tryIt: { module: 'wordsearch', input: 'A,B,C,E;S,F,C,S;A,D,E,E|ABCCED' },
      },
      {
        title: 'Neighbour order matters',
        body: 'From (0,2) the search tries (0,3) first — right beats down — and finds E where C is needed: dead end 1. From (1,2) it tries (1,3) before (2,2): S where E is needed, dead end 2. From (2,2) it tries (2,3) before (2,1): E where D is needed, dead end 3. A different neighbour order would trace a different path through the same dead ends.',
        bullets: [
          'Order: up, right, down, left.',
          'Dead ends: (0,3), (1,3), (2,3) — all tried right first.',
          'A dead end is examined, rejected, never added to the path.',
        ],
        tryIt: { module: 'wordsearch', input: 'A,B,C,E;S,F,C,S;A,D,E,E|ABCCED' },
      },
      {
        title: 'The demo path',
        body: 'A at (0,0), B at (0,1), C at (0,2) — then down to C at (1,2), E at (2,2), and back left to D at (2,1). The full path is (0,0),(0,1),(0,2),(1,2),(2,2),(2,1). Backtracking un-marks a cell when its branch fails, so a cell can be retried through a different route — that is what lets (2,1) be reached after (2,3) fails.',
        bullets: [
          'Path: (0,0),(0,1),(0,2),(1,2),(2,2),(2,1).',
          'Backtracking un-marks cells, so routes can be retried.',
          'The last step goes left, not down.',
        ],
        tryIt: { module: 'wordsearch', input: 'A,B,C,E;S,F,C,S;A,D,E,E|ABCCED' },
      },
      {
        title: 'Complexity & pruning',
        body: 'Worst case O(m·n·3^L) time: every cell can start the search, and each step branches to at most 3 unvisited neighbours (the cell it came from is visited). The recursion depth is the word length, so the space is O(L). A cheap prune: if the word’s first letter is rarer than its last, search for the reversed word instead.',
        bullets: [
          'O(m·n·3^L) time, O(L) space.',
          'At most 3 branches — the way back is visited.',
          'Prune: search the reversed word when its first letter is rarer.',
        ],
      },
    ],
  },

  // Transpose Matrix (Phase 31) — module key 'transpose';
  // demo 2×3 "1,2,3;4,5,6" -> 3×2 [[1,4],[2,5],[3,6]]
  // in 6 copies, row-major source order.
  transpose: {
    title: 'Transpose Matrix',
    slides: [
      {
        title: 'The problem',
        body: 'Flipping a matrix over its main diagonal turns rows into columns: cell (r,c) moves to (c,r), so an m×n matrix becomes n×m. The demo is 2×3, "1,2,3;4,5,6", and becomes 3×2: [[1,4],[2,5],[3,6]]. Non-square input is the point — a square transpose is just a swap, a rectangular one changes the shape.',
        bullets: [
          'Cell (r,c) moves to (c,r).',
          'An m×n matrix becomes n×m.',
          'Demo: 2×3 "1,2,3;4,5,6" → 3×2 [[1,4],[2,5],[3,6]].',
        ],
        tryIt: { module: 'transpose', input: '1,2,3;4,5,6' },
      },
      {
        title: 'One pass, one copy per cell',
        body: 'Walk the source row by row and write each cell to its transposed position. Copy 1 is (0,0)=1 to (0,0); copy 2 is (0,1)=2 to (1,0); copy 3 is (0,2)=3 to (2,0); then the second row: (1,0)=4 to (0,1), (1,1)=5 to (1,1), (1,2)=6 to (2,1). Six cells, six copies, and the target is full.',
        bullets: [
          'Row-major over the source: (0,0), (0,1), (0,2), (1,0), (1,1), (1,2).',
          'Target ids in write order: [0, 2, 4, 1, 3, 5].',
          'Every cell is read once and written once.',
        ],
        tryIt: { module: 'transpose', input: '1,2,3;4,5,6' },
      },
      {
        title: 'Why a fresh grid',
        body: 'The straightforward transpose builds a new n×m grid and writes into it. Writing in place would overwrite source cells that have not been copied yet — for a non-square matrix there is no cell-by-cell swap that works, so the extra O(m·n) space is the price of the simple version. A square matrix can be transposed in place by swapping (r,c) with (c,r) above the diagonal only.',
        bullets: [
          'In place would overwrite cells not yet copied.',
          'The simple version pays O(m·n) space for a new grid.',
          'Square matrices can swap in place above the diagonal.',
        ],
        tryIt: { module: 'transpose', input: '1,2,3;4,5,6' },
      },
      {
        title: 'Transpose twice is the identity',
        body: 'Transposing twice returns the original matrix: (c,r) transposed again is (r,c), and the shape flips back from n×m to m×n. That is also a quick way to check an implementation — run it twice and compare with the input. Symmetric matrices (A = Aᵀ) are exactly the ones a transpose leaves unchanged.',
        bullets: [
          'Transpose twice returns the original.',
          'A symmetric matrix is unchanged by transposing.',
          'The demo twice: [[1,4],[2,5],[3,6]] → "1,2,3;4,5,6".',
        ],
        tryIt: { module: 'transpose', input: '1,2,3;4,5,6' },
      },
      {
        title: 'Complexity & where it shows up',
        body: 'Each of the m·n cells is copied once, so the time is O(m·n) and the space is O(m·n) for the new grid. Transpose is a building block: rotating a matrix 90° is a transpose plus a row reversal, and many image and spreadsheet operations are transposes in disguise.',
        bullets: [
          'O(m·n) time, O(m·n) space.',
          'Rotate 90° = transpose + reverse each row.',
          'Images, spreadsheets, and linear algebra all transpose.',
        ],
      },
    ],
  },

  // Diagonal Traverse (Phase 31) — module key
  // 'diagonaltraverse'; demo 3×3 "1..9" traverses as
  // [1,2,4,7,5,3,6,8,9] (LeetCode 498).
  diagonaltraverse: {
    title: 'Diagonal Traverse',
    slides: [
      {
        title: 'The problem',
        body: 'List every cell of an m×n matrix in diagonal order (LeetCode 498): start at (0,0) going up-right, bounce off the edges, flip direction at each edge, and keep going down-left — every cell visited exactly once. The demo 3×3 traverses as [1, 2, 4, 7, 5, 3, 6, 8, 9].',
        bullets: [
          'Start at (0,0) going up-right.',
          'Bounce off the edges, flip direction each time.',
          'Demo 3×3: [1, 2, 4, 7, 5, 3, 6, 8, 9].',
        ],
        tryIt: { module: 'diagonaltraverse', input: '1,2,3;4,5,6;7,8,9' },
      },
      {
        title: 'The walk, step by step',
        body: '1 at (0,0), then up-right hits the top edge, so go right to 2 at (0,1) and flip down-left: 4 at (1,0), then the left edge sends the walk down to 7 at (2,0) and flips up-right: 5 at (1,1), 3 at (0,2). The right edge sends it down to 6 at (1,2), down-left to 8 at (2,1), and the bottom edge sends it right to 9 at (2,2). Nine cells, nine visits.',
        bullets: [
          'Up-right flips at the first row or the last column.',
          'Down-left flips at the last row or the first column.',
          'Visit 4 is 7 at (2,0); visit 5 is 5 at (1,1).',
        ],
        tryIt: { module: 'diagonaltraverse', input: '1,2,3;4,5,6;7,8,9' },
      },
      {
        title: 'The four edge rules',
        body: 'Going up-right: at the last column, go down; at the first row, go right; otherwise step up-right. Going down-left: at the last row, go right; at the first column, go down; otherwise step down-left. The corner cells are where two rules could apply — the order above (column before row going up-right, row before column going down-left) keeps the walk inside the matrix.',
        bullets: [
          'Up-right: last column → down; first row → right.',
          'Down-left: last row → right; first column → down.',
          'Check the edge before stepping, never after.',
        ],
        tryIt: { module: 'diagonaltraverse', input: '1,2,3;4,5,6;7,8,9' },
      },
      {
        title: 'Rectangles work the same way',
        body: 'The walk does not need a square matrix: the same four rules run on any m×n grid, and the direction still flips at each edge. On a 2×3 matrix "1,2,3;4,5,6" the order is [1, 2, 4, 5, 3, 6] — the diagonals just get shorter near the corners. The validator accepts any 1..6 × 1..6 matrix, including a single row or column, where the walk is just left to right or top to bottom.',
        bullets: [
          'The same four rules run on any m×n grid.',
          '2×3 demo: [1, 2, 4, 5, 3, 6].',
          'A single row or column traverses in order.',
        ],
        tryIt: { module: 'diagonaltraverse', input: '1,2,3;4,5,6' },
      },
      {
        title: 'Complexity & the pattern',
        body: 'Each cell is visited once, so the time is O(m·n), and only the current position and direction are kept, so the extra space is O(1) beyond the output list. Diagonal order is the same idea as the zigzag scan in JPEG compression: cells that are close on a diagonal are close in the output, which is what makes the order useful for images.',
        bullets: [
          'O(m·n) time, O(1) extra space.',
          'One visit per cell — no visited set needed.',
          'JPEG zigzag scan is the same diagonal idea.',
        ],
      },
    ],
  },

  // Maximal Square (Phase 31) — module key 'maximalsquare';
  // demo 4×5 LeetCode 221 matrix; dp table [1,0,1,0,0] /
  // [1,0,1,1,1] / [1,1,1,2,2] / [1,0,0,1,0]; max side 2,
  // area 4, best square top-left (1,2), bottom-right (2,3).
  maximalsquare: {
    title: 'Maximal Square',
    slides: [
      {
        title: 'The problem',
        body: 'Given a binary matrix, find the largest square made only of 1s and return its area (LeetCode 221). The demo is 4×5: "1,0,1,0,0;1,0,1,1,1;1,1,1,1,1;1,0,0,1,0". The answer is area 4 — a 2×2 square with top-left (1,2) and bottom-right (2,3). A brute force would test every square at every position; the DP below does it in one scan.',
        bullets: [
          'Largest all-1 square; return its area.',
          'Demo 4×5: max side 2, area 4.',
          'Best square: top-left (1,2), bottom-right (2,3).',
        ],
        tryIt: { module: 'maximalsquare', input: '1,0,1,0,0;1,0,1,1,1;1,1,1,1,1;1,0,0,1,0' },
      },
      {
        title: 'dp[i][j] is a side length',
        body: 'Let dp[i][j] be the side of the largest all-1 square ending at (i,j) — its bottom-right corner. When the cell is 0, dp is 0: no square can end there. When the cell is 1, the square extends the squares ending above, left, and diagonally up-left — and it is only as big as the smallest of those three, plus this cell: dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]).',
        bullets: [
          'dp[i][j] = side of the largest square ending at (i,j).',
          'Cell 0 → dp = 0, no square can end there.',
          'Cell 1 → dp = 1 + min of the three neighbours.',
        ],
        tryIt: { module: 'maximalsquare', input: '1,0,1,0,0;1,0,1,1,1;1,1,1,1,1;1,0,0,1,0' },
      },
      {
        title: 'The demo, cell by cell',
        body: 'Row 0 copies the input: [1,0,1,0,0]. Row 1: (1,2) is 1 with neighbours 0, 1, 0 — dp 1; (1,3) is 1 with neighbours 0, 1, 1 — dp 1. Row 2: (2,1) is 1 with neighbours 0, 1, 0 — dp 1; (2,3) is 1 with neighbours 1, 1, 1 — dp 2, the first max-2 square; (2,4) is also dp 2, same best square. Row 3 adds nothing bigger. The dp table ends [1,0,1,0,0] / [1,0,1,1,1] / [1,1,1,2,2] / [1,0,0,1,0].',
        bullets: [
          'dp[2][3] = 2: neighbours 1, 1, 1 → 1 + 1.',
          'dp[2][4] = 2 as well — same best square.',
          'The first max-2 square wins; later ties do not move it.',
        ],
        tryIt: { module: 'maximalsquare', input: '1,0,1,0,0;1,0,1,1,1;1,1,1,1,1;1,0,0,1,0' },
      },
      {
        title: 'Why the minimum',
        body: 'A square ending at (i,j) needs a full row of 1s above it, a full column to its left, and a full square diagonally — if any one of those three is short, the square stops there. That is why the recurrence takes the minimum, not the maximum or the sum: the weakest neighbour caps the size. The three neighbours are exactly the squares ending at the three cells that would form the new square’s top edge, left edge, and corner.',
        bullets: [
          'The weakest neighbour caps the square.',
          'Above, left, diagonal: the three edges of the new square.',
          'A maximum or sum would claim 1s that are not there.',
        ],
        tryIt: { module: 'maximalsquare', input: '1,0,1,0,0;1,0,1,1,1;1,1,1,1,1;1,0,0,1,0' },
      },
      {
        title: 'Complexity & the space trick',
        body: 'One pass over m·n cells, each doing O(1) work, so the time is O(m·n). The full dp table costs O(m·n) space, but each row only needs the row above it — keeping two rows, or one row plus the diagonal value, drops the space to O(n). The visualizer shows the full table because the table is the explanation.',
        bullets: [
          'O(m·n) time, O(m·n) space for the full table.',
          'Two rows suffice: each row needs only the row above.',
          'Track the running maximum — no second pass needed.',
        ],
      },
    ],
  },

  // Prim's MST (Phase 29) — module key 'prim';
  // demo 0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3;
  // MST order 0, 2, 1, 3, 4, 5; total 13; 16 steps.
  prim: {
    title: "Prim's MST",
    slides: [
      {
        title: 'The problem',
        body: 'Connecting every node as cheaply as possible is the minimum spanning tree problem: a spanning tree connects all V nodes with exactly V − 1 edges, and the MST is the cheapest such tree. On the demo graph the MST weighs 13. Prim’s grows one tree from a start node, adding one cheapest edge at a time.',
        bullets: [
          'A spanning tree connects all V nodes with V − 1 edges.',
          'The MST is the cheapest such tree — total weight 13 on the demo.',
          'Prim’s grows one tree from a start node, one cheapest edge at a time.',
        ],
        tryIt: { module: 'prim', input: '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3' },
      },
      {
        title: 'Keys, not distances',
        body: 'Prim’s keeps one number per node, the key: key[v] is the cheapest single edge connecting v to the tree so far — an edge weight, not a path length. That is the whole difference from Dijkstra’s algorithm, which tracks the total distance from the start. The start node’s key is 0; everyone else starts at infinity.',
        bullets: [
          'key[v] = cheapest edge joining v to the tree.',
          'Start node key 0, everyone else infinity.',
          'Same greedy shape as Dijkstra, different key.',
        ],
      },
      {
        title: 'Grow from the start',
        body: 'From node 0 the demo adds 2 first (key 2, via edge 0-2), then 1 (key 1, via 2-1), then 3 (key 5, via 1-3), then 4 (key 2, via 3-4), then 5 (key 3, via 4-5). Each add brings in the smallest key outside the tree, and the running total reaches 2 + 1 + 5 + 2 + 3 = 13.',
        bullets: [
          'Order: 0, 2, 1, 3, 4, 5.',
          'Each add brings in the smallest key outside the tree.',
          'Total: 2 + 1 + 5 + 2 + 3 = 13.',
        ],
        tryIt: { module: 'prim', input: '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3' },
      },
      {
        title: 'Relax, then add',
        body: 'Each round has two parts: first relax the new node’s neighbours (one step per key that actually improves), then add the smallest-key node outside the tree. On the demo that is 9 relax steps and 6 add steps, plus the final step — 16 in total. A relax step only fires when a key improves, which is why some neighbours are never relaxed twice.',
        bullets: [
          'Relax first, add second — every round.',
          'A relax step only fires when a key actually improves.',
          '9 relax + 6 add + 1 final = 16 steps.',
        ],
      },
      {
        title: 'Complexity & when to use it',
        body: 'With a binary heap Prim’s runs in O((V + E) log V); with a plain array it is O(V²), which wins on dense graphs where E is close to V². Prim’s needs the graph to be connected — otherwise it stops with a spanning forest, not one tree, because no reachable node remains.',
        bullets: [
          'Heap: O((V + E) log V); array: O(V²).',
          'Dense graphs favour the array version.',
          'Disconnected graph → spanning forest, not one tree.',
        ],
      },
    ],
  },

  // Kruskal's MST (Phase 29) — module key 'kruskal';
  // demo as above; adds 1-2, 0-2, 3-4, 4-5, skips 0-1,
  // adds 1-3; total 13; 13 steps.
  kruskal: {
    title: "Kruskal's MST",
    slides: [
      {
        title: 'The problem',
        body: 'The minimum spanning tree problem again, with a different greedy idea: sort all the edges by weight and take them cheapest first, skipping any edge that would close a cycle. No start node, no growing tree — just a sorted edge list and a cycle test.',
        bullets: [
          'Sort the edges, cheapest first.',
          'Take an edge unless it forms a cycle.',
          'No start node — the tree grows from both ends at once.',
        ],
        tryIt: { module: 'kruskal', input: '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3' },
      },
      {
        title: 'Sort the edges',
        body: 'Sorting the demo edges by weight gives 1-2 (1), 0-2 (2), 3-4 (2), 4-5 (3), 0-1 (4), 1-3 (5), 3-5 (6), 2-3 (8), 2-4 (10). The sort is stable: equal weights keep input order, so 0-2 comes before 3-4 even though both weigh 2.',
        bullets: [
          'Sorted: 1-2, 0-2, 3-4, 4-5, 0-1, 1-3, 3-5, 2-3, 2-4.',
          'Stable sort: equal weights keep input order.',
          'Sorting dominates the runtime at O(E log E).',
        ],
      },
      {
        title: 'Union-find says cycle or not',
        body: 'Union-find tracks the connected components: find the root of each endpoint, and if the roots match, the edge would join two nodes that are already connected — a cycle — so it is skipped. Different roots mean the edge is safe: union the components and add the edge to the MST.',
        bullets: [
          'Same root → cycle → skip.',
          'Different roots → union and add.',
          'Near O(1) per edge with path compression and union by rank.',
        ],
      },
      {
        title: 'The demo run',
        body: 'The demo adds 1-2 (1), 0-2 (2), 3-4 (2), 4-5 (3), then considers 0-1 (4) and skips it — 0 and 1 are already connected through 0-2 and 1-2 — then adds 1-3 (5) for a total of 13. Five edges means the MST is complete, so the loop stops: 3-5, 2-3 and 2-4 are never considered.',
        bullets: [
          'Adds: 1-2, 0-2, 3-4, 4-5, 1-3; skips: 0-1.',
          'Total: 1 + 2 + 2 + 3 + 5 = 13.',
          'Stops at 5 edges — the heaviest edges are never seen.',
        ],
        tryIt: { module: 'kruskal', input: '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3' },
      },
      {
        title: 'Complexity & when to use it',
        body: 'Sorting dominates at O(E log E); the union-find work is almost free. That makes Kruskal’s the natural choice for sparse graphs, where E is small. It needs no start node and handles a disconnected graph gracefully — it simply returns a minimum spanning forest.',
        bullets: [
          'O(E log E) time, O(V) space.',
          'Best on sparse graphs.',
          'Disconnected graph → minimum spanning forest.',
        ],
      },
    ],
  },

  // Boruvka's MST (Phase 29) — module key 'boruvka';
  // demo as above; 2 phases; total 13; 18 steps.
  boruvka: {
    title: "Boruvka's MST",
    slides: [
      {
        title: 'The problem',
        body: 'Boruvka’s is the oldest MST algorithm — Otakar Borůvka published it in 1926 to plan the cheapest way to electrify Moravia. Its idea is different from Prim’s and Kruskal’s: instead of growing one tree, every component grows at once, each picking its cheapest way out.',
        bullets: [
          'The oldest MST algorithm (1926).',
          'Every component grows at the same time.',
          'Same demo graph, same MST — total weight 13.',
        ],
        tryIt: { module: 'boruvka', input: '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3' },
      },
      {
        title: 'One phase',
        body: 'A phase has two parts. First, every component finds its cheapest outgoing edge — all picks computed from the same phase-start partition, simultaneously, so two components can pick the same edge. Then the picked edges are added in component order (smallest node first); an edge already added by an earlier pick in the same phase is skipped.',
        bullets: [
          'Picks are simultaneous, from the phase-start partition.',
          'Picks are emitted in component order, smallest node first.',
          'A duplicate pick is skipped, not added twice.',
        ],
      },
      {
        title: 'The demo, phase 1',
        body: 'Six components start alone. Their picks are 0-2 (from {0}), 1-2 (from {1}), 1-2 again (from {2} — skipped, already in the MST), 3-4 (from {3}), 3-4 again (from {4} — skipped), and 4-5 (from {5}). Two components remain: {0, 1, 2} and {3, 4, 5}.',
        bullets: [
          'Picks: 0-2, 1-2, 1-2, 3-4, 3-4, 4-5.',
          'Duplicates 1-2 and 3-4 are skipped.',
          'Left: {0, 1, 2} and {3, 4, 5}.',
        ],
        tryIt: { module: 'boruvka', input: '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3' },
      },
      {
        title: 'Phase 2 and the finish',
        body: 'In phase 2, component {0, 1, 2} picks 1-3 (weight 5) and component {3, 4, 5} picks the same edge 1-3 — again a duplicate, skipped. One component remains and the MST is complete at weight 13: 18 steps in total (1 build, 8 consider/add-or-skip pairs, 1 final).',
        bullets: [
          'Phase 2 picks: 1-3, then 1-3 again (skipped).',
          'Total: 2 + 1 + 2 + 3 + 5 = 13.',
          '1 build + 16 pick steps + 1 final = 18 steps.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Each phase costs O(E) to find every component’s cheapest edge, and the components at least halve each phase, so there are O(log V) phases: O(E log V) in total. The simultaneous structure is what matters most — it is the idea behind modern parallel and distributed MST algorithms.',
        bullets: [
          'O(E log V) time, O(V) space.',
          'Components at least halve every phase.',
          'The ancestor of parallel and distributed MST.',
        ],
      },
    ],
  },

  // Dinic's Max Flow (Phase 31) — module key 'dinic';
  // demo graph as in the quiz header; 2 phases; max flow 19;
  // 15 steps.
  dinic: {
    title: "Dinic's Max Flow",
    slides: [
      {
        title: 'The problem',
        body: "Dinic's finds the maximum flow in a directed network — the most flow that can be pushed from a source to a sink without exceeding any edge's capacity. Edmonds-Karp finds one path at a time with BFS; Dinic's is faster because each BFS round builds a level graph and the DFS pushes a whole blocking flow through it before the next BFS.",
        bullets: [
          'Max flow: the most that can be pushed from s to t.',
          'One BFS round builds a level graph.',
          'DFS pushes a blocking flow, not one path.',
        ],
        tryIt: { module: 'dinic', input: '0-1:10,0-2:10,1-2:2,1-3:4,1-4:8,2-4:9,3-5:10,4-3:6,4-5:10' },
      },
      {
        title: 'Level graphs',
        body: 'BFS from the source assigns every node a level — its distance from the source in the residual graph. DFS only follows edges that go from level k to level k+1, so every path it finds is a shortest path in the residual graph. In the demo, phase 1 levels are [0,1,1,2,2,3]: 0 at level 0, 1 and 2 at level 1, 3 and 4 at level 2, 5 at level 3.',
        bullets: [
          'Level = BFS distance from the source.',
          'DFS follows level k → level k+1 only.',
          'Demo phase 1: [0,1,1,2,2,3].',
        ],
      },
      {
        title: 'Blocking flow',
        body: 'Once the level graph is built, DFS pushes flow along every path it can find until no path is left — that is one blocking flow. Each augmenting path saturates at least one edge, so the level graph is exhausted quickly. In the demo’s phase 1, three paths push 4 + 6 + 4 = 14 units: 0→1→3→5, then 0→1→4→5, then 0→2→4→5.',
        bullets: [
          'DFS pushes until no path is left.',
          'Each path saturates at least one edge.',
          'Demo phase 1: 4 + 6 + 4 = 14.',
        ],
        tryIt: { module: 'dinic', input: '0-1:10,0-2:10,1-2:2,1-3:4,1-4:8,2-4:9,3-5:10,4-3:6,4-5:10' },
      },
      {
        title: 'Phase 2 and the finish',
        body: 'The second BFS builds a new level graph from the remaining residual: [0,-1,1,3,2,4]. Node 1 is unreachable now (its only incoming edge 0→1 is saturated), so the level graph is a single chain 0→2→4→3→5, and one more path pushes 5 units. A third BFS cannot reach the sink at all, so the flow of 19 is maximal: 15 steps in total.',
        bullets: [
          'Phase 2 levels: [0,-1,1,3,2,4].',
          'One chain pushes 5 more units.',
          'Total: 14 + 5 = 19; 15 steps.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: "Dinic's runs in O(V²·E) in general — O(V) phases, each costing O(V·E) for the blocking flow — and much faster on unit networks, which is why it is the standard max-flow algorithm in competitive programming and the basis for bipartite matching (Hopcroft-Karp is the same idea specialised). The level graph is the whole trick: by only following shortest paths, each phase makes real progress.",
        bullets: [
          'O(V²·E) in general.',
          'The standard max-flow algorithm.',
          'Same idea as Hopcroft-Karp for matching.',
        ],
      },
    ],
  },

  // Johnson's Algorithm (Phase 31) — module key 'johnson';
  // demo graph as in the quiz header; h = [0,0,-2,0];
  // reweighted [1,6,0,2,1,1]; 4 Dijkstras; 21 steps.
  johnson: {
    title: "Johnson's Algorithm",
    slides: [
      {
        title: 'The problem',
        body: "Johnson's finds all-pairs shortest paths in a graph with negative edges — but no negative cycle. Floyd-Warshall does it in O(V³), which is wasteful on a sparse graph; Johnson's runs Dijkstra once per source instead, for O(V·E log V). The catch is that Dijkstra needs non-negative weights, so Johnson's first reweights the graph.",
        bullets: [
          'All-pairs shortest paths, negative edges allowed.',
          'Faster than Floyd-Warshall on sparse graphs.',
          'Dijkstra needs non-negative weights — reweight first.',
        ],
        tryIt: { module: 'johnson', input: '0-1:1,0-2:4,1-2:-2,1-3:2,2-3:3,3-0:1' },
      },
      {
        title: 'Potentials from Bellman-Ford',
        body: 'Add a source q with 0-edges to every node and run Bellman-Ford: h[v] is the shortest distance from q. In the demo only one edge relaxes — 1→2 (−2) in round 1 — so h = [0, 0, −2, 0]; round 2 changes nothing. If any edge still relaxes after V−1 rounds, there is a negative cycle and Johnson’s stops.',
        bullets: [
          'h = shortest distances from the added source q.',
          'Demo: only 1→2 relaxes; h = [0, 0, −2, 0].',
          'A still-relaxable edge means a negative cycle.',
        ],
      },
      {
        title: 'Reweighting',
        body: 'Every edge is reweighted to w′ = w + h[u] − h[v]. The shift is a telescoping sum along any path, so every path keeps its relative order — shortest paths are unchanged — but every reweighted edge is ≥ 0, which is exactly what Dijkstra needs. In the demo the reweighted edges are [1, 6, 0, 2, 1, 1]: 0→2 becomes 6, 1→2 becomes 0.',
        bullets: [
          'w′ = w + h[u] − h[v] ≥ 0.',
          'Path order is preserved — shortest stays shortest.',
          'Demo: [1, 6, 0, 2, 1, 1].',
        ],
        tryIt: { module: 'johnson', input: '0-1:1,0-2:4,1-2:-2,1-3:2,2-3:3,3-0:1' },
      },
      {
        title: 'Dijkstra from every source',
        body: 'Now Dijkstra runs once per source on the reweighted graph — 4 runs, 16 visits in the demo. Each run’s distances convert back with dist = dist′ − h[s] + h[v]. The 0→2 distance shows why this matters: the direct edge costs 4, but 0→1→2 costs 1 + (−2) = −1, and the reweighted run finds it (reweighted 1, true −1).',
        bullets: [
          'One Dijkstra per source on reweighted edges.',
          'Convert back: dist = dist′ − h[s] + h[v].',
          '0→2 is −1 via 0→1→2, not 4 direct.',
        ],
      },
      {
        title: 'Complexity & when to use it',
        body: "Johnson's costs O(V·E) for Bellman-Ford plus one Dijkstra per source — O(V·E log V) with a binary heap. On a sparse graph that beats Floyd-Warshall's O(V³); on a dense graph Floyd-Warshall wins. It is the right tool whenever you need all pairs and the graph has negative edges but no negative cycle.",
        bullets: [
          'O(V·E log V) with a binary heap.',
          'Beats Floyd-Warshall on sparse graphs.',
          'Needs no negative cycle.',
        ],
      },
    ],
  },

  // Stoer-Wagner Min Cut (Phase 31) — module key
  // 'stoerwagner'; demo graph as in the quiz header; phase
  // cuts 5, 8, 5; min cut 5, partition {3}|{0,1,2}; 11 steps.
  stoerwagner: {
    title: 'Stoer-Wagner Min Cut',
    slides: [
      {
        title: 'The problem',
        body: 'Stoer-Wagner finds the minimum cut of an undirected graph — the cheapest set of edges whose removal disconnects it — with no source and no sink. The demo is 4 nodes, 5 edges: 0-1:3, 0-2:2, 1-2:4, 1-3:2, 2-3:3. No max-flow is needed: the algorithm works by growing a set A and merging vertices.',
        bullets: [
          'The cheapest cut of the whole graph.',
          'No source or sink.',
          'Grows a set A, then merges vertices.',
        ],
        tryIt: { module: 'stoerwagner', input: '0-1:3,0-2:2,1-2:4,1-3:2,2-3:3' },
      },
      {
        title: 'Growing A',
        body: 'A phase starts with A = {0} and repeatedly adds the vertex most tightly joined to A — the one with the largest total edge weight to A. In the demo’s phase 1, A grows 0, 1, 2, 3: 1 joins with weight 3, 2 with 2+4=6, 3 with 2+3=5. The order is greedy, and it is the whole algorithm.',
        bullets: [
          'Start A = {0}.',
          'Add the vertex most tightly joined to A.',
          'Demo phase 1: 0, 1, 2, 3.',
        ],
      },
      {
        title: 'Phase cuts and merging',
        body: 'The last vertex added to A defines the phase’s cut: its weight to the rest of A. Phase 1’s cut is 5 (vertex 3, weight 2+3). Then the last two vertices are merged into one node with summed edge weights — 2 and 3 become {2,3}, with 0–{2,3}: 2 and 1–{2,3}: 6 — and the next phase starts. Phase 2’s cut is 8, phase 3’s is 5.',
        bullets: [
          'Last vertex added defines the cut.',
          'Merge the last two; sum the edge weights.',
          'Cuts: 5, 8, 5.',
        ],
        tryIt: { module: 'stoerwagner', input: '0-1:3,0-2:2,1-2:4,1-3:2,2-3:3' },
      },
      {
        title: 'The answer',
        body: 'The minimum over the V−1 phase cuts is the global minimum cut: 5, first achieved in phase 1, cutting {3} from {0, 1, 2}. Every phase’s cut is a real cut of the original graph — the merged vertices just hide the internal edges — so the smallest phase cut is the smallest cut, full stop. The demo runs 11 steps.',
        bullets: [
          'Minimum over the phase cuts.',
          'Min cut 5: {3} | {0, 1, 2}.',
          '11 steps in total.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Stoer-Wagner runs in O(V·E + V² log V), or O(V³) with a simple implementation — no max-flow subroutine, no source-sink pairs to try. It is the standard algorithm for the global minimum cut, used wherever a network’s weakest link matters: the cheapest set of connections whose failure splits the network.',
        bullets: [
          'O(V·E + V² log V).',
          'No max-flow needed.',
          'Finds a network’s weakest link.',
        ],
      },
    ],
  },

  // Push-Relabel Max Flow (Phase 32) — module key
  // 'pushrelabel'; the Dinic network: max flow 19 in 22
  // steps (13 pushes, 7 relabels), final heights
  // [6,3,7,1,2,0].
  pushrelabel: {
    title: 'Push-Relabel Max Flow',
    slides: [
      {
        title: 'The problem',
        body: 'Push-relabel finds the same maximum flow as Edmonds-Karp or Dinic, but without augmenting paths. Instead of sending flow along complete s-t paths, it lets flow pool at intermediate nodes as excess and pushes it downhill one edge at a time, guided by height labels. The demo is the Dinic network — max flow 19 — solved a completely different way.',
        bullets: [
          'No augmenting paths — flow moves one edge at a time.',
          'Excess = inflow − outflow at a node.',
          'Same answer as Dinic: 19.',
        ],
        tryIt: { module: 'pushrelabel', input: '0-1:10,0-2:10,1-2:2,1-3:4,1-4:8,2-4:9,3-5:10,4-3:6,4-5:10' },
      },
      {
        title: 'Heights and initialization',
        body: 'Every node gets a height h; the source starts at h = n (6 in the demo) and everyone else at 0. Initialization saturates every edge out of the source: 0→1 and 0→2 both carry their full capacity 10, so nodes 1 and 2 each hold 10 units of excess. Flow may only be pushed along admissible edges — those with h[u] == h[v] + 1.',
        bullets: [
          'Source height = n = 6; others 0.',
          'Saturate all source edges first.',
          'Push only when h[u] == h[v] + 1.',
        ],
      },
      {
        title: 'Push and relabel',
        body: 'A node with excess is discharged: scan its residual edges and push along the first admissible one, moving min(excess, residual capacity). If no edge is admissible, relabel: raise h[u] to 1 + the minimum height among its residual neighbours, which makes at least one edge admissible. Node 1 relabels to 1 first, then pushes 2 units to node 2 — the trace shows 13 pushes and 7 relabels in all.',
        bullets: [
          'Push: move flow along an admissible edge.',
          'Relabel: h[u] = 1 + min neighbour height.',
          'Demo: 13 pushes, 7 relabels.',
        ],
        tryIt: { module: 'pushrelabel', input: '0-1:10,0-2:10,1-2:2,1-3:4,1-4:8,2-4:9,3-5:10,4-3:6,4-5:10' },
      },
      {
        title: 'The finish',
        body: 'The algorithm ends when no node except the source and sink holds excess — everything has drained into the sink or flowed back to the source. Final heights are [6, 3, 7, 1, 2, 0]: node 2 ends at height 7, above the source, because its leftover excess had to climb back. Final flow [10,9,0,4,6,9,9,5,10] matches Dinic exactly: 19 units.',
        bullets: [
          'Done when only s and t hold excess.',
          'Final heights [6, 3, 7, 1, 2, 0].',
          'Flow 19 — same as Dinic.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Generic push-relabel runs in O(V²·E), and the FIFO discharge variant in O(V³) — faster in practice than augmenting-path methods on dense networks, which is why push-relabel variants power serious max-flow solvers. The height labels are the whole idea: they turn a global path problem into local push/relabel decisions.',
        bullets: [
          'O(V²·E) generic, O(V³) FIFO.',
          'Local decisions, no path search.',
          'The workhorse of practical max-flow solvers.',
        ],
      },
    ],
  },

  // Edmonds' Arborescence (Phase 32) — module key
  // 'arborescence'; demo edges (0,1,10),(1,2,1),(2,1,1),
  // (2,3,5),(3,2,4),(0,3,8),(1,3,3), root 0: chosen
  // [2,4,5], total 13, 9 steps.
  arborescence: {
    title: "Edmonds' Arborescence",
    slides: [
      {
        title: 'The problem',
        body: 'A minimum arborescence is the directed version of a minimum spanning tree: the cheapest set of edges that reaches every node from a root, with exactly one incoming edge per non-root node. Kruskal and Prim do not work on directed graphs — picking the cheapest incoming edge per node can create a cycle that never touches the root. Edmonds’ algorithm (Chu-Liu/Edmonds) fixes exactly that.',
        bullets: [
          'Directed spanning tree from a root.',
          'One incoming edge per non-root node.',
          'Naive picks can form a rootless cycle.',
        ],
        tryIt: { module: 'arborescence', input: '0-1:10,1-2:1,2-1:1,2-3:5,3-2:4,0-3:8,1-3:3' },
      },
      {
        title: 'Pick, then contract cycles',
        body: 'First pass: every non-root node picks its cheapest incoming edge. In the demo, 1 picks 2→1 (1), 2 picks 1→2 (1) and 3 picks 1→3 (3). The picks for 1 and 2 point at each other — a cycle — so {1, 2} is contracted into a single supernode and the algorithm recurses on the smaller graph.',
        bullets: [
          'Pick cheapest incoming edge per node.',
          'Demo picks: 1←2, 2←1, 3←1.',
          'Cycle {1, 2} contracts into one node.',
        ],
      },
      {
        title: 'Adjusted costs',
        body: 'Edges entering a contracted cycle get an adjusted cost: w minus the cost of the edge already selected into the node they enter, because entering there replaces that selected edge. Into {1, 2} the candidates are 0→1 (10 − 1 = 9) and 3→2 (4 − 1 = 3), so 3→2 wins. The recursion then finds another cycle {3, {1, 2}} and contracts again; the cheapest entry from the root is 0→3 at adjusted 8 − 3 = 5.',
        bullets: [
          'Adjusted cost = w − selected edge into the entry node.',
          'Best into {1, 2}: 3→2 at adjusted 3.',
          'Second cycle {3, {1, 2}}; entry 0→3 at adjusted 5.',
        ],
        tryIt: { module: 'arborescence', input: '0-1:10,1-2:1,2-1:1,2-3:5,3-2:4,0-3:8,1-3:3' },
      },
      {
        title: 'Expanding back',
        body: 'Expansion unwinds the contractions: the edge chosen to enter a cycle stays, and the previously selected edge into that same node is dropped, breaking the cycle. Expanding {3, {1, 2}} keeps 3→2 and drops 1→3; expanding {1, 2} keeps 2→1. The final arborescence is 0→3 (8), 3→2 (4), 2→1 (1) — total 13, the brute-force optimum.',
        bullets: [
          'Entry edge stays; the edge it replaces drops.',
          'Final: 0→3, 3→2, 2→1.',
          'Total weight 13.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'The simple implementation runs in O(V·E) — at most V contraction levels, each scanning all edges — and heap-based versions reach O(E log V). Minimum arborescences appear in network design, dependency resolution and compiler optimizations wherever directed reachability from a root must be bought as cheaply as possible.',
        bullets: [
          'O(V·E) simple, O(E log V) with heaps.',
          'Directed MST for rooted reachability.',
          'Used in network design and compilers.',
        ],
      },
    ],
  },

  // Gomory-Hu Tree (Phase 32) — module key 'gomoryhu';
  // demo is the Stoer-Wagner graph: tree (0,1,5), (1,2,8),
  // (2,3,5) from 3 cuts, 5 steps.
  gomoryhu: {
    title: 'Gomory-Hu Tree',
    slides: [
      {
        title: 'The problem',
        body: 'There are n(n−1)/2 pairs of vertices, and each pair has its own minimum cut. Computing every pair separately would take that many max-flow runs. A Gomory-Hu tree is a single weighted tree on the same vertices that encodes all of them: the min cut between any two vertices is the lightest edge on their tree path.',
        bullets: [
          'All pairwise min cuts in one tree.',
          'Min s-t cut = lightest edge on the s-t path.',
          'Built from only n − 1 cuts.',
        ],
        tryIt: { module: 'gomoryhu', input: '0-1:3,0-2:2,1-2:4,1-3:2,2-3:3' },
      },
      {
        title: 'Split one component at a time',
        body: 'Start with all vertices in one component. Pick a component with at least two vertices, take its two smallest members s and t, contract every other component into supernodes, and compute the min s-t cut with max flow. The component splits along the cut, and a tree edge joins the two halves with weight equal to the cut value.',
        bullets: [
          'One component → split by a min s-t cut.',
          'Other components contract to supernodes.',
          'Tree edge weight = cut value.',
        ],
      },
      {
        title: 'The demo cuts',
        body: 'First cut: s=0, t=1 gives 5 with S={0}, so {0} splits off and tree edge (0,1,5) appears. Next, in {1,2,3} with {0} contracted, s=1, t=2 gives 8 — the partition {0,1} | {2,3} — splitting off {1} with edge (1,2,8). Last, s=2, t=3 gives 5, splitting {2} from {3} with edge (2,3,5).',
        bullets: [
          '(0,1) cut 5, S={0}.',
          '(1,2) cut 8, partition {0,1} | {2,3}.',
          '(2,3) cut 5, S={2}.',
        ],
        tryIt: { module: 'gomoryhu', input: '0-1:3,0-2:2,1-2:4,1-3:2,2-3:3' },
      },
      {
        title: 'Reading answers off the tree',
        body: 'The finished tree is (0,1,5), (1,2,8), (2,3,5) — a path. Min cut between 0 and 3: lightest edge on 0-1-2-3 is 5. Between 1 and 3: min(8, 5) = 5. Between 0 and 2: min(5, 8) = 5. The global minimum cut of the whole graph is the lightest tree edge, 5 — the same answer Stoer-Wagner gives.',
        bullets: [
          'Tree: (0,1,5), (1,2,8), (2,3,5).',
          'Any pair: lightest edge on their path.',
          'Global min cut = lightest tree edge = 5.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'The cost is n − 1 max-flow computations — with Edmonds-Karp that is O(n · V·E²), and faster flows make it practical on medium graphs. Gomory-Hu trees are the standard tool when a network’s pairwise vulnerabilities all matter at once, e.g. reliability analysis and clustering by cut strength.',
        bullets: [
          'n − 1 max-flow computations.',
          'All-pairs min cuts from one tree.',
          'Network reliability and cut-based clustering.',
        ],
      },
    ],
  },

  // Eulerian Path (Phase 32) — module key 'eulerian';
  // demo edges (0,1),(1,2),(2,0),(2,3),(3,4),(4,2):
  // degrees 2,2,4,2,2, circuit [0,1,2,3,4,2,0], 8 steps.
  eulerian: {
    title: 'Eulerian Path',
    slides: [
      {
        title: 'The problem',
        body: 'An Eulerian trail uses every edge of a graph exactly once; if it also returns to its start it is a circuit. Euler’s 1736 Königsberg analysis gave the condition: a connected graph has an Eulerian circuit iff every vertex has even degree, and an Eulerian trail iff exactly two vertices have odd degree. The demo graph has degrees 2, 2, 4, 2, 2 — all even, so a circuit exists.',
        bullets: [
          'Use every edge exactly once.',
          'Circuit: 0 odd-degree vertices.',
          'Trail: exactly 2 odd-degree vertices.',
        ],
        tryIt: { module: 'eulerian', input: '0-1,1-2,2-0,2-3,3-4,4-2' },
      },
      {
        title: 'Hierholzer: walk until stuck',
        body: 'Hierholzer’s algorithm walks from the start vertex along unused edges, deleting each edge as it is traversed. In the demo the walk goes 0→1, 1→2, 2→0 — and at 0 there are no unused edges left, even though edges remain elsewhere. Getting stuck is expected; the stack remembers how to splice the detour in.',
        bullets: [
          'Walk along unused edges; delete as you go.',
          'Demo walk: 0→1→2→0, then stuck.',
          'The stack holds the unfinished route.',
        ],
      },
      {
        title: 'Pop and splice',
        body: 'When stuck, pop the vertex onto the circuit and continue from the new stack top. From 2 the walk resumes: 2→3, 3→4, 4→2, and now every edge is used. Popping the rest of the stack in reverse order splices the two loops into one circuit: [0, 1, 2, 3, 4, 2, 0].',
        bullets: [
          'Stuck → pop the vertex to the circuit.',
          'Resume from the stack top: 2→3→4→2.',
          'Circuit: [0,1,2,3,4,2,0].',
        ],
        tryIt: { module: 'eulerian', input: '0-1,1-2,2-0,2-3,3-4,4-2' },
      },
      {
        title: 'Why the splicing works',
        body: 'Because every vertex has even degree, whenever the walk enters a vertex on an unused edge there is always another unused edge to leave by — except at the start. So the walk can only get stuck at the start of the current loop, and every loop it closes can be spliced into the circuit at the vertex where it began. That is the whole proof, and the whole algorithm.',
        bullets: [
          'Even degree: enter ⇒ can leave.',
          'Loops close only at their start vertex.',
          'Splice each loop into the circuit.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Hierholzer runs in O(V + E): each edge is traversed and removed once. Eulerian trails model route-inspection problems — snowplows, mail delivery, circuit-board drilling, genome assembly (de Bruijn graphs) — anywhere a route must cover every connection exactly once.',
        bullets: [
          'O(V + E).',
          'Route inspection and delivery routes.',
          'Genome assembly via de Bruijn graphs.',
        ],
      },
    ],
  },

  // Number of Islands (Phase 32) — module key 'islands';
  // demo 4×5 "1,1,0,0,0;1,1,0,0,1;0,0,0,1,1;0,0,0,0,0":
  // 2 islands, 7 land cells, 9 steps.
  islands: {
    title: 'Number of Islands',
    slides: [
      {
        title: 'The problem',
        body: 'Given a grid of 1s (land) and 0s (water), count the islands: connected groups of land cells, where connection means up, right, down or left — diagonals do not count. The demo is a 4×5 grid with a 2×2 block of land in the top-left and three more land cells on the right.',
        bullets: [
          'Land = 1, water = 0.',
          'Connected = 4-directional only.',
          'Demo: a 2×2 block plus 3 cells on the right.',
        ],
        tryIt: { module: 'islands', input: '1,1,0,0,0;1,1,0,0,1;0,0,0,1,1;0,0,0,0,0' },
      },
      {
        title: 'One DFS per island',
        body: 'Scan the grid row by row. Every time an unvisited land cell appears, it must belong to a new island: count one, then DFS from it to flood the whole island, marking cells visited so they are never counted twice. The first DFS starts at (0,0) and visits (0,0), (0,1), (1,1), (1,0) in the pinned neighbour order.',
        bullets: [
          'Unvisited land ⇒ new island.',
          'DFS floods and marks the whole island.',
          'Island 1: (0,0), (0,1), (1,1), (1,0).',
        ],
      },
      {
        title: 'The second island',
        body: 'The scan continues past water and visited cells until (1,4), still unvisited land — island 2. Its DFS visits (1,4), (2,4), (2,3). No more unvisited land remains, so the answer is 2 islands covering 7 land cells in total.',
        bullets: [
          'Island 2 starts at (1,4).',
          'Visits (1,4), (2,4), (2,3).',
          'Answer: 2 islands, 7 land cells.',
        ],
        tryIt: { module: 'islands', input: '1,1,0,0,0;1,1,0,0,1;0,0,0,1,1;0,0,0,0,0' },
      },
      {
        title: 'DFS, BFS, or union-find',
        body: 'The flood can be DFS, BFS, or union-find over land cells — all linear. The one thing that matters is marking cells when they are first seen, not when they are processed, so no cell is queued twice. Neighbour order (up, right, down, left here) changes the visit order but never the count.',
        bullets: [
          'DFS, BFS and union-find all work.',
          'Mark on first sight, not on processing.',
          'Neighbour order changes order, not the count.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'The scan plus floods touch each cell a constant number of times: O(m·n) time, O(m·n) worst-case space for the recursion or queue. Connected-component counting on grids is the backbone of image segmentation, flood-fill tools, and map analysis — anywhere regions must be separated.',
        bullets: [
          'O(m·n) time.',
          'Connected components on a grid.',
          'Image segmentation and map analysis.',
        ],
      },
    ],
  },

  // Flood Fill (Phase 32) — module key 'floodfill'; demo
  // 3×4 "1,1,1,1;1,1,0,1;1,0,1,1", start (1,1), color 2:
  // 10 fills, 12 steps.
  floodfill: {
    title: 'Flood Fill',
    slides: [
      {
        title: 'The problem',
        body: 'Flood fill is the paint-bucket tool: starting from one cell, recolor its whole connected region — every cell reachable through cells of the same original color — to a new color. The demo starts at (1,1) in a 3×4 grid of 1s with two 0s, and fills with color 2.',
        bullets: [
          'Recolor the connected same-color region.',
          'Demo: start (1,1), new color 2.',
          'Different colors are walls.',
        ],
        tryIt: { module: 'floodfill', input: '1,1,1,1;1,1,0,1;1,0,1,1' },
      },
      {
        title: 'BFS from the start cell',
        body: 'Breadth-first search spreads the fill in waves: (1,1) first, then its same-color neighbours (0,1) and (1,0), then (0,2), (0,0), (2,0), and so on. Each dequeued cell is recolored and its unvisited same-color neighbours join the queue. The two 0s at (1,2) and (2,1) never join — the fill flows around them.',
        bullets: [
          'BFS waves from the start cell.',
          'Only original-color cells join the queue.',
          'The 0s at (1,2) and (2,1) are walls.',
        ],
      },
      {
        title: 'The finished fill',
        body: 'After 10 fills the grid is all 2s except the two 0s: [[2,2,2,2],[2,2,0,2],[2,0,2,2]]. The fill order — (1,1), (0,1), (1,0), (0,2), (0,0), (2,0), (0,3), (1,3), (2,3), (2,2) — is exactly BFS order with neighbours tried up, right, down, left.',
        bullets: [
          '10 of 12 cells recolored.',
          'Result: all 2s except the two 0s.',
          'Order = BFS, up/right/down/left.',
        ],
        tryIt: { module: 'floodfill', input: '1,1,1,1;1,1,0,1;1,0,1,1' },
      },
      {
        title: 'Edge cases',
        body: 'If the start cell already has the new color, the fill is a no-op — recoloring to the same color would loop forever without the visited check, so the algorithm returns immediately (the trace is build + final only). The visited set can be the grid itself: once a cell holds the new color it no longer matches the original, so it is never re-queued.',
        bullets: [
          'Start already new color ⇒ no-op.',
          'Recolored cells stop matching — built-in visited.',
          'No separate visited set needed.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Flood fill visits each region cell once: O(m·n) time and O(m·n) queue space in the worst case. It is the paint bucket in every image editor, and the same region-growing idea powers magic-wand selection, watershed segmentation, and territory control in games.',
        bullets: [
          'O(m·n) time.',
          'The paint-bucket tool.',
          'Region growing in image tools and games.',
        ],
      },
    ],
  },

  // 01 Matrix (Phase 32) — module key 'matrix01'; demo
  // 3×3 "0,0,0;0,1,0;1,1,1": distances
  // [[0,0,0],[0,1,0],[1,2,1]], 6 steps.
  matrix01: {
    title: '01 Matrix',
    slides: [
      {
        title: 'The problem',
        body: 'Given a binary matrix, replace every 1 with its distance to the nearest 0 (Manhattan distance, moving up/right/down/left). The naive approach runs a BFS from every 1 — quadratic. The demo is 3×3: a row of 0s on top, 0s at (1,0) and (1,2), and 1s at (1,1) and the whole bottom row.',
        bullets: [
          'Each 1 → distance to nearest 0.',
          'Naive: BFS per 1 — too slow.',
          'Demo: five 0s, four 1s.',
        ],
        tryIt: { module: 'matrix01', input: '0,0,0;0,1,0;1,1,1' },
      },
      {
        title: 'Multi-source BFS',
        body: 'Seed one BFS queue with every 0 cell at distance 0, then expand in waves. Because all sources expand together, the first wave to reach a cell comes from its nearest 0 — the distance is correct the moment the cell is dequeued. In the demo, (1,1), (2,0) and (2,2) settle at distance 1, then (2,1) at distance 2.',
        bullets: [
          'All 0s are sources at distance 0.',
          'First touch = nearest 0.',
          'Settle order: (1,1), (2,0), (2,2), then (2,1).',
        ],
      },
      {
        title: 'The distance grid',
        body: 'The result is [[0,0,0],[0,1,0],[1,2,1]]. The interesting cell is (2,1): its neighbours (1,1), (2,0), (2,2) are all 1s, so it is two steps from any 0 — it settles last, in the second wave. A cell with a 0 neighbour is always distance 1.',
        bullets: [
          'Distances [[0,0,0],[0,1,0],[1,2,1]].',
          '(2,1) is the only distance-2 cell.',
          '0-neighbour ⇒ distance 1.',
        ],
        tryIt: { module: 'matrix01', input: '0,0,0;0,1,0;1,1,1' },
      },
      {
        title: 'Why one BFS beats many',
        body: 'Running BFS from each 1 separately costs O((m·n)²) — every search re-walks the grid. Multi-source BFS is the same search with the sources merged: the waves interleave, but each cell is still settled exactly once, by whichever source reaches it first. Whenever a problem asks for distance to the nearest of many sources, this is the pattern.',
        bullets: [
          'Per-cell BFS: O((m·n)²).',
          'Multi-source BFS: O(m·n).',
          'Nearest-of-many ⇒ merge the sources.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'One queue pass gives O(m·n) time and O(m·n) space. Distance transforms like this one sit inside image processing (distance to background), robotics (distance to obstacles), and every grid problem with multiple starting points — including the rotting-oranges spread next door.',
        bullets: [
          'O(m·n) time and space.',
          'Distance transforms in imaging.',
          'Same pattern as Rotting Oranges.',
        ],
      },
    ],
  },

  // Rotting Oranges (Phase 32) — module key 'rotting';
  // demo 3×3 "2,1,1;1,1,0;0,1,1": 4 minutes, 8 steps.
  rotting: {
    title: 'Rotting Oranges',
    slides: [
      {
        title: 'The problem',
        body: 'A grid holds empty cells (0), fresh oranges (1) and rotten oranges (2). Every minute, each rotten orange rots its fresh neighbours. How many minutes until all oranges are rotten — or −1 if some fresh orange can never rot? The demo has one rotten orange at (0,0) and six fresh ones.',
        bullets: [
          '0 empty, 1 fresh, 2 rotten.',
          'Rot spreads to fresh neighbours each minute.',
          'Answer −1 if any fresh orange is unreachable.',
        ],
        tryIt: { module: 'rotting', input: '2,1,1;1,1,0;0,1,1' },
      },
      {
        title: 'BFS layers are minutes',
        body: 'Multi-source BFS seeded with every rotten orange expands in layers, and layer k is exactly the oranges that rot at minute k. Minute 1: (0,1) and (1,0). Minute 2: (0,2) and (1,1). Minute 3: (2,1). Minute 4: (2,2) — the farthest fresh orange from the source, so the answer is 4.',
        bullets: [
          'Layer k = minute k.',
          'Minutes: 2, 2, 1, 1 oranges rot.',
          'Answer: 4 minutes.',
        ],
      },
      {
        title: 'The empty cells',
        body: 'Empty cells (0) are walls: rot cannot pass through them. In the demo the 0 at (1,2) forces the rot to detour through (1,1) to reach (2,1) and (2,2), which is why the bottom row takes until minutes 3 and 4. A fresh orange completely surrounded by empties would never rot — the −1 case.',
        bullets: [
          'Empty cells block the spread.',
          'The 0 at (1,2) forces a detour.',
          'Unreachable fresh orange ⇒ −1.',
        ],
        tryIt: { module: 'rotting', input: '2,1,1;1,1,0;0,1,1' },
      },
      {
        title: 'Counting the minutes',
        body: 'Two implementation details matter: process the queue level by level so the minute counter increments once per layer, and count fresh oranges up front — if any remain after BFS, return −1. The answer is the layer of the last orange rotted, which is the maximum BFS distance over all fresh oranges.',
        bullets: [
          'Process level by level; count minutes per layer.',
          'Track remaining fresh oranges for the −1 case.',
          'Answer = max distance to a fresh orange.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Each cell enters the queue once: O(m·n) time, O(m·n) space. The same multi-source BFS models infection spread, fire propagation, and signal coverage — any process that spreads one step per time unit from several starting points at once.',
        bullets: [
          'O(m·n) time.',
          'Spread processes: infection, fire, signals.',
          'Multi-source BFS, level by level.',
        ],
      },
    ],
  },

  // Lowest Common Ancestor (Phase 32) — module key 'lca';
  // demo tree (0,1),(0,2),(1,3),(1,4),(2,5),(2,6),(4,7):
  // LCA(7,3) = 1, marked [7,4,1,0], climb [3,1], 8 steps.
  lca: {
    title: 'Lowest Common Ancestor',
    slides: [
      {
        title: 'The problem',
        body: 'The lowest common ancestor (LCA) of two nodes is the deepest node that is an ancestor of both. In the demo tree (root 0; children 1,2; 1 has 3,4; 2 has 5,6; 4 has 7), the LCA of 7 and 3 is 1: both live in 1’s subtree, but in different branches below it.',
        bullets: [
          'Deepest shared ancestor of two nodes.',
          'Demo: LCA(7, 3) = 1.',
          'Root is 0; parent of 7 is 4.',
        ],
        tryIt: { module: 'lca', input: '0-1;0-2;1-3;1-4;2-5;2-6;4-7' },
      },
      {
        title: 'Mark one root path',
        body: 'Walk from the first node up to the root, marking every ancestor: 7, 4, 1, 0. The marked set is exactly the nodes that could be common ancestors — any common ancestor of 7 and 3 must be an ancestor of 7. Node 7 is at depth 3, so the mark phase takes 4 steps.',
        bullets: [
          'Mark ancestors of a: 7, 4, 1, 0.',
          'Any common ancestor is in this set.',
          'Depth of 7 is 3.',
        ],
      },
      {
        title: 'Climb the other path',
        body: 'Now climb from the second node toward the root and stop at the first marked node: 3 is unmarked, its parent 1 is marked — so 1 is the LCA. The first marked node met on the climb is the deepest common ancestor, because the climb visits ancestors of 3 from deepest to shallowest.',
        bullets: [
          'Climb from b: 3 (unmarked), 1 (marked).',
          'First marked node = LCA.',
          'Climb goes deepest-first.',
        ],
        tryIt: { module: 'lca', input: '0-1;0-2;1-3;1-4;2-5;2-6;4-7' },
      },
      {
        title: 'Other pairs',
        body: 'The same method answers any pair: LCA(5, 6) = 2 (siblings), LCA(7, 5) = 0 (different halves of the tree), LCA(7, 4) = 4 (a node is its own ancestor, so an ancestor-descendant pair resolves to the ancestor). Marking the deeper node first keeps the climb short.',
        bullets: [
          'LCA(5, 6) = 2; LCA(7, 5) = 0.',
          'Ancestor of the other ⇒ itself.',
          'Mark the deeper node first.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Mark-and-climb costs O(height) per query — O(n) worst case on a skewed tree, O(log n) on a balanced one. Binary lifting preprocesses 2^k ancestors to answer in O(log n) on any tree. LCA underpins distance queries (dist = depth[a] + depth[b] − 2·depth[lca]), phylogenetics, and version-control merge bases.',
        bullets: [
          'O(height) per query.',
          'Binary lifting: O(log n) guaranteed.',
          'Distances, phylogenetics, merge bases.',
        ],
      },
    ],
  },

  // Tree Diameter (Phase 32) — module key 'diameter';
  // same demo tree: diameter 5 along [7,4,1,0,2,5],
  // 18 steps.
  diameter: {
    title: 'Tree Diameter',
    slides: [
      {
        title: 'The problem',
        body: 'The diameter of a tree is its longest shortest path — the maximum distance between any two nodes, measured in edges. The demo tree has 8 nodes; its diameter runs from leaf 7 up through 4, 1, 0, 2 down to leaf 5: 5 edges.',
        bullets: [
          'Longest path between any two nodes.',
          'Demo: 7 → 4 → 1 → 0 → 2 → 5.',
          'Diameter = 5 edges, 6 nodes.',
        ],
        tryIt: { module: 'diameter', input: '0-1;0-2;1-3;1-4;2-5;2-6;4-7' },
      },
      {
        title: 'First BFS: find one endpoint',
        body: 'BFS from any node — the root 0 here — visits nodes in distance order: 0, 1, 2, 3, 4, 5, 6, 7. The farthest node, 7 at distance 3, is guaranteed to be one endpoint of some diameter. That is the key lemma: in a tree, a farthest node from an arbitrary start is always a diameter endpoint.',
        bullets: [
          'BFS from the root: farthest is 7.',
          'Lemma: farthest from anywhere is an endpoint.',
          'Phase 1: 8 visits.',
        ],
      },
      {
        title: 'Second BFS: the diameter',
        body: 'BFS from 7 visits 7, 4, 1, 0, 3, 2, 5, 6 — the farthest node is 5 at distance 5. That distance is the diameter, and following the BFS parent pointers back from 5 to 7 reconstructs the path [7, 4, 1, 0, 2, 5].',
        bullets: [
          'BFS from 7: farthest is 5 at distance 5.',
          'Parent pointers rebuild the path.',
          'Path: [7, 4, 1, 0, 2, 5].',
        ],
        tryIt: { module: 'diameter', input: '0-1;0-2;1-3;1-4;2-5;2-6;4-7' },
      },
      {
        title: 'Why the lemma holds',
        body: 'Suppose the diameter endpoints are X and Y, and BFS from an arbitrary start s finds A farthest. If A were not X or Y, the path from s to A would have to cross the X-Y path somewhere; comparing distances along the tree shows A is at least as far from one of X, Y as the other endpoint is — so A, X, Y include a pair at diameter distance. Two BFS passes therefore always suffice.',
        bullets: [
          'Farthest-from-anywhere is an endpoint.',
          'Proof by comparing paths through the tree.',
          'Two BFS passes are enough.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Two linear traversals: O(n) time, O(n) space. Tree diameter is the worst-case latency of a tree network and the height-like measure behind tree DP problems; the two-BFS trick generalizes to weighted trees with Dijkstra in place of BFS.',
        bullets: [
          'O(n) time, O(n) space.',
          'Worst-case latency of a tree network.',
          'Weighted version: two Dijkstras.',
        ],
      },
    ],
  },

  // Path Sum (Phase 32) — module key 'pathsum'; same demo
  // tree, values [5,3,8,2,4,1,6,7], target 14: only
  // 0→2→5 matches, 10 steps.
  pathsum: {
    title: 'Path Sum',
    slides: [
      {
        title: 'The problem',
        body: 'Given node values and a target, find the root-to-leaf paths whose values sum to the target. The demo tree has values [5,3,8,2,4,1,6,7] by node id and target 14. Its four root-to-leaf paths sum to 10 (0→1→3), 19 (0→1→4→7), 14 (0→2→5) and 19 (0→2→6) — exactly one match.',
        bullets: [
          'Root-to-leaf paths summing to a target.',
          'Demo target 14; path sums 10, 19, 14, 19.',
          'One match: 0 → 2 → 5.',
        ],
        tryIt: { module: 'pathsum', input: '0-1;0-2;1-3;1-4;2-5;2-6;4-7' },
      },
      {
        title: 'DFS with a running sum',
        body: 'Depth-first search carries the sum of the current root path. Visiting 0 gives 5; down to 1 gives 8; leaf 3 gives 10 — not 14, backtrack. Node 4 gives 12, leaf 7 gives 19 — no. The running sum is added on the way down and removed on the way back up, so it always equals the current path total.',
        bullets: [
          'Running sum = current root path total.',
          'Add going down, remove backtracking.',
          'Left subtree sums: 5, 8, 10, 12, 19.',
        ],
      },
      {
        title: 'The match',
        body: 'In the right subtree the sums run 5 (node 0), 13 (node 2), then leaf 5 gives 5 + 8 + 1 = 14 — a match, and the path [0, 2, 5] is recorded. Leaf 6 gives 19. Only leaves are checked: a partial path that hits the target early does not count, because the path must end at a leaf.',
        bullets: [
          'Leaf 5: 5 + 8 + 1 = 14 — match.',
          'Only leaves are checked.',
          'Recorded path: [0, 2, 5].',
        ],
        tryIt: { module: 'pathsum', input: '0-1;0-2;1-3;1-4;2-5;2-6;4-7' },
      },
      {
        title: 'Variants',
        body: 'The same skeleton answers many variants: count the matching paths instead of listing them, allow paths that start anywhere (prefix sums on the root path, with a hash map of seen sums), or find the maximum root-to-leaf sum. The demo’s four leaf sums — 10, 19, 14, 19 — make the maximum 19.',
        bullets: [
          'Count matches instead of listing them.',
          'Any-start paths: prefix sums + hash map.',
          'Maximum root-to-leaf sum here: 19.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'One DFS visits every node once: O(n) time and O(height) stack space. Root-to-leaf path queries are the basic drill for tree recursion — the running-sum parameter is the same technique behind path-maximum, path-average, and root-to-leaf string problems.',
        bullets: [
          'O(n) time, O(height) space.',
          'The running-sum recursion pattern.',
          'Basis for many tree path problems.',
        ],
      },
    ],
  },

  // Subtree Queries (Phase 32) — module key
  // 'subtreequeries'; same demo tree, values
  // [5,3,8,2,4,1,6,7]: sums [36,16,15,2,11,1,6,7],
  // post-order [3,7,4,1,5,6,2,0], 10 steps.
  subtreequeries: {
    title: 'Subtree Queries',
    slides: [
      {
        title: 'The problem',
        body: 'Answer sum queries over subtrees: given node values, what is the total of the subtree rooted at any node? The demo tree has values [5,3,8,2,4,1,6,7]. Naively each query walks the whole subtree; one preprocessing pass makes every query O(1).',
        bullets: [
          'Sum of the subtree rooted at a node.',
          'Demo values [5,3,8,2,4,1,6,7].',
          'Preprocess once, answer in O(1).',
        ],
        tryIt: { module: 'subtreequeries', input: '0-1;0-2;1-3;1-4;2-5;2-6;4-7' },
      },
      {
        title: 'Post-order accumulation',
        body: 'A node’s subtree sum is its own value plus its children’s subtree sums — so children must be processed first: post-order. The demo finalizes in the order [3, 7, 4, 1, 5, 6, 2, 0]: leaves 3 (2) and 7 (7) first, then 4 = 4 + 7 = 11, then 1 = 3 + 2 + 11 = 16.',
        bullets: [
          'Subtree sum = value + children’s sums.',
          'Post-order: [3, 7, 4, 1, 5, 6, 2, 0].',
          'Node 4: 4 + 7 = 11; node 1: 16.',
        ],
      },
      {
        title: 'The full table',
        body: 'Finishing the pass: 5 → 1, 6 → 6, 2 = 8 + 1 + 6 = 15, and the root 0 = 5 + 16 + 15 = 36 — the total of all values, as it must be. The complete table by node id is [36, 16, 15, 2, 11, 1, 6, 7], and any query is now one array lookup.',
        bullets: [
          'Sums: [36, 16, 15, 2, 11, 1, 6, 7].',
          'Root sum = total of all values = 36.',
          'Query = one lookup.',
        ],
        tryIt: { module: 'subtreequeries', input: '0-1;0-2;1-3;1-4;2-5;2-6;4-7' },
      },
      {
        title: 'Beyond sums',
        body: 'The same post-order pass computes subtree sizes, minimums, maximums, or counts of a value — any aggregate that combines children into the parent. For dynamic values, an Euler tour flattens each subtree into a contiguous range and a Fenwick tree answers sum queries in O(log n) with point updates.',
        bullets: [
          'Any child-combining aggregate works.',
          'Sizes, min, max, counts — same pass.',
          'Dynamic version: Euler tour + Fenwick.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'O(n) preprocessing, O(1) per query, O(n) space. Subtree aggregates are the workhorse of tree analytics — file-system sizes, org-chart rollups, and expression-tree evaluation are all this one post-order pass in different clothes.',
        bullets: [
          'O(n) build, O(1) per query.',
          'File sizes, org rollups, expression trees.',
          'One post-order pass.',
        ],
      },
    ],
  },

  // Edmonds' Blossom Matching (Phase 33) — module key
  // 'blossom'; demo: triangle 0-1-2 plus tail 0-3-4-5;
  // maximum matching size 3 (edges 1-2, 0-3, 4-5),
  // blossom {0,1,2} contracted; 6 steps.
  blossom: {
    title: "Edmonds' Blossom Matching",
    slides: [
      {
        title: 'The problem',
        body: 'A matching is a set of edges no two of which share a vertex. In bipartite graphs, augmenting paths find the maximum matching — but general graphs contain odd cycles, and an odd cycle breaks the alternating-tree search: a vertex can be reached by both an even and an odd alternating path. Edmonds\' blossom algorithm (1965) fixes exactly that. The demo is a triangle 0-1-2 with a tail 0-3-4-5; the maximum matching has size 3.',
        bullets: [
          'Matching: edges with no shared vertices.',
          'Odd cycles break bipartite matching.',
          'Demo answer: 3 edges — 1-2, 0-3, 4-5.',
        ],
        tryIt: { module: 'blossom', input: '0-1,1-2,2-0,0-3,3-4,4-5' },
      },
      {
        title: 'Alternating trees and augmenting',
        body: 'From each free (unmatched) vertex, grow an alternating tree: edges alternate between unmatched and matched. If the tree reaches another free vertex, the path between them can be flipped — matched edges become unmatched and vice versa — growing the matching by one. The demo\'s first augmentation matches 0-1; later augmentations rearrange it as the matching grows to 3.',
        bullets: [
          'Tree edges alternate unmatched / matched.',
          'Free-to-free path = augment: flip every edge on it.',
          'Each augmentation adds exactly one matched edge.',
        ],
      },
      {
        title: 'Blossoms: contracting the odd cycle',
        body: 'When the tree finds an edge between two even-level vertices, the path between them plus that edge forms an odd cycle — a blossom. The whole blossom is contracted into a single supernode whose base is the cycle\'s lowest common ancestor, and the search continues on the smaller graph. In the demo, the triangle {0, 1, 2} is contracted with base 0; when an augmenting path is later found through the supernode, it is expanded back through the blossom the right way.',
        bullets: [
          'Edge to an even vertex = odd cycle = blossom.',
          'Contract it to its base (the LCA).',
          'Demo blossom: {0, 1, 2}, base 0.',
        ],
        tryIt: { module: 'blossom', input: '0-1,1-2,2-0,0-3,3-4,4-5' },
      },
      {
        title: 'The demo finish',
        body: 'After the contraction, the search augments through the blossom: the matching becomes [1-2, 0-3] and then [1-2, 0-3, 4-5] — all six vertices matched, size 3, which is clearly optimal for six vertices. The trace takes 6 steps: build, augment, contract, augment, augment, final.',
        bullets: [
          'Final matching: 1-2, 0-3, 4-5 (size 3).',
          '6 vertices, 3 edges — perfect matching.',
          '6 steps in the trace.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'The simple implementation runs in O(V³) — one BFS per free vertex, with contractions keeping the trees small. Blossom is the algorithm behind matching in general graphs: chemistry (Kekulé structures), scheduling with arbitrary pairings, and as a subroutine in travelling-salesman heuristics. It was also a landmark: one of the first polynomial algorithms for a problem that looks exponential.',
        bullets: [
          'O(V³) in the simple form.',
          'Chemistry, scheduling, TSP heuristics.',
          'A landmark polynomial algorithm (1965).',
        ],
      },
    ],
  },

  // Maximum Clique (Phase 33) — module key 'maxclique';
  // demo: K4 on {0,1,2,3} plus pendants (3,4),(4,5);
  // max clique [0,1,2,3] (size 4); 20 Bron-Kerbosch
  // calls, 22 steps.
  maxclique: {
    title: 'Maximum Clique',
    slides: [
      {
        title: 'The problem',
        body: 'A clique is a set of vertices that are pairwise connected — a complete subgraph. Finding the largest clique is NP-hard, but for small graphs the Bron-Kerbosch algorithm enumerates every maximal clique efficiently by pruning. The demo graph is a K4 on vertices 0-3 with a pendant chain 3-4-5; the maximum clique is [0, 1, 2, 3], size 4.',
        bullets: [
          'Clique: every pair connected.',
          'Maximum clique is NP-hard.',
          'Demo answer: [0, 1, 2, 3], size 4.',
        ],
        tryIt: { module: 'maxclique', input: '0-1,0-2,0-3,1-2,1-3,2-3,3-4,4-5' },
      },
      {
        title: 'The three sets: R, P, X',
        body: 'Bron-Kerbosch keeps three sets. R is the clique built so far. P holds candidates that are adjacent to every vertex in R and could still extend it. X holds vertices already processed at this level — they are also adjacent to all of R, but their cliques were already reported, so they block duplicates. When both P and X are empty, nothing can extend R and nothing was excluded: R is a maximal clique.',
        bullets: [
          'R: the clique so far.',
          'P: candidates that can still extend R.',
          'X: processed vertices — prevents duplicates.',
          'P and X empty → R is maximal.',
        ],
      },
      {
        title: 'The recursion',
        body: 'For each candidate v in P (ascending id order here), recurse with R+v, P restricted to v\'s neighbours, and X restricted to v\'s neighbours — only common neighbours can extend the clique. After the call returns, move v from P to X so later branches do not repeat its cliques. The demo makes 20 calls; the largest maximal clique seen is kept as the answer.',
        bullets: [
          'Recurse on R+v, P∩N(v), X∩N(v).',
          'Then move v from P to X.',
          'Demo: 20 calls, best clique size 4.',
        ],
        tryIt: { module: 'maxclique', input: '0-1,0-2,0-3,1-2,1-3,2-3,3-4,4-5' },
      },
      {
        title: 'Watching the demo',
        body: 'The first deep dive picks 0, then 1, then 2, then 3 — P empties with X empty, reporting the maximal clique [0, 1, 2, 3]. Backtracking then explores branches through 4 and 5, which report smaller maximal cliques like [3, 4] and [4, 5] — maximal, but not maximum. The best-so-far stays [0, 1, 2, 3].',
        bullets: [
          'First report: [0, 1, 2, 3] — the maximum.',
          'Later reports: [3, 4], [4, 5] — maximal, smaller.',
          'Best is tracked across all calls.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Bron-Kerbosch runs in O(3^(n/3)) worst case — the Moon-Moser bound on how many maximal cliques a graph can have — and the pivoting variant is far faster in practice. Cliques model mutually-compatible sets: protein interaction clusters, social-network communities, and register allocation all reduce to finding large cliques or their complement, independent sets.',
        bullets: [
          'O(3^(n/3)) worst case (Moon-Moser).',
          'Pivoting prunes most branches in practice.',
          'Communities, proteins, register allocation.',
        ],
      },
    ],
  },

  // Graph Coloring (Phase 33) — module key
  // 'graphcoloring'; demo: two triangles + bridge (1,3);
  // Welsh-Powell order [1,3,0,2,4,5]; colors by node
  // [2,1,3,2,1,3] — 3 colors; 8 steps.
  graphcoloring: {
    title: 'Graph Coloring',
    slides: [
      {
        title: 'The problem',
        body: 'A proper coloring assigns each vertex a color so that adjacent vertices always differ — the classic model for scheduling (exams that share students need different slots) and register allocation. Finding the fewest colors (the chromatic number) is NP-hard, so greedy heuristics do the practical work. The demo is two triangles joined by a bridge edge 1-3; it needs exactly 3 colors.',
        bullets: [
          'Adjacent vertices must differ.',
          'Fewest colors = chromatic number (NP-hard).',
          'Demo: 3 colors, and 2 are impossible (triangles).',
        ],
        tryIt: { module: 'graphcoloring', input: '0-1,1-2,2-0,3-4,4-5,5-3,1-3' },
      },
      {
        title: 'Welsh-Powell: hardest first',
        body: 'Greedy coloring quality depends on the vertex order. Welsh-Powell orders vertices by descending degree — the most constrained vertices get colored while all colors are still free, and easy low-degree vertices fill in afterwards. The demo degrees are 2,3,2,3,2,2, so the order is [1, 3, 0, 2, 4, 5] with ties broken by ascending id.',
        bullets: [
          'Order by descending degree.',
          'Most constrained vertices first.',
          'Demo order: [1, 3, 0, 2, 4, 5].',
        ],
      },
      {
        title: 'Coloring the demo',
        body: 'Each vertex takes the smallest color none of its already-colored neighbours use. Node 1 gets color 1; node 3 (adjacent to 1 via the bridge) gets color 2; node 0 touches 1, so it also gets 2; node 2 touches both 0 (2) and 1 (1), so it needs color 3. Nodes 4 and 5 then take 1 and 3. Final colors by node: [2, 1, 3, 2, 1, 3].',
        bullets: [
          'Smallest available color wins.',
          'Sequence: 1→1, 3→2, 0→2, 2→3, 4→1, 5→3.',
          'Final: [2, 1, 3, 2, 1, 3] — proper.',
        ],
        tryIt: { module: 'graphcoloring', input: '0-1,1-2,2-0,3-4,4-5,5-3,1-3' },
      },
      {
        title: 'Why 3 is optimal here',
        body: 'A triangle needs 3 colors all by itself — every pair of its vertices is adjacent — so no coloring of this graph can use fewer than 3. Welsh-Powell achieves 3, proving optimality for the demo. In general greedy can overshoot: bad orderings use up to Δ+1 colors (Δ = max degree), which is exactly the bound Welsh-Powell\'s ordering tries to beat in practice.',
        bullets: [
          'Triangles force ≥ 3 colors.',
          'Greedy achieves 3 → optimal for the demo.',
          'Worst case for greedy: Δ+1 colors.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Welsh-Powell is O(V²) with a simple scan (sorting dominates at O(V log V) plus neighbour checks). Graph coloring is the workhorse model for timetabling, frequency assignment, map coloring, and compiler register allocation — anywhere "conflicting things must not share a slot" appears.',
        bullets: [
          'O(V²) simple, near O(V log V) tuned.',
          'Timetables, frequencies, registers.',
          'The classic conflict-avoidance model.',
        ],
      },
    ],
  },

  // Minimum Vertex Cover (Phase 33) — module key
  // 'vertexcover'; demo: path (0,1),(1,2),(2,3),(3,4);
  // 2-approximation cover [0,1,2,3] (size 4), optimal
  // [1,3] (size 2); 6 steps.
  vertexcover: {
    title: 'Minimum Vertex Cover',
    slides: [
      {
        title: 'The problem',
        body: 'A vertex cover is a set of vertices that touches every edge — place guards at these vertices and every corridor (edge) is watched. The minimum vertex cover is NP-hard in general graphs, so this module runs the classic 2-approximation. On the demo path 0-1-2-3-4 the optimum is [1, 3] (size 2), but the approximation returns [0, 1, 2, 3] (size 4) — the worst case, live.',
        bullets: [
          'Cover: every edge has an endpoint in the set.',
          'Minimum cover is NP-hard.',
          'Demo: approx 4 vs optimal 2.',
        ],
        tryIt: { module: 'vertexcover', input: '0-1,1-2,2-3,3-4' },
      },
      {
        title: 'The maximal-matching idea',
        body: 'Scan the edges in order. Whenever an edge has neither endpoint covered, add BOTH endpoints to the cover. The picked edges form a maximal matching — no two share a vertex, and every unpicked edge touches a picked one. Any cover whatsoever must include at least one endpoint of each picked edge, and the algorithm includes two — hence at most twice optimal.',
        bullets: [
          'Uncovered edge → take both endpoints.',
          'Picked edges form a maximal matching.',
          'Any cover needs ≥ 1 endpoint per picked edge.',
        ],
      },
      {
        title: 'Walking the demo',
        body: 'Edge (0,1): neither endpoint covered — take 0 and 1. Edge (1,2): 1 is covered, skip. Edge (2,3): neither covered — take 2 and 3. Edge (3,4): 3 is covered, skip. The cover is [0, 1, 2, 3]. The optimal cover [1, 3] picks exactly one endpoint from each picked edge — precisely the factor-of-2 gap the proof allows.',
        bullets: [
          'Picks: (0,1) then (2,3).',
          'Skips: (1,2) and (3,4) — already covered.',
          'Cover [0,1,2,3]; optimal [1,3].',
        ],
        tryIt: { module: 'vertexcover', input: '0-1,1-2,2-3,3-4' },
      },
      {
        title: 'When the bound is tight — and when it is not',
        body: 'The demo path is the tight example: the approximation is exactly 2× optimal. On many graphs it does much better — stars, for instance, are solved optimally (the first edge picked covers the centre, and every other edge is then covered). Better approximations exist (LP rounding also gives 2; the best known is just under 2), but none beats 2 by much — a famous open gap in approximation theory.',
        bullets: [
          'Path = tight example for the 2× bound.',
          'Stars are solved optimally.',
          'Beating 2 in general is a famous open problem.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'The scan is O(V + E) — one pass over the edges. Vertex cover models guard placement, camera coverage, and monitoring: choose the fewest points that touch every connection. Its complement is the maximum independent set, so the same ideas serve both problems.',
        bullets: [
          'O(V + E) — a single edge scan.',
          'Guards, cameras, network monitoring.',
          'Complement: maximum independent set.',
        ],
      },
    ],
  },

  // Game of Life (Phase 33) — module key 'gameoflife';
  // demo: vertical blinker on a 4×4 grid → horizontal
  // blinker; births (1,0),(1,2); deaths (0,1),(2,1);
  // 3 live cells both generations; 18 steps.
  gameoflife: {
    title: 'Game of Life',
    slides: [
      {
        title: 'The problem',
        body: 'Conway\'s Game of Life is a cellular automaton: a grid of live/dead cells evolves in generations by purely local rules based on the 8 surrounding (Moore) neighbours. The demo is the blinker — three live cells in a vertical line on a 4×4 grid — the smallest oscillator, flipping between vertical and horizontal forever.',
        bullets: [
          'Each cell looks at its 8 neighbours.',
          'All cells update simultaneously.',
          'Demo: the blinker, period 2.',
        ],
        tryIt: { module: 'gameoflife', input: '0,1,0,0;0,1,0,0;0,1,0,0;0,0,0,0' },
      },
      {
        title: 'The rules',
        body: 'A live cell with 2 or 3 live neighbours survives; with fewer it dies of underpopulation, with more of overpopulation. A dead cell with exactly 3 live neighbours is born. That is the entire rule set — every pattern in Life, from gliders to computers, emerges from these two sentences. Out-of-bounds cells count as dead.',
        bullets: [
          'Live + 2 or 3 neighbours → survives.',
          'Live + <2 or >3 → dies.',
          'Dead + exactly 3 → born.',
        ],
      },
      {
        title: 'One generation of the blinker',
        body: 'The centre cell (1,1) has 2 live neighbours and survives. The end cells (0,1) and (2,1) have only 1 neighbour each and die. The dead cells (1,0) and (1,2) each touch all three live cells — exactly 3 — so both are born. The next generation is the horizontal blinker in row 1: still 3 live cells. The trace checks all 16 cells one by one (18 steps with build and final).',
        bullets: [
          'Births: (1,0) and (1,2).',
          'Deaths: (0,1) and (2,1).',
          'Centre (1,1) survives; 3 live cells again.',
        ],
        tryIt: { module: 'gameoflife', input: '0,1,0,0;0,1,0,0;0,1,0,0;0,0,0,0' },
      },
      {
        title: 'Why simultaneity matters',
        body: 'Every cell\'s fate is decided from the CURRENT generation, and only then does the new generation replace the old all at once. Updating in place would corrupt the neighbour counts of cells not yet processed — the classic bug. The visualizer mirrors this: the grid shows the current generation during the cell steps and flips to the next generation only on the final step.',
        bullets: [
          'Decide from the old grid, then swap.',
          'In-place updates corrupt later counts.',
          'Two buffers (or a copy) are required.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'One generation costs O(m·n) — a constant 8 neighbour checks per cell. Life is Turing-complete: patterns exist that compute anything a computer can, which made it a landmark in the study of emergence — complex behaviour from trivial local rules. The same stencil-update pattern drives image filters, physics simulations, and cellular models everywhere.',
        bullets: [
          'O(m·n) per generation, 8 checks per cell.',
          'Turing-complete from two rules.',
          'The stencil pattern behind many simulations.',
        ],
      },
    ],
  },

  // Search a 2D Matrix II (Phase 33) — module key
  // 'search2d2'; demo [[1,4,7,11],[2,5,8,12],[3,6,9,16],
  // [10,13,14,17]], target 9 at (2,2); path (0,3)=11 →
  // (0,2)=7 → (1,2)=8 → (2,2)=9; 6 steps.
  search2d2: {
    title: 'Search a 2D Matrix II',
    slides: [
      {
        title: 'The problem',
        body: 'Search a matrix where every row and every column is sorted ascending — but rows do not continue each other (unlike Search a 2D Matrix I). The demo matrix is [[1,4,7,11],[2,5,8,12],[3,6,9,16],[10,13,14,17]] and the target is 9. A flat binary search does not apply; the staircase search still finds it in 4 checks.',
        bullets: [
          'Rows AND columns sorted, independently.',
          'No flat binary search here.',
          'Demo: find 9 → (2,2) in 4 checks.',
        ],
        tryIt: { module: 'search2d2', input: '1,4,7,11;2,5,8,12;3,6,9,16;10,13,14,17' },
      },
      {
        title: 'The staircase idea',
        body: 'Start at the top-right corner. That cell is the largest in its row and the smallest in its column, so one comparison eliminates a whole row or column: if the cell is bigger than the target, everything below it is bigger still — move left. If it is smaller, everything to its left is smaller still — move down. The search walks a staircase down-left until it hits the target or falls off the grid.',
        bullets: [
          'Start: top-right corner (0, cols-1).',
          'Too big → move left (column eliminated).',
          'Too small → move down (row eliminated).',
        ],
      },
      {
        title: 'Walking the demo',
        body: 'Start (0,3) = 11 > 9: move left. (0,2) = 7 < 9: move down. (1,2) = 8 < 9: move down. (2,2) = 9: found. Four checks, and each one discarded a full row or column — the cells the staircase passes are exactly the ones eliminated. If the walk leaves the grid, the target is absent.',
        bullets: [
          '(0,3)=11 → left; (0,2)=7 → down.',
          '(1,2)=8 → down; (2,2)=9 → found.',
          'Off the grid = absent.',
        ],
        tryIt: { module: 'search2d2', input: '1,4,7,11;2,5,8,12;3,6,9,16;10,13,14,17' },
      },
      {
        title: 'Why the corner matters',
        body: 'The top-left corner is useless as a start: it is the smallest in both its row and column, so a comparison eliminates nothing. The two "saddle" corners — top-right and bottom-left — are the only starts where every comparison discards a full line. The same saddle-point trick powers the counting walk in Kth Smallest and the median search.',
        bullets: [
          'Top-left eliminates nothing — bad start.',
          'Top-right / bottom-left are saddle points.',
          'Same trick counts elements ≤ mid elsewhere.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'At most m + n cells are visited: O(m + n) time, O(1) space — far better than the O(m·n) scan and simpler than binary-searching every row (O(m log n)). Staircase search is the standard tool for sorted-matrix problems and a favourite interview pattern for its "eliminate a line per step" reasoning.',
        bullets: [
          'O(m + n) time, O(1) space.',
          'Beats scanning and per-row binary search.',
          'A classic "eliminate a line" argument.',
        ],
      },
    ],
  },

  // Kth Smallest in a Sorted Matrix (Phase 33) — module
  // key 'kthsmallest'; demo [[1,5,9],[10,11,13],
  // [12,13,15]], k = 8 → 13; iterations (1,15,8,2),
  // (9,15,12,6), (13,15,14,8), (13,14,13,8); 6 steps.
  kthsmallest: {
    title: 'Kth Smallest in a Sorted Matrix',
    slides: [
      {
        title: 'The problem',
        body: 'Given a matrix with sorted rows and columns, find the kth smallest element — counting duplicates separately. Flattening and sorting works but wastes the structure. The demo matrix is [[1,5,9],[10,11,13],[12,13,15]] with k = 8; sorted flat it is 1,5,9,10,11,12,13,13,15, so the answer is 13. The algorithm binary-searches the VALUE, not an index.',
        bullets: [
          'kth smallest, duplicates counted.',
          'Demo: k = 8 → 13.',
          'Binary search over values, not positions.',
        ],
        tryIt: { module: 'kthsmallest', input: '1,5,9;10,11,13;12,13,15' },
      },
      {
        title: 'Counting with a staircase',
        body: 'The key subroutine: count how many elements are ≤ mid. Start at the bottom-left corner. If the cell is ≤ mid, every cell above it in the column is also ≤ mid — add them all and move right. If it is > mid, move up. One O(m + n) walk counts the whole matrix without visiting most cells — the same saddle-point trick as staircase search.',
        bullets: [
          'Start bottom-left.',
          'Cell ≤ mid → whole column above counts; move right.',
          'Cell > mid → move up. O(m + n) total.',
        ],
      },
      {
        title: 'The binary search',
        body: 'lo starts at grid[0][0] and hi at grid[R-1][C-1]. Each iteration probes mid = (lo+hi)/2 and counts elements ≤ mid: if count < k the answer is bigger (lo = mid+1), else hi = mid. The demo runs 4 iterations: (1,15,8,2), (9,15,12,6), (13,15,14,8), (13,14,13,8) — converging on 13. Note mid need not be an element of the matrix; the count function steers lo onto a real element.',
        bullets: [
          'count < k → lo = mid+1; else hi = mid.',
          'Demo iterations: (1,15,8,2) … (13,14,13,8).',
          'Answer: lo = 13.',
        ],
        tryIt: { module: 'kthsmallest', input: '1,5,9;10,11,13;12,13,15' },
      },
      {
        title: 'Why duplicates are handled',
        body: 'The count uses ≤ mid, so duplicates of the answer are all counted. The search converges to the smallest value v with count(v) ≥ k — and that v is guaranteed to be an actual matrix element: if it were not, count(v) would equal count(v-1), contradicting minimality. The demo has two 13s; k = 8 lands on the second one, and the answer is still 13.',
        bullets: [
          'Count uses ≤, so duplicates count fully.',
          'Answer = smallest v with count(v) ≥ k.',
          'That v is always a real element.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Each iteration costs O(m + n) and there are O(log(range)) iterations: O((m + n) · log(max − min)) time, O(1) space. "Binary search the answer + a monotone count" is one of the most reusable patterns in algorithms — the median module next door is the same idea with a different count.',
        bullets: [
          'O((m + n) · log range) time, O(1) space.',
          'Binary-search-the-answer pattern.',
          'Same skeleton as the row-median search.',
        ],
      },
    ],
  },

  // Median in a Row-Wise Sorted Matrix (Phase 33) —
  // module key 'rowmedian'; demo [[1,3,5],[2,6,9],
  // [3,6,9]] → median 5; need = 5; iterations
  // (1,9,5,5), (1,5,3,4), (4,5,4,4); 5 steps.
  rowmedian: {
    title: 'Median in a Row-Wise Sorted Matrix',
    slides: [
      {
        title: 'The problem',
        body: 'Find the median of a matrix whose ROWS are sorted (columns need not be), with an odd number of elements so the median is a single middle value. The demo [[1,3,5],[2,6,9],[3,6,9]] sorts to 1,2,3,3,5,6,6,9,9 — median 5. Like Kth Smallest, the trick is to binary-search the value and count.',
        bullets: [
          'Rows sorted; columns arbitrary.',
          'Odd element count → single median.',
          'Demo median: 5.',
        ],
        tryIt: { module: 'rowmedian', input: '1,3,5;2,6,9;3,6,9' },
      },
      {
        title: 'need: the median rank',
        body: 'The median is the element of rank need = R·C/2 + 1 — for the 3×3 demo, need = 5. So the median is the smallest value v such that at least 5 elements are ≤ v. That turns "find the median" into "binary-search the smallest v with count(v) ≥ 5", exactly the Kth Smallest skeleton with k = need.',
        bullets: [
          'need = R·C/2 + 1 = 5 for the demo.',
          'Median = smallest v with count(v) ≥ need.',
          'Same skeleton as Kth Smallest, k = need.',
        ],
      },
      {
        title: 'Counting per row',
        body: 'Columns are not sorted here, so the staircase count does not apply. Instead each row counts independently: the number of elements ≤ mid in a sorted row is its upper bound of mid — one binary search per row, O(R log C) per iteration. The demo runs 3 iterations: (1,9,5,5), (1,5,3,4), (4,5,4,4), converging on lo = 5.',
        bullets: [
          'Per-row count = upper bound of mid.',
          'O(R log C) per iteration.',
          'Demo: (1,9,5,5) → (1,5,3,4) → (4,5,4,4).',
        ],
        tryIt: { module: 'rowmedian', input: '1,3,5;2,6,9;3,6,9' },
      },
      {
        title: 'The search bounds',
        body: 'lo starts at the minimum of the first column (each row\'s smallest) and hi at the maximum of the last column (each row\'s largest) — the median must lie between them. For the demo that is lo = 1, hi = 9. When count(mid) < need, lo = mid + 1; otherwise hi = mid. The loop ends with lo = hi = the median.',
        bullets: [
          'lo = min first element; hi = max last element.',
          'count < need → lo = mid+1; else hi = mid.',
          'Ends at lo = hi = median.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Total cost is O(R · log C · log(range)) time and O(1) space — no need to materialize or sort all R·C elements. Median-of-sorted-rows is a staple of data-stream and distributed-systems interviews (find a global median from sorted shards), and it is the same "binary search + count" pattern as its neighbour module.',
        bullets: [
          'O(R · log C · log range), O(1) space.',
          'No full sort of R·C elements.',
          'Median across sorted shards — same idea.',
        ],
      },
    ],
  },

  // Egg Drop (Phase 33) — module key 'eggdrop'; demo
  // K = 2 eggs, N = 6 floors → 3 moves; dp rows
  // m=1 [0,1,1], m=2 [0,2,3], m=3 [0,3,6]; 5 steps.
  eggdrop: {
    title: 'Egg Drop',
    slides: [
      {
        title: 'The problem',
        body: 'You have K identical eggs and an N-floor building. There is a threshold floor: eggs dropped from at or below it survive, above it they break. Find the threshold minimizing the worst-case number of drops. The demo: 2 eggs, 6 floors — the answer is 3 moves. With 1 egg you would have to try floors 1, 2, 3, … in order; the second egg buys a much better strategy.',
        bullets: [
          'Find the break threshold, minimize worst-case drops.',
          '1 egg → linear scan from floor 1.',
          'Demo: 2 eggs, 6 floors → 3 moves.',
        ],
        tryIt: { module: 'eggdrop', input: '2,6' },
      },
      {
        title: 'Inverting the table',
        body: 'The classic table dp[eggs][floors] = moves needed forces an inner loop over every possible first drop. Invert it: dp[m][k] = the maximum floors testable with m moves and k eggs. Now the answer is the smallest m whose dp[m][K] reaches N. Row m = 0 is all zeros (no moves, no floors), and column k = 0 is zero (no eggs, no floors).',
        bullets: [
          'dp[m][k] = max floors with m moves, k eggs.',
          'Answer: first m with dp[m][K] ≥ N.',
          'No inner loop over drop floors.',
        ],
      },
      {
        title: 'The recurrence',
        body: 'With m moves and k eggs, drop from some floor x. If the egg breaks, the threshold is below: you have m−1 moves and k−1 eggs for the floors under x — dp[m−1][k−1] of them. If it survives, the threshold is above: m−1 moves and k eggs cover dp[m−1][k] floors over x. Adding the dropped floor itself: dp[m][k] = dp[m−1][k−1] + dp[m−1][k] + 1.',
        bullets: [
          'Breaks → dp[m−1][k−1] floors below.',
          'Survives → dp[m−1][k] floors above.',
          'Plus 1 for the dropped floor.',
        ],
        tryIt: { module: 'eggdrop', input: '2,6' },
      },
      {
        title: 'Filling the demo table',
        body: 'Row m=1: [0, 1, 1] — one move tests one floor however many eggs. Row m=2: [0, 2, 3] — with 2 eggs, drop from floor 2 first: break → test floor 1; survive → test floor 3. Row m=3: [0, 3, 6] — dp[3][2] = dp[2][1] + dp[2][2] + 1 = 2 + 3 + 1 = 6 ≥ 6, so 3 moves suffice for 6 floors with 2 eggs.',
        bullets: [
          'm=1: [0,1,1]; m=2: [0,2,3]; m=3: [0,3,6].',
          'dp[3][2] = 2 + 3 + 1 = 6.',
          '3 moves cover 6 floors with 2 eggs.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'The table has one row per move and one column per egg, each cell O(1): O(m·K) time where m is the answer — about O(√N) for 2 eggs, O(log N) once eggs are plentiful. Egg drop is the textbook example of choosing the right DP state: the same problem is O(K·N²) or O(m·K) depending on which quantity you tabulate.',
        bullets: [
          'O(m·K) time, O(K) space with rolling rows.',
          '2 eggs → ~√(2N) moves; many eggs → log N.',
          'State choice makes or breaks the DP.',
        ],
      },
    ],
  },

  // Burst Balloons (Phase 33) — module key
  // 'burstballoons'; demo [3,1,5,8] → 167; padded
  // [1,3,1,5,8,1]; 10 interval cells; 12 steps.
  burstballoons: {
    title: 'Burst Balloons',
    slides: [
      {
        title: 'The problem',
        body: 'Bursting balloon i pays (left neighbour) × (balloon i) × (right neighbour) coins, where neighbours are the nearest still-unburst balloons; after bursting, the gap closes. Choose the order to maximize the total. The demo [3, 1, 5, 8] has an optimal total of 167. Greedy fails: bursting the biggest first is rarely right, because a balloon\'s value depends on who its neighbours are when it bursts.',
        bullets: [
          'Pay = left × balloon × right at burst time.',
          'Neighbours change as balloons burst.',
          'Demo optimum: 167 coins.',
        ],
        tryIt: { module: 'burstballoons', input: '3,1,5,8' },
      },
      {
        title: 'Think last, not first',
        body: 'The breakthrough: for an interval (i, j), ask which balloon k bursts LAST inside it. At that moment its neighbours are exactly the boundary balloons a[i] and a[j] (everything between is gone), so the last burst pays a[i]·a[k]·a[j] — known numbers. The left part (i, k) and right part (k, j) are independent subproblems. Padding with imaginary 1s at both ends gives every real balloon two neighbours.',
        bullets: [
          'k = LAST balloon burst in (i, j).',
          'Its neighbours are then a[i] and a[j] — known.',
          'Pad with 1s: a = [1, 3, 1, 5, 8, 1].',
        ],
      },
      {
        title: 'The recurrence and fill order',
        body: 'dp[i][j] = max over k in (i, j) of a[i]·a[k]·a[j] + dp[i][k] + dp[k][j], with dp[i][i+1] = 0 (no balloons between adjacent boundaries). Intervals are filled by increasing length so both halves are ready. The demo computes 10 cells: (0,2)=3, (1,3)=15, (2,4)=40, (3,5)=40, then (0,3)=30, (1,4)=135, (2,5)=48, (0,4)=159, (1,5)=159, and finally (0,5)=167 with balloon 8 bursting last.',
        bullets: [
          'dp[i][j] = max over k of a[i]·a[k]·a[j] + dp[i][k] + dp[k][j].',
          'Fill by increasing interval length.',
          'Demo: 10 cells, dp[0][5] = 167 (8 bursts last).',
        ],
        tryIt: { module: 'burstballoons', input: '3,1,5,8' },
      },
      {
        title: 'Reconstructing an optimal order',
        body: 'Reading the choices back: 8 bursts last overall; before that, in (0,4) balloon 3 bursts last, and in (1,4) balloon 5 bursts last. The full optimal order is: burst 1 first (3·1·5 = 15), then 5 (3·5·8 = 120), then 3 (1·3·8 = 24), then 8 (1·8·1 = 8) — total 15 + 120 + 24 + 8 = 167. Notice the smallest balloon goes first: it is worth more as a multiplier for its neighbours than as a burst.',
        bullets: [
          'Optimal order: 1, 5, 3, 8.',
          '15 + 120 + 24 + 8 = 167.',
          'Small balloons earn more as multipliers.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'O(n³) time (intervals × choices of k) and O(n²) space. Burst Balloons is the canonical "interval DP" interview problem, and its think-last trick is the same one behind optimal matrix-chain parenthesization and strange-printer style problems: when the first move is unknowable, fix the last one.',
        bullets: [
          'O(n³) time, O(n²) space.',
          'The canonical interval DP.',
          '"Fix the last move" is the transferable trick.',
        ],
      },
    ],
  },

  // Word Break (Phase 33) — module key 'wordbreak';
  // demo s = "catsanddog", dict [cat, cats, and, sand,
  // dog] → true; dp = [T,F,F,T,T,F,F,T,F,F,T];
  // first-hit splits i=3←0, i=4←0, i=7←3, i=10←7;
  // 12 steps.
  wordbreak: {
    title: 'Word Break',
    slides: [
      {
        title: 'The problem',
        body: 'Given a string and a dictionary, can the string be segmented into a sequence of dictionary words (words may repeat)? The demo: s = "catsanddog" with dictionary [cat, cats, and, sand, dog]. The answer is yes — cat + sand + dog, or cats + and + dog. Brute force tries every split exponentially; DP remembers which prefixes work.',
        bullets: [
          'Segment s into dictionary words.',
          'Demo: "catsanddog" → true.',
          'Two segmentations exist.',
        ],
        tryIt: { module: 'wordbreak', input: 'catsanddog' },
      },
      {
        title: 'Prefix DP',
        body: 'Let dp[i] mean "the prefix s[0..i) can be segmented". dp[0] = true: the empty prefix needs no words. For each i from 1 to n, dp[i] is true if some split point j < i has dp[j] true AND the substring s[j..i) is a dictionary word — a valid segmentation of the prefix ending at j, extended by one word. The demo scans j from 0 upward and stops at the first hit.',
        bullets: [
          'dp[i]: prefix of length i is segmentable.',
          'dp[0] = true seeds everything.',
          'dp[i] = any j with dp[j] and s[j..i) in dict.',
        ],
      },
      {
        title: 'Filling the demo',
        body: 'dp = [T,F,F,T,T,F,F,T,F,F,T]. i=3 hits from j=0 ("cat"); i=4 from j=0 ("cats"); i=7 from j=3 ("cat" + "sand"); i=10 from j=7 ("catsand" + "dog"). Positions 1, 2, 5, 6, 8, 9 stay false — no split works there. dp[10] = true answers the question; following the hit pointers back gives a segmentation.',
        bullets: [
          'Hits: 3←0, 4←0, 7←3, 10←7.',
          'dp = [T,F,F,T,T,F,F,T,F,F,T].',
          'dp[n] is the answer.',
        ],
        tryIt: { module: 'wordbreak', input: 'catsanddog' },
      },
      {
        title: 'From yes/no to the actual words',
        body: 'Storing the first-hit j for each true dp[i] turns the decision DP into a reconstruction: start at n, jump to hit[n], then hit[hit[n]], down to 0, collecting the substrings. The demo chain 10←7←3←0 reads backwards as dog, sand, cat. The sibling problem Word Break II enumerates ALL segmentations with backtracking over the same dp table.',
        bullets: [
          'Store the winning split j per position.',
          'Chain 10←7←3←0 → cat + sand + dog.',
          'Word Break II = enumerate all, via backtracking.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'O(n²) split checks with O(1)-ish dictionary lookups (a hash set, or a trie to prune by max word length), O(n) space. Word Break is the template for segmentation problems — text tokenization, DNA motif splitting, and "can this be parsed" questions all reduce to prefix DP with a validity oracle.',
        bullets: [
          'O(n²) checks, O(n) space.',
          'Trie lookups prune by word length.',
          'The template for all segmentation DP.',
        ],
      },
    ],
  },

  // Decode Ways (Phase 33) — module key 'decodeways';
  // demo s = "1226" → 5 ways; dp = [1,1,2,3,5]; per
  // position (one-digit, two-digit) ways: (1,0), (1,1),
  // (2,1), (3,2); 6 steps.
  decodeways: {
    title: 'Decode Ways',
    slides: [
      {
        title: 'The problem',
        body: 'A message of digits was encoded with A=1, B=2, …, Z=26. Count how many ways a digit string can be decoded back into letters. The demo "1226" has 5 decodings: 1|2|2|6, 12|2|6, 1|22|6, 1|2|26, 12|26. The trap is the digit 0, which has no letter of its own — it can only ride along as the second digit of 10 or 20.',
        bullets: [
          'Count decodings of a digit string.',
          'Demo "1226" → 5 ways.',
          '0 has no letter — the main trap.',
        ],
        tryIt: { module: 'decodeways', input: '1226' },
      },
      {
        title: 'The recurrence',
        body: 'Let dp[i] be the number of ways to decode the first i digits. dp[0] = 1 (the empty prefix has one empty decoding). For position i, look at the last digit taken: a single digit s[i-1] contributes dp[i-1] if it is 1-9; a pair s[i-2..i) contributes dp[i-2] if it forms 10-26. dp[i] is the sum of whichever contributions apply.',
        bullets: [
          'dp[i]: ways for the first i digits; dp[0] = 1.',
          'Single digit 1-9 → add dp[i-1].',
          'Pair 10-26 → add dp[i-2].',
        ],
      },
      {
        title: 'Filling the demo',
        body: 'dp grows [1, 1, 2, 3, 5]. i=1: digit 1 → (one=1, two=0), dp=1. i=2: digit 2 adds dp[1]=1, pair "12" adds dp[0]=1 → dp=2. i=3: digit 2 adds 2, pair "22" adds 1 → dp=3. i=4: digit 6 adds 3, pair "26" adds 2 → dp=5. The per-position (one, two) contributions are (1,0), (1,1), (2,1), (3,2).',
        bullets: [
          'dp = [1, 1, 2, 3, 5].',
          'Contributions: (1,0), (1,1), (2,1), (3,2).',
          'Answer: dp[4] = 5.',
        ],
        tryIt: { module: 'decodeways', input: '1226' },
      },
      {
        title: 'The zero cases',
        body: 'Zeros are where naive solutions break. A lone 0 contributes nothing (no letter), so "0" and "06" have 0 ways. A pair ending in 0 counts only for 10 and 20 — "30" is invalid because 30 > 26 and 0 alone is invalid. And "100" fails at the last digit: the final 0 cannot pair with the preceding 0. The recurrence handles all of this if the two conditions are checked exactly as stated.',
        bullets: [
          '"0", "06", "30", "100" → 0 ways.',
          '0 works only inside 10 or 20.',
          'Check both conditions exactly.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'O(n) time and O(n) space — O(1) space with two rolling variables, since dp[i] only needs dp[i-1] and dp[i-2]. Decode Ways is the gentlest form of sequence DP (a linear recurrence with validity checks, Fibonacci-flavoured), and the same shape solves climbing-stairs and tiling counts.',
        bullets: [
          'O(n) time, O(1) space with rolling variables.',
          'Fibonacci-flavoured linear DP.',
          'Same shape as climbing stairs / tilings.',
        ],
      },
    ],
  },

  // 2-SAT (Phase 34) — module key 'twosat'; demo clauses
  // "1,2;-1,3;-2,-3;2,3"; SCCs {1,2,5} and {0,3,4};
  // assignment x1=F, x2=T, x3=F; 8 steps.
  twosat: {
    title: '2-SAT',
    slides: [
      {
        title: 'The problem',
        body: '2-SAT asks whether a Boolean formula whose clauses each contain exactly two literals can be made true. The demo formula is (x1∨x2) ∧ (¬x1∨x3) ∧ (¬x2∨¬x3) ∧ (x2∨x3). General SAT is NP-complete, but with only two literals per clause the problem becomes polynomial — the trick is to turn it into a graph problem.',
        bullets: [
          'Decide satisfiability of 2-literal clauses.',
          'Demo: 3 variables, 4 clauses.',
          '2-SAT is polynomial; 3-SAT is NP-complete.',
        ],
        tryIt: { module: 'twosat', input: '1,2;-1,3;-2,-3;2,3' },
      },
      {
        title: 'The implication graph',
        body: 'Create two nodes per variable: x and ¬x (the demo has 6 nodes: ¬x1=0, x1=1, ¬x2=2, x2=3, ¬x3=4, x3=5). Clause (a∨b) is logically (¬a→b) and (¬b→a), so it adds those two directed edges. The demo\'s 4 clauses add 8 edges, e.g. (x1∨x2) adds ¬x1→x2 (0→3) and ¬x2→x1 (2→1). An edge u→v means "u true forces v true".',
        bullets: [
          'Two nodes per variable: x and ¬x.',
          'Clause (a∨b) → edges ¬a→b and ¬b→a.',
          'Demo: 6 nodes, 8 edges.',
        ],
      },
      {
        title: 'SCCs decide satisfiability',
        body: 'Run Kosaraju\'s algorithm on the implication graph. The demo components are {1,2,5} and {0,3,4}. The formula is unsatisfiable exactly when some variable x and its negation ¬x share a component — that would force x and ¬x to imply each other. Here no variable is split that way, so a satisfying assignment exists.',
        bullets: [
          'Unsat ⇔ x and ¬x in the same SCC.',
          'Demo SCCs: {1,2,5}, {0,3,4}.',
          'Kosaraju: two DFS passes, O(V+E).',
        ],
        tryIt: { module: 'twosat', input: '1,2;-1,3;-2,-3;2,3' },
      },
      {
        title: 'Reading off the assignment',
        body: 'Kosaraju finds components in reverse topological order of the reversed graph, so a variable is set true when comp[x] comes after comp[¬x]. Demo: x1 is node 1 (first SCC) vs ¬x1 node 0 (second) → x1=F; x2 node 3 (second) vs ¬x2 node 2 (first) → x2=T; x3 node 5 (first) vs ¬x3 node 4 (second) → x3=F. Check: every clause has a true literal.',
        bullets: [
          'x true ⇔ comp[x] > comp[¬x].',
          'Demo assignment: x1=F, x2=T, x3=F.',
          'Verify each clause has a true literal.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Building the graph is O(V+E) with 2n nodes and 2 edges per clause, and Kosaraju is linear — so 2-SAT is O(n + m) overall. The same implication-graph idea powers constraint solving in scheduling, graph bipartition variants, and compiler register allocation problems that reduce to 2-SAT.',
        bullets: [
          'O(n + m) time and space.',
          'Implication graphs encode forced choices.',
          'Used in scheduling and constraint problems.',
        ],
      },
    ],
  },

  // Hamiltonian Cycle (Phase 34) — module key
  // 'hamiltonian'; demo edges
  // (0,1),(0,2),(1,3),(2,3),(3,4),(1,4); cycle
  // [0,1,4,3,2,0]; 3 backtracks; 13 steps.
  hamiltonian: {
    title: 'Hamiltonian Cycle',
    slides: [
      {
        title: 'The problem',
        body: 'A Hamiltonian cycle visits every vertex of a graph exactly once and returns to the start. The demo graph has 5 vertices and edges (0,1),(0,2),(1,3),(2,3),(3,4),(1,4). Unlike Eulerian trails (which use every edge), Hamiltonian cycles are about vertices — and deciding existence is NP-complete, so backtracking search is the standard exact approach.',
        bullets: [
          'Visit every vertex once, return to start.',
          'Demo: 5 vertices, 6 edges.',
          'NP-complete — search is the exact method.',
        ],
        tryIt: { module: 'hamiltonian', input: '0-1,0-2,1-3,2-3,3-4,1-4' },
      },
      {
        title: 'Backtracking from vertex 0',
        body: 'Fix the start at vertex 0 (any cycle can be rotated to start there) and grow a path, always trying unvisited neighbours in ascending id order. The demo places 0, 1, 3, 2 — then vertex 2\'s neighbours (0 and 3) are both used, so the path is stuck at length 4 and the search backtracks.',
        bullets: [
          'Start fixed at 0; neighbours ascending.',
          'Path grows one vertex at a time.',
          'Dead end → pop and try the next neighbour.',
        ],
      },
      {
        title: 'The demo search',
        body: 'Events: place [0,1,3,2], backtrack (remove 2), place [0,1,3,4] — but 4 cannot reach the unvisited 2, so backtrack (remove 4), backtrack again (remove 3), then place [0,1,4,3,2]. The path now has all 5 vertices and 2 connects back to 0, giving the cycle 0→1→4→3→2→0. Three backtracks in total.',
        bullets: [
          '3 backtracks: remove 2, 4, 3.',
          'Winning path: 0,1,4,3,2.',
          'Closing edge 2→0 completes the cycle.',
        ],
        tryIt: { module: 'hamiltonian', input: '0-1,0-2,1-3,2-3,3-4,1-4' },
      },
      {
        title: 'Pruning ideas',
        body: 'Naive backtracking is O(V!), but simple prunes help a lot: a vertex of degree < 2 makes a cycle impossible immediately; if an unvisited vertex has fewer than 2 usable neighbours (unvisited or the path endpoints), cut the branch. Connectivity checks on the remaining graph prune even harder. The DP-over-subsets (Held-Karp style) version runs in O(2^V · V²).',
        bullets: [
          'Degree < 2 → impossible at once.',
          'Prune when a vertex loses its 2 options.',
          'Subset DP: O(2^V · V²) beats O(V!).',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Hamiltonian cycle is the decision version of the travelling salesman problem\'s backbone and appears in routing, genome assembly, and puzzle design. The demo\'s 13 steps show the essence of backtracking: extend, detect failure early, undo, and try the next candidate — the same skeleton as N-Queens and Sudoku.',
        bullets: [
          'Worst case O(V!) for naive search.',
          'Same skeleton as N-Queens / Sudoku.',
          'Backbone of TSP-style routing.',
        ],
      },
    ],
  },

  // Max Independent Set (Phase 34) — module key 'mis';
  // demo tree (0,1),(0,2),(1,3),(1,4),(2,5); post-order
  // [3,4,1,5,2,0]; values 1:(1,2), 0:(4,3); chosen
  // {0,3,4,5}, size 4; 8 steps.
  mis: {
    title: 'Max Independent Set',
    slides: [
      {
        title: 'The problem',
        body: 'An independent set is a set of vertices with no edge between any two of them. The maximum independent set (MIS) is the largest such set. On general graphs this is NP-hard, but on a tree it is solvable in linear time with DP — the demo tree has 6 vertices with edges (0,1),(0,2),(1,3),(1,4),(2,5), rooted at 0.',
        bullets: [
          'Largest set of pairwise non-adjacent vertices.',
          'NP-hard in general, O(n) on trees.',
          'Demo: 6-vertex tree rooted at 0.',
        ],
        tryIt: { module: 'mis', input: '0-1,0-2,1-3,1-4,2-5' },
      },
      {
        title: 'Two values per node',
        body: 'For each vertex v compute include[v] (best independent set in v\'s subtree that contains v) and exclude[v] (best that does not). Taking v forbids its children: include[v] = 1 + Σ exclude[children]. Skipping v frees each child to choose its best: exclude[v] = Σ max(include, exclude)[children]. Leaves get (1, 0).',
        bullets: [
          'include[v] = 1 + Σ exclude[children].',
          'exclude[v] = Σ max(inc, exc)[children].',
          'Leaf values: (1, 0).',
        ],
      },
      {
        title: 'Filling the demo bottom-up',
        body: 'Post-order [3,4,1,5,2,0]. Leaves 3, 4, 5 are (1,0). Node 1: include = 1+0+0 = 1, exclude = 1+1 = 2 — skipping 1 and taking both leaves wins. Node 2: (1,1). Root 0: include = 1 + exclude[1] + exclude[2] = 1+2+1 = 4, exclude = max(1,2)+max(1,1) = 3. The answer is max(4,3) = 4.',
        bullets: [
          'Node 1: (1, 2) — skip it, take the leaves.',
          'Root 0: (4, 3) — answer 4.',
          'Post-order guarantees children first.',
        ],
        tryIt: { module: 'mis', input: '0-1,0-2,1-3,1-4,2-5' },
      },
      {
        title: 'Reconstruction',
        body: 'Walk down from the root: take v when its parent was not taken and include[v] ≥ exclude[v]. Root 0 is taken (4 ≥ 3), which blocks 1 and 2; their children 3, 4, 5 are then free and taken. The chosen set is {0, 3, 4, 5}. Note node 2 ties (1,1) but loses because its parent 0 is in.',
        bullets: [
          'Take v iff parent out and inc ≥ exc.',
          'Chosen: {0, 3, 4, 5}.',
          'Parent inclusion overrides local ties.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'One post-order pass computes both values per node: O(n) time, O(n) space. Tree DP of this include/exclude flavour also solves vertex cover on trees (the complement of MIS), tree matching, and house-robber style problems. On general graphs the same question needs exponential search or approximation.',
        bullets: [
          'O(n) time and space on trees.',
          'Complement of min vertex cover on trees.',
          'Same shape as house robber / tree matching.',
        ],
      },
    ],
  },

  // Dominating Set (Phase 34) — module key
  // 'dominatingset'; demo path of 7 vertices; greedy
  // picks 1, 4, 5; covered [0,1,2] → [0..5] → [0..6];
  // 5 steps.
  dominatingset: {
    title: 'Dominating Set',
    slides: [
      {
        title: 'The problem',
        body: 'A dominating set is a set of vertices such that every vertex is either in the set or adjacent to a member — think placing guards so every vertex is watched. The demo graph is a path of 7 vertices, 0-1-2-3-4-5-6. Minimum dominating set is NP-hard in general, so the visualizer uses the classic greedy approximation.',
        bullets: [
          'Every vertex in the set or next to it.',
          'Demo: path of 7 vertices.',
          'Minimum is NP-hard; greedy approximates.',
        ],
        tryIt: { module: 'dominatingset', input: '0-1,1-2,2-3,3-4,4-5,5-6' },
      },
      {
        title: 'The greedy rule',
        body: 'Repeatedly pick the vertex that covers the most still-uncovered vertices (itself plus its neighbours), breaking ties by lowest id. On the path, every interior vertex covers 3 vertices, so the first pick is vertex 1 (lowest id among the best), covering {0,1,2}. Raw degree alone is not the criterion — only newly covered vertices count.',
        bullets: [
          'Pick max newly-covered gain; ties → low id.',
          'First pick: 1 covers {0,1,2}.',
          'Gain counts only uncovered vertices.',
        ],
      },
      {
        title: 'The demo picks',
        body: 'After 1, the uncovered vertices are {3,4,5,6}. Vertex 4 covers {3,4,5} — gain 3, the best — so it is picked, leaving only {6}. Now vertex 5 (covers {4,5,6}) and vertex 6 (covers {5,6}) both gain exactly 1 new vertex; the tie goes to the lower id, 5. Final set {1, 4, 5}, and all 7 vertices are covered.',
        bullets: [
          'Picks: 1 → 4 → 5.',
          'Last pick is a tie broken by id.',
          'Final set {1, 4, 5} covers all 7.',
        ],
        tryIt: { module: 'dominatingset', input: '0-1,1-2,2-3,3-4,4-5,5-6' },
      },
      {
        title: 'How good is greedy?',
        body: 'Greedy set cover guarantees an approximation within a factor of ln(n)+1 of optimal in general. On this path it is actually optimal: each vertex dominates at most 3 path vertices, so 2 vertices cover at most 6 < 7 — at least 3 are needed, and greedy finds 3. On trees, an exact O(n) DP exists (place guards bottom-up).',
        bullets: [
          'Greedy: within ln(n)+1 of optimal.',
          'Demo: greedy 3 = optimal 3.',
          'Trees admit an exact O(n) DP.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Each round scans all vertices to find the best gain: O(V·(V+E)) in the naive form, easily fast enough here. Dominating sets model sensor placement, network monitoring, and facility location — anywhere a few chosen nodes must "see" everything.',
        bullets: [
          'O(V·(V+E)) naive greedy.',
          'Models sensors, guards, monitors.',
          'Close cousin of set cover / vertex cover.',
        ],
      },
    ],
  },

  // Regex Matching (Phase 34) — module key 'regexmatch';
  // demo s = "aab", p = "c*a*b" → true; table
  // [[1,0,1,0,1,0],[0,0,0,1,1,0],[0,0,0,0,1,0],
  // [0,0,0,0,0,1]]; 15 cells; 17 steps.
  regexmatch: {
    title: 'Regex Matching',
    slides: [
      {
        title: 'The problem',
        body: 'Given a string s and a pattern p with "." (any single character) and "*" (zero or more of the preceding element), decide whether p matches the whole of s. The demo asks whether "c*a*b" matches "aab". The answer is yes: c* matches nothing, a* matches "aa", b matches "b". Dynamic programming over prefixes settles it without backtracking blow-ups.',
        bullets: [
          '"." = any char; "x*" = zero or more x.',
          'Demo: "c*a*b" vs "aab" → true.',
          'Whole-string match, not substring.',
        ],
        tryIt: { module: 'regexmatch', input: 'aab' },
      },
      {
        title: 'The DP table',
        body: 'dp[i][j] is true when the first i characters of s match the first j characters of p. dp[0][0] = true (empty matches empty). The first row propagates through stars: dp[0][j] = dp[0][j-2] when p[j-1] is "*", because "x*" can match zero x\'s — in the demo dp[0][2] and dp[0][4] are true ("c*" and "c*a*" both match "").',
        bullets: [
          'dp[i][j]: s[0..i) matches p[0..j).',
          'dp[0][0] = true.',
          'First row: stars can vanish (j-2).',
        ],
      },
      {
        title: 'The recurrence',
        body: 'If p[j-1] is a letter or ".", it must match s[i-1] and the rest must match: dp[i][j] = dp[i-1][j-1] and (p[j-1]==\'.\' or p[j-1]==s[i-1]). If p[j-1] is "*", there are two options: use the "x*" zero times — dp[i][j-2] — or let it consume s[i-1] (when x matches it) and stay in the same column: dp[i-1][j]. The demo fills 15 cells row by row.',
        bullets: [
          'Letter/".": diagonal dp[i-1][j-1] + char match.',
          '"*": dp[i][j-2] OR (dp[i-1][j] + char match).',
          '15 cells filled row-major in the demo.',
        ],
        tryIt: { module: 'regexmatch', input: 'aab' },
      },
      {
        title: 'Reading the demo table',
        body: 'The table is [[1,0,1,0,1,0],[0,0,0,1,1,0],[0,0,0,0,1,0],[0,0,0,0,0,1]]. Row 1 ("a") first becomes true at "c*a" — the a* consumed one a. Row 2 ("aa") is true only at "c*a*". Row 3 ("aab") is true only at the full pattern: the final b must be matched by the pattern\'s b. dp[3][5] = 1 is the answer.',
        bullets: [
          'Row 1: true from "c*a" onward.',
          'Row 2: true only at "c*a*".',
          'dp[3][5] = 1 → match.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'O(|s|·|p|) time and space, reducible to two rows. This DP is the textbook core of pattern matching; real regex engines use automata (Thompson NFA simulation gives the same linear-in-s guarantee), but the DP table is the clearest way to see why "c*a*b" matches "aab" and "a*b" would not match "b" without the star-zero rule.',
        bullets: [
          'O(|s|·|p|) time, O(|p|) with two rows.',
          'Same idea as NFA simulation.',
          'The star-zero rule is the crux.',
        ],
      },
    ],
  },

  // Wildcard Matching (Phase 34) — module key
  // 'wildcardmatch'; demo s = "adceb", p = "*a*b" → true;
  // table [[1,1,0,0,0],[0,1,1,1,0],[0,1,0,1,0],
  // [0,1,0,1,0],[0,1,0,1,0],[0,1,0,1,1]]; 20 cells;
  // 22 steps.
  wildcardmatch: {
    title: 'Wildcard Matching',
    slides: [
      {
        title: 'The problem',
        body: 'Wildcard matching asks whether a pattern with "?" (any single character) and "*" (any sequence of characters, possibly empty) matches a whole string. The demo checks "*a*b" against "adceb": the first "*" matches "", "a" matches "a", the second "*" matches "dce", and "b" matches "b" — a match. This is the glob matching used by shells for filenames.',
        bullets: [
          '"?" = one char; "*" = any run (incl. empty).',
          'Demo: "*a*b" vs "adceb" → true.',
          'This is shell-style glob matching.',
        ],
        tryIt: { module: 'wildcardmatch', input: 'adceb' },
      },
      {
        title: 'How "*" differs from regex',
        body: 'In regex, "*" repeats the element before it, so "a*" means zero or more a\'s and the DP looks back two columns to skip the pair. In wildcard matching, "*" stands alone and absorbs any characters at all — the DP looks back just one column. Confusing the two is the classic interview trap; the demo pattern "*a*b" would be invalid regex (a leading "*" has nothing to repeat).',
        bullets: [
          'Regex "*": repeats previous element.',
          'Wildcard "*": absorbs any run.',
          'Leading "*" is legal here, not in regex.',
        ],
      },
      {
        title: 'The recurrence',
        body: 'dp[i][j] means s[0..i) matches p[0..j). dp[0][0] = true, and the first row propagates through leading stars: dp[0][j] = dp[0][j-1]. For a letter or "?": dp[i][j] = dp[i-1][j-1] when the characters match. For "*": dp[i][j] = dp[i][j-1] (star matches nothing more) OR dp[i-1][j] (star absorbs s[i-1] and stays). The demo fills 20 cells.',
        bullets: [
          'Letter/"?": diagonal dp[i-1][j-1].',
          '"*": dp[i][j-1] OR dp[i-1][j].',
          '20 cells filled row-major in the demo.',
        ],
        tryIt: { module: 'wildcardmatch', input: 'adceb' },
      },
      {
        title: 'Reading the demo table',
        body: 'The table is [[1,1,0,0,0],[0,1,1,1,0],[0,1,0,1,0],[0,1,0,1,0],[0,1,0,1,0],[0,1,0,1,1]]. Column 1 (pattern "*") is all true — a lone star matches every prefix. Column 3 ("*a*") turns true from row 1 onward and stays true: once the "a" is matched, the trailing star absorbs everything. Only the last row reaches column 4, where the final "b" matches: dp[5][4] = 1.',
        bullets: [
          'Column "*": all true.',
          'Column "*a*": true from row 1 on.',
          'dp[5][4] = 1 → match.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'O(|s|·|p|) time and space (two rows suffice). A greedy two-pointer algorithm with backtracking to the last "*" achieves the same result in O(|s|·|p|) worst case but O(1) space. Glob matching appears in shells, build tools, and file search — and its DP is a clean warm-up for edit distance.',
        bullets: [
          'O(|s|·|p|) DP; greedy variant O(1) space.',
          'Powers shell globs and file search.',
          'Warm-up for edit distance DP.',
        ],
      },
    ],
  },

  // Palindrome Partitioning (Phase 34) — module key
  // 'palpartition'; demo s = "aab" → 2 partitions;
  // pal [[1,1,0],[0,1,0],[0,0,1]]; 7 cuts; 9 steps.
  palpartition: {
    title: 'Palindrome Partitioning',
    slides: [
      {
        title: 'The problem',
        body: 'Split a string into pieces so that every piece is a palindrome, and enumerate (or count) all such partitions. The demo string "aab" has exactly 2: [a, a, b] and [aa, b]. The whole string is not a palindrome, and "ab" is not either, which rules out the other splits. The approach pairs a palindrome table with a DFS over cut positions.',
        bullets: [
          'Every piece must be a palindrome.',
          'Demo "aab" → 2 partitions.',
          'Palindrome table + DFS over cuts.',
        ],
        tryIt: { module: 'palpartition', input: 'aab' },
      },
      {
        title: 'The palindrome table',
        body: 'pal[i][j] tells whether s[i..j] is a palindrome. Single characters are trivially palindromes; longer substrings use pal[i][j] = (s[i]==s[j] and pal[i+1][j-1]), filled by increasing length so the inner substring is already known. For "aab": pal = [[1,1,0],[0,1,0],[0,0,1]] — "aa" qualifies, "ab" and "aab" do not. The table is computed once at build and carried on every step.',
        bullets: [
          'pal[i][j] = ends match AND inside palindrome.',
          'Fill by increasing substring length.',
          'Demo pal: [[1,1,0],[0,1,0],[0,0,1]].',
        ],
      },
      {
        title: 'The DFS over cuts',
        body: 'From a start position, try every end: if pal[start][end] holds, take s[start..end] as the next piece and recurse from end+1; reaching the end of the string records a partition. The demo makes 7 cut checks in DFS order: (0,0)✓, (1,1)✓, (2,2)✓ → partition [a,a,b]; (1,2)✗; (0,1)✓, (2,2)✓ → partition [aa,b]; (0,2)✗. Failed checks prune immediately.',
        bullets: [
          '7 cut checks; 2 fail and prune.',
          'Partitions found: [a,a,b], [aa,b].',
          'Each step shows partitions found so far.',
        ],
        tryIt: { module: 'palpartition', input: 'aab' },
      },
      {
        title: 'Counting without enumerating',
        body: 'If only the number of partitions (or the minimum cuts) is needed, DP over prefixes avoids the exponential enumeration: let ways[i] be the number of valid partitions of s[0..i); ways[0] = 1 and ways[i] = Σ ways[j] over j < i with pal[j][i-1]. For "aab" that gives ways = [1,1,2,2] — the same 2, computed in O(n²).',
        bullets: [
          'ways[i] = Σ ways[j] where pal[j][i-1].',
          'Demo ways: [1,1,2,2] → 2.',
          'Min-cuts variant: minimise pieces instead.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'Building the table is O(n²); the DFS is O(n · 2^n) worst case because the number of partitions itself can be exponential ("aaaa" has 8). Palindrome partitioning is a staple interview problem precisely because it combines a DP table with backtracking — and the min-cuts variant is pure DP on the same table.',
        bullets: [
          'Table O(n²); enumeration can be exponential.',
          'DP table + backtracking combo.',
          'Min-cuts variant reuses the same table.',
        ],
      },
    ],
  },

  // Distinct Subsequences (Phase 34) — module key
  // 'distinctsubseq'; demo s = "babgbag", t = "bag" → 5;
  // table [[1,0,0,0],[1,1,0,0],[1,1,1,0],[1,2,1,0],
  // [1,2,1,1],[1,3,1,1],[1,3,4,1],[1,3,4,5]]; 21 cells;
  // 23 steps.
  distinctsubseq: {
    title: 'Distinct Subsequences',
    slides: [
      {
        title: 'The problem',
        body: 'Count how many ways a target string t appears as a subsequence of s — choosing increasing indices in s that spell t, with different index choices counting as different ways. The demo counts "bag" inside "babgbag": the answer is 5. Brute force over subsets is exponential; a two-dimensional DP counts them all in one pass.',
        bullets: [
          'Count index choices spelling t inside s.',
          'Demo: "bag" in "babgbag" → 5.',
          'Subsequence: order kept, gaps allowed.',
        ],
        tryIt: { module: 'distinctsubseq', input: 'babgbag' },
      },
      {
        title: 'The recurrence',
        body: 'dp[i][j] counts ways for t[0..j) to appear in s[0..i). The empty target appears exactly once in any prefix: dp[i][0] = 1. For the rest: always allow skipping s[i-1], giving dp[i-1][j]; and when s[i-1] == t[j-1], also allow using it, adding dp[i-1][j-1]. So dp[i][j] = dp[i-1][j] + (match ? dp[i-1][j-1] : 0).',
        bullets: [
          'dp[i][0] = 1 (empty target, one way).',
          'Skip s[i-1]: dp[i-1][j].',
          'On match, also add dp[i-1][j-1].',
        ],
      },
      {
        title: 'Filling the demo table',
        body: 'The table rows are prefixes of "babgbag": [1,0,0,0], [1,1,0,0], [1,1,1,0], [1,2,1,0], [1,2,1,1], [1,3,1,1], [1,3,4,1], [1,3,4,5]. Watch column 1 ("b"): it reaches 3 because "babgbag" has three b\'s. Column 2 ("ba") jumps to 4 at the second a (row 6): each a can pair with every earlier b. The final cell dp[7][3] = 5 counts the full "bag".',
        bullets: [
          'Column "b" reaches 3 (three b\'s).',
          'Column "ba" jumps 1 → 4 at row 6.',
          'dp[7][3] = 5 is the answer.',
        ],
        tryIt: { module: 'distinctsubseq', input: 'babgbag' },
      },
      {
        title: 'Why the two terms do not double-count',
        body: 'Every valid index choice either uses position i-1 of s or it does not — the two cases are disjoint and exhaustive. When s[i-1] matches t[j-1], choices using it correspond exactly to ways of spelling t[0..j-1) in s[0..i-1); choices skipping it are counted by dp[i-1][j]. When there is no match, only the skip case exists, so the count simply carries down.',
        bullets: [
          'Use-it vs skip-it: disjoint cases.',
          'No match → count carries from above.',
          'Counts can grow exponentially — use long/BigInt.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'O(|s|·|t|) time and space, reducible to a single row updated right-to-left (each cell needs the previous row\'s j and j-1). Subsequence counting underlies sequence-alignment scoring and pattern-embedding counts in bioinformatics, and the recurrence is the counting cousin of the LCS/edit-distance family.',
        bullets: [
          'O(|s|·|t|), one row with right-to-left fill.',
          'Counting cousin of LCS / edit distance.',
          'Used in sequence alignment scoring.',
        ],
      },
    ],
  },

  // Matrix Exponentiation (Phase 34) — module key
  // 'matexp'; demo M = "1,1;1,0", n = 10 →
  // [[89,55],[55,34]]; bit steps (10,0), (5,1), (2,0),
  // (1,1); 6 steps.
  matexp: {
    title: 'Matrix Exponentiation',
    slides: [
      {
        title: 'The problem',
        body: 'Raise a square matrix to the n-th power. Multiplying naively takes n-1 matrix multiplications; binary exponentiation (exponentiation by squaring) needs only O(log n). The demo raises the Fibonacci matrix [[1,1],[1,0]] to the 10th power, getting [[89,55],[55,34]] — note M^n = [[F(n+1), F(n)], [F(n), F(n-1)]], so this computes F(10) = 55 in 4 bit steps.',
        bullets: [
          'Compute M^n in O(log n) multiplications.',
          'Demo: [[1,1],[1,0]]^10 = [[89,55],[55,34]].',
          'Fibonacci falls out of the demo matrix.',
        ],
        tryIt: { module: 'matexp', input: '1,1;1,0' },
      },
      {
        title: 'The binary method',
        body: 'Write n in binary and process bits from least significant upward. Keep result = identity and base = M. At each bit: if the bit is 1, result = result × base; then square base (base = base × base) and shift to the next bit. When bit k is set, base holds M^(2^k), so result accumulates exactly the powers whose bits are set.',
        bullets: [
          'result = I, base = M.',
          'Bit set → result = result × base.',
          'Every step: base = base × base.',
        ],
      },
      {
        title: 'The demo, bit by bit',
        body: 'n = 10 = 1010₂. Bit steps (remaining, bit): (10,0) — result stays I, base M. (5,1) — result = I × M² = [[2,1],[1,1]], base [[2,1],[1,1]]. (2,0) — result unchanged, base squares to M⁴ = [[5,3],[3,2]]. (1,1) — result = [[2,1],[1,1]] × [[34,21],[21,13]] = [[89,55],[55,34]]. The table shows the result after each multiply; aux carries the base before squaring.',
        bullets: [
          'Bits LSB-first: 0, 1, 0, 1.',
          'After bit 2: result [[2,1],[1,1]].',
          'Final: [[89,55],[55,34]].',
        ],
        tryIt: { module: 'matexp', input: '1,1;1,0' },
      },
      {
        title: 'Why the identity matters',
        body: 'Starting result at the identity matrix is the multiplicative analogue of starting a product at 1: it makes the first fold-in exact and handles n = 0 (M^0 = I) for free. The same pattern — identity element, squaring, fold on set bits — powers fast exponentiation for numbers, modular arithmetic, and linear recurrences of any order.',
        bullets: [
          'Identity = neutral element for ×.',
          'n = 0 returns I automatically.',
          'Same pattern: numbers, modpow, recurrences.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'O(log n) matrix multiplications; for a k×k matrix each costs O(k³) naively, so O(k³ log n) total — here k=2, so each multiply is 8 scalar multiplications. Linear recurrences (Fibonacci, tiling counts, linear DP with fixed transitions) all reduce to matrix powers, turning O(n) iterations into O(log n).',
        bullets: [
          'O(k³ log n); k=2 here.',
          'Linear recurrences → matrix powers.',
          'O(n) iteration becomes O(log n).',
        ],
      },
    ],
  },

  // Spiral Generation (Phase 34) — module key
  // 'spiralgen'; demo n = 4; grid
  // [[1,2,3,4],[12,13,14,5],[11,16,15,6],[10,9,8,7]];
  // first (0,0,1), last (2,1,16); 18 steps.
  spiralgen: {
    title: 'Spiral Generation',
    slides: [
      {
        title: 'The problem',
        body: 'Generate an n×n matrix filled with 1..n² in clockwise spiral order, starting at the top-left. The demo builds the 4×4: [[1,2,3,4],[12,13,14,5],[11,16,15,6],[10,9,8,7]]. This is the inverse of Spiral Order (which reads an existing matrix in spiral order) — here we write the numbers instead.',
        bullets: [
          'Fill 1..n² clockwise from top-left.',
          'Demo 4×4 ends with 16 at (2,1).',
          'Inverse of the Spiral Order reader.',
        ],
        tryIt: { module: 'spiralgen', input: '4' },
      },
      {
        title: 'Four boundaries',
        body: 'Track top, bottom, left, right — the rectangle not yet filled. One ring is four passes: top row left→right, right column top→bottom, bottom row right→left, left column bottom→top. After each pass, shrink that boundary inward. The demo\'s outer ring writes 1-4 across the top, 5-7 down the right, 8-10 along the bottom reversed, and 11-12 up the left.',
        bullets: [
          'Boundaries: top, bottom, left, right.',
          'Four passes per ring, shrink after each.',
          'Outer ring of demo: 1..12.',
        ],
      },
      {
        title: 'The inner ring and the guards',
        body: 'The second ring is the 2×2 centre: 13 at (1,1), 14 at (1,2), 15 at (2,2), 16 at (2,1). The bottom and left passes are guarded (only run when top≤bottom / left≤right) so that when a ring collapses to a single row or column — the centre of odd-sized spirals — cells are not written twice. The demo places 16 cells, one per step.',
        bullets: [
          'Inner ring: 13, 14, 15, 16.',
          'Guards prevent double-writing a collapsed ring.',
          'One step per cell placed.',
        ],
        tryIt: { module: 'spiralgen', input: '4' },
      },
      {
        title: 'Common pitfalls',
        body: 'Three classic bugs: forgetting to shrink a boundary (the walk re-enters filled cells), running the bottom/left passes unguarded (odd n overwrites the centre row), and starting the right-column pass at the corner already written by the top pass. Writing the four passes with explicit boundary updates — as the demo does — avoids all three.',
        bullets: [
          'Shrink every boundary after its pass.',
          'Guard bottom/left passes for odd n.',
          'Don\'t rewrite the shared corner.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'O(n²) time — every cell written once — and O(1) extra space beyond the output grid. Spiral traversal patterns show up in image processing, matrix printing problems, and as a boundary-discipline exercise: the whole algorithm is four loops and four counters kept in sync.',
        bullets: [
          'O(n²) time, O(1) extra space.',
          'Four loops, four counters.',
          'Boundary discipline is the whole skill.',
        ],
      },
    ],
  },

  // Reshape Matrix (Phase 34) — module key 'reshape';
  // demo "1,2;3,4;5,6" (3×2) → 2×3 [[1,2,3],[4,5,6]];
  // 6 elements; 8 steps.
  reshape: {
    title: 'Reshape Matrix',
    slides: [
      {
        title: 'The problem',
        body: 'Reshape a matrix to a new number of rows and columns, keeping the elements in row-major order. The demo takes the 3×2 matrix [[1,2],[3,4],[5,6]] and reshapes it to 2×3, giving [[1,2,3],[4,5,6]]. The reshape is only possible when rows×cols of the new shape equals the element count — 6 elements can become 2×3, 1×6 or 6×1, but not 2×2.',
        bullets: [
          'Rearrange elements, keep row-major order.',
          'Demo: 3×2 → 2×3.',
          'Valid iff new R×C = element count.',
        ],
        tryIt: { module: 'reshape', input: '1,2;3,4;5,6' },
      },
      {
        title: 'Flatten, then refill',
        body: 'The whole algorithm is two ideas: read the old matrix row by row into a flat list [1,2,3,4,5,6], then write that list into the new grid row by row. Element at flat index k goes to (k // newCols, k % newCols). In the demo, value 5 is flat index 4 → row 4//3 = 1, column 4%3 = 1, landing at (1,1).',
        bullets: [
          'Flatten row-major, refill row-major.',
          'k → (k // C, k % C).',
          'Demo: 5 (index 4) → (1,1).',
        ],
      },
      {
        title: 'The demo step by step',
        body: 'Six elements move one per step: 1→(0,0), 2→(0,1), 3→(0,2), 4→(1,0), 5→(1,1), 6→(1,2). Notice 3 was at (1,0) in the old 3×2 but lands at (0,2) in the new 2×3 — positions change, order does not. The build step shows the empty new grid; the final step shows [[1,2,3],[4,5,6]].',
        bullets: [
          '6 moves, one per step.',
          'Positions change; order is preserved.',
          'Final: [[1,2,3],[4,5,6]].',
        ],
        tryIt: { module: 'reshape', input: '1,2;3,4;5,6' },
      },
      {
        title: 'Doing it without the flat list',
        body: 'The intermediate list is optional: iterate the old matrix with a running counter k and write each element straight to (k // newCols, k % newCols) in the new grid. That is O(1) extra space beyond the output. The reverse mapping — where new cell (r,c) came from — is flat index r*newCols + c, then (idx // oldCols, idx % oldCols) in the old grid.',
        bullets: [
          'Streaming version: O(1) extra space.',
          'Forward: k → (k // C, k % C).',
          'Reverse: (r,c) → flat r*C + c → old cell.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'O(R·C) time — each element moves once — and O(R·C) space for the result (O(1) extra with the streaming version). Reshape is the bread and butter of tensor libraries: NumPy\'s reshape, and the flatten/expand operations inside neural networks, are exactly this index arithmetic, usually as a view with no copying at all.',
        bullets: [
          'O(R·C) time, O(1) extra space streaming.',
          'Same arithmetic as NumPy reshape.',
          'Tensor views avoid the copy entirely.',
        ],
      },
    ],
  },

  // Toeplitz Check (Phase 34) — module key 'toeplitz';
  // demo "1,2,3;4,1,2;5,4,1" → true; 4 checks;
  // false instance [[1,2],[2,2]]; 6 steps.
  toeplitz: {
    title: 'Toeplitz Check',
    slides: [
      {
        title: 'The problem',
        body: 'A Toeplitz matrix has constant values along every descending diagonal (top-left to bottom-right). The demo matrix [[1,2,3],[4,1,2],[5,4,1]] is Toeplitz: the main diagonal is 1,1,1; the diagonal above it is 2,2; below it 4,4; the corners 3 and 5 stand alone. The task is to verify this property efficiently.',
        bullets: [
          'Every descending diagonal constant.',
          'Demo 3×3 → true.',
          'Diagonals: 1s, 2s, 4s, plus corners 3, 5.',
        ],
        tryIt: { module: 'toeplitz', input: '1,2,3;4,1,2;5,4,1' },
      },
      {
        title: 'One comparison per cell',
        body: 'A diagonal is constant exactly when every cell equals its upper-left neighbour. So compare each cell (r,c) with r≥1, c≥1 against (r-1,c-1): if all match, every diagonal is constant by chaining. The demo makes 4 comparisons — (1,1), (1,2), (2,1), (2,2) — and all pass, so the answer is true.',
        bullets: [
          'Compare (r,c) with (r-1,c-1).',
          'Equality chains along the diagonal.',
          'Demo: 4 checks, all pass.',
        ],
      },
      {
        title: 'The failing case',
        body: 'The matrix [[1,2],[2,2]] fails at its only check: cell (1,1)=2 versus cell (0,0)=1. One mismatch anywhere makes the whole matrix non-Toeplitz, and the check can stop early. Note the first row and first column are never compared as targets — they define the diagonal values everything else must match.',
        bullets: [
          '[[1,2],[2,2]] fails at (1,1) vs (0,0).',
          'Early exit on first mismatch.',
          'First row/column set the diagonal values.',
        ],
        tryIt: { module: 'toeplitz', input: '1,2,3;4,1,2;5,4,1' },
      },
      {
        title: 'Counting the diagonals',
        body: 'An R×C matrix has R+C-1 descending diagonals, each determined by its first cell in the top row or left column. That is why a Toeplitz matrix is fully described by R+C-1 numbers instead of R·C — the structure that makes Toeplitz systems cheap to store and solve (convolution matrices are Toeplitz).',
        bullets: [
          'R+C-1 diagonals total.',
          'Described by R+C-1 numbers, not R·C.',
          'Convolution matrices are Toeplitz.',
        ],
      },
      {
        title: 'Complexity & why it matters',
        body: 'O(R·C) time — (R-1)·(C-1) comparisons — and O(1) extra space. Toeplitz structure appears in signal processing (convolution), linear recurrences, and fast solvers (Levinson recursion solves Toeplitz systems in O(n²)). The check itself is a model of "verify a global property with local comparisons".',
        bullets: [
          'O(R·C) time, O(1) space.',
          'Global property, local comparisons.',
          'Underpins convolution and fast solvers.',
        ],
      },
    ],
  },
};

export const LECTURE_MODULES = Object.keys(LECTURE_DATA);
