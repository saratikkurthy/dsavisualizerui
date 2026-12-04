// Saved progress — stored in the browser (localStorage), no backend,
// no login. The data model is the same one a server account would
// store (quiz best scores, lecture completion, last module, display
// name), so a real account later is a storage swap, not a rebuild.
// Progress is per-device: it does not sync to other devices.
// Robust against a corrupt stored value (bad JSON -> empty progress)
// and against localStorage being unavailable (private mode, SSR) —
// every function degrades to a no-op / empty progress instead of
// throwing.
//
// Phase 8 adds cloud sync (Firebase): every save stamps `updatedAt`
// and, when a user is signed in, also triggers a debounced cloud
// write (see sync.js). With no Firebase config the cloud path is a
// no-op and the local-only behaviour is exactly as before.

import {
  getCurrentUser,
  loadCloudProgress,
  saveCloudProgress,
  deleteCloudProgress,
  mergeProgress,
  onAuthChange,
  markSignedOut,
} from './sync.js';
import { BADGES, evaluateBadges } from './badges.js';
import { loadSavedInputs, replaceSavedInputs } from './savedInputs.js';

// Phase 22: QUIZ_DATA is NOT imported here. This module loads at
// app start (App.jsx imports it), so a static import would pull
// the whole quiz bank into the initial chunk — the Phase 21 trap
// (349.17 kB, ~0.83 kB headroom). The two uses QUIZ_DATA had:
//   - the exam total (number of quiz banks + 1) — now derived
//     from PROGRESS_MODULES below (getExamTotal); the invariant
//     is one PROGRESS_MODULES row with a quizKey per quiz bank.
//   - the SRS index-range check in sanitize() — bank existence
//     is now checked against PROGRESS_MODULES, and the range
//     check uses the lazily-warmed quizBankLengths cache (see
//     warmQuizBankLengths); until the cache is warm an entry is
//     kept, which is safe: the only writers
//     (recordMissedQuestions / recordReviewAnswer) store indices
//     from real quiz questions, and Review mode skips a stored
//     index that no longer exists in its bank.

const STORAGE_KEY = 'dsa-visualizer-progress-v1';

// Canonical module list (app module keys) for the progress view.
// quizKey = the key the static quiz bank uses for the module;
// lectureKey = the key the lecture data uses. 'trace' is the
// trace-quiz mode, which has no lecture.
export const PROGRESS_MODULES = [
  { key: 'sorting', label: 'Sorting', quizKey: 'Sorting', lectureKey: 'sorting' },
  { key: 'stack', label: 'Stack', quizKey: 'Stack', lectureKey: 'stack' },
  { key: 'queue', label: 'Queue', quizKey: 'Queue', lectureKey: 'queue' },
  { key: 'list', label: 'Linked List', quizKey: 'Linked List', lectureKey: 'linkedlist' },
  { key: 'bst', label: 'BST', quizKey: 'BST', lectureKey: 'bst' },
  { key: 'heap', label: 'Heap', quizKey: 'Heap', lectureKey: 'heap' },
  { key: 'hash', label: 'Hash Table', quizKey: 'Hash Table', lectureKey: 'hash' },
  { key: 'graph', label: 'Graph', quizKey: 'Graph', lectureKey: 'graph' },
  { key: 'pathfinding', label: 'Pathfinding', quizKey: 'Pathfinding', lectureKey: 'pathfinding' },
  { key: 'avl', label: 'AVL', quizKey: 'AVL', lectureKey: 'avl' },
  { key: 'rbt', label: 'Red-Black', quizKey: 'RBT', lectureKey: 'rbt' },
  { key: 'trie', label: 'Trie', quizKey: 'Trie', lectureKey: 'trie' },
  { key: 'dp', label: 'DP', quizKey: 'DP', lectureKey: 'dp' },
  { key: 'search', label: 'Search', quizKey: 'Search', lectureKey: 'search' },
  { key: 'trace', label: 'Trace Quiz', quizKey: null, lectureKey: null },
  // Phase 13 modules: bank/lecture names per PHASE13-DESIGN.md §4.2.
  // Added here (not by the algorithms agent) because quiz and
  // lecture scores are recorded under app keys looked up in this
  // list — without these entries the new modules could never
  // record a score and their Learning Path steps could never
  // complete.
  { key: 'segmenttree', label: 'Segment Tree', quizKey: 'Segment Tree', lectureKey: 'segmenttree' },
  { key: 'string', label: 'String Matching', quizKey: 'String Matching', lectureKey: 'string' },
  { key: 'backtracking', label: 'Backtracking', quizKey: 'Backtracking', lectureKey: 'backtracking' },
  { key: 'complexity', label: 'Complexity', quizKey: 'Complexity', lectureKey: 'complexity' },
  // Phase 16: Fenwick Tree — a row in My Progress, not a Learning
  // Path step. quizKey is the quiz bank key (the display-name
  // convention every other bank follows: 'Segment Tree',
  // 'String Matching'); lectureKey is the lecture module key
  // (lowercase id, like 'segmenttree').
  { key: 'fenwick', quizKey: 'Fenwick Tree', lectureKey: 'fenwick', label: 'Fenwick Tree' },
  // Phase 17: LRU Cache and B-Tree — rows in My Progress, not
  // Learning Path steps (same precedent as Fenwick in Phase 16).
  // Bloom shares the existing 'hash' row (quizKey 'Hash Table',
  // lectureKey 'hash') — no Bloom row.
  { key: 'lru', quizKey: 'LRU Cache', lectureKey: 'lru', label: 'LRU Cache' },
  { key: 'btree', quizKey: 'B-Tree', lectureKey: 'btree', label: 'B-Tree' },
  // Phase 18: Suffix Array and Skip List — rows in My Progress,
  // not Learning Path steps (same precedent as Fenwick in
  // Phase 16). B-tree search/delete share the existing 'btree'
  // row — no row for them.
  { key: 'suffixarray', quizKey: 'Suffix Array', lectureKey: 'suffixarray', label: 'Suffix Array' },
  { key: 'skiplist', quizKey: 'Skip List', lectureKey: 'skiplist', label: 'Skip List' },
  // Phase 19: Strongly Connected Components and Huffman Coding —
  // rows in My Progress, not Learning Path steps (same precedent
  // as Fenwick in Phase 16). Open-addressing probing shares the
  // existing 'hash' row — no row for it. The problems module gets
  // NO row (it has no lecture module of its own — see §C2).
  { key: 'scc', quizKey: 'Strongly Connected Components', lectureKey: 'scc', label: 'Strongly Connected Components' },
  { key: 'huffman', quizKey: 'Huffman Coding', lectureKey: 'huffman', label: 'Huffman Coding' },
  // Phase 19 fix (folded in before delivery): the 'Interview Problems'
  // bank has a quiz but no lecture module, so lectureKey is null —
  // the 'trace' row above is the precedent for a null lectureKey.
  // Without this row QuizVisualizer could not record scores for the
  // bank (appKeyForQuizModule returned null) and Focus Quiz could
  // never pick it as a weakest bank.
  { key: 'interview', quizKey: 'Interview Problems', lectureKey: null, label: 'Interview Problems' },
  // Phase 20: Max Flow, LFU Cache and Sudoku Solver — rows in My
  // Progress, not Learning Path steps (same precedent as Fenwick
  // in Phase 16).
  { key: 'maxflow', quizKey: 'Max Flow', lectureKey: 'maxflow', label: 'Max Flow' },
  { key: 'lfu', quizKey: 'LFU Cache', lectureKey: 'lfu', label: 'LFU Cache' },
  { key: 'sudoku', quizKey: 'Sudoku Solver', lectureKey: 'sudoku', label: 'Sudoku Solver' },
  // Phase 21: Aho-Corasick, Bridges & Articulation and
  // Manacher's Algorithm — rows in My Progress, not Learning
  // Path steps (same precedent as Fenwick in Phase 16). System
  // Design gets a row too: it has both a quiz bank and a lecture
  // module.
  { key: 'ahocorasick', quizKey: 'Aho-Corasick', lectureKey: 'ahocorasick', label: 'Aho-Corasick' },
  { key: 'bridges', quizKey: 'Bridges & Articulation', lectureKey: 'bridges', label: 'Bridges & Articulation' },
  { key: 'manacher', quizKey: "Manacher's Algorithm", lectureKey: 'manacher', label: "Manacher's Algorithm" },
  { key: 'systemdesign', quizKey: 'System Design', lectureKey: 'systemdesign', label: 'System Design' },
  // Phase 22: Bidirectional Dijkstra, Contraction Hierarchies and
  // Geohash — rows in My Progress, not Learning Path steps (same
  // precedent as Fenwick in Phase 16). Google Maps gets a row
  // too: it has both a quiz bank and a lecture module.
  { key: 'bidijkstra', quizKey: 'Bidirectional Dijkstra', lectureKey: 'bidijkstra', label: 'Bidirectional Dijkstra' },
  { key: 'ch', quizKey: 'Contraction Hierarchies', lectureKey: 'ch', label: 'Contraction Hierarchies' },
  { key: 'geohash', quizKey: 'Geohash', lectureKey: 'geohash', label: 'Geohash' },
  { key: 'googlemaps', quizKey: 'Google Maps', lectureKey: 'googlemaps', label: 'Google Maps' },
  // Phase 23: Quadtree, K-d Tree, R-Tree, Yen's K-Shortest
  // Paths, Traffic-Aware Dijkstra and TSP — rows in My Progress,
  // not Learning Path steps (same precedent as Fenwick in
  // Phase 16). Google Maps at Scale gets a row too: it has
  // both a quiz bank and a lecture module.
  { key: 'quadtree', quizKey: 'Quadtree', lectureKey: 'quadtree', label: 'Quadtree' },
  { key: 'kdtree', quizKey: 'K-d Tree', lectureKey: 'kdtree', label: 'K-d Tree' },
  { key: 'rtree', quizKey: 'R-Tree', lectureKey: 'rtree', label: 'R-Tree' },
  { key: 'yen', quizKey: "Yen's K-Shortest Paths", lectureKey: 'yen', label: "Yen's K-Shortest Paths" },
  { key: 'traffic', quizKey: 'Traffic-Aware Routing', lectureKey: 'traffic', label: 'Traffic-Aware Dijkstra' },
  { key: 'tsp', quizKey: 'TSP', lectureKey: 'tsp', label: 'TSP' },
  { key: 'mapsscale', quizKey: 'Google Maps at Scale', lectureKey: 'mapsscale', label: 'Google Maps at Scale' },
  // Phase 24: Convex Hull, Closest Pair, Line Sweep and Voronoi
  // Diagram (computational geometry) plus Inverted Index, TF-IDF
  // and PageRank (search & ranking) — rows in My Progress, not
  // Learning Path steps (same precedent as Fenwick in Phase 16).
  // The cheat-sheet page gets NO row (it has no quiz bank).
  { key: 'convexhull', quizKey: 'Convex Hull', lectureKey: 'convexhull', label: 'Convex Hull' },
  { key: 'closestpair', quizKey: 'Closest Pair', lectureKey: 'closestpair', label: 'Closest Pair' },
  { key: 'linesweep', quizKey: 'Line Sweep', lectureKey: 'linesweep', label: 'Line Sweep' },
  { key: 'voronoi', quizKey: 'Voronoi Diagram', lectureKey: 'voronoi', label: 'Voronoi Diagram' },
  { key: 'invertedindex', quizKey: 'Inverted Index', lectureKey: 'invertedindex', label: 'Inverted Index' },
  { key: 'tfidf', quizKey: 'TF-IDF', lectureKey: 'tfidf', label: 'TF-IDF' },
  { key: 'pagerank', quizKey: 'PageRank', lectureKey: 'pagerank', label: 'PageRank' },
  // Phase 25: Heavy-Light Decomposition, Centroid
  // Decomposition and Persistent Segment Tree (advanced trees)
  // plus Hopcroft-Karp, Min-Cost Max-Flow and Hungarian
  // Algorithm (matching & flow) — rows in My Progress, not
  // Learning Path steps (same precedent as Fenwick in Phase 16).
  // The interview-packs page gets NO row (it has no quiz bank).
  { key: 'hld', quizKey: 'Heavy-Light Decomposition', lectureKey: 'hld', label: 'Heavy-Light Decomposition' },
  { key: 'centroid', quizKey: 'Centroid Decomposition', lectureKey: 'centroid', label: 'Centroid Decomposition' },
  { key: 'persistentseg', quizKey: 'Persistent Segment Tree', lectureKey: 'persistentseg', label: 'Persistent Segment Tree' },
  { key: 'hopcroftkarp', quizKey: 'Hopcroft-Karp', lectureKey: 'hopcroftkarp', label: 'Hopcroft-Karp' },
  { key: 'mincostflow', quizKey: 'Min-Cost Max-Flow', lectureKey: 'mincostflow', label: 'Min-Cost Max-Flow' },
  { key: 'hungarian', quizKey: 'Hungarian Algorithm', lectureKey: 'hungarian', label: 'Hungarian Algorithm' },
  // Phase 26: Suffix Automaton, Palindromic Tree and Suffix
  // Array & LCP (string algorithms v2) plus Sqrt
  // Decomposition, Mo's Algorithm and Sparse Table (range
  // queries v2) — rows in My Progress, not Learning Path
  // steps (same precedent as Fenwick in Phase 16). The
  // study-dashboard page gets NO row (it has no quiz bank).
  // NOTE (coordinator): the design doc's Targets table says
  // PROGRESS_MODULES 58 → 61 (+3), but 6 algorithms were
  // added, so the correct target is 58 + 6 = 64 — see the
  // product agent's report.
  { key: 'sam', quizKey: 'Suffix Automaton', lectureKey: 'sam', label: 'Suffix Automaton' },
  { key: 'eertree', quizKey: 'Palindromic Tree', lectureKey: 'eertree', label: 'Palindromic Tree' },
  { key: 'lcpkasai', quizKey: 'Suffix Array & LCP', lectureKey: 'lcpkasai', label: 'Suffix Array & LCP' },
  { key: 'sqrtdecomp', quizKey: 'Sqrt Decomposition', lectureKey: 'sqrtdecomp', label: 'Sqrt Decomposition' },
  { key: 'mos', quizKey: "Mo's Algorithm", lectureKey: 'mos', label: "Mo's Algorithm" },
  { key: 'sparsetable', quizKey: 'Sparse Table', lectureKey: 'sparsetable', label: 'Sparse Table' },
  // Phase 27: Aho-Corasick v2, Suffix Trie and Longest Common
  // Substring (string matching v3) plus Lazy Segment Tree,
  // Persistent K-th Smallest and Sqrt Decomposition v2 (range
  // queries v3) — rows in My Progress, not Learning Path
  // steps (same precedent as Fenwick in Phase 16). Study v3
  // adds no row (it has no quiz bank).
  { key: 'ahocorasick2', quizKey: 'Aho-Corasick v2', lectureKey: 'ahocorasick2', label: 'Aho-Corasick v2' },
  { key: 'suffixtrie', quizKey: 'Suffix Trie', lectureKey: 'suffixtrie', label: 'Suffix Trie' },
  { key: 'samlcs', quizKey: 'Longest Common Substring', lectureKey: 'samlcs', label: 'Longest Common Substring' },
  { key: 'lazyseg', quizKey: 'Lazy Segment Tree', lectureKey: 'lazyseg', label: 'Lazy Segment Tree' },
  { key: 'pstkth', quizKey: 'Persistent Segment Tree: K-th Smallest', lectureKey: 'pstkth', label: 'Persistent K-th Smallest' },
  { key: 'sqrtdecomp2', quizKey: 'Sqrt Decomposition v2', lectureKey: 'sqrtdecomp2', label: 'Sqrt Decomposition v2' },
  // Phase 28: Burrows-Wheeler Transform, LZ77 Compression and
  // Bitap (Shift-Or) (string algorithms v4) plus 2D Fenwick
  // Tree, Implicit Treap and Cartesian Tree (range queries v4)
  // plus Rotate Matrix, Spiral Order and Matrix
  // Multiplication (matrices) — rows in My Progress, not
  // Learning Path steps (same precedent as Fenwick in Phase 16).
  // quizKey is the quiz bank key (the display-name convention
  // every other bank follows); lectureKey is the lecture module
  // key (lowercase id). The exam total (getExamTotal) is now
  // 78 banks + 1 = 79, pass mark 64.
  { key: 'bwt', quizKey: 'BWT', lectureKey: 'bwt', label: 'Burrows-Wheeler Transform' },
  { key: 'lz77', quizKey: 'LZ77 Compression', lectureKey: 'lz77', label: 'LZ77 Compression' },
  { key: 'bitap', quizKey: 'Bitap (Shift-Or)', lectureKey: 'bitap', label: 'Bitap (Shift-Or)' },
  { key: 'bit2d', quizKey: '2D Fenwick Tree', lectureKey: 'bit2d', label: '2D Fenwick Tree' },
  { key: 'implicittreap', quizKey: 'Implicit Treap', lectureKey: 'implicittreap', label: 'Implicit Treap' },
  { key: 'cartesiantree', quizKey: 'Cartesian Tree', lectureKey: 'cartesiantree', label: 'Cartesian Tree' },
  { key: 'rotatematrix', quizKey: 'Rotate Matrix', lectureKey: 'rotatematrix', label: 'Rotate Matrix' },
  { key: 'spiralorder', quizKey: 'Spiral Order', lectureKey: 'spiralorder', label: 'Spiral Order' },
  { key: 'matrixmult', quizKey: 'Matrix Multiplication', lectureKey: 'matrixmult', label: 'Matrix Multiplication' },
  // Phase 29: Prim's, Kruskal's and Boruvka's MST (MST +
  // graph classics — Prim's/Kruskal's existed as backend
  // endpoints since Phase 8 but had no frontend, so no row
  // until now) plus Search a 2D Matrix, Set Matrix Zeroes
  // and Word Search (matrices v2) — rows in My Progress, not
  // Learning Path steps (same precedent as Fenwick in Phase 16).
  // quizKey is the quiz bank key (the display-name convention
  // every other bank follows); lectureKey is the lecture module
  // key (lowercase id). The exam total (getExamTotal) is now
  // 84 banks + 1 = 85, pass mark 68.
  { key: 'prim', quizKey: "Prim's MST", lectureKey: 'prim', label: "Prim's MST" },
  { key: 'kruskal', quizKey: "Kruskal's MST", lectureKey: 'kruskal', label: "Kruskal's MST" },
  { key: 'boruvka', quizKey: "Boruvka's MST", lectureKey: 'boruvka', label: "Boruvka's MST" },
  { key: 'search2d', quizKey: 'Search a 2D Matrix', lectureKey: 'search2d', label: 'Search a 2D Matrix' },
  { key: 'setzeroes', quizKey: 'Set Matrix Zeroes', lectureKey: 'setzeroes', label: 'Set Matrix Zeroes' },
  { key: 'wordsearch', quizKey: 'Word Search', lectureKey: 'wordsearch', label: 'Word Search' },
  // Phase 31: Dinic's, Johnson's and Stoer-Wagner (Graphs v3)
  // plus Transpose, Diagonal Traverse and Maximal Square
  // (matrices v3) — rows in My Progress, not Learning Path
  // steps (same precedent as Fenwick in Phase 16).
  // quizKey is the quiz bank key (the display-name convention
  // every other bank follows); lectureKey is the lecture module
  // key (lowercase id). The exam total (getExamTotal) is now
  // 90 banks + 1 = 91, pass mark 73.
  { key: 'dinic', quizKey: "Dinic's Max Flow", lectureKey: 'dinic', label: "Dinic's Max Flow" },
  { key: 'johnson', quizKey: "Johnson's Algorithm", lectureKey: 'johnson', label: "Johnson's Algorithm" },
  { key: 'stoerwagner', quizKey: 'Stoer-Wagner Min Cut', lectureKey: 'stoerwagner', label: 'Stoer-Wagner Min Cut' },
  { key: 'transpose', quizKey: 'Transpose Matrix', lectureKey: 'transpose', label: 'Transpose Matrix' },
  { key: 'diagonaltraverse', quizKey: 'Diagonal Traverse', lectureKey: 'diagonaltraverse', label: 'Diagonal Traverse' },
  { key: 'maximalsquare', quizKey: 'Maximal Square', lectureKey: 'maximalsquare', label: 'Maximal Square' },
  // Phase 32: Push-Relabel, Edmonds' Arborescence,
  // Gomory-Hu and Eulerian Path (Graphs v4) plus Number
  // of Islands, Flood Fill, 01 Matrix and Rotting Oranges
  // (matrices v4) plus LCA, Tree Diameter, Path Sum and
  // Subtree Queries (tree queries) — rows in My Progress,
  // not Learning Path steps (same precedent as Fenwick in
  // Phase 16). quizKey is the quiz bank key (the
  // display-name convention every other bank follows);
  // lectureKey is the lecture module key (lowercase id).
  // The exam total (getExamTotal) is now 102 banks + 1 =
  // 103, pass mark 83.
  { key: 'pushrelabel', quizKey: 'Push-Relabel Max Flow', lectureKey: 'pushrelabel', label: 'Push-Relabel Max Flow' },
  { key: 'arborescence', quizKey: "Edmonds' Arborescence", lectureKey: 'arborescence', label: "Edmonds' Arborescence" },
  { key: 'gomoryhu', quizKey: 'Gomory-Hu Tree', lectureKey: 'gomoryhu', label: 'Gomory-Hu Tree' },
  { key: 'eulerian', quizKey: 'Eulerian Path', lectureKey: 'eulerian', label: 'Eulerian Path' },
  { key: 'islands', quizKey: 'Number of Islands', lectureKey: 'islands', label: 'Number of Islands' },
  { key: 'floodfill', quizKey: 'Flood Fill', lectureKey: 'floodfill', label: 'Flood Fill' },
  { key: 'matrix01', quizKey: '01 Matrix', lectureKey: 'matrix01', label: '01 Matrix' },
  { key: 'rotting', quizKey: 'Rotting Oranges', lectureKey: 'rotting', label: 'Rotting Oranges' },
  { key: 'lca', quizKey: 'Lowest Common Ancestor', lectureKey: 'lca', label: 'Lowest Common Ancestor' },
  { key: 'diameter', quizKey: 'Tree Diameter', lectureKey: 'diameter', label: 'Tree Diameter' },
  { key: 'pathsum', quizKey: 'Path Sum', lectureKey: 'pathsum', label: 'Path Sum' },
  { key: 'subtreequeries', quizKey: 'Subtree Queries', lectureKey: 'subtreequeries', label: 'Subtree Queries' },
  // Phase 33: Edmonds' Blossom Matching, Maximum Clique,
  // Graph Coloring and Minimum Vertex Cover (Graphs v5)
  // plus Game of Life, Search a 2D Matrix II, Kth
  // Smallest in a Sorted Matrix and Median in a Row-Wise
  // Sorted Matrix (matrices v5) plus Egg Drop, Burst
  // Balloons, Word Break and Decode Ways (DP v2) — rows
  // in My Progress, not Learning Path steps (same
  // precedent as Fenwick in Phase 16). quizKey is the
  // quiz bank key (the display-name convention every
  // other bank follows); lectureKey is the lecture module
  // key (lowercase id). The exam total (getExamTotal) is
  // now 114 banks + 1 = 115, pass mark 92.
  { key: 'blossom', quizKey: "Edmonds' Blossom Matching", lectureKey: 'blossom', label: "Edmonds' Blossom Matching" },
  { key: 'maxclique', quizKey: 'Maximum Clique', lectureKey: 'maxclique', label: 'Maximum Clique' },
  { key: 'graphcoloring', quizKey: 'Graph Coloring', lectureKey: 'graphcoloring', label: 'Graph Coloring' },
  { key: 'vertexcover', quizKey: 'Minimum Vertex Cover', lectureKey: 'vertexcover', label: 'Minimum Vertex Cover' },
  { key: 'gameoflife', quizKey: 'Game of Life', lectureKey: 'gameoflife', label: 'Game of Life' },
  { key: 'search2d2', quizKey: 'Search a 2D Matrix II', lectureKey: 'search2d2', label: 'Search a 2D Matrix II' },
  { key: 'kthsmallest', quizKey: 'Kth Smallest in a Sorted Matrix', lectureKey: 'kthsmallest', label: 'Kth Smallest in a Sorted Matrix' },
  { key: 'rowmedian', quizKey: 'Median in a Row-Wise Sorted Matrix', lectureKey: 'rowmedian', label: 'Median in a Row-Wise Sorted Matrix' },
  { key: 'eggdrop', quizKey: 'Egg Drop', lectureKey: 'eggdrop', label: 'Egg Drop' },
  { key: 'burstballoons', quizKey: 'Burst Balloons', lectureKey: 'burstballoons', label: 'Burst Balloons' },
  { key: 'wordbreak', quizKey: 'Word Break', lectureKey: 'wordbreak', label: 'Word Break' },
  { key: 'decodeways', quizKey: 'Decode Ways', lectureKey: 'decodeways', label: 'Decode Ways' },
  // Phase 34: 2-SAT, Hamiltonian Cycle, Max Independent
  // Set and Dominating Set (Graphs v6) plus Regex
  // Matching, Wildcard Matching, Palindrome Partitioning
  // and Distinct Subsequences (DP v3) plus Matrix
  // Exponentiation, Spiral Generation, Reshape Matrix
  // and Toeplitz Check (matrices v6) — rows in My
  // Progress, not Learning Path steps (same precedent
  // as Fenwick in Phase 16). quizKey is the quiz bank
  // key (the display-name convention every other bank
  // follows); lectureKey is the lecture module key
  // (lowercase id). The exam total (getExamTotal) is
  // now 126 banks + 1 = 127, pass mark 102.
  { key: 'twosat', quizKey: '2-SAT', lectureKey: 'twosat', label: '2-SAT' },
  { key: 'hamiltonian', quizKey: 'Hamiltonian Cycle', lectureKey: 'hamiltonian', label: 'Hamiltonian Cycle' },
  { key: 'mis', quizKey: 'Max Independent Set', lectureKey: 'mis', label: 'Max Independent Set' },
  { key: 'dominatingset', quizKey: 'Dominating Set', lectureKey: 'dominatingset', label: 'Dominating Set' },
  { key: 'regexmatch', quizKey: 'Regex Matching', lectureKey: 'regexmatch', label: 'Regex Matching' },
  { key: 'wildcardmatch', quizKey: 'Wildcard Matching', lectureKey: 'wildcardmatch', label: 'Wildcard Matching' },
  { key: 'palpartition', quizKey: 'Palindrome Partitioning', lectureKey: 'palpartition', label: 'Palindrome Partitioning' },
  { key: 'distinctsubseq', quizKey: 'Distinct Subsequences', lectureKey: 'distinctsubseq', label: 'Distinct Subsequences' },
  { key: 'matexp', quizKey: 'Matrix Exponentiation', lectureKey: 'matexp', label: 'Matrix Exponentiation' },
  { key: 'spiralgen', quizKey: 'Spiral Generation', lectureKey: 'spiralgen', label: 'Spiral Generation' },
  { key: 'reshape', quizKey: 'Reshape Matrix', lectureKey: 'reshape', label: 'Reshape Matrix' },
  { key: 'toeplitz', quizKey: 'Toeplitz Check', lectureKey: 'toeplitz', label: 'Toeplitz Check' },
];

// Exam total and pass mark (Phase 22): derived from
// PROGRESS_MODULES, never from QUIZ_DATA — see the note at the
// top of this file. One exam question per quiz bank (a row with
// a quizKey) plus one trace-quiz question, the same rule
// ExamVisualizer derives from QUIZ_DATA itself.
export function getExamTotal() {
  return PROGRESS_MODULES.filter((m) => m.quizKey).length + 1;
}

export function getExamPassMark() {
  return Math.ceil(0.8 * getExamTotal());
}

// Quiz-bank lengths, loaded lazily (Phase 22). Only sanitize()
// needs them (to drop out-of-range SRS indices), and only the
// SRS writers below warm the cache — they run in the Quiz/Review
// chunks where QUIZ_DATA is already loaded, so the dynamic
// import is a module-cache hit there and never fetches the quiz
// chunk on its own. Until the cache is warm, sanitize() keeps an
// entry whose bank exists (see the SRS block in sanitize).
let quizBankLengths = null;

export async function warmQuizBankLengths() {
  if (quizBankLengths) return quizBankLengths;
  try {
    const { QUIZ_DATA } = await import('../data/quizData.js');
    quizBankLengths = Object.fromEntries(
      Object.entries(QUIZ_DATA).map(([key, bank]) => [key, bank.length]),
    );
  } catch {
    // Quiz data unavailable — range checks stay skipped.
  }
  return quizBankLengths;
}

export function emptyProgress() {
  return {
    name: '',
    lastModule: null,
    quiz: {},
    lectures: {},
    // Challenge mode (Phase 11): best sprint score (/10), best
    // streak in a sprint, and mock interviews completed.
    // Speed Drill (Phase 15): best score per quiz bank.
    challenge: { bestSprint: 0, bestStreak: 0, mocksDone: 0, bestDrill: {} },
    // Daily streak (Phase 12): current run of days with activity,
    // best run, and the last active day (local YYYY-MM-DD string).
    streak: { current: 0, best: 0, lastDate: null },
    // Achievement badges (Phase 15): badge id -> date earned
    // (local YYYY-MM-DD string). See lib/badges.js for the rules.
    badges: { earned: {} },
    // Missed questions (Phase 13): bankKey -> array of question
    // indices (into QUIZ_DATA[bankKey]) answered wrong. Review
    // mode re-quizzes these on a spaced-repetition schedule
    // (Phase 16) — see `srs` below.
    missed: {},
    // Daily activity (Phase 16): YYYY-MM-DD -> { quiz, lectures }
    // counts of quiz questions answered and lectures completed
    // that day. Powers the daily goal, the streak calendar and
    // the weekly summary. A day with no activity has no entry.
    activity: {},
    // Daily goal (Phase 16): target quiz questions per day.
    // Study target date (Phase 27): optional "Finish by" date
    // for the goal-based study plan (local YYYY-MM-DD string,
    // null when unset); see setStudyTarget().
    goals: { dailyQuiz: 5, targetDate: null },
    // Spaced repetition (Phase 16): bankKey -> index -> { due,
    // step }. Intervals are SRS_INTERVALS below; a correct
    // answer advances the step, a wrong one restarts at step 0,
    // and a correct answer at the top step graduates the
    // question — it leaves both `missed` and `srs`.
    srs: {},
    // Exam mode (Phase 16): best score, attempts, last score and
    // the date of the last attempt. History (Phase 18): the last
    // 20 attempts as { score, total, date }.
    exam: { best: 0, attempts: 0, lastScore: 0, lastDate: null, history: [] },
    // Guided lessons (Phase 35): lessonId -> { seen, total,
    // completed }, same shape as `lectures`. `seen` is the
    // furthest lesson step reached (1-based count), `total` the
    // lesson's step count. See recordLessonStep below.
    lessons: {},
    updatedAt: null,
  };
}

// --- Daily streak (Phase 12) ---
//
// Any activity counts: a quiz attempt, a lecture slide read, or a
// challenge round — the record* functions below all call
// recordActivity(). The update rule: lastDate is today →
// unchanged; yesterday → current + 1 (best = max(best, current));
// otherwise → current = 1. Dates are local (the user's) days.

// Local YYYY-MM-DD string for a Date (defaults to now).
export function todayString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Pure: the YYYY-MM-DD string `days` after `dateStr` (negative
// days go backwards). Parsed at noon so a daylight-saving change
// cannot move it by a day. Exported for the weekly summary and
// the streak calendar.
export function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T12:00:00`);
  d.setDate(d.getDate() + days);
  return todayString(d);
}

// Study target date (Phase 27): a local YYYY-MM-DD string
// that is a real calendar date (the round-trip through
// todayString catches 2026-02-30 and other impossible days).
// Exported for the dashboard's goal plan and for sanitize().
export function isValidTargetDate(value) {
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return todayString(new Date(`${value}T12:00:00`)) === value;
}

// Set the study target date (Phase 27): the "Finish by" date
// for the goal-based study plan, persisted under
// goals.targetDate. Pass null (or '' or an invalid date) to
// clear it. The daily goal is preserved — unlike the original
// setDailyGoal shape, goals is merged, not replaced, so a
// target survives a daily-goal change and vice versa. Returns
// the updated progress.
export function setStudyTarget(date) {
  const progress = loadProgress();
  const goals = { ...(progress.goals || { dailyQuiz: 5 }) };
  if (date === null || date === '') {
    delete goals.targetDate;
  } else if (isValidTargetDate(date)) {
    goals.targetDate = date;
  } else {
    return progress;
  }
  progress.goals = goals;
  saveProgress(progress);
  return progress;
}
// reaching that step — step 0 is 1 day (a missed question is due
// tomorrow), step 1 is 3 days, step 2 is 7 days, step 3 is 14
// days. A correct answer at step 3 graduates the question.
export const SRS_INTERVALS = [1, 3, 7, 14];

// Pure: the next streak value for an activity on `today`.
// Exported so the rule can be tested headlessly.
export function updateStreak(streak, today) {
  const prev =
    streak && typeof streak === 'object'
      ? streak
      : { current: 0, best: 0, lastDate: null };
  const current = Number.isFinite(prev.current)
    ? Math.max(0, Math.floor(prev.current))
    : 0;
  const best = Number.isFinite(prev.best)
    ? Math.max(0, Math.floor(prev.best))
    : 0;
  const lastDate = typeof prev.lastDate === 'string' ? prev.lastDate : null;
  if (lastDate === today) return { current, best, lastDate };
  // Yesterday, computed at noon so a daylight-saving change
  // cannot move it by a day.
  const y = new Date(`${today}T12:00:00`);
  y.setDate(y.getDate() - 1);
  if (lastDate === todayString(y)) {
    const next = current + 1;
    return { current: next, best: Math.max(best, next), lastDate: today };
  }
  return { current: 1, best: Math.max(best, 1), lastDate: today };
}

// Pure merge for the streak (Phase 12): the entry with the later
// lastDate wins; if the dates are equal, max current and max best.
// Exported for headless testing.
export function mergeStreak(a, b) {
  const sa =
    a && typeof a === 'object'
      ? a
      : { current: 0, best: 0, lastDate: null };
  const sb =
    b && typeof b === 'object'
      ? b
      : { current: 0, best: 0, lastDate: null };
  const da = typeof sa.lastDate === 'string' ? sa.lastDate : '';
  const db = typeof sb.lastDate === 'string' ? sb.lastDate : '';
  if (da === db) {
    return {
      current: Math.max(sa.current || 0, sb.current || 0),
      best: Math.max(sa.best || 0, sb.best || 0),
      lastDate: da || null,
    };
  }
  return da > db
    ? {
        current: sa.current || 0,
        best: sa.best || 0,
        lastDate: sa.lastDate,
      }
    : {
        current: sb.current || 0,
        best: sb.best || 0,
        lastDate: sb.lastDate,
      };
}

// Record one day of activity on the progress object (mutates and
// returns it). Called by the record* functions below.
function recordActivity(progress) {
  progress.streak = updateStreak(progress.streak, todayString());
  return progress;
}

// Bump one day's activity counter on the progress object (mutates
// and returns it). `kind` is 'quiz' (questions answered) or
// 'lectures' (lectures completed). Powers the daily goal, the
// streak calendar and the weekly summary (Phase 16).
function bumpActivity(progress, kind, count) {
  if (
    !progress.activity ||
    typeof progress.activity !== 'object' ||
    Array.isArray(progress.activity)
  ) {
    progress.activity = {};
  }
  const today = todayString();
  const day = progress.activity[today] || { quiz: 0, lectures: 0 };
  const prev = Number.isInteger(day[kind]) && day[kind] >= 0 ? day[kind] : 0;
  day[kind] = prev + count;
  progress.activity[today] = day;
  return progress;
}

// Achievement badges (Phase 15): evaluate the badge rules after
// any mutation and stamp newly earned ones with today's date.
// Called by recordQuizScore, recordLectureSlide and
// recordChallengeResult — one helper, so no record path can forget
// it. A badge is only ever stamped once (evaluateBadges skips ids
// already in earned).
function awardBadges(progress) {
  if (
    !progress.badges ||
    typeof progress.badges !== 'object' ||
    Array.isArray(progress.badges)
  ) {
    progress.badges = { earned: {} };
  }
  if (
    !progress.badges.earned ||
    typeof progress.badges.earned !== 'object' ||
    Array.isArray(progress.badges.earned)
  ) {
    progress.badges.earned = {};
  }
  const newly = evaluateBadges(progress);
  if (newly.length === 0) return progress;
  const today = todayString();
  for (const id of newly) progress.badges.earned[id] = today;
  return progress;
}

function storage() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

// Keep only well-formed entries so a hand-edited or half-written
// stored value can never crash the progress view.
function sanitize(parsed) {
  const out = emptyProgress();
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return out;
  }
  if (typeof parsed.name === 'string') out.name = parsed.name;
  if (typeof parsed.lastModule === 'string') out.lastModule = parsed.lastModule;
  if (typeof parsed.updatedAt === 'string') out.updatedAt = parsed.updatedAt;
  if (parsed.quiz && typeof parsed.quiz === 'object') {
    for (const [key, entry] of Object.entries(parsed.quiz)) {
      if (
        entry &&
        typeof entry === 'object' &&
        Number.isFinite(entry.best) &&
        Number.isFinite(entry.attempts)
      ) {
        out.quiz[key] = { best: entry.best, attempts: entry.attempts };
      }
    }
  }
  if (parsed.lectures && typeof parsed.lectures === 'object') {
    for (const [key, entry] of Object.entries(parsed.lectures)) {
      if (
        entry &&
        typeof entry === 'object' &&
        Number.isFinite(entry.seen) &&
        Number.isFinite(entry.total) &&
        typeof entry.completed === 'boolean'
      ) {
        out.lectures[key] = {
          seen: entry.seen,
          total: entry.total,
          completed: entry.completed,
        };
      }
    }
  }
  // Guided lessons (Phase 35): same validation as lectures — a
  // stored value from before Phase 35 simply has none and stays
  // empty; malformed entries are dropped.
  if (parsed.lessons && typeof parsed.lessons === 'object') {
    for (const [key, entry] of Object.entries(parsed.lessons)) {
      if (
        entry &&
        typeof entry === 'object' &&
        Number.isFinite(entry.seen) &&
        Number.isFinite(entry.total) &&
        typeof entry.completed === 'boolean'
      ) {
        out.lessons[key] = {
          seen: entry.seen,
          total: entry.total,
          completed: entry.completed,
        };
      }
    }
  }
  // Challenge mode (Phase 11): best-of-each numbers; a stored
  // value from before Phase 11 simply has none and stays 0.
  // Speed Drill (Phase 15): best score per quiz bank — non-negative
  // integers only; anything else is dropped.
  if (parsed.challenge && typeof parsed.challenge === 'object') {
    const c = parsed.challenge;
    out.challenge = {
      bestSprint: Number.isFinite(c.bestSprint)
        ? Math.max(0, c.bestSprint)
        : 0,
      bestStreak: Number.isFinite(c.bestStreak)
        ? Math.max(0, c.bestStreak)
        : 0,
      mocksDone: Number.isFinite(c.mocksDone) ? Math.max(0, c.mocksDone) : 0,
      bestDrill: {},
    };
    if (c.bestDrill && typeof c.bestDrill === 'object') {
      for (const [key, value] of Object.entries(c.bestDrill)) {
        if (Number.isInteger(value) && value >= 0) {
          out.challenge.bestDrill[key] = value;
        }
      }
    }
  }
  // Achievement badges (Phase 15): earned must be an object of
  // known badge ids -> YYYY-MM-DD date strings; anything else is
  // dropped, so a corrupt or hand-edited value can never crash the
  // Achievements card.
  if (parsed.badges && typeof parsed.badges === 'object') {
    const earned = parsed.badges.earned;
    if (earned && typeof earned === 'object') {
      for (const [id, date] of Object.entries(earned)) {
        if (
          BADGES.some((badge) => badge.id === id) &&
          typeof date === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(date)
        ) {
          out.badges.earned[id] = date;
        }
      }
    }
  }
  // Daily streak (Phase 12): a stored value from before Phase 12
  // simply has none and stays 0 / null.
  if (parsed.streak && typeof parsed.streak === 'object') {
    const s = parsed.streak;
    out.streak = {
      current: Number.isFinite(s.current)
        ? Math.max(0, Math.floor(s.current))
        : 0,
      best: Number.isFinite(s.best) ? Math.max(0, Math.floor(s.best)) : 0,
      lastDate:
        typeof s.lastDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(s.lastDate)
          ? s.lastDate
          : null,
    };
  }
  // Missed questions (Phase 13): bankKey -> array of non-negative
  // integer indices, order preserved, de-duplicated. Anything else
  // is dropped, so a corrupt value can never crash Review mode.
  if (parsed.missed && typeof parsed.missed === 'object') {
    for (const [key, list] of Object.entries(parsed.missed)) {
      if (Array.isArray(list)) {
        const clean = [
          ...new Set(
            list.filter((n) => Number.isInteger(n) && n >= 0),
          ),
        ];
        if (clean.length > 0) out.missed[key] = clean;
      }
    }
  }
  // Daily activity (Phase 16): YYYY-MM-DD -> { quiz, lectures }
  // with non-negative integer counts. Bad dates and non-object
  // values are dropped, and a day with no activity at all is
  // dropped too.
  if (parsed.activity && typeof parsed.activity === 'object') {
    for (const [date, entry] of Object.entries(parsed.activity)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
      if (!entry || typeof entry !== 'object') continue;
      const quiz =
        Number.isInteger(entry.quiz) && entry.quiz >= 0 ? entry.quiz : 0;
      const lectures =
        Number.isInteger(entry.lectures) && entry.lectures >= 0
          ? entry.lectures
          : 0;
      if (quiz > 0 || lectures > 0) {
        out.activity[date] = { quiz, lectures };
      }
    }
  }
  // Daily goal (Phase 16): default 5, clamped to 1..20.
  if (parsed.goals && typeof parsed.goals === 'object') {
    const g = parsed.goals.dailyQuiz;
    if (Number.isFinite(g)) {
      out.goals = { dailyQuiz: Math.max(1, Math.min(20, Math.floor(g))) };
    }
    // Study target date (Phase 27): optional local YYYY-MM-DD
    // under goals.targetDate. A bad value is dropped (null in
    // the live shape, absent in the sanitized one) — never
    // invented, never carried from a malformed file.
    const t = parsed.goals.targetDate;
    if (isValidTargetDate(t)) {
      out.goals.targetDate = t;
    }
  }
  // Spaced repetition (Phase 16): bankKey -> index -> { due, step }.
  // Entries for unknown banks, out-of-range indices, bad dates
  // and bad steps are dropped. Bank existence is checked against
  // PROGRESS_MODULES (Phase 22: QUIZ_DATA must not be imported
  // here); the index range is checked against the lazily-warmed
  // quizBankLengths cache, and skipped while the cache is cold
  // (an entry is kept, not dropped — see the note at the top of
  // this file).
  if (parsed.srs && typeof parsed.srs === 'object') {
    for (const [bankKey, entries] of Object.entries(parsed.srs)) {
      if (!PROGRESS_MODULES.some((m) => m.quizKey === bankKey)) continue;
      if (!entries || typeof entries !== 'object') continue;
      for (const [index, entry] of Object.entries(entries)) {
        const i = Number(index);
        if (!Number.isInteger(i) || i < 0) continue;
        const knownLength = quizBankLengths
          ? quizBankLengths[bankKey]
          : undefined;
        if (
          knownLength !== undefined &&
          (i < 0 || i >= knownLength)
        ) {
          continue;
        }
        if (
          entry &&
          typeof entry === 'object' &&
          typeof entry.due === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(entry.due) &&
          Number.isInteger(entry.step) &&
          entry.step >= 0 &&
          entry.step < SRS_INTERVALS.length
        ) {
          if (!out.srs[bankKey]) out.srs[bankKey] = {};
          out.srs[bankKey][i] = { due: entry.due, step: entry.step };
        }
      }
    }
  }
    // Exam (Phase 16): best and last score clamped to 0..(the
  // current exam total — number of quiz banks + 1), attempts a
  // non-negative integer, lastDate a YYYY-MM-DD string or null.
  // History (Phase 18): the last 20 attempts as
  // { score, total, date }; malformed entries are dropped.
  // History detail (Phase 28, Study v4): entries MAY carry
  // optional { banks, perQuestion: [{ bank, index, correct }] }
  // from the new exam setup; old entries lack them and stay
  // valid. A malformed banks/perQuestion is dropped, never
  // the whole entry.
  if (parsed.exam && typeof parsed.exam === 'object') {
    const e = parsed.exam;
    const examTotal = getExamTotal();
    const history = [];
    if (Array.isArray(e.history)) {
      for (const entry of e.history) {
        if (
          entry &&
          typeof entry === 'object' &&
          Number.isInteger(entry.score) &&
          entry.score >= 0 &&
          Number.isInteger(entry.total) &&
          entry.total > 0 &&
          entry.score <= entry.total &&
          typeof entry.date === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(entry.date)
        ) {
          const clean = {
            score: entry.score,
            total: entry.total,
            date: entry.date,
          };
          if (Array.isArray(entry.banks)) {
            const banks = [
              ...new Set(
                entry.banks.filter(
                  (b) => typeof b === 'string' && b.length > 0,
                ),
              ),
            ];
            if (banks.length > 0) clean.banks = banks;
          }
          if (Array.isArray(entry.perQuestion)) {
            const perQuestion = [];
            for (const q of entry.perQuestion) {
              if (
                q &&
                typeof q === 'object' &&
                typeof q.bank === 'string' &&
                q.bank.length > 0 &&
                Number.isInteger(q.index) &&
                q.index >= 0 &&
                typeof q.correct === 'boolean'
              ) {
                perQuestion.push({
                  bank: q.bank,
                  index: q.index,
                  correct: q.correct,
                });
              }
            }
            if (perQuestion.length > 0) clean.perQuestion = perQuestion;
          }
          history.push(clean);
        }
      }
    }
    out.exam = {
      best: Number.isFinite(e.best)
        ? Math.max(0, Math.min(examTotal, Math.floor(e.best)))
        : 0,
      attempts: Number.isFinite(e.attempts)
        ? Math.max(0, Math.floor(e.attempts))
        : 0,
      lastScore: Number.isFinite(e.lastScore)
        ? Math.max(0, Math.min(examTotal, Math.floor(e.lastScore)))
        : 0,
      lastDate:
        typeof e.lastDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(e.lastDate)
          ? e.lastDate
          : null,
      history: history.slice(-20),
    };
  }
  return out;
}

export function loadProgress() {
  const store = storage();
  if (!store) return emptyProgress();
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    return sanitize(JSON.parse(raw));
  } catch {
    // Corrupt stored value (bad JSON, wrong shape) -> empty progress.
    return emptyProgress();
  }
}

export function saveProgress(progress) {
  // Stamp every save so cloud merges can tell which copy is newer.
  progress.updatedAt = new Date().toISOString();
  const store = storage();
  if (store) {
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage full / unavailable — progress just does not persist.
    }
  }
  // Cloud save (debounced, ~1s) when a user is signed in; a no-op
  // when Firebase is not configured or no user is signed in.
  const user = getCurrentUser();
  if (user) {
    saveCloudProgress(user.uid, progress);
  }
}

// --- Cloud sync (Phase 8) ---
//
// The auth listener must be active app-wide — not just on the My
// Progress page — so a returning signed-in user's cloud progress is
// merged before any local save can overwrite it. This module is
// imported by App.jsx, so this runs at app start. With no Firebase
// config, onAuthChange is a no-op and nothing happens.

let cloudSyncStarted = false;

function initCloudSync() {
  if (cloudSyncStarted) return;
  cloudSyncStarted = true;
  onAuthChange((user) => {
    if (!user) {
      markSignedOut();
      return;
    }
    // Signed in: merge the cloud progress with the local progress and
    // save the merged result locally and to the cloud. A failed merge
    // must not break the app (the error is surfaced via sync status).
    mergeCloudProgress(user.uid).catch(() => {});
  });
}

// Load the cloud copy, merge it best-of-each with the local copy, and
// save the merged result locally (which also triggers the debounced
// cloud save). When there is no cloud copy yet, upload the local
// progress so the account starts with what this browser already has.
// Returns the merged progress.
export async function mergeCloudProgress(uid) {
  let cloud = null;
  try {
    cloud = await loadCloudProgress(uid);
  } catch {
    cloud = null;
  }
  const local = loadProgress();
  if (!cloud) {
    saveCloudProgress(uid, local);
    return local;
  }
  const merged = mergeProgress(local, sanitize(cloud));
  // Challenge mode (Phase 11): mergeProgress (sync.js) only knows
  // the Phase 8 fields, so the challenge section is merged here —
  // best-of-each, like the quiz scores. Both copies are sanitized
  // by now, so the fields are always well-formed numbers.
  const localChallenge = local.challenge || emptyProgress().challenge;
  const cloudChallenge = sanitize(cloud).challenge;
  // Speed Drill (Phase 15): best-of-each per bank, like the sprint
  // best — a bank missing from one copy keeps the other's value.
  const mergedDrill = { ...(localChallenge.bestDrill || {}) };
  for (const [key, value] of Object.entries(
    cloudChallenge.bestDrill || {},
  )) {
    mergedDrill[key] = Math.max(mergedDrill[key] || 0, value);
  }
  merged.challenge = {
    bestSprint: Math.max(localChallenge.bestSprint, cloudChallenge.bestSprint),
    bestStreak: Math.max(localChallenge.bestStreak, cloudChallenge.bestStreak),
    mocksDone: Math.max(localChallenge.mocksDone, cloudChallenge.mocksDone),
    bestDrill: mergedDrill,
  };
  // Daily streak (Phase 12): same pattern as challenge — merged
  // here, not in sync.js. The entry with the later lastDate wins;
  // equal dates → max current and max best.
  const localStreak = local.streak || emptyProgress().streak;
  const cloudStreak = sanitize(cloud).streak;
  merged.streak = mergeStreak(localStreak, cloudStreak);
  // Missed questions (Phase 13): union per bank, order preserved
  // (local first, then cloud entries not already present).
  const localMissed = local.missed || {};
  const cloudMissed = sanitize(cloud).missed || {};
  const mergedMissed = {};
  for (const key of new Set([
    ...Object.keys(localMissed),
    ...Object.keys(cloudMissed),
  ])) {
    const union = [...(localMissed[key] || [])];
    for (const n of cloudMissed[key] || []) {
      if (!union.includes(n)) union.push(n);
    }
    if (union.length > 0) mergedMissed[key] = union;
  }
  merged.missed = mergedMissed;
  // Achievement badges (Phase 15): union of earned badges; when
  // both copies earned the same badge, the earliest date wins.
  const localBadges = (local.badges && local.badges.earned) || {};
  const cloudBadges = (sanitize(cloud).badges &&
    sanitize(cloud).badges.earned) || {};
  const mergedBadges = { ...localBadges };
  for (const [id, date] of Object.entries(cloudBadges)) {
    if (!mergedBadges[id] || date < mergedBadges[id]) {
      mergedBadges[id] = date;
    }
  }
  merged.badges = { earned: mergedBadges };
  // Phase 16 fields. `cloud` is sanitized once here (the blocks
  // above call sanitize(cloud) per field, as before).
  const cloudClean = sanitize(cloud);
  // Daily activity: sum per day per counter.
  const localActivity = local.activity || {};
  const cloudActivity = cloudClean.activity || {};
  const mergedActivity = {};
  for (const date of new Set([
    ...Object.keys(localActivity),
    ...Object.keys(cloudActivity),
  ])) {
    const l = localActivity[date] || { quiz: 0, lectures: 0 };
    const c = cloudActivity[date] || { quiz: 0, lectures: 0 };
    mergedActivity[date] = {
      quiz: (l.quiz || 0) + (c.quiz || 0),
      lectures: (l.lectures || 0) + (c.lectures || 0),
    };
  }
  merged.activity = mergedActivity;
  // Daily goal: keep the larger of the two (arbitrary but
  // deterministic, per the design doc).
  const localGoal = local.goals ? local.goals.dailyQuiz : undefined;
  const cloudGoal = cloudClean.goals ? cloudClean.goals.dailyQuiz : undefined;
  merged.goals = {
    dailyQuiz: Math.max(
      Number.isFinite(localGoal) ? localGoal : 5,
      Number.isFinite(cloudGoal) ? cloudGoal : 5,
    ),
  };
  // Study target date (Phase 27): keep the EARLIER of the two
  // (the more ambitious plan wins), null when neither side has
  // one. Both sides are already sanitized, so the values are
  // valid YYYY-MM-DD strings or absent.
  const localTarget = local.goals ? local.goals.targetDate : undefined;
  const cloudTarget = cloudClean.goals ? cloudClean.goals.targetDate : undefined;
  const target = [localTarget, cloudTarget]
    .filter((t) => isValidTargetDate(t))
    .sort()[0];
  if (target) merged.goals.targetDate = target;
  // Spaced repetition: union; per question keep the earliest due
  // date and the largest step.
  const localSrs = local.srs || {};
  const cloudSrs = cloudClean.srs || {};
  const mergedSrs = {};
  for (const bankKey of new Set([
    ...Object.keys(localSrs),
    ...Object.keys(cloudSrs),
  ])) {
    const mergedBank = { ...(localSrs[bankKey] || {}) };
    for (const [index, entry] of Object.entries(cloudSrs[bankKey] || {})) {
      const existing = mergedBank[index];
      if (!existing) {
        mergedBank[index] = { ...entry };
      } else {
        mergedBank[index] = {
          due: existing.due <= entry.due ? existing.due : entry.due,
          step: Math.max(existing.step, entry.step),
        };
      }
    }
    if (Object.keys(mergedBank).length > 0) mergedSrs[bankKey] = mergedBank;
  }
  merged.srs = mergedSrs;
  // Exam: max best, sum attempts, latest lastDate wins (its
  // lastScore comes with it; a tie prefers the local copy).
  const localExam = local.exam || emptyProgress().exam;
  const cloudExam = cloudClean.exam || emptyProgress().exam;
  const localDate =
    typeof localExam.lastDate === 'string' ? localExam.lastDate : '';
  const cloudDate =
    typeof cloudExam.lastDate === 'string' ? cloudExam.lastDate : '';
  const latestIsLocal = localDate >= cloudDate;
  // Exam history (Phase 18): union of both histories, deduped
  // on date+score+total, oldest first, capped at the last 20.
  // Both copies are sanitized by now, so entries are well-formed.
  // Phase 28: the optional { banks, perQuestion } detail rides
  // along — when two entries share a dedup key, the one with
  // detail wins (local first, then cloud fills gaps).
  const localHistory = Array.isArray(localExam.history)
    ? localExam.history
    : [];
  const cloudHistory = Array.isArray(cloudExam.history)
    ? cloudExam.history
    : [];
  const mergedHistory = [];
  for (const entry of [...localHistory, ...cloudHistory]) {
    const key = `${entry.date}|${entry.score}|${entry.total}`;
    const existing = mergedHistory.find(
      (h) => `${h.date}|${h.score}|${h.total}` === key,
    );
    if (existing) {
      if (!existing.banks && entry.banks) existing.banks = entry.banks;
      if (!existing.perQuestion && entry.perQuestion) {
        existing.perQuestion = entry.perQuestion;
      }
      continue;
    }
    const clean = {
      score: entry.score,
      total: entry.total,
      date: entry.date,
    };
    if (entry.banks) clean.banks = entry.banks;
    if (entry.perQuestion) clean.perQuestion = entry.perQuestion;
    mergedHistory.push(clean);
  }
  mergedHistory.sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : 0,
  );
  merged.exam = {
    best: Math.max(localExam.best || 0, cloudExam.best || 0),
    attempts: (localExam.attempts || 0) + (cloudExam.attempts || 0),
    lastScore: latestIsLocal
      ? localExam.lastScore || 0
      : cloudExam.lastScore || 0,
    lastDate: latestIsLocal
      ? localExam.lastDate || null
      : cloudExam.lastDate || null,
    history: mergedHistory.slice(-20),
  };
  // Guided lessons (Phase 35): best-of-each per lesson, exactly
  // like lectures in mergeProgress (sync.js) — seen = max,
  // total = max, completed = OR (or seen >= total). Both copies
  // are sanitized by now, so entries are well-formed.
  const localLessons = local.lessons || {};
  const cloudLessons = cloudClean.lessons || {};
  const mergedLessons = {};
  for (const key of new Set([
    ...Object.keys(localLessons),
    ...Object.keys(cloudLessons),
  ])) {
    const le = localLessons[key];
    const ce = cloudLessons[key];
    const seen = Math.max(le?.seen || 0, ce?.seen || 0);
    const total = Math.max(le?.total || 0, ce?.total || 0);
    mergedLessons[key] = {
      seen,
      total,
      completed:
        Boolean(le?.completed) ||
        Boolean(ce?.completed) ||
        (total > 0 && seen >= total),
    };
  }
  merged.lessons = mergedLessons;
  saveProgress(merged);
  return merged;
}

initCloudSync();

// Record a finished quiz round. Keeps the BEST score per module and
// counts attempts. Also counts as one day of activity for the
// daily streak (Phase 12). Returns the updated progress.
export function recordQuizScore(moduleId, score, total) {
  const progress = loadProgress();
  const safeScore = Number.isFinite(score) ? score : 0;
  const safeTotal = Number.isFinite(total) && total > 0 ? total : 5;
  const clamped = Math.max(0, Math.min(safeScore, safeTotal));
  const prev = progress.quiz[moduleId] || { best: 0, attempts: 0 };
  progress.quiz[moduleId] = {
    best: Math.max(prev.best, clamped),
    attempts: prev.attempts + 1,
  };
  // Daily activity (Phase 16): the round's question count
  // (usually 5) adds to today's quiz total.
  bumpActivity(progress, 'quiz', safeTotal);
  awardBadges(progress);
  recordActivity(progress);
  saveProgress(progress);
  return progress;
}

// Record a finished Challenge round (Phase 11). Sprint keeps the
// BEST score (/10) and the BEST streak; a mock interview just
// counts as one more completed. Speed Drill (Phase 15) keeps the
// BEST score per quiz bank (bankKey). Also counts as one day of
// activity for the daily streak (Phase 12). Returns the updated
// progress.
export function recordChallengeResult({ mode, score = 0, streak = 0, bankKey }) {
  const progress = loadProgress();
  const challenge = progress.challenge || {
    bestSprint: 0,
    bestStreak: 0,
    mocksDone: 0,
    bestDrill: {},
  };
  if (mode === 'sprint') {
    challenge.bestSprint = Math.max(
      challenge.bestSprint,
      Number.isFinite(score) ? Math.max(0, score) : 0,
    );
    challenge.bestStreak = Math.max(
      challenge.bestStreak,
      Number.isFinite(streak) ? Math.max(0, streak) : 0,
    );
  } else if (mode === 'mock') {
    challenge.mocksDone = challenge.mocksDone + 1;
  } else if (mode === 'drill') {
    // A drill without a bank key records nothing — the caller
    // always passes one; this guard keeps a bad call from writing
    // a score under `undefined`.
    if (typeof bankKey === 'string') {
      const bestDrill = { ...(challenge.bestDrill || {}) };
      bestDrill[bankKey] = Math.max(
        bestDrill[bankKey] || 0,
        Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0,
      );
      challenge.bestDrill = bestDrill;
    }
  }
  progress.challenge = challenge;
  awardBadges(progress);
  recordActivity(progress);
  saveProgress(progress);
  return progress;
}

// Record missed questions (Phase 13, Review mode). `indices` are
// positions into QUIZ_DATA[bankKey]. Unioned into the stored list
// with order preserved — an index already recorded stays where it
// was. Called by QuizVisualizer when a round finishes, alongside
// recordQuizScore (which already counts the round as a streak day,
// so this does not call recordActivity). Returns the updated
// progress.
export function recordMissedQuestions(bankKey, indices) {
  const progress = loadProgress();
  if (typeof bankKey !== 'string' || !Array.isArray(indices)) {
    return progress;
  }
  // Warm the bank-length cache (fire-and-forget) so the next
  // sanitize() can drop out-of-range SRS indices — this runs in
  // the Quiz chunk where QUIZ_DATA is already loaded.
  warmQuizBankLengths();
  const clean = indices.filter((n) => Number.isInteger(n) && n >= 0);
  if (clean.length === 0) return progress;
  const merged = [...(progress.missed[bankKey] || [])];
  for (const n of clean) {
    if (!merged.includes(n)) merged.push(n);
  }
  progress.missed[bankKey] = merged;
  // Spaced repetition (Phase 16): every missed question also
  // gets an SRS entry, due tomorrow at step 0. A question
  // missed again after already being scheduled restarts at
  // step 0 — it was answered wrong again.
  if (
    !progress.srs ||
    typeof progress.srs !== 'object' ||
    Array.isArray(progress.srs)
  ) {
    progress.srs = {};
  }
  if (!progress.srs[bankKey] || typeof progress.srs[bankKey] !== 'object') {
    progress.srs[bankKey] = {};
  }
  const tomorrow = addDays(todayString(), SRS_INTERVALS[0]);
  for (const n of clean) {
    progress.srs[bankKey][n] = { due: tomorrow, step: 0 };
  }
  saveProgress(progress);
  return progress;
}

// Clear one missed question (Phase 13): called by Review mode the
// moment the user answers that question correctly. An empty list
// drops the bank key. A review session counts as a day of activity
// for the streak (a quiz attempt by any other name). Returns the
// updated progress.
//
// Phase 16: Review mode no longer calls this — answers go through
// recordReviewAnswer below (spaced repetition), which graduates a
// question only after a correct answer at the top step. This
// function stays exported: it is the plain "drop one missed
// question" primitive and nothing else uses it yet.
export function clearMissedQuestion(bankKey, index) {
  const progress = loadProgress();
  const list = progress.missed[bankKey];
  if (!Array.isArray(list)) return progress;
  const next = list.filter((n) => n !== index);
  if (next.length === 0) {
    delete progress.missed[bankKey];
  } else {
    progress.missed[bankKey] = next;
  }
  recordActivity(progress);
  saveProgress(progress);
  return progress;
}

// Remove one entry from `missed` on an in-memory progress object
// (and drop the bank key when its list empties). Shared by the
// graduation path of recordReviewAnswer below.
function removeMissedEntry(progress, bankKey, index) {
  const list = progress.missed?.[bankKey];
  if (!Array.isArray(list)) return;
  const next = list.filter((n) => n !== index);
  if (next.length === 0) {
    delete progress.missed[bankKey];
  } else {
    progress.missed[bankKey] = next;
  }
}

// Remove one entry from `srs` on an in-memory progress object
// (and drop the bank key when it empties).
function removeSrsEntry(progress, bankKey, index) {
  const bank = progress.srs?.[bankKey];
  if (!bank || typeof bank !== 'object') return;
  delete bank[index];
  if (Object.keys(bank).length === 0) {
    delete progress.srs[bankKey];
  }
}

// Record one Review answer under spaced repetition (Phase 16).
// A correct answer advances the question's SRS step; a wrong
// answer restarts it at step 0, due tomorrow. A correct answer
// at the top step (3, the 14-day interval) graduates the
// question — it leaves BOTH `missed` and `srs`. A review session
// counts as a day of activity for the streak (a quiz attempt by
// any other name). Returns { progress, graduated, nextDue,
// intervalDays } so the UI can tell the user when the next review
// is due; `nextDue` is a YYYY-MM-DD string, null when graduated.
export function recordReviewAnswer(bankKey, index, correct) {
  const progress = loadProgress();
  const today = todayString();
  // Warm the bank-length cache — see recordMissedQuestions.
  warmQuizBankLengths();
  if (
    !progress.srs ||
    typeof progress.srs !== 'object' ||
    Array.isArray(progress.srs)
  ) {
    progress.srs = {};
  }
  const bank = progress.srs[bankKey];
  const entry = bank && typeof bank === 'object' ? bank[index] : null;
  const step =
    entry && Number.isInteger(entry.step)
      ? Math.max(0, Math.min(entry.step, SRS_INTERVALS.length - 1))
      : 0;
  let graduated = false;
  let nextDue = null;
  let intervalDays = null;
  if (correct && step >= SRS_INTERVALS.length - 1) {
    graduated = true;
    removeMissedEntry(progress, bankKey, index);
    removeSrsEntry(progress, bankKey, index);
  } else if (correct) {
    const nextStep = step + 1;
    intervalDays = SRS_INTERVALS[nextStep];
    nextDue = addDays(today, intervalDays);
    if (!progress.srs[bankKey] || typeof progress.srs[bankKey] !== 'object') {
      progress.srs[bankKey] = {};
    }
    progress.srs[bankKey][index] = { due: nextDue, step: nextStep };
  } else {
    intervalDays = SRS_INTERVALS[0];
    nextDue = addDays(today, intervalDays);
    if (!progress.srs[bankKey] || typeof progress.srs[bankKey] !== 'object') {
      progress.srs[bankKey] = {};
    }
    progress.srs[bankKey][index] = { due: nextDue, step: 0 };
  }
  recordActivity(progress);
  saveProgress(progress);
  return { progress, graduated, nextDue, intervalDays };
}

// SRS difficulty grading (Phase 28, Study v4) — the four
// Anki-style grades, applied to the SAME { due, step } entry
// recordReviewAnswer writes, so no new store and no new shape.
// The Review flow calls this instead of recordReviewAnswer
// once the user has answered: the grade is how hard the recall
// felt, not whether the picked option was right.
//   Again: step = 0, due = tomorrow (interval[0] = 1 day).
//   Hard:  step unchanged, due = today + interval[step].
//   Good:  step = min(step + 1, 3), due = today + interval[new step].
//   Easy:  step = min(step + 2, 3), due = today + interval[new step].
// Backward compatible: entries with no grade history behave as
// before (their step is read the same way), and old entries are
// still { due, step } — the grade is never stored.
// Integration (Phase 28): Good/Easy AT the top step (3)
// graduates the question — it leaves `missed` and `srs`,
// mirroring recordReviewAnswer (a correct answer at step 3
// graduates). The design as written had no graduation rule
// for grades, which stranded questions in Review forever
// ("still to review" never decreased); the coordinator call
// is that Good/Easy at step 3 graduates, Again/Hard never do.
export const SRS_GRADES = ['again', 'hard', 'good', 'easy'];

// Pure: the result of grading a question at `step` with
// `grade` — { grade, nextStep, intervalDays, due, graduated }.
// Exported so the Review screen can show the next-review date
// under each grade button (or "Graduates" at the top step),
// and for headless testing. Good/Easy at the top step (3)
// graduates (nextStep/due null); Again/Hard never graduate.
export function gradeReviewPreview(step, grade) {
  if (!SRS_GRADES.includes(grade)) return null;
  const current =
    Number.isInteger(step) && step >= 0
      ? Math.min(step, SRS_INTERVALS.length - 1)
      : 0;
  if (
    (grade === 'good' || grade === 'easy') &&
    current >= SRS_INTERVALS.length - 1
  ) {
    return {
      grade,
      nextStep: null,
      intervalDays: null,
      due: null,
      graduated: true,
    };
  }
  let nextStep;
  if (grade === 'again') nextStep = 0;
  else if (grade === 'hard') nextStep = current;
  else if (grade === 'good') nextStep = Math.min(current + 1, 3);
  else nextStep = Math.min(current + 2, 3); // 'easy'
  const intervalDays = SRS_INTERVALS[nextStep];
  return {
    grade,
    nextStep,
    intervalDays,
    due: addDays(todayString(), intervalDays),
    graduated: false,
  };
}

// Record one graded Review answer. Writes the SAME { due, step }
// entry as recordReviewAnswer (same bank/index keys), counts as
// a day of activity for the streak, and returns
// { progress, graduated, nextStep, nextDue, intervalDays } so the
// UI can tell the user when the next review is due (or that the
// question graduated). Good/Easy at the top step (3) graduates:
// the question leaves `missed` and `srs`, like a correct answer
// at step 3 in recordReviewAnswer; Again/Hard never graduate.
export function recordReviewGrade(bankKey, index, grade) {
  const progress = loadProgress();
  warmQuizBankLengths();
  const preview = gradeReviewPreview(
    progress.srs?.[bankKey]?.[index]?.step,
    grade,
  );
  if (!preview)
    return {
      progress,
      graduated: false,
      nextStep: null,
      nextDue: null,
      intervalDays: null,
    };
  if (preview.graduated) {
    removeMissedEntry(progress, bankKey, index);
    removeSrsEntry(progress, bankKey, index);
    recordActivity(progress);
    saveProgress(progress);
    return {
      progress,
      graduated: true,
      nextStep: null,
      nextDue: null,
      intervalDays: null,
    };
  }
  if (
    !progress.srs ||
    typeof progress.srs !== 'object' ||
    Array.isArray(progress.srs)
  ) {
    progress.srs = {};
  }
  if (!progress.srs[bankKey] || typeof progress.srs[bankKey] !== 'object') {
    progress.srs[bankKey] = {};
  }
  progress.srs[bankKey][index] = {
    due: preview.due,
    step: preview.nextStep,
  };
  recordActivity(progress);
  saveProgress(progress);
  return {
    progress,
    graduated: false,
    nextStep: preview.nextStep,
    nextDue: preview.due,
    intervalDays: preview.intervalDays,
  };
}

// Set the daily quiz goal (Phase 16): target quiz questions per
// day, clamped to 1..20. Persists (and syncs) through the same
// save path as the rest of progress. A non-numeric value leaves
// the goal unchanged. Returns the updated progress.
export function setDailyGoal(n) {
  const progress = loadProgress();
  const parsed = Math.floor(Number(n));
  if (!Number.isFinite(parsed)) return progress;
  // Phase 27: merge, don't replace — the original shape
  // (`progress.goals = { dailyQuiz }`) would silently drop a
  // study target date set by setStudyTarget.
  progress.goals = {
    ...(progress.goals || {}),
    dailyQuiz: Math.max(1, Math.min(20, parsed)),
  };
  saveProgress(progress);
  return progress;
}

// Record a finished exam (Phase 16; history added Phase 18).
// Keeps the BEST score, counts attempts, and stamps the last
// score + date. The score is clamped to `total` — the exam's
// question count at the time it was taken. The old hard clamp
// to 20 was wrong once the exam grew past 20 questions (it is
// 24 in Phase 18). Every attempt is appended to `history`,
// capped at the last 20. An exam does not add to the daily
// activity counts (the design counts quiz rounds and completed
// lectures only). Returns the updated progress.
//
// Phase 28, Study v4: `details` is optional
// { banks, perQuestion: [{ bank, index, correct }] } from the
// new exam setup; it is stored on the history entry (and only
// there) so the dashboard trends can show a per-bank breakdown.
// Old entries have no details and stay valid.
export function recordExamResult(score, total, details) {
  const progress = loadProgress();
  const examTotal = getExamTotal();
  const safeTotal =
    Number.isFinite(total) && total > 0 ? Math.floor(total) : examTotal;
  const safe = Number.isFinite(score)
    ? Math.max(0, Math.min(safeTotal, Math.floor(score)))
    : 0;
  const exam = progress.exam || {
    best: 0,
    attempts: 0,
    lastScore: 0,
    lastDate: null,
    history: [],
  };
  const history = Array.isArray(exam.history) ? [...exam.history] : [];
  const entry = { score: safe, total: safeTotal, date: todayString() };
  if (details && typeof details === 'object') {
    if (Array.isArray(details.banks)) {
      const banks = [
        ...new Set(
          details.banks.filter((b) => typeof b === 'string' && b.length > 0),
        ),
      ];
      if (banks.length > 0) entry.banks = banks;
    }
    if (Array.isArray(details.perQuestion)) {
      const perQuestion = [];
      for (const q of details.perQuestion) {
        if (
          q &&
          typeof q === 'object' &&
          typeof q.bank === 'string' &&
          q.bank.length > 0 &&
          Number.isInteger(q.index) &&
          q.index >= 0 &&
          typeof q.correct === 'boolean'
        ) {
          perQuestion.push({
            bank: q.bank,
            index: q.index,
            correct: q.correct,
          });
        }
      }
      if (perQuestion.length > 0) entry.perQuestion = perQuestion;
    }
  }
  history.push(entry);
  progress.exam = {
    best: Math.max(exam.best || 0, safe),
    attempts: (exam.attempts || 0) + 1,
    lastScore: safe,
    lastDate: todayString(),
    history: history.slice(-20),
  };
  saveProgress(progress);
  return progress;
}

// Record that a lecture slide was seen. `seen` is the furthest slide
// reached, as a count (slide index + 1), so "Y/Z slides" reads
// naturally. The module is complete once the last slide is reached.
// Also counts as one day of activity for the daily streak
// (Phase 12). Returns the updated progress.
export function recordLectureSlide(moduleId, slideIndex, totalSlides) {
  const progress = loadProgress();
  const safeTotal =
    Number.isFinite(totalSlides) && totalSlides > 0 ? totalSlides : 0;
  if (safeTotal === 0) return progress;
  const safeIndex = Number.isFinite(slideIndex)
    ? Math.max(0, Math.min(slideIndex, safeTotal - 1))
    : 0;
  const prev = progress.lectures[moduleId] || {
    seen: 0,
    total: safeTotal,
    completed: false,
  };
  const seen = Math.max(prev.seen, safeIndex + 1);
  progress.lectures[moduleId] = {
    seen,
    total: safeTotal,
    completed: seen >= safeTotal,
  };
  // Daily activity (Phase 16): one lecture completed today —
  // only when the module flips to completed, not per slide.
  if (!prev.completed && progress.lectures[moduleId].completed) {
    bumpActivity(progress, 'lectures', 1);
  }
  awardBadges(progress);
  recordActivity(progress);
  saveProgress(progress);
  return progress;
}

// Guided lessons (Phase 35): record that the learner reached
// lesson step `stepIndex` (0-based) of `totalSteps`. Same shape
// and rules as recordLectureSlide: `seen` only ever grows, and
// reaching the final step completes the lesson. Unlike lectures
// there is no daily-activity bump — the activity counters track
// quiz questions and lectures; a lesson step still counts toward
// the daily streak via recordActivity. Returns the progress.
export function recordLessonStep(lessonId, stepIndex, totalSteps) {
  const progress = loadProgress();
  const safeTotal =
    Number.isFinite(totalSteps) && totalSteps > 0 ? totalSteps : 0;
  if (safeTotal === 0 || typeof lessonId !== 'string' || !lessonId) {
    return progress;
  }
  const safeIndex = Number.isFinite(stepIndex)
    ? Math.max(0, Math.min(stepIndex, safeTotal - 1))
    : 0;
  const prev = progress.lessons[lessonId] || {
    seen: 0,
    total: safeTotal,
    completed: false,
  };
  const seen = Math.max(prev.seen, safeIndex + 1);
  progress.lessons[lessonId] = {
    seen,
    total: safeTotal,
    completed: prev.completed || seen >= safeTotal,
  };
  awardBadges(progress);
  recordActivity(progress);
  saveProgress(progress);
  return progress;
}

// Explicit "Mark complete" (Phase 35): completes the lesson
// without requiring the learner to walk to the final step.
export function markLessonComplete(lessonId, totalSteps) {
  const progress = loadProgress();
  const safeTotal =
    Number.isFinite(totalSteps) && totalSteps > 0 ? totalSteps : 0;
  if (safeTotal === 0 || typeof lessonId !== 'string' || !lessonId) {
    return progress;
  }
  progress.lessons[lessonId] = {
    seen: safeTotal,
    total: safeTotal,
    completed: true,
  };
  awardBadges(progress);
  recordActivity(progress);
  saveProgress(progress);
  return progress;
}

// The stored entry for one lesson ({ seen, total, completed })
// or null when the lesson was never opened.
export function getLessonProgress(lessonId) {
  const entry = loadProgress().lessons[lessonId];
  return entry && typeof entry === 'object' ? entry : null;
}

// The whole lessons map (lessonId -> entry), for the sidebar
// progress counts and the My Progress lessons card.
export function getLessonEntries() {
  return loadProgress().lessons || {};
}

export function setName(name) {
  const progress = loadProgress();
  progress.name = typeof name === 'string' ? name : '';
  saveProgress(progress);
  return progress;
}

export function getName() {
  return loadProgress().name || '';
}

export function setLastModule(moduleId) {
  const progress = loadProgress();
  progress.lastModule = typeof moduleId === 'string' ? moduleId : null;
  saveProgress(progress);
  return progress;
}

export function getLastModule() {
  return loadProgress().lastModule || null;
}

export function resetProgress() {
  const store = storage();
  if (store) {
    try {
      store.removeItem(STORAGE_KEY);
    } catch {
      // Ignore — the in-memory fallback is empty anyway.
    }
  }
  // When signed in, also delete the cloud copy — otherwise the next
  // sign-in merge would resurrect the old progress and the reset
  // would not stick. No-op when no user is signed in.
  const user = getCurrentUser();
  if (user) {
    deleteCloudProgress(user.uid).catch(() => {});
  }
  return emptyProgress();
}

// --- Progress export / import (Phase 19) ---
//
// exportProgressData() returns a versioned snapshot: the sanitized
// progress object (loadProgress() already runs sanitize) plus the
// saved inputs. Notes are NOT included — they live in Firestore
// under `notes/{uid}` when signed in, not in local progress, so a
// file export can never carry them; the UI says so, not a comment.
// importProgressData(obj) returns { ok: true } or
// { ok: false, error } — it rejects a missing/wrong version or a
// non-object progress, runs the result through the existing
// sanitize() before replacing stored progress, and persists (which
// also triggers the debounced cloud save when signed in). A
// present, well-formed savedInputs object replaces the local saved
// inputs; a missing or malformed one leaves them alone.
export function exportProgressData() {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    progress: loadProgress(),
    savedInputs: loadSavedInputs(),
  };
}

export function importProgressData(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return {
      ok: false,
      error: 'Not a progress file: expected a JSON object.',
    };
  }
  if (obj.version !== 1) {
    return {
      ok: false,
      error: `Unsupported progress file version: expected 1, got ${String(obj.version)}.`,
    };
  }
  if (
    !obj.progress ||
    typeof obj.progress !== 'object' ||
    Array.isArray(obj.progress)
  ) {
    return { ok: false, error: 'Missing or invalid progress data.' };
  }
  const clean = sanitize(obj.progress);
  saveProgress(clean);
  if (
    obj.savedInputs &&
    typeof obj.savedInputs === 'object' &&
    !Array.isArray(obj.savedInputs)
  ) {
    replaceSavedInputs(obj.savedInputs);
  }
  return { ok: true };
}

// Map a quiz-bank module name (e.g. 'Linked List') to the app key
// ('list'); returns null when there is no match.
export function appKeyForQuizModule(quizKey) {
  const found = PROGRESS_MODULES.find((m) => m.quizKey === quizKey);
  return found ? found.key : null;
}

// Map a lecture module key (e.g. 'linkedlist') to the app key
// ('list'); returns null when there is no match.
export function appKeyForLectureModule(lectureKey) {
  const found = PROGRESS_MODULES.find((m) => m.lectureKey === lectureKey);
  return found ? found.key : null;
}

// --- Mastery levels (Phase 29, Study v5) ---
//
// Pure functions over the existing progress + SRS state —
// nothing is stored, so the level re-computes from live
// progress on every render (a quiz round, a review
// graduation or a lecture read updates it immediately).
// `bankLength` is QUIZ_DATA[row.quizKey].length (null when
// the row has no quiz bank); it is passed in so this module
// never imports QUIZ_DATA (the Phase 22 constraint).
//
// The denominator is the ROUND size, not the raw bank
// length: quiz rounds are 5 questions (QUESTIONS_PER_QUIZ
// in QuizVisualizer; 5 per bank in drill/focus rounds) and
// recordQuizScore stores the round score, so `best` can
// never exceed 5 — even for a 14-question bank (Graph).
// The design's "100%" / "60% of bank length" is read as
// 100% / 60% of a perfect round: perfect =
// min(bankLength, 5). The literal reading would make
// Mastered unreachable for 12 banks (every bank longer
// than 5: Sorting 10, BST 7, B-Tree 10, Hash Table 15,
// Graph 14, Pathfinding 6, AVL 7, RBT 6, Trie 6, String
// Matching 8, DP 11, Interview Problems 11) and Practiced
// unreachable for 6 of them (60% of the bank exceeds 5).
//
//   Mastered:   a perfect round AND no missed entries for
//               the bank AND no pending SRS entries for the
//               bank AND the lecture completed. The lecture
//               condition is vacuous when the row has no
//               lecture (e.g. 'interview' — no lecture
//               module exists, so nothing can block it).
//   Practiced:  best >= 60% of a perfect round.
//   Learning:   attempted (quiz attempts > 0, or the
//               lecture started, or missed/SRS entries
//               exist) but best < 60%.
//   New:        nothing recorded for the module at all.
//
// A row with NO quiz bank is judged on the lecture only —
// in practice that is just 'trace' (quizKey null), which
// also has no lecture: it can only be New (nothing
// recorded) or Learning (a Trace Quiz round was played —
// TraceQuizVisualizer records under app key 'trace'). It
// can never be Practiced or Mastered, which the summary
// reports as-is rather than inventing a denominator.
export const MASTERY_LEVELS = ['Mastered', 'Practiced', 'Learning', 'New'];

export function masteryLevelForModule(progress, row, bankLength) {
  const quizEntry = progress?.quiz?.[row.key];
  const lectureEntry = progress?.lectures?.[row.key];
  const missed = progress?.missed?.[row.quizKey];
  const srs = progress?.srs?.[row.quizKey];
  const hasMissed = Array.isArray(missed) && missed.length > 0;
  const hasSrs =
    srs && typeof srs === 'object' && Object.keys(srs).length > 0;
  const attempted =
    (!!quizEntry && (quizEntry.attempts || 0) > 0) ||
    !!lectureEntry ||
    hasMissed ||
    hasSrs;
  // No quiz bank: lecture completion only ('trace' has
  // neither — see the note above).
  if (!row.quizKey || !Number.isFinite(bankLength)) {
    if (!attempted) return 'New';
    if (!row.lectureKey) return 'Learning';
    return lectureEntry && lectureEntry.completed ? 'Mastered' : 'Learning';
  }
  const perfect = Math.max(1, Math.min(bankLength, 5));
  const best =
    quizEntry && Number.isFinite(quizEntry.best) ? quizEntry.best : 0;
  const lectureDone = !row.lectureKey || !!lectureEntry?.completed;
  if (
    best >= perfect &&
    !hasMissed &&
    !hasSrs &&
    lectureDone
  ) {
    return 'Mastered';
  }
  if (best >= 0.6 * perfect) return 'Practiced';
  if (attempted) return 'Learning';
  return 'New';
}

// Pure: one { appKey, label, level } per PROGRESS_MODULES
// row, plus the counts by level. `bankLengths` maps quiz
// bank keys to their QUIZ_DATA lengths. Exported for the
// Study Dashboard and My Progress (both read live progress)
// and for headless testing.
export function masterySummary(progress, bankLengths) {
  const rows = PROGRESS_MODULES.map((row) => ({
    appKey: row.key,
    label: row.label,
    level: masteryLevelForModule(
      progress,
      row,
      row.quizKey ? bankLengths?.[row.quizKey] : null,
    ),
  }));
  const counts = { Mastered: 0, Practiced: 0, Learning: 0, New: 0 };
  for (const row of rows) counts[row.level] += 1;
  return { rows, counts };
}
