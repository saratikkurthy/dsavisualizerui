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
};

export const LECTURE_MODULES = Object.keys(LECTURE_DATA);
