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
};

export const LECTURE_MODULES = Object.keys(LECTURE_DATA);
