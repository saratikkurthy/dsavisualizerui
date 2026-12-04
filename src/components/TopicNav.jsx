// Grouped navigation (Phase 30) — tabs + icon tiles.
// Phase 31: one distinct icon per tile (TileIcon), one-line
// prose descriptors (DESCRIPTORS), single-row tab bar, and the
// 6 new Phase 31 keys grouped (graphs +3, matrices +3).
// Phase 32: 12 more keys grouped (graphs +4, matrices +4,
// trees +4), each with its own icon and descriptor.
// Phase 33: 12 more keys grouped (graphs +4, matrices +4,
// dp +4), each with its own icon and descriptor.
// Phase 34: 12 more keys grouped (graphs +4, dp +4,
// matrices +4), each with its own icon and descriptor; the
// scrolling tab bar became a hamburger menu (TopicTabs).
// Phase 35: the 'lessons' key (guided lessons) joins the study
// group (first position); the course-tree sidebar
// (CourseSidebar.jsx) reuses TOPIC_GROUPS for its visualizer
// tree and groups lessons by the same ids.
//
// The old nav was one flat row of 97 buttons. The 140 MODULES
// keys (App.jsx, order unchanged — 139 through Phase 34 +
// the Phase 35 'lessons' key) now live
// in 12 groups behind a hamburger menu; each group shows a
// tile grid, and a tile (or menu topic) click runs the module
// through the same goToModule path the old buttons used.
//
// GROUPING TABLE — every MODULES key in exactly one group (140 total).
// Audit: sorting 1, searching 1, stacks 4, trees 11, graphs 31,
// dp 9, strings 19, matrices 21, range 13, hashing 3, spatial 7,
// study 20. 1+1+4+11+31+9+19+21+13+3+7+20 = 140.
//   sorting:    sorting
//   searching:  search
//   stacks:     stack, queue, list, skiplist
//   trees:      bst, btree, heap, avl, rbt, trie, suffixtrie,
//               lca, diameter, pathsum, subtreequeries
//   graphs:     graph, prim, kruskal, boruvka, bidijkstra, ch, yen,
//               traffic, tsp, scc, bridges, maxflow, hopcroftkarp,
//               mincostflow, hungarian, pathfinding, dinic, johnson,
//               stoerwagner, pushrelabel, arborescence, gomoryhu,
//               eulerian, blossom, maxclique, graphcoloring,
//               vertexcover, twosat, hamiltonian, mis,
//               dominatingset
//   dp:         dp, eggdrop, burstballoons, wordbreak, decodeways,
//               regexmatch, wildcardmatch, palpartition,
//               distinctsubseq
//   strings:    string, huffman, suffixarray, sam, samlcs, eertree,
//               lcpkasai, ahocorasick, ahocorasick2, manacher, bwt,
//               lz77, bitap, invertedindex, tfidf, pagerank, geohash,
//               backtracking, sudoku
//   matrices:   rotatematrix, spiralorder, matrixmult, search2d,
//               setzeroes, wordsearch, transpose, diagonaltraverse,
//               maximalsquare, islands, floodfill, matrix01, rotting,
//               gameoflife, search2d2, kthsmallest, rowmedian,
//               matexp, spiralgen, reshape, toeplitz
//   range:      segmenttree, lazyseg, sqrtdecomp, sqrtdecomp2, mos,
//               sparsetable, hld, centroid, persistentseg, pstkth,
//               bit2d, implicittreap, cartesiantree
//   hashing:    hash, lru, lfu
//   spatial:    quadtree, kdtree, rtree, convexhull, closestpair,
//               linesweep, voronoi
//   study:      lessons, quiz, focus, challenge, exam, review, learningpath,
//               analytics, complexity, systemdesign, googlemaps,
//               mapsscale, lectures, flashcards, problems, notes,
//               progress, cheatsheet, interviewpacks, studydashboard
//
// Descriptors (Phase 31) are plain-English lines, one per tile,
// each paraphrased from that module's own lecture body
// (lectureData.js) or its complexity entry — never invented.
// The old complexity line ("Time … · Space …" or "N
// algorithms") is kept as the tile's hover tooltip so the
// information is not lost. Counts in study descriptors are
// the Phase 34 targets (exam 127/102, lectures 670/125,
// problems 304 — see PHASE34-DESIGN.md counts table).
//
// Icons are inline SVG only (no icon library — npm install is
// proxy-blocked here). GroupIcon (one per group) stays on the
// tab bar only; TileIcon (one per module, 139 entries) renders
// on the tiles. Tile accents are theme variables (--group-<id>,
// defined per theme in App.css :root and product.css) — no
// hard-coded colours on tiles or tabs.

import { useEffect, useRef, useState } from 'react';
import { COMPLEXITY_DATA } from '../data/complexityData.js';

export const TOPIC_GROUPS = [
  { id: 'sorting', label: 'Sorting', keys: ['sorting'] },
  { id: 'searching', label: 'Searching', keys: ['search'] },
  {
    id: 'stacks',
    label: 'Stacks & Lists',
    keys: ['stack', 'queue', 'list', 'skiplist'],
  },
  {
    id: 'trees',
    label: 'Trees',
    keys: ['bst', 'btree', 'heap', 'avl', 'rbt', 'trie', 'suffixtrie', 'lca', 'diameter', 'pathsum', 'subtreequeries'],
  },
  {
    id: 'graphs',
    label: 'Graphs',
    keys: [
      'graph',
      'prim',
      'kruskal',
      'boruvka',
      'bidijkstra',
      'ch',
      'yen',
      'traffic',
      'tsp',
      'scc',
      'bridges',
      'maxflow',
      'hopcroftkarp',
      'mincostflow',
      'hungarian',
      'pathfinding',
      'dinic',
      'johnson',
      'stoerwagner',
      'pushrelabel',
      'arborescence',
      'gomoryhu',
      'eulerian',
      'blossom',
      'maxclique',
      'graphcoloring',
      'vertexcover',
      'twosat',
      'hamiltonian',
      'mis',
      'dominatingset',
    ],
  },
  {
    id: 'dp',
    label: 'DP',
    keys: ['dp', 'eggdrop', 'burstballoons', 'wordbreak', 'decodeways', 'regexmatch', 'wildcardmatch', 'palpartition', 'distinctsubseq'],
  },
  {
    id: 'strings',
    label: 'Strings',
    keys: [
      'string',
      'huffman',
      'suffixarray',
      'sam',
      'samlcs',
      'eertree',
      'lcpkasai',
      'ahocorasick',
      'ahocorasick2',
      'manacher',
      'bwt',
      'lz77',
      'bitap',
      'invertedindex',
      'tfidf',
      'pagerank',
      'geohash',
      'backtracking',
      'sudoku',
    ],
  },
  {
    id: 'matrices',
    label: 'Matrices',
    keys: [
      'rotatematrix',
      'spiralorder',
      'matrixmult',
      'search2d',
      'setzeroes',
      'wordsearch',
      'transpose',
      'diagonaltraverse',
      'maximalsquare',
      'islands',
      'floodfill',
      'matrix01',
      'rotting',
      'gameoflife',
      'search2d2',
      'kthsmallest',
      'rowmedian',
      'matexp',
      'spiralgen',
      'reshape',
      'toeplitz',
    ],
  },
  {
    id: 'range',
    label: 'Range Queries',
    keys: [
      'segmenttree',
      'lazyseg',
      'sqrtdecomp',
      'sqrtdecomp2',
      'mos',
      'sparsetable',
      'hld',
      'centroid',
      'persistentseg',
      'pstkth',
      'bit2d',
      'implicittreap',
      'cartesiantree',
    ],
  },
  { id: 'hashing', label: 'Hashing & Caching', keys: ['hash', 'lru', 'lfu'] },
  {
    id: 'spatial',
    label: 'Spatial & Geometry',
    keys: [
      'quadtree',
      'kdtree',
      'rtree',
      'convexhull',
      'closestpair',
      'linesweep',
      'voronoi',
    ],
  },
  {
    id: 'study',
    label: 'Study',
    keys: [
      'lessons',
      'quiz',
      'focus',
      'challenge',
      'exam',
      'review',
      'learningpath',
      'analytics',
      'complexity',
      'systemdesign',
      'googlemaps',
      'mapsscale',
      'lectures',
      'flashcards',
      'problems',
      'notes',
      'progress',
      'cheatsheet',
      'interviewpacks',
      'studydashboard',
    ],
  },
];

export function groupOfModule(key) {
  const found = TOPIC_GROUPS.find((g) => g.keys.includes(key));
  // Every MODULES key is in the table; 'study' is only a guard so
  // a future module can never vanish from the nav silently.
  return found ? found.id : 'study';
}

// One-line prose descriptor per tile (Phase 31). Each line is
// paraphrased from that module's own lecture body
// (lectureData.js, first slide) or its complexity entry —
// never invented. The 16 modules with no lecture (list +
// the 15 study modules) are grounded in their complexity
// entry or their existing functional line; the 6 Phase 31
// keys are grounded in the pinned demos in PHASE31-DESIGN.md
// (their lectures land with the rest of the phase). Counts
// are the Phase 34 targets (exam 127/102, lectures 670/125,
// problems 304). Every line is non-empty and <= 90 chars.
const DESCRIPTORS = {
  lessons: 'Guided step-by-step lessons: Big-O, search, sort, BFS, DFS, hashing and more',
  sorting: 'Puts data in order so searching, merging and ranking get faster',
  stack: 'Last in, first out: only the top is ever touched',
  queue: 'First in, first out: items leave in the order they arrived',
  list: 'A chain of nodes where inserting and deleting are cheap',
  skiplist: 'A sorted linked list with express lanes for faster search',
  bst: 'An ordered tree where search walks down, halving at each step',
  btree: 'A wide search tree built for disk: one node read, one seek',
  heap: 'A complete binary tree where the parent always wins',
  segmenttree: 'Range sums, minimums and updates over any interval, fast',
  lazyseg: 'Range updates that defer work until the query needs it',
  sqrtdecomp: 'Range queries by splitting the array into √n blocks',
  sqrtdecomp2: 'Range adds with a lazy tag per block, plus range minimum',
  mos: 'Many range queries answered offline by reordering them',
  sparsetable: 'O(1) range minimum by precomputing power-of-two intervals',
  hld: 'Turns tree path questions into a few range questions',
  centroid: "Finds the tree's middle to answer queries in log time",
  persistentseg: 'Keeps every old version usable after an update',
  pstkth: 'Finds the k-th smallest in any prefix using versioned trees',
  bit2d: 'A Fenwick tree in both directions for rectangle sums',
  implicittreap: 'A BST keyed by position, so the inorder walk is the array',
  cartesiantree: 'One tree from inorder plus heap order — built in O(n)',
  hash: 'Key-value pairs in buckets via a hash function',
  lru: 'A fixed-size cache that drops the least recently used item',
  lfu: 'Evicts the key used fewest times when the cache is full',
  graph: 'Nodes connected by edges — maps, networks, dependencies',
  prim: 'Grows the cheapest spanning tree one node at a time',
  kruskal: 'Sorts edges by weight and takes the cheapest that fit',
  boruvka: 'Every component picks its cheapest outgoing edge, in parallel',
  bidijkstra: 'Searches from both ends to find the shortest route faster',
  ch: 'Preprocesses the map once so each route query is fast',
  yen: 'Finds the K shortest routes, not just the best one',
  traffic: 'Shortest paths where the road cost depends on when you leave',
  tsp: 'A delivery tour: nearest stops first, then 2-opt improves it',
  scc: 'Groups of nodes where every node can reach every other',
  bridges: 'Finds the edges and nodes whose loss disconnects the graph',
  maxflow: 'Pushes the most flow from source to sink through capacities',
  hopcroftkarp: 'Maximum matching in a bipartite graph, in phases',
  mincostflow: 'Maximum flow at the lowest total price',
  hungarian: 'Assigns one worker per job at the lowest total cost',
  pathfinding: 'Routes from start to goal on a grid or a map',
  avl: 'A BST that rebalances itself after every insert',
  rbt: 'A BST kept balanced by five rules about red and black nodes',
  trie: 'A tree where each edge is a character — fast prefix search',
  suffixtrie: 'Every suffix of a word in one trie',
  lca: 'The first node where two root paths meet',
  diameter: 'The longest shortest path between any two nodes',
  pathsum: 'Root-to-leaf paths that add up to a target',
  subtreequeries: 'Every subtree summed bottom-up in one pass',
  string: 'Finds where a pattern occurs inside a text',
  huffman: 'Shorter codes for frequent characters — optimal compression',
  suffixarray: 'All suffixes sorted: the index behind fast text search',
  sam: 'The smallest automaton that recognises every substring',
  samlcs: 'The longest string that appears in both of two strings',
  eertree: 'One node per distinct palindromic substring',
  lcpkasai: 'Longest common prefixes between neighbouring suffixes, in O(n)',
  ahocorasick: 'One text, many patterns, in a single pass',
  ahocorasick2: 'One state can end several patterns at once',
  manacher: 'Longest palindromic substring in linear time',
  bwt: 'Groups equal characters together so text compresses better',
  lz77: 'Replaces repeats with pointers back to their first occurrence',
  bitap: 'Finds a pattern bit-parallel, a whole word at a time',
  invertedindex: 'A term-to-documents dictionary behind every search box',
  tfidf: 'Ranks matches by how rare and frequent each term is',
  pagerank: 'Links are votes: rank flows from page to page',
  geohash: 'A short string that names a grid cell on Earth',
  quadtree: 'A map split into four quadrants, again and again',
  kdtree: 'Finds the single nearest place, fast',
  rtree: 'Nested bounding boxes indexing roads and buildings',
  convexhull: 'The smallest convex polygon around every point',
  closestpair: 'The nearest two points without testing every pair',
  linesweep: 'A vertical line sweeps the plane to find intersections',
  voronoi: 'One cell per site: every point goes to its nearest site',
  dp: 'Solves big problems from overlapping smaller ones',
  eggdrop: 'Fewest drops to find the critical floor with K eggs',
  burstballoons: 'Burst balloons in the order that earns the most coins',
  wordbreak: 'Cuts a string into dictionary words, if it can',
  decodeways: 'Counts the letter decodings of a digit string',
  regexmatch: 'Matches a string against a pattern with . and *',
  wildcardmatch: 'Matches a string against a pattern with ? and *',
  palpartition: 'Cuts a string into palindromes, every way it can',
  distinctsubseq: 'Counts how often a target hides inside a string',
  rotatematrix: 'Rotates a square matrix 90° clockwise, in place',
  spiralorder: 'Reads a matrix in spiral order, top-right-bottom-left',
  matrixmult: 'Each cell is the dot product of a row and a column',
  search2d: 'Binary search on a sorted matrix, flattened to one range',
  setzeroes: 'Zeroes the row and column of every zero cell, in place',
  wordsearch: 'Traces a word on a letter board, cell by cell',
  backtracking: 'Tries choices one at a time, undoing dead ends',
  sudoku: 'Fills a 9×9 grid so every row, column and box has 1–9',
  search: 'Finds a target value — or proves it is not there',
  quiz: 'Practice rounds across every topic',
  focus: 'Quiz rounds on your weakest banks',
  challenge: 'Sprint and mock-interview challenges',
  exam: '127 questions · pass mark 102',
  review: 'Revisit your missed questions',
  learningpath: 'A guided path through 17 modules in order',
  analytics: 'Your usage trends and totals',
  complexity: 'Time and space for every algorithm',
  systemdesign: 'System design primer lectures',
  googlemaps: 'How Google Maps works · lectures',
  mapsscale: 'How Google Maps scales · lectures',
  lectures: '670 slides · 125 topics',
  flashcards: 'Flip cards for key concepts',
  problems: '304 interview problems',
  notes: 'Your per-module notes',
  progress: 'Scores, streaks and mastery',
  cheatsheet: 'Printable one-page reference',
  interviewpacks: 'Timed Google, Amazon and Meta packs',
  studydashboard: 'Weak-module drill plans and backup',
  dinic: 'Maximum flow via level graphs and blocking flows',
  johnson: 'All-pairs shortest paths with negative edges, no negative cycle',
  stoerwagner: 'The cheapest cut splitting the graph in two',
  pushrelabel: 'Maximum flow by flooding the network and draining excess downhill',
  arborescence: 'Cheapest directed spanning tree from a root, cycles contracted away',
  gomoryhu: 'One tree holding the minimum cut between every pair of vertices',
  eulerian: 'Draw the whole graph without lifting the pen or retracing an edge',
  blossom: 'Pairs up as many vertices as possible, shrinking odd cycles to one node',
  maxclique: 'Finds the largest set of vertices all connected to each other',
  graphcoloring: 'Colours vertices so neighbours never share a colour, highest degree first',
  vertexcover: 'Fewest vertices touching every edge, within twice the optimum',
  twosat: 'Solves boolean formulas with 2 literals per clause via implication SCCs',
  hamiltonian: 'Backtracks for a cycle visiting every vertex exactly once',
  mis: 'Largest set of non-adjacent vertices in a tree, by include/exclude DP',
  dominatingset: 'Greedy set of vertices so every vertex is picked or next to a pick',
  transpose: 'Flips a matrix over its diagonal: rows become columns',
  diagonaltraverse: 'Reads a matrix in zigzag diagonals, up-right then down-left',
  maximalsquare: 'Finds the largest all-1 square in a binary matrix',
  islands: 'Counts connected land masses in a binary grid',
  floodfill: 'Repaints a connected region, like the paint bucket',
  matrix01: 'Distance from every cell to its nearest zero',
  rotting: 'Minutes for rot to spread to every fresh orange',
  gameoflife: 'One generation of the Game of Life, cell by cell',
  search2d2: 'Staircase search in a row-and-column sorted matrix',
  kthsmallest: 'The kth smallest value, by binary search on the answer',
  rowmedian: 'Median of a row-sorted matrix, by binary search on value',
  matexp: 'Raise a 2x2 matrix to a power by repeated squaring',
  spiralgen: 'Fill a grid with 1..n² in spiral order',
  reshape: 'Flatten a matrix and refill it in a new shape',
  toeplitz: 'Check that every descending diagonal is constant',
};

function formatTime(time) {
  if (typeof time === 'string') return time;
  if (time && typeof time === 'object') {
    // The headline figure: average when the entry has one, else
    // best, else worst (e.g. Bubble Sort O(n²), Quick Sort
    // O(n log n)).
    return time.average || time.best || time.worst || '';
  }
  return '';
}

// The old (pre-Phase 31) descriptor: the complexity line, or
// the leaf count for a module that is itself a complexity
// group. Kept as the tile's hover tooltip (title attribute);
// '' for study modules, which never had a complexity line.
// Exported for the Phase 31 harness (compares the visible
// descriptor against the old line) — additive only.
export function complexityLineFor(key) {
  for (const group of Object.values(COMPLEXITY_DATA)) {
    const entry = group[key];
    if (entry) {
      const time = formatTime(entry.time);
      return time
        ? `Time ${time} · Space ${entry.space}`
        : `Space ${entry.space}`;
    }
  }
  const group = COMPLEXITY_DATA[key];
  if (group) {
    const n = Object.keys(group).length;
    return `${n} algorithm${n === 1 ? '' : 's'}`;
  }
  return '';
}

export function descriptorFor(key) {
  return DESCRIPTORS[key] || '';
}

// One inline SVG per group (stroke = currentColor, so the icon
// follows the tab/tile text colour in every theme).
function GroupIcon({ id }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  switch (id) {
    case 'sorting':
      return (
        <svg {...common}>
          <path d="M4 20V11M9 20V4M14 20v-6M19 20V8" />
        </svg>
      );
    case 'searching':
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
      );
    case 'stacks':
      return (
        <svg {...common}>
          <path d="M12 3l9 5-9 5-9-5 9-5z" />
          <path d="M3 13l9 5 9-5" />
        </svg>
      );
    case 'trees':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2.2" />
          <circle cx="5" cy="19" r="2.2" />
          <circle cx="19" cy="19" r="2.2" />
          <path d="M11 7l-4.6 9.8M13 7l4.6 9.8" />
        </svg>
      );
    case 'graphs':
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="2.2" />
          <circle cx="18" cy="7" r="2.2" />
          <circle cx="12" cy="18" r="2.2" />
          <path d="M8.2 6.4l7.6.5M7 8l3.8 8M16.8 9l-3.6 7" />
        </svg>
      );
    case 'dp':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
        </svg>
      );
    case 'strings':
      return (
        <svg {...common}>
          <text
            x="12"
            y="17"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="currentColor"
            stroke="none"
          >
            Aa
          </text>
        </svg>
      );
    case 'matrices':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M12 4v16M4 12h16" />
        </svg>
      );
    case 'range':
      return (
        <svg {...common}>
          <path d="M4 6v12M4 6h4M4 18h4M20 6v12M20 6h-4M20 18h-4" />
          <path d="M8 12h8" />
        </svg>
      );
    case 'hashing':
      return (
        <svg {...common}>
          <path d="M9 4L7 20M17 4l-2 16M4 9h17M3 15h17" />
        </svg>
      );
    case 'spatial':
      return (
        <svg {...common}>
          <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case 'study':
    default:
      return (
        <svg {...common}>
          <path d="M2 9l10-5 10 5-10 5L2 9z" />
          <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9v5" />
        </svg>
      );
  }
}

// One inline SVG per MODULE (Phase 31) — same pattern as
// GroupIcon: stroke = currentColor, no fill unless a filled
// node is the point, no emoji, no new dependencies. Every one
// of the 103 keys (97 live + 6 Phase 31) has its own entry;
// no two share the same SVG. Tiles render TileIcon; the tab
// bar keeps GroupIcon.
// Exported for the Phase 31 harness (renders one icon per key
// and compares them) — additive only, the existing API is
// unchanged.
export function TileIcon({ id }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  switch (id) {
    // Sorting
    case 'sorting':
      return (
        <svg {...common}>
          <path d="M4 20v-6M9 20V6M14 20v-9M19 20V3" />
          <path d="M16.5 5.5L19 3l2.5 2.5" />
        </svg>
      );
    // Searching
    case 'search':
      return (
        <svg {...common}>
          <path d="M4 6h10M4 11h14M4 16h8" />
          <circle cx="18" cy="17" r="3.5" />
          <path d="M20.5 19.5L23 22" />
        </svg>
      );
    // Stacks & Lists
    case 'stack':
      return (
        <svg {...common}>
          <rect x="5" y="4" width="14" height="4" rx="1" />
          <rect x="5" y="10" width="14" height="4" rx="1" />
          <rect x="5" y="16" width="14" height="4" rx="1" />
        </svg>
      );
    case 'queue':
      return (
        <svg {...common}>
          <rect x="3" y="9" width="5" height="6" rx="1" />
          <rect x="10" y="9" width="5" height="6" rx="1" />
          <path d="M17 12h4M19 10l2 2-2 2" />
        </svg>
      );
    case 'list':
      return (
        <svg {...common}>
          <circle cx="5" cy="12" r="2.5" />
          <circle cx="12" cy="12" r="2.5" />
          <circle cx="19" cy="12" r="2.5" />
          <path d="M7.5 12h2M14.5 12h2" />
        </svg>
      );
    case 'skiplist':
      return (
        <svg {...common}>
          <path d="M3 18h18M3 12h12" />
          <path d="M6 18v-6M12 18v-6M18 18v-6" />
        </svg>
      );
    // Trees
    case 'bst':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2" />
          <circle cx="6" cy="17" r="2" />
          <circle cx="18" cy="17" r="2" />
          <path d="M10.8 6.8L7.2 15.2M13.2 6.8l3.6 8.4" />
        </svg>
      );
    case 'btree':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2" />
          <circle cx="4" cy="18" r="2" />
          <circle cx="12" cy="18" r="2" />
          <circle cx="20" cy="18" r="2" />
          <path d="M11 6.8L5 16.2M12 7v9M13 6.8l6 9.4" />
        </svg>
      );
    case 'heap':
      return (
        <svg {...common}>
          <path d="M12 4l8 16H4z" />
          <circle cx="12" cy="10" r="1.6" />
          <circle cx="9" cy="16" r="1.6" />
          <circle cx="15" cy="16" r="1.6" />
        </svg>
      );
    case 'avl':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2" />
          <circle cx="6" cy="16" r="2" />
          <circle cx="18" cy="16" r="2" />
          <path d="M10.8 6.8L7.2 14.2M13.2 6.8l3.6 7.4" />
          <path d="M4 20h16" />
        </svg>
      );
    case 'rbt':
      return (
        <svg {...common}>
          <circle cx="12" cy="6" r="2.5" fill="currentColor" stroke="none" />
          <circle cx="6" cy="17" r="2.5" />
          <circle cx="18" cy="17" r="2.5" />
          <path d="M10.5 8l-3 6.8M13.5 8l3 6.8" />
        </svg>
      );
    case 'trie':
      return (
        <svg {...common}>
          <circle cx="12" cy="4" r="1.8" />
          <circle cx="6" cy="12" r="1.8" />
          <circle cx="18" cy="12" r="1.8" />
          <circle cx="6" cy="20" r="1.8" />
          <circle cx="18" cy="20" r="1.8" />
          <path d="M11 5.5L7 10.5M13 5.5l5 5M6 13.8v4.4M18 13.8v4.4" />
        </svg>
      );
    case 'suffixtrie':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="5" cy="13" r="1.8" />
          <circle cx="19" cy="13" r="1.8" />
          <circle cx="9" cy="20" r="1.8" />
          <path d="M11 6.5L6.5 11.5M13 6.5l4.5 5M5.5 14.8l2 3.4" />
          <path d="M19 15c-2 3-6 3-8 2" strokeDasharray="2 2" />
        </svg>
      );
    case 'lca':
      return (
        <svg {...common}>
          <circle cx="12" cy="4.5" r="2" fill="currentColor" stroke="none" />
          <circle cx="6" cy="12" r="1.8" />
          <circle cx="18" cy="12" r="1.8" />
          <circle cx="3.5" cy="20" r="1.8" />
          <circle cx="20.5" cy="20" r="1.8" />
          <path d="M10.8 6L7.2 10.2M13.2 6l3.6 4.2M5.2 13.7l-1 4.5M18.8 13.7l1 4.5" />
        </svg>
      );
    case 'diameter':
      return (
        <svg {...common}>
          <circle cx="4" cy="19" r="2" fill="currentColor" stroke="none" />
          <circle cx="20" cy="19" r="2" fill="currentColor" stroke="none" />
          <circle cx="12" cy="6" r="2" />
          <path d="M5.8 17.8L10.2 8.2M13.8 8.2l4.4 9.6" strokeWidth={3} />
          <path d="M6 22h12" strokeDasharray="2 2" />
        </svg>
      );
    case 'pathsum':
      return (
        <svg {...common}>
          <circle cx="12" cy="4" r="1.8" />
          <circle cx="6" cy="12" r="1.8" />
          <circle cx="18" cy="12" r="1.8" />
          <circle cx="6" cy="20" r="1.8" />
          <path d="M11 5.5L7 10.5M6 13.8v4.4" strokeWidth={3} />
          <path d="M13 5.5l4 5" />
        </svg>
      );
    case 'subtreequeries':
      return (
        <svg {...common}>
          <circle cx="12" cy="4" r="1.8" />
          <circle cx="6" cy="12" r="1.8" />
          <circle cx="18" cy="12" r="1.8" />
          <circle cx="6" cy="20" r="1.8" />
          <path d="M11 5.5L7 10.5M13 5.5l4 5M6 13.8v4.4" />
          <rect x="2.5" y="9.5" width="7" height="13" rx="2" strokeDasharray="2.5 2" />
        </svg>
      );
    // Graphs
    case 'graph':
      return (
        <svg {...common}>
          <circle cx="7" cy="7" r="2.2" />
          <circle cx="17" cy="7" r="2.2" />
          <circle cx="12" cy="17" r="2.2" />
          <path d="M9.2 7h5.6M8 9l3 6M16 9l-3 6" />
        </svg>
      );
    case 'prim':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2" />
          <circle cx="5" cy="18" r="2" />
          <circle cx="19" cy="18" r="2" />
          <path d="M11 6.8L6.5 16.2" />
          <path d="M13 6.8l4.5 9.4" strokeWidth={3.5} />
          <circle cx="19" cy="18" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'kruskal':
      return (
        <svg {...common}>
          <path d="M3 6h9M3 12h13M3 18h6" />
          <path d="M15 5l2 2 3-3M14 17l2 2 3-3" />
        </svg>
      );
    case 'boruvka':
      return (
        <svg {...common}>
          <circle cx="5" cy="12" r="2.5" />
          <circle cx="19" cy="12" r="2.5" />
          <path d="M8 12h4M16 12h-4" />
          <path d="M10 10l2 2-2 2M14 10l-2 2 2 2" />
        </svg>
      );
    case 'bidijkstra':
      return (
        <svg {...common}>
          <path d="M3 12h8M11 9l3 3-3 3" />
          <path d="M21 12h-8M13 9l-3 3 3 3" />
        </svg>
      );
    case 'ch':
      return (
        <svg {...common}>
          <circle cx="5" cy="18" r="2" />
          <circle cx="12" cy="6" r="2" />
          <circle cx="19" cy="18" r="2" />
          <path d="M6.5 16.5L10.5 8M13.5 8l4 8.5" />
          <path d="M7 18h10" strokeDasharray="3 2" />
        </svg>
      );
    case 'yen':
      return (
        <svg {...common}>
          <path d="M4 18C8 6 12 18 20 6" />
          <path d="M4 18C9 12 13 12 20 18" />
          <path d="M4 6h16" strokeDasharray="2 2" />
        </svg>
      );
    case 'traffic':
      return (
        <svg {...common}>
          <circle cx="17" cy="6" r="3" />
          <path d="M17 4.5V6l1.2.8" />
          <path d="M4 20h16M7 20l3-8M17 20l-3-8" />
        </svg>
      );
    case 'tsp':
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="1.8" />
          <circle cx="18" cy="6" r="1.8" />
          <circle cx="18" cy="18" r="1.8" />
          <circle cx="6" cy="18" r="1.8" />
          <path d="M7.8 6h8.4M18 7.8v8.4M16.2 18H7.8M6 16.2V7.8" />
          <path d="M14 4.5l2 1.5-2 1.5" />
        </svg>
      );
    case 'scc':
      return (
        <svg {...common}>
          <path d="M12 5a7 7 0 1 1-6.3 4" />
          <path d="M4 5v4h4" />
          <path d="M12 19a7 7 0 0 0 6.3-4" />
          <path d="M20 19v-4h-4" />
        </svg>
      );
    case 'bridges':
      return (
        <svg {...common}>
          <circle cx="6" cy="8" r="2" />
          <circle cx="6" cy="16" r="2" />
          <circle cx="18" cy="8" r="2" />
          <circle cx="18" cy="16" r="2" />
          <path d="M8 8h8M8 16h8" />
          <path d="M12 8v8" strokeWidth={3.5} />
        </svg>
      );
    case 'maxflow':
      return (
        <svg {...common}>
          <circle cx="5" cy="12" r="2.5" />
          <circle cx="19" cy="12" r="2.5" />
          <path d="M7.5 12h5M15 9.5l2.5 2.5L15 14.5" />
          <path d="M7.5 8.5C11 6 13 6 16.5 8.5M7.5 15.5c3.5 2.5 5.5 2.5 9 0" />
        </svg>
      );
    case 'hopcroftkarp':
      return (
        <svg {...common}>
          <circle cx="6" cy="5" r="1.8" />
          <circle cx="6" cy="12" r="1.8" />
          <circle cx="6" cy="19" r="1.8" />
          <circle cx="18" cy="5" r="1.8" />
          <circle cx="18" cy="12" r="1.8" />
          <circle cx="18" cy="19" r="1.8" />
          <path d="M7.8 5.5l8.4 5.5M7.8 12h8.4M7.8 18.5l8.4-5.5" />
        </svg>
      );
    case 'mincostflow':
      return (
        <svg {...common}>
          <circle cx="5" cy="12" r="2.5" />
          <circle cx="19" cy="12" r="2.5" />
          <path d="M7.5 12h9" />
          <circle cx="12" cy="6" r="3" />
          <path d="M11 6h2" />
        </svg>
      );
    case 'hungarian':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
          <circle cx="6.6" cy="6.6" r="1.6" fill="currentColor" stroke="none" />
          <circle cx="17.4" cy="17.4" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'pathfinding':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16" />
          <path d="M6.6 17.4V12h5.4V6.6h5.4" strokeWidth={2.5} />
        </svg>
      );
    case 'dinic':
      return (
        <svg {...common}>
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="6" r="2" />
          <circle cx="12" cy="18" r="2" />
          <circle cx="19" cy="12" r="2" />
          <path d="M7 11l3-3.5M7 13l3 3.5M14 6.8l3 3.7M14 17.2l3-3.7" />
        </svg>
      );
    case 'johnson':
      return (
        <svg {...common}>
          <circle cx="6" cy="14" r="2.2" />
          <circle cx="18" cy="10" r="2.2" />
          <path d="M8 13l8-1.8" />
          <path d="M12 4h4M14 2v4" />
          <path d="M12 20h4" />
        </svg>
      );
    case 'stoerwagner':
      return (
        <svg {...common}>
          <circle cx="6" cy="7" r="2" />
          <circle cx="6" cy="17" r="2" />
          <circle cx="18" cy="7" r="2" />
          <circle cx="18" cy="17" r="2" />
          <path d="M8 7h8M8 17h8M6 9v6M18 9v6" />
          <path d="M12 4v16" strokeDasharray="3 2" />
        </svg>
      );
    case 'pushrelabel':
      return (
        <svg {...common}>
          <path d="M6 20V10M12 20V14M18 20V17" />
          <circle cx="6" cy="8" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="18" cy="15" r="2" />
          <path d="M8 9.5l2 1.2M14 13.4l2 .9" />
          <path d="M20.5 6v4M18.8 8.2L20.5 6l1.7 2.2" />
        </svg>
      );
    case 'arborescence':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2.2" />
          <circle cx="6" cy="18" r="2.2" />
          <circle cx="18" cy="18" r="2.2" />
          <path d="M11 7.2L7 15.6M9.4 14.4L7 15.6L6.2 13.2" />
          <path d="M13 7.2l4 8.4M14.6 14.4L17 15.6l.8-2.4" />
        </svg>
      );
    case 'gomoryhu':
      return (
        <svg {...common}>
          <circle cx="4.5" cy="16" r="2" />
          <circle cx="9.5" cy="8" r="2" />
          <circle cx="14.5" cy="16" r="2" />
          <circle cx="19.5" cy="8" r="2" />
          <path d="M6.2 14.6l1.6-4.8M11.2 9.4l1.6 4.8M16.2 14.6l1.6-4.8" />
        </svg>
      );
    case 'eulerian':
      return (
        <svg {...common}>
          <path d="M12 4a8 8 0 1 1-7.4 4.6" />
          <path d="M2.8 5.4l1.8 3.2 3.2-1.6" />
          <circle cx="12" cy="4" r="1.7" fill="currentColor" stroke="none" />
          <circle cx="19.2" cy="15.5" r="1.7" fill="currentColor" stroke="none" />
          <circle cx="6" cy="18.5" r="1.7" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'blossom':
      return (
        <svg {...common}>
          <circle cx="8" cy="7" r="2" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="12" cy="15.5" r="2" />
          <path d="M9.8 6.4h4.4" strokeWidth={3} />
          <path d="M9.2 8.8l1.6 4.6M14.8 8.8l-1.6 4.6" />
          <path d="M12 17.5v3.5" />
          <circle cx="12" cy="22.5" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'maxclique':
      return (
        <svg {...common}>
          <circle cx="6.5" cy="6.5" r="2" />
          <circle cx="17.5" cy="6.5" r="2" />
          <circle cx="6.5" cy="17.5" r="2" />
          <circle cx="17.5" cy="17.5" r="2" />
          <path d="M8.5 6.5h7M6.5 8.5v7M17.5 8.5v7M8.5 17.5h7M8 8l8 8M16 8l-8 8" />
        </svg>
      );
    case 'graphcoloring':
      return (
        <svg {...common}>
          <circle cx="7" cy="8" r="2.4" fill="currentColor" stroke="none" />
          <circle cx="17" cy="8" r="2.4" fill="currentColor" fillOpacity={0.55} stroke="none" />
          <circle cx="12" cy="17" r="2.4" fill="currentColor" fillOpacity={0.25} stroke="none" />
          <path d="M9.4 8h5.2M8.2 10.2l2.4 4.4M15.8 10.2l-2.4 4.4" />
        </svg>
      );
    case 'vertexcover':
      return (
        <svg {...common}>
          <path d="M5.8 12h3.4M11.2 12h3.4M16.6 12h2.6" />
          <circle cx="4" cy="12" r="1.8" />
          <circle cx="10.2" cy="12" r="1.8" fill="currentColor" stroke="none" />
          <circle cx="15.6" cy="12" r="1.8" />
          <circle cx="20.6" cy="12" r="1.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'twosat':
      return (
        <svg {...common}>
          <circle cx="5.5" cy="12" r="2.2" />
          <circle cx="18.5" cy="12" r="2.2" fill="currentColor" stroke="none" />
          <path d="M7.7 9.4h7.6M13.4 7.3l2.2 2.1-2.2 2.1" />
          <path d="M16.3 14.6H8.7M10.6 12.5l-2.2 2.1 2.2 2.1" />
        </svg>
      );
    case 'hamiltonian':
      return (
        <svg {...common}>
          <path d="M6.5 6.5h11v11h-11z" />
          <circle cx="6.5" cy="6.5" r="1.9" fill="currentColor" stroke="none" />
          <circle cx="17.5" cy="6.5" r="1.9" />
          <circle cx="17.5" cy="17.5" r="1.9" />
          <circle cx="6.5" cy="17.5" r="1.9" />
          <path d="M8.6 4.6l1.7 1.8-2.3 1" strokeWidth={2.2} />
        </svg>
      );
    case 'mis':
      return (
        <svg {...common}>
          <path d="M12 6.2L7 11M12 6.2L17 11M7 13.2L4.6 18M7 13.2l2.4 4.8M17 13.2L19.4 18" />
          <circle cx="12" cy="4.5" r="1.9" fill="currentColor" stroke="none" />
          <circle cx="7" cy="12.2" r="1.9" />
          <circle cx="17" cy="12.2" r="1.9" />
          <circle cx="4.4" cy="19.4" r="1.7" fill="currentColor" stroke="none" />
          <circle cx="9.6" cy="19.4" r="1.7" fill="currentColor" stroke="none" />
          <circle cx="19.6" cy="19.4" r="1.7" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'dominatingset':
      return (
        <svg {...common}>
          <path d="M12 10.2V5.6M10.4 11L5.9 8.4M13.6 11l4.5-2.6M10.8 13.6L7.8 18M13.2 13.6l3 4.4" />
          <circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none" />
          <circle cx="12" cy="4" r="1.6" fill="currentColor" fillOpacity={0.4} stroke="none" />
          <circle cx="4.4" cy="7.6" r="1.6" fill="currentColor" fillOpacity={0.4} stroke="none" />
          <circle cx="19.6" cy="7.6" r="1.6" fill="currentColor" fillOpacity={0.4} stroke="none" />
          <circle cx="7.2" cy="19.2" r="1.6" fill="currentColor" fillOpacity={0.4} stroke="none" />
          <circle cx="16.8" cy="19.2" r="1.6" fill="currentColor" fillOpacity={0.4} stroke="none" />
        </svg>
      );
    // DP
    case 'dp':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
          <path d="M6.6 17.4h5.4V12h5.4" strokeWidth={2.5} />
        </svg>
      );
    case 'eggdrop':
      return (
        <svg {...common}>
          <path d="M12 3c-4 0-7 7-7 12a7 7 0 0 0 14 0c0-5-3-12-7-12z" />
          <path d="M5.5 13l3-1.5 2.5 2 2.5-2 3 1.5" />
          <path d="M3 21h18" />
        </svg>
      );
    case 'burstballoons':
      return (
        <svg {...common}>
          <circle cx="9" cy="9" r="5" />
          <path d="M9 14l-1 2.5h2L9 19" />
          <path d="M17 4l.8 2M20.5 6.5l-2 .8M20 11l-2.2-.5M16 13.5l.5-2.2" />
        </svg>
      );
    case 'wordbreak':
      return (
        <svg {...common}>
          <rect x="3" y="7" width="7" height="10" rx="1" />
          <rect x="14" y="7" width="7" height="10" rx="1" />
          <path d="M12 4v16" strokeDasharray="2.5 2" />
          <path d="M5.5 12h2M16.5 12h2" strokeWidth={2.5} />
        </svg>
      );
    case 'decodeways':
      return (
        <svg {...common}>
          <text x="5" y="11" fontSize="7" fontWeight="700" fill="currentColor" stroke="none">12</text>
          <path d="M5 15h8M10.5 12.5L13 15l-2.5 2.5" />
          <text x="15" y="21" fontSize="7" fontWeight="700" fill="currentColor" stroke="none">AB</text>
        </svg>
      );
    case 'regexmatch':
      return (
        <svg {...common}>
          <circle cx="6.5" cy="12" r="2" fill="currentColor" stroke="none" />
          <path d="M16.5 5v14M10.5 8.5l12 7M22.5 8.5l-12 7" />
        </svg>
      );
    case 'wildcardmatch':
      return (
        <svg {...common}>
          <text x="4" y="18" fontSize="14" fontWeight="700" fill="currentColor" stroke="none">?</text>
          <path d="M18 6v9M14.2 8.2l7.6 4.6M21.8 8.2l-7.6 4.6" />
        </svg>
      );
    case 'palpartition':
      return (
        <svg {...common}>
          <rect x="3" y="9" width="18" height="6" rx="1" />
          <path d="M9 9v6M15 9v6" />
          <path d="M12 4v3M12 17v3" strokeDasharray="2 2" />
        </svg>
      );
    case 'distinctsubseq':
      return (
        <svg {...common}>
          <path d="M3 12h18" strokeDasharray="1.5 2.5" />
          <circle cx="5" cy="12" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="19" cy="12" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="8.5" cy="12" r="1.5" />
          <circle cx="15.5" cy="12" r="1.5" />
        </svg>
      );
    // Strings
    case 'string':
      return (
        <svg {...common}>
          <path d="M4 7h16M4 12h16M4 17h10" />
          <rect x="13" y="15" width="7" height="4" rx="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'huffman':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2" />
          <circle cx="6" cy="17" r="2" />
          <circle cx="18" cy="17" r="2" />
          <path d="M10.8 6.8L7.2 15.2M13.2 6.8l3.6 8.4" />
          <text x="8" y="11" fontSize="6" fill="currentColor" stroke="none">0</text>
          <text x="15" y="11" fontSize="6" fill="currentColor" stroke="none">1</text>
        </svg>
      );
    case 'suffixarray':
      return (
        <svg {...common}>
          <path d="M4 6h16M4 11h12M4 16h14M4 21h9" />
        </svg>
      );
    case 'sam':
      return (
        <svg {...common}>
          <circle cx="8" cy="12" r="3.5" />
          <circle cx="18" cy="12" r="3.5" />
          <path d="M11.5 12h3" />
          <path d="M8 8.5a3.5 3.5 0 1 1-2 6.5" />
        </svg>
      );
    case 'samlcs':
      return (
        <svg {...common}>
          <path d="M4 7h16M4 17h16" />
          <rect x="9" y="5" width="6" height="4" rx="1" fill="currentColor" stroke="none" />
          <rect x="9" y="15" width="6" height="4" rx="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'eertree':
      return (
        <svg {...common}>
          <path d="M12 4v16" />
          <path d="M4 12h16" />
          <path d="M6 8l-2 4 2 4M18 8l2 4-2 4" />
        </svg>
      );
    case 'lcpkasai':
      return (
        <svg {...common}>
          <path d="M5 20v-4M10 20v-9M15 20V7M20 20v-12" />
          <path d="M4 16h16" strokeDasharray="2 2" />
        </svg>
      );
    case 'ahocorasick':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="6" cy="13" r="1.8" />
          <circle cx="18" cy="13" r="1.8" />
          <circle cx="12" cy="20" r="1.8" />
          <path d="M11 6.5L7 11.5M13 6.5l4 5M12 14.8V18" />
          <path d="M18 15c-1.5 2.5-4 3-6 2" strokeDasharray="2 2" />
        </svg>
      );
    case 'ahocorasick2':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="6" cy="13" r="1.8" />
          <circle cx="18" cy="13" r="1.8" />
          <path d="M11 6.5L7 11.5M13 6.5l4 5" />
          <path d="M6 15c-1 2.5 1 4 3 4M18 15c1 2.5-1 4-3 4" strokeDasharray="2 2" />
        </svg>
      );
    case 'manacher':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="2" />
          <path d="M12 12L5 5M12 12l7-7M12 12L5 19M12 12l7 7" />
        </svg>
      );
    case 'bwt':
      return (
        <svg {...common}>
          <path d="M12 4a8 8 0 1 1-7 4" />
          <path d="M4 4v5h5" />
          <path d="M9 12h6M9 16h6" />
        </svg>
      );
    case 'lz77':
      return (
        <svg {...common}>
          <rect x="4" y="7" width="10" height="6" rx="1" />
          <path d="M14 10h6M18 8l2 2-2 2" />
          <path d="M4 18h16" />
        </svg>
      );
    case 'bitap':
      return (
        <svg {...common}>
          <rect x="3" y="9" width="5" height="7" rx="1" />
          <rect x="10" y="9" width="5" height="7" rx="1" fill="currentColor" stroke="none" />
          <rect x="17" y="9" width="4" height="7" rx="1" />
          <path d="M5 5h14M5 5l2-2M5 5l2 2" />
        </svg>
      );
    case 'invertedindex':
      return (
        <svg {...common}>
          <path d="M4 6h8M4 12h8M4 18h8" />
          <path d="M14 6l4 2-4 2M14 12l4 2-4 2M14 18l4 2-4 2" />
        </svg>
      );
    case 'tfidf':
      return (
        <svg {...common}>
          <path d="M5 20v-6M10 20V8M15 20v-11M20 20V4" />
          <circle cx="15" cy="6" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'pagerank':
      return (
        <svg {...common}>
          <circle cx="7" cy="8" r="3.5" />
          <circle cx="17" cy="8" r="2" />
          <circle cx="12" cy="18" r="2.5" />
          <path d="M10.5 8h4M8.5 11l2 4.5M15.5 11l-2 4.5" />
        </svg>
      );
    case 'geohash':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M12 4v16M4 12h16" />
          <path d="M12 14s-3-2.5-3-5a3 3 0 0 1 6 0c0 2.5-3 5-3 5z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'backtracking':
      return (
        <svg {...common}>
          <path d="M5 19V8h9" />
          <path d="M14 8l-2-2M14 8l-2 2" />
          <path d="M14 8h5v6" strokeDasharray="2 2" />
        </svg>
      );
    case 'sudoku':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" strokeWidth={2.5} />
        </svg>
      );
    // Matrices
    case 'rotatematrix':
      return (
        <svg {...common}>
          <rect x="7" y="7" width="10" height="10" rx="1" />
          <path d="M20 12a8 8 0 1 1-2.3-5.6" />
          <path d="M20 3v4.5h-4.5" />
        </svg>
      );
    case 'spiralorder':
      return (
        <svg {...common}>
          <path d="M12 12h2a4 4 0 0 1 4 4 6 6 0 0 1-6 6 8 8 0 0 1-8-8 10 10 0 0 1 10-10" />
        </svg>
      );
    case 'matrixmult':
      return (
        <svg {...common}>
          <rect x="3" y="6" width="7" height="12" rx="1" />
          <rect x="14" y="6" width="7" height="12" rx="1" />
          <path d="M11.5 9.5l2 5M13.5 9.5l-2 5" />
        </svg>
      );
    case 'search2d':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="13" height="13" rx="1" />
          <path d="M7.2 4v13M11.5 4v13M3 8.3h13M3 12.7h13" />
          <circle cx="18" cy="18" r="3.5" />
          <path d="M20.5 20.5L23 23" />
        </svg>
      );
    case 'setzeroes':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
          <path d="M4 12h16" strokeWidth={3.5} />
          <path d="M12 4v16" strokeWidth={3.5} />
        </svg>
      );
    case 'wordsearch':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
          <path d="M6.6 6.6h5.4v5.4H17.4" strokeWidth={2.5} />
        </svg>
      );
    case 'transpose':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M4 4l16 16" />
          <path d="M17 5l3 3-3 3" />
        </svg>
      );
    case 'diagonaltraverse':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M6 18L18 6" strokeDasharray="3 2" />
          <path d="M6 14l4-4 4 4" />
        </svg>
      );
    case 'maximalsquare':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
          <rect x="9.3" y="9.3" width="5.4" height="5.4" strokeWidth={2.5} />
        </svg>
      );
    case 'islands':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
          <rect x="4" y="4" width="5.3" height="5.3" strokeWidth={2.5} />
          <rect x="14.7" y="14.7" width="5.3" height="5.3" strokeWidth={2.5} />
        </svg>
      );
    case 'floodfill':
      return (
        <svg {...common}>
          <path d="M5 10h11l-1.4 9H6.4L5 10z" />
          <path d="M5 10a5.5 5.5 0 0 1 11 0" />
          <path d="M19.5 13.5c.9 1.2 1.4 2.1 1.4 3a1.5 1.5 0 1 1-3 0c0-.9.5-1.8 1.6-3z" />
        </svg>
      );
    case 'matrix01':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <rect x="8" y="8" width="8" height="8" strokeDasharray="2.5 2" />
          <circle cx="12" cy="12" r="1.6" strokeWidth={2.5} />
        </svg>
      );
    case 'rotting':
      return (
        <svg {...common}>
          <circle cx="12" cy="13" r="7" />
          <path d="M12 6c0-1.8 1.2-2.8 3-3" />
          <circle cx="9.6" cy="11.6" r="1" />
          <circle cx="14.2" cy="15" r="1" />
        </svg>
      );
    case 'gameoflife':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
          <rect x="4" y="9.3" width="16" height="5.4" strokeWidth={2.5} />
        </svg>
      );
    case 'search2d2':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
          <path d="M17.3 6.7h-5.3v5.3h-5.3" strokeWidth={2.5} />
          <circle cx="6.7" cy="12" r="1.4" strokeWidth={2.5} />
        </svg>
      );
    case 'kthsmallest':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
          <path d="M4 14.7h5.3V9.3h5.3V4" strokeWidth={2.5} />
          <circle cx="6.7" cy="17.3" r="1.4" strokeWidth={2.5} />
        </svg>
      );
    case 'rowmedian':
      return (
        <svg {...common}>
          <path d="M4 7h16M4 12h16M4 17h16" />
          <circle cx="8" cy="7" r="1.4" />
          <circle cx="12" cy="12" r="2.2" strokeWidth={2.5} />
          <circle cx="16" cy="17" r="1.4" />
        </svg>
      );
    case 'matexp':
      return (
        <svg {...common}>
          <path d="M4 5v14M4 5h3M4 19h3" />
          <path d="M17 5v14M17 5h3M17 19h3" />
          <circle cx="8" cy="9" r="1.3" />
          <circle cx="13" cy="9" r="1.3" />
          <circle cx="8" cy="15" r="1.3" />
          <circle cx="13" cy="15" r="1.3" strokeWidth={2.5} />
        </svg>
      );
    case 'spiralgen':
      return (
        <svg {...common}>
          <path d="M5 5h14v14H5V9h10v6H9" strokeWidth={2} />
          <circle cx="9" cy="12" r="1.3" strokeWidth={2.5} />
        </svg>
      );
    case 'reshape':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="10" height="7" rx="1" />
          <path d="M9 4v7" />
          <path d="M9 15h8M14.5 12.5L17 15l-2.5 2.5" strokeWidth={2} />
          <rect x="7" y="18" width="13" height="2.5" rx="1" />
        </svg>
      );
    case 'toeplitz':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
          <path d="M4 4l16 16" strokeWidth={2.5} />
        </svg>
      );
    // Range Queries
    case 'segmenttree':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2" />
          <circle cx="6" cy="15" r="2" />
          <circle cx="18" cy="15" r="2" />
          <path d="M10.8 6.8L7.2 13.2M13.2 6.8l3.6 6.4M4 20h16" />
        </svg>
      );
    case 'lazyseg':
      return (
        <svg {...common}>
          <circle cx="10" cy="6" r="2.2" />
          <circle cx="5" cy="17" r="2.2" />
          <circle cx="15" cy="17" r="2.2" />
          <path d="M9 8l-2.8 7M11 8l2.8 7" />
          <circle cx="19.5" cy="5.5" r="3" />
          <path d="M19.5 3.8v1.7l1.2.9" />
        </svg>
      );
    case 'sqrtdecomp':
      return (
        <svg {...common}>
          <rect x="3" y="8" width="5" height="8" rx="1" />
          <rect x="10" y="8" width="5" height="8" rx="1" />
          <rect x="17" y="8" width="4" height="8" rx="1" />
          <path d="M3 5h18" />
        </svg>
      );
    case 'sqrtdecomp2':
      return (
        <svg {...common}>
          <rect x="3" y="9" width="5" height="7" rx="1" />
          <rect x="10" y="9" width="5" height="7" rx="1" />
          <rect x="17" y="9" width="4" height="7" rx="1" />
          <circle cx="5.5" cy="5.5" r="1.4" />
          <circle cx="12.5" cy="5.5" r="1.4" />
          <circle cx="19" cy="5.5" r="1.4" />
        </svg>
      );
    case 'mos':
      return (
        <svg {...common}>
          <rect x="6" y="8" width="12" height="8" rx="1" />
          <path d="M3 12h3M18 12h3M6 12h12" />
        </svg>
      );
    case 'sparsetable':
      return (
        <svg {...common}>
          <path d="M4 20V12h4v-4h4V4h8" />
        </svg>
      );
    case 'hld':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2" />
          <circle cx="6" cy="15" r="2" />
          <circle cx="18" cy="15" r="2" />
          <circle cx="12" cy="19" r="1.6" />
          <path d="M11 6.8L7.2 13.2M13.2 6.8l3.6 6.4" />
          <path d="M12 17v1" strokeWidth={3} />
        </svg>
      );
    case 'centroid':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="2.5" />
          <circle cx="12" cy="4" r="1.8" />
          <circle cx="5" cy="18" r="1.8" />
          <circle cx="19" cy="18" r="1.8" />
          <path d="M12 9.5V6M10.5 13.5L6.5 16.5M13.5 13.5l4 3" />
          <circle cx="12" cy="12" r="5.5" strokeDasharray="3 2" />
        </svg>
      );
    case 'persistentseg':
      return (
        <svg {...common}>
          <circle cx="9" cy="6" r="2" />
          <circle cx="5" cy="15" r="2" />
          <circle cx="13" cy="15" r="2" />
          <path d="M8 7.8L6 13.2M10 7.8l2 5.4" />
          <circle cx="17" cy="12" r="2" />
          <circle cx="20" cy="19" r="2" />
          <path d="M17.5 14l1.8 3.2" />
        </svg>
      );
    case 'pstkth':
      return (
        <svg {...common}>
          <circle cx="12" cy="6" r="2" />
          <circle cx="6" cy="16" r="2" />
          <circle cx="18" cy="16" r="2" />
          <path d="M10.8 7.8L7.2 14.2M13.2 7.8l3.6 6.4" />
          <text x="12" y="21" textAnchor="middle" fontSize="7" fontWeight="700" fill="currentColor" stroke="none">k</text>
        </svg>
      );
    case 'bit2d':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M12 4v16M4 12h16" />
          <circle cx="8" cy="8" r="1.5" />
          <circle cx="16" cy="16" r="1.5" />
        </svg>
      );
    case 'implicittreap':
      return (
        <svg {...common}>
          <path d="M4 19h16" />
          <path d="M7 19v-4M12 19v-4M17 19v-4" />
          <circle cx="12" cy="7" r="2.5" />
          <path d="M10 9l-2 3M14 9l2 3" />
        </svg>
      );
    case 'cartesiantree':
      return (
        <svg {...common}>
          <circle cx="12" cy="6" r="2" />
          <circle cx="5" cy="16" r="2" />
          <circle cx="19" cy="16" r="2" />
          <path d="M11 7.8L6.5 14.2M13 7.8l4.5 6.4" />
          <path d="M3 20h18" />
        </svg>
      );
    // Hashing & Caching
    case 'hash':
      return (
        <svg {...common}>
          <circle cx="7" cy="7" r="3" />
          <path d="M9.5 9.5L17 17" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case 'lru':
      return (
        <svg {...common}>
          <path d="M20 12a8 8 0 1 1-2.34-5.66" />
          <path d="M20 3v4h-4" />
          <path d="M12 8v4l2.5 1.5" />
        </svg>
      );
    case 'lfu':
      return (
        <svg {...common}>
          <path d="M5 20v-5M10 20V9M15 20v-8M20 20V5" />
        </svg>
      );
    // Spatial & Geometry
    case 'quadtree':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M12 4v16M4 12h16" />
          <rect x="13" y="13" width="6" height="6" rx="1" />
        </svg>
      );
    case 'kdtree':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="1" />
          <path d="M12 4v7M4 11h8" />
          <circle cx="8" cy="7.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="16" cy="15" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'rtree':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="1" />
          <rect x="7" y="7" width="10" height="10" rx="1" />
          <rect x="10" y="10" width="4" height="4" rx="1" />
        </svg>
      );
    case 'convexhull':
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="18" cy="7" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="8" cy="18" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="16" cy="17" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
          <path d="M6 6l12 1-2 10-8 1z" />
        </svg>
      );
    case 'closestpair':
      return (
        <svg {...common}>
          <circle cx="7" cy="12" r="2" fill="currentColor" stroke="none" />
          <circle cx="17" cy="12" r="2" fill="currentColor" stroke="none" />
          <path d="M9 12h6" strokeDasharray="2 2" />
          <circle cx="12" cy="5" r="1.2" />
          <circle cx="5" cy="19" r="1.2" />
          <circle cx="19" cy="19" r="1.2" />
        </svg>
      );
    case 'linesweep':
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="9" cy="14" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="17" cy="9" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="19" cy="18" r="1.4" fill="currentColor" stroke="none" />
          <path d="M12 3v18" strokeDasharray="3 2" />
          <path d="M12 3l-1.5 3M12 3l1.5 3" />
        </svg>
      );
    case 'voronoi':
      return (
        <svg {...common}>
          <path d="M12 3v8M4 19l8-8 8 8" />
          <circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="16" cy="8" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="12" cy="17" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    // Study
    case 'quiz':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 .9-1 1.7" />
          <circle cx="12" cy="16.8" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'focus':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'challenge':
      return (
        <svg {...common}>
          <path d="M13 3L5 13h5l-1 8 8-10h-5z" />
        </svg>
      );
    case 'exam':
      return (
        <svg {...common}>
          <rect x="6" y="4" width="12" height="17" rx="2" />
          <path d="M9 4.5V3h6v1.5" />
          <path d="M9 11l2 2 4-4" />
        </svg>
      );
    case 'review':
      return (
        <svg {...common}>
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'learningpath':
      return (
        <svg {...common}>
          <path d="M5 20c4-1 3-5 7-6s4-5 7-6" />
          <circle cx="5" cy="20" r="1.8" fill="currentColor" stroke="none" />
          <circle cx="12" cy="14" r="1.8" />
          <circle cx="19" cy="8" r="1.8" />
        </svg>
      );
    case 'analytics':
      return (
        <svg {...common}>
          <path d="M4 20h16" />
          <path d="M5 16l4-5 4 3 5-8" />
          <circle cx="18" cy="6" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'complexity':
      return (
        <svg {...common}>
          <path d="M4 20h16" />
          <path d="M6 18C10 17 11 9 18 5" />
          <circle cx="18" cy="5" r="1.3" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'systemdesign':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="7" height="6" rx="1" />
          <rect x="13" y="4" width="7" height="6" rx="1" />
          <rect x="8.5" y="14" width="7" height="6" rx="1" />
          <path d="M7.5 10v4h-2M16.5 10v4h2" />
        </svg>
      );
    case 'googlemaps':
      return (
        <svg {...common}>
          <path d="M12 20s-6-4.8-6-9.5a6 6 0 0 1 12 0C18 15.2 12 20 12 20z" />
          <circle cx="12" cy="10.5" r="2" />
          <path d="M4 20h16" />
        </svg>
      );
    case 'mapsscale':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5c-5 5-5 12 0 17M12 3.5c5 5 5 12 0 17" />
        </svg>
      );
    case 'lectures':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="12" rx="1" />
          <path d="M12 17v3M8 20h8" />
          <path d="M7 9h6M7 12.5h10" />
        </svg>
      );
    case 'flashcards':
      return (
        <svg {...common}>
          <rect x="8" y="3" width="13" height="14" rx="2" />
          <path d="M8 7H5a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3" />
        </svg>
      );
    case 'problems':
      return (
        <svg {...common}>
          <path d="M9 6h11M9 12h11M9 18h11" />
          <path d="M4 5.5l1.5 1.5L7.5 4.5M4 11.5l1.5 1.5 2-2.5M4 17.5l1.5 1.5 2-2.5" />
        </svg>
      );
    case 'notes':
      return (
        <svg {...common}>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M9 8h6M9 12h6M9 16h4" />
        </svg>
      );
    case 'lessons':
      return (
        <svg {...common}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13z" />
          <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
          <path d="M10 8l5 3-5 3V8z" />
        </svg>
      );
    case 'progress':
      return (
        <svg {...common}>
          <rect x="3" y="9" width="18" height="6" rx="3" />
          <path d="M5 12h9" strokeWidth={3} />
          <circle cx="17" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'cheatsheet':
      return (
        <svg {...common}>
          <path d="M7 3h7l4 4v14H7z" />
          <path d="M14 3v4h4" />
          <path d="M10 12h4M10 16h4" />
        </svg>
      );
    case 'interviewpacks':
      return (
        <svg {...common}>
          <rect x="3" y="8" width="18" height="12" rx="2" />
          <path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
        </svg>
      );
    case 'studydashboard':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="7" height="7" rx="1" />
          <rect x="14" y="4" width="7" height="7" rx="1" />
          <rect x="3" y="15" width="7" height="5" rx="1" />
          <rect x="14" y="15" width="7" height="5" rx="1" />
          <circle cx="17.5" cy="7.5" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      // Unknown key: never blank — fall back to the group icon
      // so a future module always renders something.
      return <GroupIcon id={groupOfModule(id)} />;
  }
}

// The topic menu (Phase 34 hamburger rework): the old
// single-row tab bar scrolled horizontally and was painful
// to use, so it is replaced by a hamburger button that opens
// a vertical panel. The panel lists the 12 groups; a group
// expands to its topics, and a topic click runs that module
// directly (onSelectModule = App's goToModule). A group click
// also selects the group, so the tile grid behind the panel
// shows that group's tiles for browsing. No horizontal
// scrolling anywhere; the panel scrolls vertically.
export function TopicTabs({
  groups,
  activeGroup,
  onSelectGroup,
  modules,
  onSelectModule,
  activeModule,
}) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(activeGroup);
  const wrapRef = useRef(null);
  const labelByKey = {};
  (modules || []).forEach((m) => {
    labelByKey[m.key] = m.label;
  });
  const active = groups.find((g) => g.id === activeGroup);

  // Close on outside click or Escape (the panel is the only
  // overlay in the header, so a plain document listener with
  // cleanup is enough).
  useEffect(() => {
    if (!open) return undefined;
    function onDocClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open ]);

  function pickGroup(groupId) {
    onSelectGroup(groupId);
    setExpanded((cur) => (cur === groupId ? null : groupId));
  }

  function pickTopic(key) {
    setOpen(false);
    onSelectModule(key);
  }

  return (
    <nav className="topic-menu" aria-label="Topic menu" ref={wrapRef}>
      <button
        type="button"
        className="topic-menu-button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => {
          setExpanded(activeGroup);
          setOpen((v) => !v);
        }}
      >
        <span className="topic-menu-burger" aria-hidden="true">
          ☰
        </span>
        Topics{active ? ` — ${active.label}` : ''}
      </button>
      {open && (
        <div className="topic-menu-panel">
          {groups.map((g) => (
            <div key={g.id} className="topic-menu-group">
              <button
                type="button"
                className={
                  activeGroup === g.id
                    ? 'topic-menu-group-head active'
                    : 'topic-menu-group-head'
                }
                aria-expanded={expanded === g.id}
                onClick={() => pickGroup(g.id)}
              >
                <GroupIcon id={g.id} />
                <span className="topic-menu-group-label">{g.label}</span>
                <span className="topic-menu-group-count">
                  {g.keys.length}
                </span>
                <span className="topic-menu-chevron" aria-hidden="true">
                  {expanded === g.id ? '▾' : '▸'}
                </span>
              </button>
              {expanded === g.id && (
                <div className="topic-menu-topics">
                  {g.keys.map((key) => (
                    <button
                      key={key}
                      type="button"
                      className={
                        activeModule === key
                          ? 'topic-menu-topic active'
                          : 'topic-menu-topic'
                      }
                      aria-current={activeModule === key ? 'true' : undefined}
                      onClick={() => pickTopic(key)}
                    >
                      {labelByKey[key] || key}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </nav>
  );
}

// The tile grid for the active group: one card per module with
// the group icon, the module title and a one-line descriptor.
// `modules` is already filtered (group + Favorites) by App.
export function TopicTiles({
  modules,
  activeGroup,
  activeModule,
  onSelectModule,
  favoritesOnly,
  favorites,
}) {
  const group = TOPIC_GROUPS.find((g) => g.id === activeGroup);
  // Favorites shows every favourited module at once (across
  // groups), so the heading and each tile's icon follow the
  // favourite's own group, not the active tab. (Integration
  // fix 2026-11-24: the old behaviour scoped Favorites to
  // the active tab and hid favourites in other groups.)
  const heading = favoritesOnly
    ? 'Favorites'
    : group
      ? group.label
      : 'Topics';
  if (modules.length === 0) {
    // Only reachable with Favorites on and nothing favourited
    // — every group has modules.
    return (
      <p className="note">
        No favorites yet — tap ★ on any visualizer.
      </p>
    );
  }
  return (
    <section aria-label={`${heading} modules`}>
      <h2 className="topic-group-heading">
        {heading}{' '}
        <span>
          ({modules.length} module{modules.length === 1 ? '' : 's'})
        </span>
      </h2>
      <div className="topic-tiles">
        {modules.map((m) => {
          const desc = descriptorFor(m.key);
          const tileGroup = favoritesOnly
            ? groupOfModule(m.key)
            : activeGroup;
          return (
            <button
              key={m.key}
              type="button"
              className={
                activeModule === m.key ? 'topic-tile active' : 'topic-tile'
              }
              data-group={tileGroup}
              aria-current={activeModule === m.key ? 'true' : undefined}
              onClick={() => onSelectModule(m.key)}
            >
              <span className="topic-tile-icon" aria-hidden="true">
                <TileIcon id={m.key} />
              </span>
              <h3>{m.label}</h3>
              <p title={complexityLineFor(m.key) || desc}>{desc}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
