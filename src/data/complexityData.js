// Time & space complexity for every visualizable algorithm/mode
// (Phase 14). One entry per (module, algo) pair the visualizers
// can actually select — the algo keys MUST match the visualizers'
// own keys (see the mapping in the report / PHASE14-DESIGN.md §4).
//
// Two deliberate deviations from the design doc's §2 table, both
// verified against the code:
// - Sorting heap sort is keyed `heapsort`, not `heap` — that is
//   SortingVisualizer's algo key (its ALGORITHMS list). `heap`
//   is the Heap data-structure module, a different module.
// - There is NO `graph.astar` entry: GraphVisualizer has nine
//   algos (bfs, dfs, dijkstra, prim, kruskal, bellmanford,
//   toposort, floydwarshall, unionfind) and no A* button or
//   pseudocode — A* lives in Pathfinding (astar /
//   astarweighted). The /api/graph/astar endpoint exists, but
//   no Graph-module UI ever calls it.
//
// time: a plain string, OR an object with any subset of
// {best, average, worst}. space: always a plain string.
// note: optional one-liner.

export const COMPLEXITY_DATA = {
  sorting: {
    bubble:     { label: 'Bubble Sort',     time: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' }, space: 'O(1)', note: 'Best case when already sorted (one pass, no swaps).' },
    selection:  { label: 'Selection Sort',  time: 'O(n²)', space: 'O(1)', note: 'Always scans the whole unsorted part.' },
    insertion:  { label: 'Insertion Sort',  time: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' }, space: 'O(1)', note: 'Best case when already sorted; fast on nearly-sorted input.' },
    merge:      { label: 'Merge Sort',      time: 'O(n log n)', space: 'O(n)', note: 'Needs a temporary array; stable.' },
    quick:      { label: 'Quick Sort',      time: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)' }, space: 'O(log n) average · O(n) worst', note: 'Worst case when the pivot is always the smallest/largest.' },
    heapsort:   { label: 'Heap Sort',       time: 'O(n log n)', space: 'O(1)', note: 'In-place; not stable.' },
    counting:   { label: 'Counting Sort',   time: 'O(n + k)', space: 'O(k)', note: 'k = value range; only for non-negative integers.' },
    radix:      { label: 'Radix Sort',      time: 'O(d·(n + b))', space: 'O(n + b)', note: 'd = digits, b = base (10 here).' },
    shell:      { label: 'Shell Sort',      time: { best: 'O(n log n)', worst: 'O(n²)' }, space: 'O(1)', note: 'Depends on the gap sequence; this build uses n/2, n/4, …, 1.' },
    bucket:     { label: 'Bucket Sort',     time: 'O(n + k) average · O(n²) worst', space: 'O(n + k)', note: 'Fast when values spread evenly across buckets; they all land in one and it degrades to insertion sort.' },
    quickselect: { label: 'QuickSelect',    time: 'O(n) average · O(n²) worst', space: 'O(1)', note: 'Same partitions as QuickSort, but only one side is recursed into.' },
  },
  search: {
    linear: { label: 'Linear Search', time: 'O(n)', space: 'O(1)' },
    binary: { label: 'Binary Search', time: 'O(log n)', space: 'O(1)', note: 'Needs sorted input.' },
    // Phase 24 (Track B): search & ranking — merged into the
    // existing search group (a second top-level `search:` key
    // would silently drop linear/binary: duplicate keys in an
    // object literal keep only the last one).
    invertedindex: { label: 'Inverted Index', time: 'O(1) lookup + O(k) per posting list', space: 'O(total terms)', note: 'One posting entry per term occurrence — the index is the size of the corpus. AND is a linear merge of sorted posting lists. Demo: "tree traversal" → [D2, D5].' },
    tfidf:         { label: 'TF-IDF Ranking', time: 'O(q · N) per query', space: 'O(N)', note: 'q = query terms, N = documents; each term scores every document once. Demo: "binary tree" → D1 0.597, D2 0.448, D5 0.173.' },
    pagerank:      { label: 'PageRank', time: 'O(iterations · (V + E))', space: 'O(V + E)', note: 'One pass over the edges per iteration; 10 fixed iterations in the demo. Demo: C 0.3745 > A 0.3496 > B 0.1761 after 10 iterations.' },
  },
  stack:      { stack:      { label: 'Stack',       time: 'O(1) push / pop / peek', space: 'O(n)' } },
  queue:      { queue:      { label: 'Queue',       time: 'O(1) enqueue / dequeue', space: 'O(n)' } },
  list:       { list:       { label: 'Linked List', time: 'O(n) search · O(1) insert/delete at head', space: 'O(n)' } },
  skiplist:   { skiplist:   { label: 'Skip List',   time: { best: 'O(log n)', average: 'O(log n)', worst: 'O(n)' }, space: 'O(n)', note: 'Expected height is log n; worst case is a plain linked list when every level is 1.' } },
  bst:        { bst:        { label: 'BST',         time: { average: 'O(log n)', worst: 'O(n)' }, space: 'O(n)', note: 'Worst case when keys arrive sorted — it becomes a line.' } },
  heap:       { heap:       { label: 'Heap',        time: 'O(log n) insert/delete · O(1) peek · O(n) build', space: 'O(n)' } },
  hash:       { hash:       { label: 'Hash Table',  time: { average: 'O(1)', worst: 'O(n)' }, space: 'O(n)', note: 'Worst case when many keys collide.' },
              bloom:      { label: 'Bloom Filter', time: { best: 'O(k)', average: 'O(k)', worst: 'O(k)' }, space: 'O(m) bits', note: 'k hash functions per insert/check; k = 2 here. Space is O(m) bits, m = 16.' },
              probing:    { label: 'Open Addressing', time: { best: 'O(1)', average: 'O(1)', worst: 'O(n)' }, space: 'O(n)', note: 'One probe per collision; a full table degrades to a scan.' } },
  graph: {
    bfs:           { label: 'BFS',           time: 'O(V+E)', space: 'O(V)' },
    dfs:           { label: 'DFS',           time: 'O(V+E)', space: 'O(V)' },
    dijkstra:      { label: 'Dijkstra',      time: 'O((V+E) log V)', space: 'O(V)', note: 'Binary heap; O(V²) with a plain array.' },
    bellmanford:   { label: 'Bellman-Ford',  time: 'O(V·E)', space: 'O(V)' },
    toposort:      { label: 'Topological Sort', time: 'O(V+E)', space: 'O(V)' },
    prim:          { label: "Prim's",        time: 'O((V+E) log V)', space: 'O(V)', note: 'O(V²) with a plain array.' },
    kruskal:       { label: "Kruskal's",     time: 'O(E log E)', space: 'O(V)' },
    boruvka:       { label: "Boruvka's",     time: 'O(E log V)', space: 'O(V)', note: 'Each phase at least halves the components, so there are O(log V) phases. The demo finishes in 2 phases.' },
    // Phase 31 — Graphs v3.
    dinic:         { label: "Dinic's",       time: 'O(V²·E)', space: 'O(V + E)', note: 'One blocking flow per level graph; O(V) phases. The demo finishes in 2 phases with max flow 19.' },
    johnson:       { label: "Johnson's",     time: 'O(V·E log V)', space: 'O(V + E)', note: 'Bellman-Ford once for the potentials, then one Dijkstra per source. The demo reweights 6 edges and runs 4 Dijkstras.' },
    stoerwagner:   { label: 'Stoer-Wagner',  time: 'O(V·E + V² log V)', space: 'O(V + E)', note: 'V−1 phases; each grows A once. The demo cuts are 5, 8, 5 — minimum 5.' },
    // Phase 32 — Graphs v4.
    pushrelabel:   { label: 'Push-Relabel',  time: 'O(V²·E)', space: 'O(V + E)', note: 'Flow is pushed downhill by height labels instead of along augmenting paths; the demo network finishes in 13 pushes and 7 relabels with max flow 19.' },
    arborescence:  { label: "Edmonds' Arborescence", time: 'O(V·E)', space: 'O(V + E)', note: 'Pick the cheapest incoming edge per node; contract any cycle and recurse. The demo contracts {1,2} then {3,{1,2}} and finishes at total 13.' },
    gomoryhu:      { label: 'Gomory-Hu Tree', time: 'O(n · max-flow)', space: 'O(V + E)', note: 'n−1 s-t cuts build a tree that answers every pairwise min cut; the demo tree is (0,1,5), (1,2,8), (2,3,5).' },
    eulerian:      { label: 'Eulerian Path', time: 'O(V + E)', space: 'O(V + E)', note: 'Hierholzer walks unused edges and splices detours on the way back; the demo circuit is [0,1,2,3,4,2,0].' },
    // Phase 33 — Graphs v5.
    blossom:       { label: "Edmonds' Blossom", time: 'O(V³)', space: 'O(V + E)', note: 'Alternating trees from each free vertex; odd cycles are contracted to their base. The demo contracts {0,1,2} and matches 3 edges (1-2, 0-3, 4-5).' },
    maxclique:     { label: 'Maximum Clique', time: 'O(3^(n/3))', space: 'O(n)', note: 'Bron-Kerbosch enumerates maximal cliques via (R, P, X); the demo makes 20 calls and finds the K4 [0,1,2,3].' },
    graphcoloring: { label: 'Graph Coloring', time: 'O(V²)', space: 'O(V)', note: 'Welsh-Powell colors in descending-degree order [1,3,0,2,4,5]; the demo uses 3 colors [2,1,3,2,1,3] — optimal, since triangles need 3.' },
    vertexcover:   { label: 'Vertex Cover (2-approx)', time: 'O(V + E)', space: 'O(V)', note: 'Take both endpoints of every uncovered edge (maximal matching); the demo path gives cover [0,1,2,3] vs optimal [1,3] — the 2x bound is tight.' },
    // Phase 34 — Graphs v6.
    twosat:        { label: '2-SAT', time: 'O(V + E)', space: 'O(V + E)', note: 'Implication graph (2 nodes per variable, 2 edges per clause) + Kosaraju SCC; unsat iff x and ¬x share an SCC. Demo SCCs {1,2,5}, {0,3,4}; assignment x1=F, x2=T, x3=F.' },
    hamiltonian:   { label: 'Hamiltonian Cycle', time: 'O(V!) backtracking', space: 'O(V)', note: 'Grow a path from vertex 0, neighbours ascending; accept when the last vertex closes back to 0. The demo finds 0,1,4,3,2 with 3 backtracks. Subset DP improves this to O(2^V · V²).' },
    mis:           { label: 'Max Independent Set (Tree DP)', time: 'O(n)', space: 'O(n)', note: 'Post-order include/exclude per node: include = 1 + Σ exclude[children], exclude = Σ max(inc, exc)[children]. The demo tree gives {0,3,4,5}, size 4; node 1 is (1,2).' },
    dominatingset: { label: 'Dominating Set (Greedy)', time: 'O(V·(V + E))', space: 'O(V)', note: 'Repeatedly pick the vertex covering the most still-uncovered vertices (ties: lowest id); greedy is within ln(n)+1 of optimal. The demo path picks {1,4,5} — optimal here.' },
    floydwarshall: { label: 'Floyd-Warshall', time: 'O(V³)', space: 'O(V²)' },
    unionfind:     { label: 'Union-Find',    time: 'O(α(n)) ≈ O(1) amortised', space: 'O(n)', note: 'α = inverse Ackermann — effectively constant.' },
    scc:           { label: 'Strongly Connected Components', time: { best: 'O(V + E)', average: 'O(V + E)', worst: 'O(V + E)' }, space: 'O(V)', note: 'Two DFS passes — one for finish times, one on the reversed graph.' },
    maxflow:       { label: 'Max Flow (Edmonds-Karp)', time: { best: 'O(V·E²)', average: 'O(V·E²)', worst: 'O(V·E²)' }, space: 'O(V + E)', note: 'BFS finds each augmenting path; every augmentation saturates at least one edge, so there are O(V·E) of them.' },
    hopcroftkarp:  { label: 'Hopcroft-Karp', time: 'O(E√V)', space: 'O(V + E)', note: 'Each phase finds all shortest augmenting paths at once; there are O(√V) phases. The demo matches 3 pairs in 2 phases.' },
    mincostflow:   { label: 'Min-Cost Max-Flow', time: 'O(F·E·V) with SPFA', space: 'O(V + E)', note: 'One shortest-path search per augmentation; F = max flow (4 in the demo). Reverse edges carry negative costs, so SPFA — not Dijkstra — finds each path.' },
    hungarian:     { label: 'Hungarian Algorithm', time: 'O(n³)', space: 'O(n²)', note: 'Row + column reduction, then cover-and-adjust until n lines cover the zeros. The demo assigns (0,1),(1,0),(2,2) at cost 5.' },
    bridges:       { label: 'Bridges & Articulation', time: 'O(V + E)', space: 'O(V)', note: 'One DFS pass tracking disc/low; low[v] > disc[u] marks a bridge.' },
    bidijkstra:    { label: 'Bidirectional Dijkstra', time: 'O(E log V)', space: 'O(V)', note: 'Two frontiers meet in the middle; each side settles far fewer nodes than plain Dijkstra. The demo settles 5 against Dijkstra’s 8.' },
    ch:            { label: 'Contraction Hierarchies', time: 'O((V + E) log V)', space: 'O(V + E)', note: 'Query time after preprocessing; the demo query settles 3 nodes against Dijkstra’s 6. Preprocessing adds one shortcut per contracted node pair with no shorter detour.' },
    yen:           { label: "Yen's K-Shortest Paths", time: 'O(K·V·(E log V))', space: 'O(K·V)', note: 'K paths × up to V spur nodes per path × one Dijkstra each; the demo runs 9 spur Dijkstras for K=3 and returns 13, 14, 14.' },
    traffic:       { label: 'Traffic-Aware Dijkstra', time: 'O((V + E) log V)', space: 'O(V)', note: 'Same as Dijkstra — the snapshot model fixes weights per run, so one Dijkstra per departure hour. The demo runs 8:00 (route 9) and 10:00 (route 7).' },
  },
  pathfinding: {
    astar:         { label: 'A*',            time: 'O(E) with a good heuristic · O(b^d) worst', space: 'O(b^d) worst', note: 'Open + closed sets hold the frontier.' },
    astarweighted: { label: 'Weighted A*',   time: 'O(E) with a good heuristic · O(b^d) worst', space: 'O(b^d) worst', note: 'Costs change g, not the complexity.' },
  },
  avl:  { avl:  { label: 'AVL Tree',        time: 'O(log n)', space: 'O(n)' } },
  rbt:  { rbt:  { label: 'Red-Black Tree',  time: 'O(log n)', space: 'O(n)' } },
  trie: {
    trie:   { label: 'Trie',            time: 'O(m)', space: 'O(total characters)', note: 'm = word length; one node per character.' },
    delete: { label: 'Trie — Delete',   time: 'O(m)', space: 'O(1)', note: 'Walk down m characters, unmark, then prune empty leaves on the way back.' },
  },
  dp: {
    knapsack:     { label: '0/1 Knapsack',          time: 'O(n·W)', space: 'O(n·W)', note: 'Table grows with W — capacity is capped at 30 here.' },
    lcs:          { label: 'Longest Common Subsequence', time: 'O(m·n)', space: 'O(m·n)' },
    coinchange:   { label: 'Coin Change',           time: 'O(amount · coins)', space: 'O(amount)' },
    editdistance: { label: 'Edit Distance',         time: 'O(m·n)', space: 'O(m·n)' },
    lps:          { label: 'Longest Palindromic Subsequence', time: 'O(n²)', space: 'O(n²)' },
    lis:          { label: 'Longest Increasing Subsequence', time: 'O(n²)', space: 'O(n)', note: 'One more pass over earlier elements for each new one; an O(n log n) version exists with binary search.' },
    mcm:          { label: 'Matrix Chain Multiplication', time: 'O(n³)', space: 'O(n²)', note: 'Three nested loops: chain length, start, split point.' },
    // Phase 33 — DP v2.
    eggdrop:      { label: 'Egg Drop', time: 'O(moves · eggs)', space: 'O(eggs)', note: 'dp[m][k] = max floors with m moves and k eggs: dp[m-1][k-1] + dp[m-1][k] + 1; the demo (2 eggs, 6 floors) needs 3 moves.' },
    burstballoons: { label: 'Burst Balloons', time: 'O(n³)', space: 'O(n²)', note: 'Interval DP over the last balloon burst; the demo [3,1,5,8] (padded with 1s) earns 167 with 8 bursting last.' },
    wordbreak:    { label: 'Word Break', time: 'O(n²)', space: 'O(n)', note: 'dp[i] = some j < i with dp[j] and s[j..i) in the dictionary; the demo "catsanddog" segments as cat + sand + dog.' },
    decodeways:   { label: 'Decode Ways', time: 'O(n)', space: 'O(1)', note: 'Single digit 1-9 adds dp[i-1], pair 10-26 adds dp[i-2]; the demo "1226" has 5 decodings (dp [1,1,2,3,5]).' },
    // Phase 34 — DP v3.
    regexmatch:    { label: 'Regex Matching', time: 'O(|s|·|p|)', space: 'O(|s|·|p|)', note: 'dp[i][j]: s[0..i) matches p[0..j); "*" looks back two columns (zero uses) or consumes s[i-1] in the same column. The demo "aab" vs "c*a*b" matches (dp[3][5] = 1).' },
    wildcardmatch: { label: 'Wildcard Matching', time: 'O(|s|·|p|)', space: 'O(|s|·|p|)', note: '"*" absorbs any run: dp[i][j] = dp[i][j-1] or dp[i-1][j]; "?" matches one char diagonally. The demo "adceb" vs "*a*b" matches.' },
    palpartition:  { label: 'Palindrome Partitioning', time: 'O(n²) table · O(n·2^n) enumeration', space: 'O(n²)', note: 'Palindrome table pal[i][j] = ends match and pal[i+1][j-1], then DFS over cuts; the demo "aab" has 2 partitions ([a,a,b], [aa,b]) from 7 cut checks.' },
    distinctsubseq: { label: 'Distinct Subsequences', time: 'O(|s|·|t|)', space: 'O(|s|·|t|)', note: 'dp[i][j] = dp[i-1][j] (skip s[i-1]) plus dp[i-1][j-1] on a match; dp[i][0] = 1. The demo counts "bag" in "babgbag" 5 ways.' },
  },
  segmenttree: {
    build:  { label: 'Segment Tree — Build',  time: 'O(n)', space: 'O(n)' },
    query:  { label: 'Segment Tree — Range Sum', time: 'O(log n)', space: 'O(n)', note: 'Space is the tree itself (2n array).' },
    update: { label: 'Segment Tree — Point Update', time: 'O(log n)', space: 'O(n)' },
    fenwick: { label: 'Fenwick Tree', time: 'O(log n)', space: 'O(n)', note: 'Each step strips the lowest set bit (prefix) or adds it (update); 1-based by convention.' },
    // Phase 25: advanced trees live in the segment tree's group.
    hld:           { label: 'Heavy-Light Decomposition', time: 'O(log² n) per path query', space: 'O(n)', note: 'Build is O(n); a path query climbs O(log n) chains and each chain is one O(log n) range query. Demo: 4 chains, path 7 → 5 crosses 3 segments.' },
    centroid:      { label: 'Centroid Decomposition', time: 'O(n log n) build · O(log n) per query', space: 'O(n)', note: 'Each level of recursion halves the largest component, so the centroid tree is O(log n) tall. Demo: 8 centroids, max level 2, first pick 1.' },
    persistentseg: { label: 'Persistent Segment Tree', time: 'O(log n) per update / query', space: 'O((n + q) log n)', note: 'Each update copies O(log n) nodes on the path to the changed leaf and shares the rest. Demo: 9 → 12 → 16 nodes; query [1,3] is 6 on v0, 11 on v1 and v2.' },
    // Phase 26: range queries v2 — merged into the existing
    // segment tree group (never a second top-level key).
    sqrtdecomp:  { label: 'Sqrt Decomposition', time: 'O(√n) per query · O(1) per update', space: 'O(n)', note: 'Blocks of ⌈√n⌉ with one sum each; the update adds the delta to its block sum. Demo: [3,1,4,1,5,9,2,6] → block sums [8, 15, 8]; query [2, 6] is 21, then 27 after a[3] = 7.' },
    mos:          { label: "Mo's Algorithm", time: 'O((n + q)√n)', space: 'O(n)', note: 'Offline: sort the queries, then slide one window and keep a frequency map. Demo: 4 queries in 14 moves, answers [3, 3, 4, 3].' },
    sparsetable: { label: 'Sparse Table', time: 'O(1) per query', space: 'O(n log n)', note: 'Build is O(n log n). Only idempotent operations (min, max, gcd) — the two intervals overlap. Demo: RMQ [2, 6] = 1 and [0, 7] = 1 (coinciding intervals).' },
    // Phase 27: range queries v3 — merged into the existing
    // segment tree group (never a second top-level key).
    lazyseg:     { label: 'Lazy Segment Tree', time: 'O(log n) per range update / query', space: 'O(n)', note: 'A fully covered node is updated in place and tagged lazy; a query pushes tags down only along its path. Demo: add +10 to [2, 5] on [1, 2, 3, 4, 5, 6, 7, 8] — nodes 5 and 6 keep lazy 10; sum [0, 7] = 76, sum [2, 5] = 58.' },
    pstkth:      { label: 'Persistent Segment Tree — K-th Smallest', time: 'O(log n) per query', space: 'O((n + q) log n)', note: 'Version i is the tree over the first i elements; the k-th smallest in [l, r] walks versions r+1 and l side by side, subtracting the left counts. Demo: 3rd smallest in [1, 5] is 4, 6th smallest in [0, 7] is 5.' },
    sqrtdecomp2: { label: 'Sqrt Decomposition v2 — Range Add, Range Min', time: 'O(√n) per query / update', space: 'O(n)', note: 'Partial blocks are updated element by element; a fully covered block only gets lazy[b] += x and blockMin[b] += x. Demo: add +2 to [1, 7] — block 1 is fully covered (lazy 2); min [0, 7] = 3, min [4, 7] = 4.' },
    // Phase 28: range queries v4 — merged into the existing
    // segment tree group (never a second top-level key).
    bit2d:          { label: '2D Fenwick Tree', time: 'O(log² n) per update / query', space: 'O(n²)', note: 'One log factor per dimension: the update walks i += i&-i, j += j&-j and a rectangle sum is four prefix sums. Demo: query (0,0)-(2,2) = 54, update +5 at (1,1), query (1,1)-(3,3) = 104.' },
    implicittreap: { label: 'Implicit Treap', time: 'O(log n) expected per split / merge', space: 'O(n)', note: 'Inorder is the array; the heap order is by priority (smaller = higher). A range reverse is two splits, one REV flag toggle, and two merges. Demo: split@3, reverse [2, 5] → [1, 5, 4, 3, 2, 6, 7, 8].' },
    cartesiantree: { label: 'Cartesian Tree', time: 'O(n) build', space: 'O(n)', note: 'Inorder is the array and the heap property holds on values; the monotone stack builds it in one pass (each node pushed once, popped at most once). Demo: [3, 1, 4, 1, 5, 9, 2, 6] → root index 1 (value 1).' },
    // Phase 32: tree queries — merged into the existing
    // segment tree group (same precedent as Phase 25's
    // advanced trees).
    lca:             { label: 'Lowest Common Ancestor', time: 'O(height) per query', space: 'O(n)', note: 'Mark one root path, climb the other; the demo LCA of 7 and 3 is 1.' },
    diameter:        { label: 'Tree Diameter', time: 'O(n)', space: 'O(n)', note: 'Two BFS passes: farthest from anywhere, then farthest from there; the demo diameter is 5 along [7,4,1,0,2,5].' },
    pathsum:         { label: 'Path Sum', time: 'O(n)', space: 'O(height)', note: 'DFS carries the running root-path sum and checks it at leaves; the demo target 14 matches 0→2→5.' },
    subtreequeries:  { label: 'Subtree Queries', time: 'O(n) build · O(1) per query', space: 'O(n)', note: 'One post-order DFS precomputes every subtree sum; the demo sums are [36,16,15,2,11,1,6,7].' },
  },
  string: {
    kmp:       { label: 'KMP', time: 'O(n + m)', space: 'O(m)', note: 'n = text, m = pattern; the LPS array is the extra memory.' },
    rabinkarp: { label: 'Rabin-Karp', time: 'O(n + m) average · O(n·m) worst', space: 'O(1)', note: 'A hash match still needs a character check — window 6 in the demo matches the hash but not the text.' },
    boyermoore: { label: 'Boyer-Moore', time: 'O(n/m) best · O(n·m) worst', space: 'O(m)', note: 'Compares from the right; the shift is the larger of the bad-character and good-suffix rules.' },
    zalgorithm: { label: 'Z-Algorithm', time: 'O(n + m)', space: 'O(n + m)', note: "One linear pass builds Z on pattern + '#' + text; matches are the positions with Z = pattern length." },
    suffixarray: { label: 'Suffix Array', time: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n² log n)' }, space: 'O(n)', note: 'Naive sort compares suffixes; prefix-doubling builds it in O(n log n).' },
    // Phase 26: string algorithms v2 live in the string group.
    sam:      { label: 'Suffix Automaton', time: 'O(n)', space: 'O(n)', note: 'One extension per character, amortised O(1) with a map; at most 2n − 1 states. Demo: 7 states, 11 distinct substrings for "baaba".' },
    eertree:  { label: 'Palindromic Tree', time: 'O(n)', space: 'O(n)', note: 'One step per character; each node is a distinct palindrome. Demo: 5 distinct palindromes for "ababa", longest "ababa".' },
    lcpkasai: { label: 'Suffix Array & LCP (Kasai)', time: 'O(n)', space: 'O(n)', note: 'Kasai is linear once the suffix array exists (the SA itself is O(n log n) by prefix-doubling). Demo: LCP [0, 1, 3, 0, 0, 2] for "banana".' },
    // Phase 27: string matching v3 lives in the string group.
    ahocorasick2: { label: 'Aho-Corasick v2', time: 'O(n + m + z)', space: 'O(m)', note: 'n = text, m = total pattern length, z = matches; the output link reports a second pattern from the same state. Demo: "ushers" against he, she, his, hers — 3 matches; the output link 5 → 2 reports "he" from "she".' },
    suffixtrie: { label: 'Suffix Trie', time: 'O(n²) build · O(m) lookup', space: 'O(n²)', note: 'One node per distinct substring-prefix; every substring of the word is a root-to-node path. Demo: "ababa" → 10 nodes; suffixes 2, 3, 4 add nothing (already present).' },
    samlcs: { label: 'Longest Common Substring', time: 'O(n + m)', space: 'O(n)', note: 'Build the SAM of S1 in O(n), then walk S2 once, following suffix links on a miss. Demo: S1 "ababc", S2 "babc" → LCS "babc" (length 4).' },
    huffman: { label: 'Huffman Coding', time: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' }, space: 'O(n)', note: 'Heap merges; n is the number of distinct characters.' },
    ahocorasick: { label: 'Aho-Corasick', time: 'O(n + m + z)', space: 'O(m)', note: 'n = text, m = total pattern length, z = matches; the trie is the extra memory.' },
    manacher: { label: "Manacher's Algorithm", time: 'O(n)', space: 'O(n)', note: 'Mirror shortcut keeps every centre O(1) amortised; d1 odd, d2 even.' },
    geohash: { label: 'Geohash', time: 'O(precision)', space: 'O(precision)', note: 'One bit per bisection; 5 bits per base32 character. Precision 6 is 30 bits — about a 1.0 km × 0.6 km cell at the demo latitude.' },
    // Phase 28: string algorithms v4 live in the string group.
    bwt:    { label: 'Burrows–Wheeler Transform', time: 'O(n log n)', space: 'O(n)', note: 'Sorting n rotations dominates; the BWT itself is the last column. Demo: "banana" → "annb$aa"; the sentinel $ sorts first, so rotation 6 ("$banana") leads.' },
    lz77:   { label: 'LZ77 Compression', time: 'O(n²) worst · O(n) with hashing', space: 'O(n)', note: 'Each position searches the window for the longest match; ties go to the smallest offset. Demo: "abracadabra" → 6 tokens; the last token (7,4,END) copies "abra".' },
    bitap:  { label: 'Bitap (Shift-Or)', time: 'O(n)', space: 'O(m)', note: 'One word holds the whole state when the pattern fits in it; S = 0 at the top bit means a match ends here. Demo: "abc" in "xabcy" matches at [1,3] with S = 011.' },
  },
  // Phase 28: matrices — a new top-level group (the first
  // matrix algorithms in the app; Matrix Chain Multiplication
  // stays in the dp group).
  matrix: {
    rotatematrix: { label: 'Rotate Matrix', time: 'O(n²)', space: 'O(1)', note: 'Each cell moves once, in 4-cycles layer by layer. Demo: 4×4 → [[13,9,5,1],[14,10,6,2],[15,11,7,3],[16,12,8,4]].' },
    spiralorder:  { label: 'Spiral Order', time: 'O(m·n)', space: 'O(1)', note: 'Walk top, right, bottom, left, then shrink the boundaries. Demo: 3×4 → [1,2,3,4,8,12,11,10,9,5,6,7] in 5 boundaries.' },
    matrixmult:   { label: 'Matrix Multiplication', time: 'O(n³)', space: 'O(n²)', note: 'C[i][j] is the dot product of row i of A and column j of B. Demo: 2×3 × 3×2 = [[22,28],[49,64]]; C[0][0] = 1+6+15 = 22.' },
    // Phase 29: matrices v2 — merged into the existing matrix group.
    search2d:     { label: 'Search a 2D Matrix', time: 'O(log(m·n))', space: 'O(1)', note: 'The rows are sorted end to end, so the whole matrix is one flat sorted list; binary search probes (0,11,5,11), (0,4,2,5), (0,1,0,1), (1,1,1,3) and finds 3 at (0,1) in 4 probes.' },
    setzeroes:    { label: 'Set Matrix Zeroes', time: 'O(m·n)', space: 'O(1)', note: 'The first row and column record which rows and columns hold a zero; the demo zero at (1,1) marks (0,1) and (1,0), then zeroes row 1 and column 1.' },
    wordsearch:   { label: 'Word Search', time: 'O(m·n·3^L)', space: 'O(L)', note: 'DFS from the first letter, neighbours up, right, down, left; the demo finds "ABCCED" along (0,0),(0,1),(0,2),(1,2),(2,2),(2,1) with 3 dead ends.' },
    // Phase 31: matrices v3 — merged into the existing matrix group.
    transpose:    { label: 'Transpose Matrix', time: 'O(m·n)', space: 'O(m·n)', note: 'Each cell moves once, (r,c) to (c,r); the demo 2×3 "1,2,3;4,5,6" becomes 3×2 [[1,4],[2,5],[3,6]] in 6 copies.' },
    diagonaltraverse: { label: 'Diagonal Traverse', time: 'O(m·n)', space: 'O(1)', note: 'One visit per cell, alternating up-right and down-left and bouncing off the edges; the demo 3×3 traverses as [1,2,4,7,5,3,6,8,9].' },
    maximalsquare: { label: 'Maximal Square', time: 'O(m·n)', space: 'O(m·n)', note: 'dp[i][j] = 1 + min of the three neighbours above, left, and diagonal when the cell is 1, else 0; the demo 4×5 has max side 2, area 4, top-left (1,2).' },
    // Phase 32: matrices v4 — merged into the existing matrix group.
    islands:      { label: 'Number of Islands', time: 'O(m·n)', space: 'O(m·n)', note: 'Each unvisited land cell starts a DFS that floods its island; the demo 4×5 grid has 2 islands and 7 land cells.' },
    floodfill:    { label: 'Flood Fill', time: 'O(m·n)', space: 'O(m·n)', note: "BFS recolors the connected region of the start cell's color; the demo fills 10 of 12 cells, leaving the two 0s." },
    matrix01:     { label: '01 Matrix', time: 'O(m·n)', space: 'O(m·n)', note: 'Multi-source BFS from every 0 at once; the demo distances are [[0,0,0],[0,1,0],[1,2,1]].' },
    rotting:      { label: 'Rotting Oranges', time: 'O(m·n)', space: 'O(m·n)', note: 'Multi-source BFS layers are minutes; the demo rots fully in 4 minutes, last cell (2,2).' },
    // Phase 33: matrices v5 — merged into the existing matrix group.
    gameoflife:   { label: 'Game of Life', time: 'O(m·n) per generation', space: 'O(m·n)', note: 'Live survives with 2-3 neighbours, dead is born with exactly 3; the demo blinker flips vertical to horizontal (births (1,0),(1,2); deaths (0,1),(2,1)).' },
    search2d2:    { label: 'Search a 2D Matrix II', time: 'O(m + n)', space: 'O(1)', note: 'Staircase from the top-right corner eliminates a row or column per check; the demo finds 9 at (2,2) in 4 checks.' },
    kthsmallest:  { label: 'Kth Smallest in a Sorted Matrix', time: 'O((m + n) · log range)', space: 'O(1)', note: 'Binary-search the value, count ≤ mid by staircase; the demo (k = 8) converges in 4 iterations to 13.' },
    rowmedian:    { label: 'Median in a Row-Wise Sorted Matrix', time: 'O(R · log C · log range)', space: 'O(1)', note: 'Smallest v with count(v) ≥ R·C/2 + 1, counted per row by upper bound; the demo median is 5 in 3 iterations.' },
    // Phase 34: matrices v6 — merged into the existing matrix group.
    matexp:       { label: 'Matrix Exponentiation', time: 'O(k³ log n)', space: 'O(k²)', note: 'Binary exponentiation: fold the base into the result on set bits, square the base every step. The demo [[1,1],[1,0]]^10 = [[89,55],[55,34]] in 4 bit steps.' },
    spiralgen:    { label: 'Spiral Generation', time: 'O(n²)', space: 'O(1) extra', note: 'Four boundary passes per ring (top, right, bottom, left), shrinking after each; the demo 4×4 ends with 16 at (2,1).' },
    reshape:      { label: 'Reshape Matrix', time: 'O(R·C)', space: 'O(R·C)', note: 'Flatten row-major, refill the new shape row-major: flat k → (k // C, k % C). The demo reshapes 3×2 [[1,2],[3,4],[5,6]] to 2×3 [[1,2,3],[4,5,6]].' },
    toeplitz:     { label: 'Toeplitz Check', time: 'O(R·C)', space: 'O(1)', note: 'Every cell (r,c) must equal (r-1,c-1) for diagonals to be constant; the demo 3×3 passes all 4 comparisons (true).' },
  },
  // Phase 23: spatial indexes (Track A). Track B adds
  // spatial.tsp to this group.
  spatial: {
    quadtree: { label: 'Quadtree', time: 'O(log n) average insert · O(n) worst', space: 'O(n)', note: 'A region query visits only overlapping nodes; capacity trades tree depth against per-leaf scan. Demo: 9 node visits for the NE query.' },
    kdtree:   { label: 'K-d Tree', time: 'O(log n) average search · O(n) worst', space: 'O(n)', note: 'Average search is logarithmic when pruning fires; it degrades to a full scan when points sit at nearly the best distance. Demo: 4 visits, 1 prune.' },
    rtree:    { label: 'R-Tree', time: 'O(log n) average · O(n) worst', space: 'O(n)', note: 'Minimum fill m keeps the tree shallow; each MBR test can prune a whole subtree. Demo query visits 2 nodes for 2 matches.' },
    tsp:      { label: 'TSP — Nearest Neighbour + 2-Opt', time: 'O(n²) per 2-opt pass', space: 'O(n)', note: 'Nearest neighbour is O(n²); one 2-opt pass examines n(n−1)/2 segment reversals. The demo improves 312.6 → 294.0 → 268.1.' },
  },
  // Phase 24: computational geometry (Track A).
  geometry: {
    convexhull:  { label: 'Convex Hull — Graham Scan', time: 'O(n log n)', space: 'O(n)', note: 'Sorting dominates; the scan is linear because each point is pushed and popped at most once. Demo: 6 hull points, 2 pops.' },
    closestpair: { label: 'Closest Pair', time: 'O(n log n)', space: 'O(n)', note: 'Divide and conquer with a linear strip merge; each point is compared with at most 7 neighbours. Demo: 1.414 for (7,2)–(8,1).' },
    linesweep:   { label: 'Line Sweep', time: 'O((n + k) log n)', space: 'O(n + k)', note: 'n segments, k intersections; only neighbours in the y-ordered status are tested. Demo: 3 intersections.' },
    voronoi:     { label: 'Voronoi Diagram', time: 'O(n²) half-plane intersection', space: 'O(n)', note: 'Each cell is the box clipped by n−1 bisectors; 12 clips for 4 sites. Cell areas sum to 100.' },
  },
  backtracking: { nqueens: { label: 'N-Queens', time: 'O(n!)', space: 'O(n)', note: 'n = 8 has 92 solutions; the search tree is the cost.' },
                  sudoku: { label: 'Sudoku Solver', time: 'O(9^m)', space: 'O(m)', note: 'm = empty cells (52 in the demo); each cell tries up to 9 digits. MRV picks the most constrained cell first, which prunes the search hard.' } },
  // Phase 17: the design doc's §A8 entries are shorthand
  // ({best, average, worst, note}); they are written here in the
  // file's established shape (label, time, space, note) so the
  // ComplexityCard renders them — the time values and notes are
  // verbatim from §A8.
  lru:        { lru:        { label: 'LRU Cache',   time: { best: 'O(1)', average: 'O(1)', worst: 'O(1)' }, space: 'O(capacity)', note: 'Hash map + doubly linked list: get and put are O(1); worst case is O(capacity) only if the list is walked, which it is not.' } },
  lfu:        { lfu:        { label: 'LFU Cache',   time: { best: 'O(1)', average: 'O(1)', worst: 'O(1)' }, space: 'O(capacity)', note: 'Hash maps + frequency lists: get and put are O(1); eviction is the lowest frequency, ties broken by least-recently-used.' } },
  btree:      { btree:      { label: 'B-Tree',      time: { best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)' }, space: 'O(n)', note: 'Height is log_t(n); every level is a binary search inside a node of at most 3 keys.' },
              search:     { label: 'B-Tree Search', time: { best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)' }, space: 'O(n)', note: 'One node per level; height is log_t(n).' },
              delete:     { label: 'B-Tree Delete', time: { best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)' }, space: 'O(n)', note: 'Walk down once; borrow or merge is O(1) nodes per level.' } },
};

export function getComplexity(moduleKey, algoKey) {
  return COMPLEXITY_DATA[moduleKey]?.[algoKey] ?? null;
}

export function allComplexities() {
  // Flat list for the cheat sheet: [{ module, algo, ...entry }]
  return Object.entries(COMPLEXITY_DATA).flatMap(([module, algos]) =>
    Object.entries(algos).map(([algo, entry]) => ({ module, algo, ...entry })));
}
