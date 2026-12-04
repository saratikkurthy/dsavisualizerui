// Guided lessons (Phase 35) — step-by-step lessons in the style
// of byte-sized-algorithms ("Algo Lab"): one idea per step, a
// live visualization frame, a callout, and pseudocode that
// highlights in sync.
//
// Lesson shape:
//   id         — stable key (URL ?lesson=<id>, progress map key)
//   title      — display title
//   concept    — the CONCEPT tag shown in the player
//   group      — TOPIC_GROUPS id (TopicNav.jsx) for sidebar
//                grouping + per-module progress counts
//   summary    — one line for the lesson home + sidebar
//   minutes    — rough reading time label
//   canvas     — renderer kind for LessonCanvas:
//                'bars' | 'boxes' | 'graph' | 'stack' | 'queue' |
//                'hash' | 'bigo' | 'callstack'
//   traces     — named backend traces fetched once when the
//                lesson opens: { path, body, initialData }.
//                `initialData` is the array shown by a step with
//                at:'initial' (before any trace step runs).
//                Graph traces leave it null — the player takes
//                nodes/edges from the first trace step instead.
//   pseudocode — { title, lines } for PseudocodePanel. Backend
//                line numbers (compare=2, swap=3, final=0) are
//                too coarse for teaching, so every step carries
//                its own `line` override (1-based).
//   counterSpec— counters card rows: { label, from } computes
//                from the trace frame ('comparisons' | 'swaps'
//                | 'visited' | 'probes' | 'size'), { label,
//                value } is static. A step may override the
//                whole card with its own `counters` array
//                ({ label, value } rows, values may be strings
//                like a queue's contents).
//   tryIt      — { module, input } for the "Open in visualizer"
//                button on the final step (App's handleTryIt).
//   steps      — ordered lesson steps:
//     title, body (2–3 plain sentences),
//     callout: { type: 'KEY IDEA'|'NOTICE'|'WATCH'|'EXAMPLE',
//                text } | null,
//     trace: trace key (default 'main'),
//     at: 'initial' | trace step index | 'last',
//     line: pseudocode line to highlight (1-based, 0 = none),
//     canvas: per-step renderer override (Stack & Queue),
//     counters: per-step counters card override,
//     scene: params for scene canvases — Big-O { n, spotlight },
//            call stack { frames: [{ call, note, state,
//            result }] } with state 'active' | 'waiting' |
//            'returned'.
//
// Every `at` index below was verified by simulating the Java
// services (SortingService.bubbleSort, SearchService.
// binarySearch, GraphService.bfs/dfs, StackService,
// QueueService, HashTableService.insert/search) in Python
// (~/workspace/.tmp/p35-sim/sim_lessons.py) — the traces are
// deterministic, so the frames match what the backend returns.

export const LESSONS = [
  {
    id: 'big-o',
    title: 'Big-O Notation',
    concept: 'Complexity',
    group: 'sorting',
    summary: 'How work grows with input size — one cube is one step.',
    minutes: 5,
    canvas: 'bigo',
    traces: {},
    pseudocode: {
      title: 'Pseudocode — the five growth classes',
      lines: [
        '// O(1) — constant',
        'x = a[0]                      // 1 step, any n',
        '// O(log n) — logarithmic',
        'while lo <= hi: halve range   // binary search',
        '// O(n) — linear',
        'for each item: check it       // one pass',
        '// O(n log n) — linearithmic',
        'sort: split, sort, merge      // merge sort',
        '// O(n²) — quadratic',
        'for each pair: compare        // nested loops',
      ],
    },
    tryIt: { module: 'complexity', input: null },
    steps: [
      {
        title: 'One cube, one step',
        body: 'Big-O describes how the amount of work grows as the input grows. Here every cube is one step of work, and each platform is a different growth pattern for an input of size n. Start small: n = 2.',
        callout: {
          type: 'KEY IDEA',
          text: 'Big-O is about growth, not exact counts — how fast the work multiplies when n grows.',
        },
        line: 0,
        scene: { n: 2, spotlight: 'all' },
      },
      {
        title: 'O(1) — constant',
        body: 'Reading a[0] takes one step whether the array has 2 items or 2 million. The platform never grows: always a single cube.',
        callout: {
          type: 'EXAMPLE',
          text: 'Array index access, hash lookup on average, pushing onto a stack.',
        },
        line: 2,
        scene: { n: 2, spotlight: 'const' },
      },
      {
        title: 'O(log n) — logarithmic',
        body: 'Binary search halves the remaining range every step, so the work grows very slowly. Even at n = 64 it needs only 7 steps — the platform barely grows.',
        callout: {
          type: 'NOTICE',
          text: 'Doubling n adds just one step. That is why binary search feels instant.',
        },
        line: 4,
        scene: { n: 8, spotlight: 'log' },
      },
      {
        title: 'O(n) — linear',
        body: 'A single pass over the data does one step per item: n items, n steps. Double the input and the work exactly doubles.',
        callout: {
          type: 'EXAMPLE',
          text: 'Scanning a list for a value, summing an array, printing every element.',
        },
        line: 6,
        scene: { n: 8, spotlight: 'lin' },
      },
      {
        title: 'O(n log n) — linearithmic',
        body: 'Good sorting algorithms do about n × log n steps: log n rounds of work, each touching all n items. It grows faster than linear, but far slower than quadratic.',
        callout: {
          type: 'KEY IDEA',
          text: 'Merge sort and heap sort live here — this is the practical speed limit for comparison sorting.',
        },
        line: 8,
        scene: { n: 8, spotlight: 'nlogn' },
      },
      {
        title: 'O(n²) — quadratic',
        body: 'Nested loops compare every pair: n × n steps. At n = 8 that is already 64 cubes — the hatched platform dwarfs the others. Watch what happens when n doubles.',
        callout: {
          type: 'WATCH',
          text: 'Doubling n quadruples the work. O(n²) is fine for small inputs and painful for large ones.',
        },
        line: 10,
        scene: { n: 8, spotlight: 'quad' },
      },
      {
        title: 'Now double n — twice',
        body: 'At n = 32 the quadratic platform needs 1,024 steps while binary search needs 6. The gap between growth classes explodes as n grows — that gap is the whole point of Big-O.',
        callout: {
          type: 'NOTICE',
          text: 'Try the slider and the ÷2 / ×2 buttons: O(n²) is capped at 256 drawn cubes, with a "+N more" note.',
        },
        line: 10,
        scene: { n: 32, spotlight: 'quad' },
      },
      {
        title: 'The takeaway',
        body: 'When you pick an algorithm, you are picking a growth curve. For big inputs, a better Big-O beats a faster computer every time. Keep these five shapes in mind — every visualizer in this app reports its complexity.',
        callout: {
          type: 'KEY IDEA',
          text: 'O(1) < O(log n) < O(n) < O(n log n) < O(n²). The Complexity page lists where each algorithm sits.',
        },
        line: 0,
        scene: { n: 16, spotlight: 'all' },
      },
    ],
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    concept: 'Searching',
    group: 'searching',
    summary: 'Find a value in a sorted array by halving the range.',
    minutes: 4,
    canvas: 'boxes',
    traces: {
      main: {
        path: '/api/search/binary',
        body: {
          values: [3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47, 51, 55, 59],
          target: 43,
        },
        initialData: [3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47, 51, 55, 59],
      },
    },
    pseudocode: {
      title: 'Pseudocode — Binary Search',
      lines: [
        'lo = 0; hi = n - 1',
        'while lo <= hi',
        '  mid = (lo + hi) / 2',
        '  if a[mid] == target: return mid',
        '  if a[mid] < target: lo = mid + 1',
        '  else: hi = mid - 1',
      ],
    },
    counterSpec: [
      { label: 'Probes so far', from: 'probes' },
      { label: 'Array size (n)', from: 'size' },
      { label: 'Worst-case probes', value: 5 },
    ],
    tryIt: {
      module: 'search',
      input: '3,7,11,15,19,23,27,31,35,39,43,47,51,55,59',
    },
    steps: [
      {
        title: 'The setup',
        body: 'We need to find 43 in this sorted array of 15 values. Checking one by one could take 15 looks. Binary search instead checks the middle and throws away half the array each time.',
        callout: {
          type: 'KEY IDEA',
          text: 'Binary search only works on sorted data — the order is what lets us discard half.',
        },
        at: 'initial',
        line: 1,
      },
      {
        title: 'First probe: the middle',
        body: 'The middle of indexes 0–14 is index 7, value 31. Since 31 < 43, the target must be in the right half — everything up to index 7 is eliminated in one step.',
        callout: {
          type: 'NOTICE',
          text: 'One comparison removed 8 of 15 candidates. That is the halving at work.',
        },
        at: 0,
        line: 5,
      },
      {
        title: 'Probe the new middle',
        body: 'Now the range is indexes 8–14, middle index 11, value 47. This time 47 > 43, so we keep the left part of the remaining range: indexes 8–10.',
        callout: null,
        at: 1,
        line: 6,
      },
      {
        title: 'Narrowing in',
        body: 'Middle of 8–10 is index 9, value 39. Still smaller than 43, so only index 10 remains. Three probes have cornered the target.',
        callout: {
          type: 'WATCH',
          text: 'Each probe halves what is left: 15 → 7 → 3 → 1 candidates.',
        },
        at: 2,
        line: 5,
      },
      {
        title: 'Found it',
        body: 'Index 10 holds 43 — found in 4 probes. A linear scan would have checked 11 values to get here.',
        callout: {
          type: 'KEY IDEA',
          text: 'Binary search is O(log n): 15 items need at most 5 probes, a million items at most 21.',
        },
        at: 3,
        line: 4,
      },
      {
        title: 'Why it matters',
        body: 'If the range empties without a match (lo passes hi), the value is not in the array. Try it in the Search visualizer with target 43 — then try an absent value like 44 and watch the range close.',
        callout: {
          type: 'EXAMPLE',
          text: 'The same halving idea powers the O(log n) platform in the Big-O lesson.',
        },
        at: 'last',
        line: 2,
      },
    ],
  },
  {
    id: 'bubble-sort',
    title: 'Bubble Sort',
    concept: 'Sorting',
    group: 'sorting',
    summary: 'Compare neighbours, swap, and let the biggest bubble up.',
    minutes: 5,
    canvas: 'bars',
    traces: {
      main: {
        path: '/api/sort/bubble',
        body: { values: [5, 2, 8, 1, 6, 3] },
        initialData: [5, 2, 8, 1, 6, 3],
      },
    },
    pseudocode: {
      title: 'Pseudocode — Bubble Sort',
      lines: [
        'bubbleSort(a)',
        '  repeat passes over the array:',
        '    compare each neighbouring pair',
        '    if left > right: swap them',
        '  // the largest value ends each pass at the right',
      ],
    },
    counterSpec: [
      { label: 'Comparisons', from: 'comparisons' },
      { label: 'Swaps', from: 'swaps' },
    ],
    tryIt: { module: 'sorting', input: '5,2,8,1,6,3' },
    steps: [
      {
        title: 'The idea',
        body: 'Bubble sort walks through the array comparing each pair of neighbours. Whenever a bigger value sits left of a smaller one, they swap — so big values gradually bubble to the right end.',
        callout: {
          type: 'KEY IDEA',
          text: 'One pass guarantees the largest remaining value reaches its final place.',
        },
        at: 'initial',
        line: 1,
      },
      {
        title: 'First comparison',
        body: 'Compare the first pair: 5 and 2. The left value is bigger, so this pair is out of order.',
        callout: null,
        at: 0,
        line: 3,
      },
      {
        title: 'Swap them',
        body: '5 and 2 trade places. The walk continues from the next pair — 5 (now at index 1) against 8, which is already in order.',
        callout: {
          type: 'NOTICE',
          text: 'Only neighbours ever swap. Values move one step at a time, like bubbles rising.',
        },
        at: 1,
        line: 4,
      },
      {
        title: 'The biggest bubbles up',
        body: '8 keeps winning its comparisons and swaps rightward past 1, 6 and 3. At the end of pass 1 it sits at the far right — its final home.',
        callout: null,
        at: 8,
        line: 4,
      },
      {
        title: 'Pass 2: one less to check',
        body: 'The last position is settled (green), so pass 2 only scans the first five values. This time 6 bubbles to its place, just left of 8.',
        callout: {
          type: 'WATCH',
          text: 'Each pass is one comparison shorter — the sorted tail grows from the right.',
        },
        at: 9,
        line: 3,
      },
      {
        title: 'Pass 3',
        body: 'Two values are settled now. In this pass 1 swaps to the front and 5 settles into place. The array is nearly sorted.',
        callout: null,
        at: 19,
        line: 4,
      },
      {
        title: 'A pass with no swaps',
        body: 'The final comparisons find every pair already in order — nothing swaps. A pass with no swaps means the array is sorted, and the algorithm can stop.',
        callout: {
          type: 'KEY IDEA',
          text: 'Best case O(n) on sorted input; worst case O(n²) — every pass scans almost everything.',
        },
        at: 22,
        line: 3,
      },
      {
        title: 'Sorted',
        body: 'All six values are in place after 15 comparisons and 8 swaps. Bubble sort is simple but slow on big inputs — compare it with merge sort in the Sorting visualizer.',
        callout: {
          type: 'EXAMPLE',
          text: 'Use Compare mode in the Sorting visualizer to race bubble sort against quick sort.',
        },
        at: 'last',
        line: 5,
      },
    ],
  },
  {
    id: 'bfs',
    title: 'Breadth-First Search',
    concept: 'Graph traversal',
    group: 'graphs',
    summary: 'Explore a graph level by level using a queue.',
    minutes: 5,
    canvas: 'graph',
    traces: {
      main: {
        path: '/api/graph/bfs',
        body: {
          graphEdges: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [3, 6]],
          start: 0,
        },
        initialData: null,
      },
    },
    pseudocode: {
      title: 'Pseudocode — BFS',
      lines: [
        'BFS(start)',
        '  queue = [start]; visited = {start}',
        '  while queue is not empty',
        '    visit node = queue.pop()',
        '    enqueue each unvisited neighbour',
      ],
    },
    tryIt: { module: 'graph', input: '0-1,0-2,1-3,1-4,2-5,3-6' },
    steps: [
      {
        title: 'The setup',
        body: 'We will explore this graph starting at node 0. Breadth-first search visits everything one step away first, then two steps away, and so on — like ripples spreading from a stone in a pond.',
        callout: {
          type: 'KEY IDEA',
          text: 'BFS explores in levels. A queue (first in, first out) is what enforces the level order.',
        },
        at: 'initial',
        line: 2,
        counters: [
          { label: 'Visited', value: '—' },
          { label: 'Queue', value: '[0]' },
        ],
      },
      {
        title: 'Visit the start',
        body: 'Node 0 comes off the front of the queue and is visited (green). Its neighbours, 1 and 2, are discovered next and join the back of the queue.',
        callout: null,
        at: 0,
        line: 4,
        counters: [
          { label: 'Visited', value: '0' },
          { label: 'Queue', value: '[1, 2]' },
        ],
      },
      {
        title: 'Level 1 discovered',
        body: 'Both neighbours of 0 are now in the queue. Nothing at distance 2 will be visited until every node at distance 1 has been.',
        callout: {
          type: 'NOTICE',
          text: 'Nodes are marked visited when discovered, not when visited — that stops duplicates entering the queue.',
        },
        at: 2,
        line: 5,
        counters: [
          { label: 'Visited', value: '0' },
          { label: 'Queue', value: '[1, 2]' },
        ],
      },
      {
        title: 'First in, first out',
        body: 'Node 1 entered the queue before 2, so 1 is visited first. Its neighbours 3 and 4 are discovered and line up behind 2.',
        callout: null,
        at: 3,
        line: 4,
        counters: [
          { label: 'Visited', value: '0, 1' },
          { label: 'Queue', value: '[2, 3, 4]' },
        ],
      },
      {
        title: 'Finishing level 1',
        body: 'Node 2 is visited next, discovering 5. Only now — with level 1 complete — does the search move on to nodes 3, 4 and 5 at distance 2.',
        callout: {
          type: 'WATCH',
          text: 'The queue always holds the frontier: discovered nodes waiting their turn, oldest first.',
        },
        at: 6,
        line: 4,
        counters: [
          { label: 'Visited', value: '0, 1, 2' },
          { label: 'Queue', value: '[3, 4, 5]' },
        ],
      },
      {
        title: 'Level 2, and a new discovery',
        body: 'Visiting 3 discovers 6, the only node at distance 3. It joins the back of the queue behind 4 and 5.',
        callout: null,
        at: 8,
        line: 4,
        counters: [
          { label: 'Visited', value: '0, 1, 2, 3' },
          { label: 'Queue', value: '[4, 5, 6]' },
        ],
      },
      {
        title: 'The last node',
        body: 'After 4 and 5, node 6 is visited and the queue empties. Every reachable node has been seen exactly once.',
        callout: null,
        at: 12,
        line: 4,
        counters: [
          { label: 'Visited', value: '0, 1, 2, 3, 4, 5, 6' },
          { label: 'Queue', value: '[]' },
        ],
      },
      {
        title: 'BFS order: 0, 1, 2, 3, 4, 5, 6',
        body: 'The visit order is level by level — which also means BFS finds the shortest path (fewest edges) from the start to every node. That is why BFS powers maze solvers and unweighted shortest paths.',
        callout: {
          type: 'KEY IDEA',
          text: 'Swap the queue for a stack and the same code becomes DFS — the next lesson.',
        },
        at: 'last',
        line: 3,
        counters: [
          { label: 'Visited', value: '0, 1, 2, 3, 4, 5, 6' },
          { label: 'Queue', value: '[]' },
        ],
      },
    ],
  },
  {
    id: 'dfs',
    title: 'Depth-First Search',
    concept: 'Graph traversal',
    group: 'graphs',
    summary: 'Dive down one path to the end, then backtrack.',
    minutes: 5,
    canvas: 'graph',
    traces: {
      main: {
        path: '/api/graph/dfs',
        body: {
          graphEdges: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [3, 6]],
          start: 0,
        },
        initialData: null,
      },
    },
    pseudocode: {
      title: 'Pseudocode — DFS',
      lines: [
        'DFS(start)',
        '  stack = [start]; visited = {start}',
        '  while stack is not empty',
        '    visit node = stack.pop()',
        '    push each unvisited neighbour',
      ],
    },
    tryIt: { module: 'graph', input: '0-1,0-2,1-3,1-4,2-5,3-6' },
    steps: [
      {
        title: 'Same graph, different order',
        body: 'Depth-first search explores the same graph from node 0, but instead of spreading level by level it follows one path as deep as it goes, then backtracks. The only change from BFS: a stack instead of a queue.',
        callout: {
          type: 'KEY IDEA',
          text: 'Queue → BFS (level order). Stack → DFS (deep first). One data structure flips the whole behaviour.',
        },
        at: 'initial',
        line: 2,
        counters: [
          { label: 'Visited', value: '—' },
          { label: 'Stack (top right)', value: '[0]' },
        ],
      },
      {
        title: 'Visit 0, push its neighbours',
        body: 'Node 0 is popped and visited. Its neighbours are pushed in reverse order (2 first, then 1) so that the smallest, 1, sits on top of the stack and pops next.',
        callout: {
          type: 'NOTICE',
          text: 'Pushing in reverse keeps the visit order tidy — smallest neighbour first.',
        },
        at: 2,
        line: 5,
        counters: [
          { label: 'Visited', value: '0' },
          { label: 'Stack (top right)', value: '[2, 1]' },
        ],
      },
      {
        title: 'Dive deep',
        body: 'Node 1 pops off the top and is visited — even though 2 was discovered earlier. 2 stays buried in the stack while we dive into 1’s neighbourhood.',
        callout: null,
        at: 3,
        line: 4,
        counters: [
          { label: 'Visited', value: '0, 1' },
          { label: 'Stack (top right)', value: '[2, 4, 3]' },
        ],
      },
      {
        title: 'Deeper still',
        body: 'Node 3 pops next, pushing 6. The search is now three levels deep (0 → 1 → 3) while node 2 still waits at the bottom of the stack.',
        callout: {
          type: 'WATCH',
          text: 'The stack is the memory of where to backtrack to — like a trail of breadcrumbs.',
        },
        at: 6,
        line: 4,
        counters: [
          { label: 'Visited', value: '0, 1, 3' },
          { label: 'Stack (top right)', value: '[2, 4, 6]' },
        ],
      },
      {
        title: 'Dead end — backtrack',
        body: 'Node 6 has no unvisited neighbours, so this path ends. DFS backtracks: the next pop is 4, the most recent unexplored branch.',
        callout: null,
        at: 8,
        line: 4,
        counters: [
          { label: 'Visited', value: '0, 1, 3, 6' },
          { label: 'Stack (top right)', value: '[2, 4]' },
        ],
      },
      {
        title: 'Back at the top level',
        body: 'After 4, the stack finally reaches 2 — discovered at the very start, visited almost last. Its neighbour 5 is pushed and visited to finish.',
        callout: null,
        at: 10,
        line: 4,
        counters: [
          { label: 'Visited', value: '0, 1, 3, 6, 4, 2' },
          { label: 'Stack (top right)', value: '[5]' },
        ],
      },
      {
        title: 'DFS order: 0, 1, 3, 6, 4, 2, 5',
        body: 'Compare with BFS’s 0, 1, 2, 3, 4, 5, 6 on the same graph. DFS suits maze solving, cycle detection and topological sorting; BFS suits shortest paths. Both visit every node once: O(V + E).',
        callout: {
          type: 'EXAMPLE',
          text: 'Run BFS and DFS back to back in the Graph visualizer on this edge list and compare the orders.',
        },
        at: 'last',
        line: 3,
        counters: [
          { label: 'Visited', value: '0, 1, 3, 6, 4, 2, 5' },
          { label: 'Stack (top right)', value: '[]' },
        ],
      },
    ],
  },
  {
    id: 'stack-queue',
    title: 'Stacks & Queues',
    concept: 'Linear structures',
    group: 'stacks',
    summary: 'LIFO vs FIFO — the two simplest ways to line data up.',
    minutes: 5,
    canvas: 'stack',
    traces: {
      push: {
        path: '/api/stack/push',
        body: { values: [10, 20, 30], value: 40 },
        initialData: [10, 20, 30],
      },
      pop: {
        path: '/api/stack/pop',
        body: { values: [10, 20, 30, 40] },
        initialData: [10, 20, 30, 40],
      },
      enqueue: {
        path: '/api/queue/enqueue',
        body: { values: [10, 20, 30], value: 40 },
        initialData: [10, 20, 30],
      },
      dequeue: {
        path: '/api/queue/dequeue',
        body: { values: [10, 20, 30, 40] },
        initialData: [10, 20, 30, 40],
      },
    },
    pseudocode: {
      title: 'Pseudocode — Stack & Queue',
      lines: [
        'stack.push(x)     // put x on top',
        'stack.pop()       // take from the top — LIFO',
        'queue.enqueue(x)  // add x at the rear',
        'queue.dequeue()   // take from the front — FIFO',
      ],
    },
    tryIt: { module: 'stack', input: '10,20,30' },
    steps: [
      {
        title: 'A stack is a pile',
        body: 'A stack holds values in a pile: you add and remove at the same end, the top. Here the stack is [10, 20, 30] with 30 on top. Think of a stack of plates — you always take the top plate.',
        callout: {
          type: 'KEY IDEA',
          text: 'Stack = LIFO: Last In, First Out. The most recent item leaves first.',
        },
        trace: 'push',
        at: 'initial',
        line: 0,
        canvas: 'stack',
      },
      {
        title: 'Push 40',
        body: 'Pushing puts 40 on top of the pile. Nothing else moves — push is O(1), one step regardless of the stack’s size.',
        callout: null,
        trace: 'push',
        at: 0,
        line: 1,
        canvas: 'stack',
      },
      {
        title: 'Pop takes from the top',
        body: 'Pop removes the top value — 40, the one we just pushed. There is no way to reach 10 without first removing 40, 30 and 20.',
        callout: {
          type: 'NOTICE',
          text: 'That restriction is a feature: undo history, browser Back, and DFS all rely on it.',
        },
        trace: 'pop',
        at: 0,
        line: 2,
        canvas: 'stack',
      },
      {
        title: 'After the pop',
        body: 'The stack is back to [10, 20, 30]. Last in (40) was first out. Now contrast with a queue, where the two ends have different jobs.',
        callout: null,
        trace: 'pop',
        at: 'last',
        line: 2,
        canvas: 'stack',
      },
      {
        title: 'A queue is a line',
        body: 'A queue is like a line at a ticket counter: new arrivals join at the rear, and service happens at the front. Here the queue is [10, 20, 30] with 10 at the front.',
        callout: {
          type: 'KEY IDEA',
          text: 'Queue = FIFO: First In, First Out. The oldest item leaves first.',
        },
        trace: 'enqueue',
        at: 'initial',
        line: 0,
        canvas: 'queue',
      },
      {
        title: 'Enqueue 40 at the rear',
        body: 'Enqueue adds 40 behind 30 at the rear. The front does not change — 10 is still first in line.',
        callout: null,
        trace: 'enqueue',
        at: 0,
        line: 3,
        canvas: 'queue',
      },
      {
        title: 'Dequeue from the front',
        body: 'Dequeue removes 10 — the value that has waited longest — even though 40 arrived most recently. Everyone else shuffles one place forward.',
        callout: {
          type: 'WATCH',
          text: 'Same four values, opposite removal order: the stack popped 40, the queue dequeued 10.',
        },
        trace: 'dequeue',
        at: 0,
        line: 4,
        canvas: 'queue',
      },
      {
        title: 'Which one when?',
        body: 'Use a stack when the newest item matters most (undo, DFS, matching brackets). Use a queue when fairness matters (print jobs, BFS, task scheduling). Both push and pop in O(1).',
        callout: {
          type: 'EXAMPLE',
          text: 'You have already seen both at work: BFS runs on a queue, DFS on a stack.',
        },
        trace: 'dequeue',
        at: 'last',
        line: 4,
        canvas: 'queue',
      },
    ],
  },
  {
    id: 'recursion',
    title: 'Recursion & the Call Stack',
    concept: 'Recursion',
    group: 'trees',
    summary: 'A function that calls itself — watched frame by frame.',
    minutes: 5,
    canvas: 'callstack',
    traces: {},
    pseudocode: {
      title: 'Pseudocode — Factorial',
      lines: [
        'factorial(n)',
        '  if n == 1: return 1         // base case',
        '  return n * factorial(n - 1) // smaller problem',
      ],
    },
    tryIt: { module: 'backtracking', input: '4' },
    steps: [
      {
        title: 'A function that calls itself',
        body: 'factorial(4) means 4 × 3 × 2 × 1. The recursive definition says factorial(4) = 4 × factorial(3) — but factorial(3) is not known yet, so this call must pause and wait. Each waiting call is a frame on the call stack.',
        callout: {
          type: 'KEY IDEA',
          text: 'Every recursive call pushes a frame; every return pops one. The call stack is a stack!',
        },
        line: 3,
        scene: {
          frames: [
            { call: 'factorial(4)', note: 'needs 4 × factorial(3)', state: 'active' },
          ],
        },
      },
      {
        title: 'Deeper: factorial(3)',
        body: 'factorial(3) is called to answer the waiting frame. It has the same problem: it needs factorial(2) first. The stack grows by one frame.',
        callout: null,
        line: 3,
        scene: {
          frames: [
            { call: 'factorial(4)', note: 'waiting for factorial(3)', state: 'waiting' },
            { call: 'factorial(3)', note: 'needs 3 × factorial(2)', state: 'active' },
          ],
        },
      },
      {
        title: 'Deeper: factorial(2)',
        body: 'Same story again: factorial(2) needs factorial(1). Notice the problem shrinks by one each time — that shrinking is what guarantees the calls eventually stop.',
        callout: {
          type: 'WATCH',
          text: 'If the problem never shrank, the stack would grow forever — a stack overflow.',
        },
        line: 3,
        scene: {
          frames: [
            { call: 'factorial(4)', note: 'waiting for factorial(3)', state: 'waiting' },
            { call: 'factorial(3)', note: 'waiting for factorial(2)', state: 'waiting' },
            { call: 'factorial(2)', note: 'needs 2 × factorial(1)', state: 'active' },
          ],
        },
      },
      {
        title: 'The base case',
        body: 'factorial(1) hits the base case: n == 1, so it returns 1 immediately without calling itself. Every recursion needs a base case — the smallest problem, answered directly.',
        callout: {
          type: 'KEY IDEA',
          text: 'Base case + smaller problem: the two ingredients of every correct recursion.',
        },
        line: 2,
        scene: {
          frames: [
            { call: 'factorial(4)', note: 'waiting for factorial(3)', state: 'waiting' },
            { call: 'factorial(3)', note: 'waiting for factorial(2)', state: 'waiting' },
            { call: 'factorial(2)', note: 'waiting for factorial(1)', state: 'waiting' },
            { call: 'factorial(1)', note: 'base case: return 1', state: 'active' },
          ],
        },
      },
      {
        title: 'Unwinding: 2 × 1 = 2',
        body: 'factorial(1) returns 1 and its frame pops off. Now factorial(2) can finish: 2 × 1 = 2, and it returns 2 to the frame below.',
        callout: null,
        line: 3,
        scene: {
          frames: [
            { call: 'factorial(4)', note: 'waiting for factorial(3)', state: 'waiting' },
            { call: 'factorial(3)', note: 'waiting for factorial(2)', state: 'waiting' },
            { call: 'factorial(2)', note: '2 × 1 = 2', state: 'active', result: 2 },
          ],
        },
      },
      {
        title: 'Unwinding: 3 × 2 = 6',
        body: 'factorial(3) receives 2, computes 3 × 2 = 6, and returns it. Frames pop in the exact reverse order they were pushed — last in, first out, just like the stack lesson.',
        callout: {
          type: 'NOTICE',
          text: 'The multiplication happens on the way back up, not on the way down.',
        },
        line: 3,
        scene: {
          frames: [
            { call: 'factorial(4)', note: 'waiting for factorial(3)', state: 'waiting' },
            { call: 'factorial(3)', note: '3 × 2 = 6', state: 'active', result: 6 },
          ],
        },
      },
      {
        title: 'The answer: 24',
        body: 'factorial(4) computes 4 × 6 = 24 and returns. The stack is empty and the original call has its answer: 4! = 24.',
        callout: null,
        line: 3,
        scene: {
          frames: [
            { call: 'factorial(4)', note: '4 × 6 = 24', state: 'active', result: 24 },
          ],
        },
      },
      {
        title: 'Recursion everywhere',
        body: 'Tree traversals, merge sort, N-Queens backtracking and DFS are all recursion wearing different clothes. Whenever a problem contains smaller copies of itself, recursion is a natural fit — just mind the base case and the stack depth.',
        callout: {
          type: 'EXAMPLE',
          text: 'Open the Backtracking visualizer (N-Queens) and watch recursion place queens row by row.',
        },
        line: 1,
        scene: { frames: [] },
      },
    ],
  },
  {
    id: 'hashing',
    title: 'Hashing Basics',
    concept: 'Hashing',
    group: 'hashing',
    summary: 'Jump straight to a bucket — and handle collisions.',
    minutes: 5,
    canvas: 'hash',
    traces: {
      insert: {
        path: '/api/hash/insert',
        body: { values: [5, 16, 27], value: 38, capacity: 11 },
        initialData: [null, null, null, null, null, 5, 16, 27, null, null, null],
      },
      searchHit: {
        path: '/api/hash/search',
        body: { values: [5, 16, 27, 38], target: 27, capacity: 11 },
        initialData: [null, null, null, null, null, 5, 16, 27, 38, null, null],
      },
      searchMiss: {
        path: '/api/hash/search',
        body: { values: [5, 16, 27, 38], target: 49, capacity: 11 },
        initialData: [null, null, null, null, null, 5, 16, 27, 38, null, null],
      },
    },
    pseudocode: {
      title: 'Pseudocode — Hash Table',
      lines: [
        'hash(x) = x mod 11                 // bucket number',
        'insert: probe from h, use first empty bucket',
        'search: probe from h, stop at empty bucket',
        '// collisions probe forward: h, h+1, h+2, ...',
      ],
    },
    tryIt: { module: 'hash', input: '5,16,27' },
    steps: [
      {
        title: 'Buckets and a hash function',
        body: 'A hash table stores values in numbered buckets. The hash function h(x) = x mod 11 turns a value into a bucket number. This table already holds 5, 16 and 27 — and notice: 5 mod 11, 16 mod 11 and 27 mod 11 are all 5!',
        callout: {
          type: 'KEY IDEA',
          text: 'Hashing trades memory for speed: compute the bucket, jump straight to it.',
        },
        trace: 'insert',
        at: 'initial',
        line: 1,
        counters: [
          { label: 'Hash of 38', value: '38 mod 11 = 5' },
          { label: 'Probes so far', value: 0 },
        ],
      },
      {
        title: 'Collision at bucket 5',
        body: 'Inserting 38: its hash is also 5, but bucket 5 already holds 5. Two values wanting the same bucket is a collision — the table must resolve it.',
        callout: {
          type: 'WATCH',
          text: 'Collisions are normal. What matters is how gracefully the table handles them.',
        },
        trace: 'insert',
        at: 0,
        line: 4,
        counters: [
          { label: 'Hash of 38', value: '38 mod 11 = 5' },
          { label: 'Probes so far', value: 1 },
        ],
      },
      {
        title: 'Linear probing',
        body: 'The fix here is linear probing: check the next bucket, then the next. Buckets 6 and 7 hold 16 and 27 (they collided earlier and probed forward too), so we keep going.',
        callout: null,
        trace: 'insert',
        at: 2,
        line: 2,
        counters: [
          { label: 'Hash of 38', value: '38 mod 11 = 5' },
          { label: 'Probes so far', value: 3 },
        ],
      },
      {
        title: 'Placed at bucket 8',
        body: 'Bucket 8 is empty, so 38 lands there after 4 probes. Insert stays fast as long as collisions are rare and chains stay short.',
        callout: null,
        trace: 'insert',
        at: 4,
        line: 2,
        counters: [
          { label: 'Hash of 38', value: '38 mod 11 = 5' },
          { label: 'Probes so far', value: 4 },
        ],
      },
      {
        title: 'Searching follows the same path',
        body: 'To find 27, hash it (27 mod 11 = 5) and probe forward exactly as insert did: bucket 5 holds 5, bucket 6 holds 16 — neither matches, keep probing.',
        callout: {
          type: 'NOTICE',
          text: 'Search must retrace insert’s probe path, or it would miss values that collided.',
        },
        trace: 'searchHit',
        at: 1,
        line: 3,
        counters: [
          { label: 'Hash of 27', value: '27 mod 11 = 5' },
          { label: 'Probes so far', value: 2 },
        ],
      },
      {
        title: 'Found at bucket 7',
        body: 'Bucket 7 holds 27 — found in 3 probes. With a good hash function and a not-too-full table, most lookups take just one or two probes: average O(1).',
        callout: null,
        trace: 'searchHit',
        at: 'last',
        line: 3,
        counters: [
          { label: 'Hash of 27', value: '27 mod 11 = 5' },
          { label: 'Probes so far', value: 3 },
        ],
      },
      {
        title: 'Searching for an absent value',
        body: '49 also hashes to 5. Probing walks the whole chain — 5, 16, 27, 38 — until bucket 9, which is empty. An empty bucket proves 49 was never inserted, so the search stops.',
        callout: {
          type: 'KEY IDEA',
          text: 'The empty bucket is the stop signal. Without it, a failed search would scan the whole table.',
        },
        trace: 'searchMiss',
        at: 4,
        line: 3,
        counters: [
          { label: 'Hash of 49', value: '49 mod 11 = 5' },
          { label: 'Probes so far', value: 5 },
        ],
      },
      {
        title: 'Fast on average, fragile at worst',
        body: 'Hash tables give average O(1) insert and search, which is why dictionaries and sets use them everywhere. But long collision chains degrade toward O(n) — real tables resize and rehash to keep chains short.',
        callout: {
          type: 'EXAMPLE',
          text: 'Try the Hash Table visualizer’s Open Addressing tab to compare linear, quadratic and double probing.',
        },
        trace: 'searchMiss',
        at: 'last',
        line: 4,
        counters: [
          { label: 'Average case', value: 'O(1)' },
          { label: 'Worst case', value: 'O(n)' },
        ],
      },
    ],
  },
];

// Lookup helpers ------------------------------------------------

export function getLesson(id) {
  return LESSONS.find((l) => l.id === id) || null;
}

// Lessons grouped by TOPIC_GROUPS id, in LESSONS order.
export function lessonsByGroup() {
  const out = {};
  for (const lesson of LESSONS) {
    if (!out[lesson.group]) out[lesson.group] = [];
    out[lesson.group].push(lesson);
  }
  return out;
}

