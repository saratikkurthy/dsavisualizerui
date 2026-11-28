import { lazy, Suspense, useEffect, useRef, useState } from 'react';
// Algorithm visualizers are lazy-loaded (Phase 17, Track B): each
// one becomes its own chunk, fetched on first visit, so the initial
// chunk stays well under the 500 kB ceiling. The shell (learning
// path, analytics, complexity) stays eager; lectures joined the
// lazy set when the first pass still measured 377 kB (see below),
// and the five quiz-touching visualizers joined it in Phase 22 —
// quizData is statically imported by Quiz, Challenge, Exam, Review
// and Progress, so leaving ANY of them eager pulls the whole quiz
// bank into the initial chunk (the Phase 21 trap: 349.17 kB with
// only ~0.83 kB of headroom, and Phase 22 adds 20 more questions).
const SortingVisualizer = lazy(() => import('./components/SortingVisualizer.jsx'));
const StackVisualizer = lazy(() => import('./components/StackVisualizer.jsx'));
const QueueVisualizer = lazy(() => import('./components/QueueVisualizer.jsx'));
const LinkedListVisualizer = lazy(() => import('./components/LinkedListVisualizer.jsx'));
const BstVisualizer = lazy(() => import('./components/BstVisualizer.jsx'));
const BTreeVisualizer = lazy(() => import('./components/BTreeVisualizer.jsx'));
const HeapVisualizer = lazy(() => import('./components/HeapVisualizer.jsx'));
const SegmentTreeVisualizer = lazy(() => import('./components/SegmentTreeVisualizer.jsx'));
const HashTableVisualizer = lazy(() => import('./components/HashTableVisualizer.jsx'));
const LruCacheVisualizer = lazy(() => import('./components/LruCacheVisualizer.jsx'));
const LfuCacheVisualizer = lazy(() => import('./components/LfuCacheVisualizer.jsx'));
const GraphVisualizer = lazy(() => import('./components/GraphVisualizer.jsx'));
const SccVisualizer = lazy(() => import('./components/SccVisualizer.jsx'));
const MaxFlowVisualizer = lazy(() => import('./components/MaxFlowVisualizer.jsx'));
const AhoCorasickVisualizer = lazy(() => import('./components/AhoCorasickVisualizer.jsx'));
const BridgesVisualizer = lazy(() => import('./components/BridgesVisualizer.jsx'));
const BidirectionalDijkstraVisualizer = lazy(() => import('./components/BidirectionalDijkstraVisualizer.jsx'));
const ContractionHierarchiesVisualizer = lazy(() => import('./components/ContractionHierarchiesVisualizer.jsx'));
const ManacherVisualizer = lazy(() => import('./components/ManacherVisualizer.jsx'));
const GeohashVisualizer = lazy(() => import('./components/GeohashVisualizer.jsx'));
// Phase 23: the six new Maps algorithms — spatial indexes
// (Quadtree, K-d Tree, R-Tree) and routing part 2 (Yen's
// K-shortest paths, traffic-aware Dijkstra, TSP). Lazy like
// the others, so they never join the initial chunk.
const QuadtreeVisualizer = lazy(() => import('./components/QuadtreeVisualizer.jsx'));
const KdTreeVisualizer = lazy(() => import('./components/KdTreeVisualizer.jsx'));
const RTreeVisualizer = lazy(() => import('./components/RTreeVisualizer.jsx'));
const YenVisualizer = lazy(() => import('./components/YenVisualizer.jsx'));
const TrafficVisualizer = lazy(() => import('./components/TrafficVisualizer.jsx'));
const TspVisualizer = lazy(() => import('./components/TspVisualizer.jsx'));
// Phase 24: computational geometry (Convex Hull, Closest Pair,
// Line Sweep, Voronoi), search & ranking (Inverted Index,
// TF-IDF, PageRank) and the printable cheat-sheet page. Lazy
// like the others, so they never join the initial chunk.
const ConvexHullVisualizer = lazy(() => import('./components/ConvexHullVisualizer.jsx'));
const ClosestPairVisualizer = lazy(() => import('./components/ClosestPairVisualizer.jsx'));
const LineSweepVisualizer = lazy(() => import('./components/LineSweepVisualizer.jsx'));
const VoronoiVisualizer = lazy(() => import('./components/VoronoiVisualizer.jsx'));
const InvertedIndexVisualizer = lazy(() => import('./components/InvertedIndexVisualizer.jsx'));
const TfidfVisualizer = lazy(() => import('./components/TfidfVisualizer.jsx'));
const PageRankVisualizer = lazy(() => import('./components/PageRankVisualizer.jsx'));
const CheatSheetVisualizer = lazy(() => import('./components/CheatSheetVisualizer.jsx'));
// Phase 25: advanced trees (HLD, centroid decomposition,
// persistent segment tree), matching & flow (Hopcroft-Karp,
// min-cost max-flow, Hungarian) and the interview-packs page.
// Lazy like the others, so they never join the initial chunk.
const HLDVisualizer = lazy(() => import('./components/HLDVisualizer.jsx'));
const CentroidVisualizer = lazy(() => import('./components/CentroidVisualizer.jsx'));
const PersistentSegVisualizer = lazy(() => import('./components/PersistentSegVisualizer.jsx'));
const HopcroftKarpVisualizer = lazy(() => import('./components/HopcroftKarpVisualizer.jsx'));
const MinCostFlowVisualizer = lazy(() => import('./components/MinCostFlowVisualizer.jsx'));
const HungarianVisualizer = lazy(() => import('./components/HungarianVisualizer.jsx'));
const InterviewPacksVisualizer = lazy(() => import('./components/InterviewPacksVisualizer.jsx'));
// Phase 26: string algorithms v2 (suffix automaton, palindromic
// tree, suffix array + LCP), range queries v2 (sqrt
// decomposition, Mo's algorithm, sparse table RMQ) and the study
// dashboard. Lazy like the others, so they never join the
// initial chunk.
const SAMVisualizer = lazy(() => import('./components/SAMVisualizer.jsx'));
const EertreeVisualizer = lazy(() => import('./components/EertreeVisualizer.jsx'));
const LcpKasaiVisualizer = lazy(() => import('./components/LcpKasaiVisualizer.jsx'));
const SqrtDecompVisualizer = lazy(() => import('./components/SqrtDecompVisualizer.jsx'));
const MosVisualizer = lazy(() => import('./components/MosVisualizer.jsx'));
const SparseTableVisualizer = lazy(() => import('./components/SparseTableVisualizer.jsx'));
const StudyDashboardVisualizer = lazy(() => import('./components/StudyDashboardVisualizer.jsx'));
// Phase 27: string matching v3 (Aho-Corasick v2, suffix trie,
// SAM longest common substring) and range queries v3 (lazy
// segment tree, persistent k-th smallest, sqrt decomposition
// v2). Lazy like the others, so they never join the initial
// chunk.
const AhoCorasick2Visualizer = lazy(() => import('./components/AhoCorasick2Visualizer.jsx'));
const SuffixTrieVisualizer = lazy(() => import('./components/SuffixTrieVisualizer.jsx'));
const SamLcsVisualizer = lazy(() => import('./components/SamLcsVisualizer.jsx'));
const LazySegVisualizer = lazy(() => import('./components/LazySegVisualizer.jsx'));
const PstKthVisualizer = lazy(() => import('./components/PstKthVisualizer.jsx'));
const SqrtDecomp2Visualizer = lazy(() => import('./components/SqrtDecomp2Visualizer.jsx'));
// Phase 28: string algorithms v4 (BWT, LZ77, Bitap), range
// queries v4 (2D Fenwick Tree, implicit treap, Cartesian tree)
// and matrices (rotate, spiral order, matrix multiplication).
// Lazy like the others, so they never join the initial chunk.
const BwtVisualizer = lazy(() => import('./components/BwtVisualizer.jsx'));
const Lz77Visualizer = lazy(() => import('./components/Lz77Visualizer.jsx'));
const BitapVisualizer = lazy(() => import('./components/BitapVisualizer.jsx'));
const Bit2dVisualizer = lazy(() => import('./components/Bit2dVisualizer.jsx'));
const ImplicitTreapVisualizer = lazy(() => import('./components/ImplicitTreapVisualizer.jsx'));
const CartesianTreeVisualizer = lazy(() => import('./components/CartesianTreeVisualizer.jsx'));
const RotateMatrixVisualizer = lazy(() => import('./components/RotateMatrixVisualizer.jsx'));
const SpiralOrderVisualizer = lazy(() => import('./components/SpiralOrderVisualizer.jsx'));
const MatrixMultVisualizer = lazy(() => import('./components/MatrixMultVisualizer.jsx'));
// Phase 29: MST + graph classics (Prim's, Kruskal's, Boruvka's)
// and matrices v2 (Search 2D, Set Zeroes, Word Search). Lazy
// like the others, so they never join the initial chunk.
const PrimVisualizer = lazy(() => import('./components/PrimVisualizer.jsx'));
const KruskalVisualizer = lazy(() => import('./components/KruskalVisualizer.jsx'));
const BoruvkaVisualizer = lazy(() => import('./components/BoruvkaVisualizer.jsx'));
const Search2dVisualizer = lazy(() => import('./components/Search2dVisualizer.jsx'));
const SetZeroesVisualizer = lazy(() => import('./components/SetZeroesVisualizer.jsx'));
const WordSearchVisualizer = lazy(() => import('./components/WordSearchVisualizer.jsx'));
// Phase 31: Graphs v3 (Dinic's, Johnson's, Stoer-Wagner) and
// matrices v3 (Transpose, Diagonal Traverse, Maximal Square).
// Lazy like the others, so they never join the initial chunk.
const DinicVisualizer = lazy(() => import('./components/DinicVisualizer.jsx'));
const JohnsonVisualizer = lazy(() => import('./components/JohnsonVisualizer.jsx'));
const StoerWagnerVisualizer = lazy(() => import('./components/StoerWagnerVisualizer.jsx'));
// Phase 32: Graphs v4 (Push-Relabel, Edmonds' arborescence,
// Gomory-Hu, Eulerian path). Lazy like the others, so they
// never join the initial chunk.
const PushRelabelVisualizer = lazy(() => import('./components/PushRelabelVisualizer.jsx'));
const ArborescenceVisualizer = lazy(() => import('./components/ArborescenceVisualizer.jsx'));
const GomoryHuVisualizer = lazy(() => import('./components/GomoryHuVisualizer.jsx'));
const EulerianVisualizer = lazy(() => import('./components/EulerianVisualizer.jsx'));
// Phase 33: Graphs v5 (Edmonds' blossom, maximum clique,
// Welsh-Powell coloring, vertex cover). Lazy like the
// others, so they never join the initial chunk.
const BlossomVisualizer = lazy(() => import('./components/BlossomVisualizer.jsx'));
const MaxCliqueVisualizer = lazy(() => import('./components/MaxCliqueVisualizer.jsx'));
const GraphColoringVisualizer = lazy(() => import('./components/GraphColoringVisualizer.jsx'));
const VertexCoverVisualizer = lazy(() => import('./components/VertexCoverVisualizer.jsx'));
const TransposeVisualizer = lazy(() => import('./components/TransposeVisualizer.jsx'));
const DiagonalTraverseVisualizer = lazy(() => import('./components/DiagonalTraverseVisualizer.jsx'));
const MaximalSquareVisualizer = lazy(() => import('./components/MaximalSquareVisualizer.jsx'));
const IslandsVisualizer = lazy(() => import('./components/IslandsVisualizer.jsx'));
const FloodFillVisualizer = lazy(() => import('./components/FloodFillVisualizer.jsx'));
const Matrix01Visualizer = lazy(() => import('./components/Matrix01Visualizer.jsx'));
const RottingVisualizer = lazy(() => import('./components/RottingVisualizer.jsx'));
// Phase 33: Matrices v5 (Game of Life, Search a 2D Matrix II,
// Kth Smallest, Row-Wise Median). Lazy like the others.
const GameOfLifeVisualizer = lazy(() => import('./components/GameOfLifeVisualizer.jsx'));
const Search2d2Visualizer = lazy(() => import('./components/Search2d2Visualizer.jsx'));
const KthSmallestVisualizer = lazy(() => import('./components/KthSmallestVisualizer.jsx'));
const RowMedianVisualizer = lazy(() => import('./components/RowMedianVisualizer.jsx'));
// Phase 32: Tree Queries (LCA, Tree Diameter, Path Sum,
// Subtree Queries). Lazy like the others.
const LcaVisualizer = lazy(() => import('./components/LcaVisualizer.jsx'));
const DiameterVisualizer = lazy(() => import('./components/DiameterVisualizer.jsx'));
const PathSumVisualizer = lazy(() => import('./components/PathSumVisualizer.jsx'));
const SubtreeQueriesVisualizer = lazy(() => import('./components/SubtreeQueriesVisualizer.jsx'));
const PathfindingVisualizer = lazy(() => import('./components/PathfindingVisualizer.jsx'));
const AvlVisualizer = lazy(() => import('./components/AvlVisualizer.jsx'));
const RedBlackVisualizer = lazy(() => import('./components/RedBlackVisualizer.jsx'));
const TrieVisualizer = lazy(() => import('./components/TrieVisualizer.jsx'));
const StringMatchingVisualizer = lazy(() => import('./components/StringMatchingVisualizer.jsx'));
const HuffmanVisualizer = lazy(() => import('./components/HuffmanVisualizer.jsx'));
const SuffixArrayVisualizer = lazy(() => import('./components/SuffixArrayVisualizer.jsx'));
const DPVisualizer = lazy(() => import('./components/DPVisualizer.jsx'));
// Phase 33: DP v2 (Egg Drop, Burst Balloons, Word Break,
// Decode Ways). Lazy like the others.
const EggDropVisualizer = lazy(() => import('./components/EggDropVisualizer.jsx'));
const BurstBalloonsVisualizer = lazy(() => import('./components/BurstBalloonsVisualizer.jsx'));
const WordBreakVisualizer = lazy(() => import('./components/WordBreakVisualizer.jsx'));
const DecodeWaysVisualizer = lazy(() => import('./components/DecodeWaysVisualizer.jsx'));
const BacktrackingVisualizer = lazy(() => import('./components/BacktrackingVisualizer.jsx'));
const SudokuVisualizer = lazy(() => import('./components/SudokuVisualizer.jsx'));
const ArrayVisualizer = lazy(() => import('./components/ArrayVisualizer.jsx'));
const SkipListVisualizer = lazy(() => import('./components/SkipListVisualizer.jsx'));
const FocusQuizVisualizer = lazy(() => import('./components/FocusQuizVisualizer.jsx'));
const NotesVisualizer = lazy(() => import('./components/NotesVisualizer.jsx'));
const ProblemsVisualizer = lazy(() => import('./components/ProblemsVisualizer.jsx'));
const FlashcardsVisualizer = lazy(() => import('./components/FlashcardsVisualizer.jsx'));
// 377.3 kB after the first pass — still above the 350 kB target —
// so Lectures is lazy too (its LECTURE_DATA is ~99 kB of source).
// It is only rendered when the lectures tab is open.
const LectureVisualizer = lazy(() => import('./components/LectureVisualizer.jsx'));
// Phase 22: the five quiz-touching visualizers are lazy too —
// each statically imports QUIZ_DATA, so any one of them left
// eager pulls the whole quiz bank into the initial chunk (see the
// comment at the top of this file). They all render through the
// same <Suspense> as the algorithm visualizers, below.
const QuizVisualizer = lazy(() => import('./components/QuizVisualizer.jsx'));
const ChallengeVisualizer = lazy(() => import('./components/ChallengeVisualizer.jsx'));
const ExamVisualizer = lazy(() => import('./components/ExamVisualizer.jsx'));
const ReviewVisualizer = lazy(() => import('./components/ReviewVisualizer.jsx'));
const ProgressVisualizer = lazy(() => import('./components/ProgressVisualizer.jsx'));
import LearningPathVisualizer from './components/LearningPathVisualizer.jsx';
import AnalyticsVisualizer from './components/AnalyticsVisualizer.jsx';
import ComplexityVisualizer from './components/ComplexityVisualizer.jsx';
// Phase 28, Track C: one shared error boundary around every
// visualizer route. It never clears storage — progress lives in
// localStorage and must survive a render crash.
import VisualizerErrorBoundary from './components/VisualizerErrorBoundary.jsx';
// Grouped nav (Phase 30): 12 tabs + tile grid instead of the flat
// 97-button row — see components/TopicNav.jsx for the table.
import {
  TOPIC_GROUPS,
  TopicTabs,
  TopicTiles,
  groupOfModule,
} from './components/TopicNav.jsx';
import { getLastModule, setLastModule } from './lib/progress.js';
import { parseShareParams, decodeSharedProgress } from './lib/shareLink.js';

const MODULES = [
  { key: 'sorting', label: 'Sorting', Component: SortingVisualizer },
  { key: 'stack', label: 'Stack', Component: StackVisualizer },
  { key: 'queue', label: 'Queue', Component: QueueVisualizer },
  { key: 'list', label: 'Linked List', Component: LinkedListVisualizer },
  { key: 'skiplist', label: 'Skip List', Component: SkipListVisualizer },
  { key: 'bst', label: 'BST', Component: BstVisualizer },
  { key: 'btree', label: 'B-Tree', Component: BTreeVisualizer },
  { key: 'heap', label: 'Heap', Component: HeapVisualizer },
  { key: 'segmenttree', label: 'Segment Tree', Component: SegmentTreeVisualizer },
  { key: 'lazyseg', label: 'Lazy Segment Tree', Component: LazySegVisualizer },
  { key: 'sqrtdecomp', label: 'Sqrt Decomposition', Component: SqrtDecompVisualizer },
  { key: 'sqrtdecomp2', label: 'Sqrt Decomposition v2', Component: SqrtDecomp2Visualizer },
  { key: 'mos', label: "Mo's Algorithm", Component: MosVisualizer },
  { key: 'sparsetable', label: 'Sparse Table', Component: SparseTableVisualizer },
  { key: 'hld', label: 'Heavy-Light Decomposition', Component: HLDVisualizer },
  { key: 'centroid', label: 'Centroid Decomposition', Component: CentroidVisualizer },
  { key: 'persistentseg', label: 'Persistent Segment Tree', Component: PersistentSegVisualizer },
  { key: 'pstkth', label: 'Persistent K-th Smallest', Component: PstKthVisualizer },
  { key: 'bit2d', label: '2D Fenwick Tree', Component: Bit2dVisualizer },
  { key: 'implicittreap', label: 'Implicit Treap', Component: ImplicitTreapVisualizer },
  { key: 'cartesiantree', label: 'Cartesian Tree', Component: CartesianTreeVisualizer },
  { key: 'hash', label: 'Hash Table', Component: HashTableVisualizer },
  { key: 'lru', label: 'LRU Cache', Component: LruCacheVisualizer },
  { key: 'lfu', label: 'LFU Cache', Component: LfuCacheVisualizer },
  { key: 'graph', label: 'Graph', Component: GraphVisualizer },
  { key: 'prim', label: "Prim's MST", Component: PrimVisualizer },
  { key: 'kruskal', label: "Kruskal's MST", Component: KruskalVisualizer },
  { key: 'boruvka', label: "Boruvka's MST", Component: BoruvkaVisualizer },
  { key: 'bidijkstra', label: 'Bidirectional Dijkstra', Component: BidirectionalDijkstraVisualizer },
  { key: 'ch', label: 'Contraction Hierarchies', Component: ContractionHierarchiesVisualizer },
  { key: 'yen', label: "Yen's K-Shortest Paths", Component: YenVisualizer },
  { key: 'traffic', label: 'Traffic-Aware Dijkstra', Component: TrafficVisualizer },
  { key: 'tsp', label: 'TSP', Component: TspVisualizer },
  { key: 'scc', label: 'SCC', Component: SccVisualizer },
  { key: 'bridges', label: 'Bridges', Component: BridgesVisualizer },
  { key: 'maxflow', label: 'Max Flow', Component: MaxFlowVisualizer },
  { key: 'hopcroftkarp', label: 'Hopcroft-Karp', Component: HopcroftKarpVisualizer },
  { key: 'mincostflow', label: 'Min-Cost Max-Flow', Component: MinCostFlowVisualizer },
  { key: 'hungarian', label: 'Hungarian Algorithm', Component: HungarianVisualizer },
  { key: 'dinic', label: "Dinic's Max Flow", Component: DinicVisualizer },
  { key: 'johnson', label: "Johnson's Algorithm", Component: JohnsonVisualizer },
  { key: 'stoerwagner', label: 'Stoer-Wagner Min Cut', Component: StoerWagnerVisualizer },
  { key: 'pushrelabel', label: 'Push-Relabel Max Flow', Component: PushRelabelVisualizer },
  { key: 'arborescence', label: "Edmonds' Arborescence", Component: ArborescenceVisualizer },
  { key: 'gomoryhu', label: 'Gomory-Hu Tree', Component: GomoryHuVisualizer },
  { key: 'eulerian', label: 'Eulerian Path', Component: EulerianVisualizer },
  { key: 'blossom', label: "Edmonds' Blossom Matching", Component: BlossomVisualizer },
  { key: 'maxclique', label: 'Maximum Clique', Component: MaxCliqueVisualizer },
  { key: 'graphcoloring', label: 'Graph Coloring (Welsh-Powell)', Component: GraphColoringVisualizer },
  { key: 'vertexcover', label: 'Minimum Vertex Cover', Component: VertexCoverVisualizer },
  { key: 'pathfinding', label: 'Pathfinding', Component: PathfindingVisualizer },
  { key: 'avl', label: 'AVL', Component: AvlVisualizer },
  { key: 'rbt', label: 'Red-Black', Component: RedBlackVisualizer },
  { key: 'trie', label: 'Trie', Component: TrieVisualizer },
  { key: 'suffixtrie', label: 'Suffix Trie', Component: SuffixTrieVisualizer },
  { key: 'lca', label: 'Lowest Common Ancestor', Component: LcaVisualizer },
  { key: 'diameter', label: 'Tree Diameter', Component: DiameterVisualizer },
  { key: 'pathsum', label: 'Path Sum', Component: PathSumVisualizer },
  { key: 'subtreequeries', label: 'Subtree Queries', Component: SubtreeQueriesVisualizer },
  { key: 'string', label: 'String Matching', Component: StringMatchingVisualizer },
  { key: 'huffman', label: 'Huffman Coding', Component: HuffmanVisualizer },
  { key: 'suffixarray', label: 'Suffix Array', Component: SuffixArrayVisualizer },
  { key: 'sam', label: 'Suffix Automaton', Component: SAMVisualizer },
  { key: 'samlcs', label: 'Longest Common Substring', Component: SamLcsVisualizer },
  { key: 'eertree', label: 'Palindromic Tree', Component: EertreeVisualizer },
  { key: 'lcpkasai', label: 'Suffix Array & LCP', Component: LcpKasaiVisualizer },
  { key: 'ahocorasick', label: 'Aho-Corasick', Component: AhoCorasickVisualizer },
  { key: 'ahocorasick2', label: 'Aho-Corasick v2', Component: AhoCorasick2Visualizer },
  { key: 'manacher', label: "Manacher's Algorithm", Component: ManacherVisualizer },
  { key: 'bwt', label: 'Burrows-Wheeler Transform', Component: BwtVisualizer },
  { key: 'lz77', label: 'LZ77 Compression', Component: Lz77Visualizer },
  { key: 'bitap', label: 'Bitap (Shift-Or)', Component: BitapVisualizer },
  { key: 'invertedindex', label: 'Inverted Index', Component: InvertedIndexVisualizer },
  { key: 'tfidf', label: 'TF-IDF', Component: TfidfVisualizer },
  { key: 'pagerank', label: 'PageRank', Component: PageRankVisualizer },
  { key: 'geohash', label: 'Geohash', Component: GeohashVisualizer },
  { key: 'quadtree', label: 'Quadtree', Component: QuadtreeVisualizer },
  { key: 'kdtree', label: 'K-d Tree', Component: KdTreeVisualizer },
  { key: 'rtree', label: 'R-Tree', Component: RTreeVisualizer },
  { key: 'convexhull', label: 'Convex Hull', Component: ConvexHullVisualizer },
  { key: 'closestpair', label: 'Closest Pair', Component: ClosestPairVisualizer },
  { key: 'linesweep', label: 'Line Sweep', Component: LineSweepVisualizer },
  { key: 'voronoi', label: 'Voronoi Diagram', Component: VoronoiVisualizer },
  { key: 'dp', label: 'DP', Component: DPVisualizer },
  { key: 'eggdrop', label: 'Egg Drop', Component: EggDropVisualizer },
  { key: 'burstballoons', label: 'Burst Balloons', Component: BurstBalloonsVisualizer },
  { key: 'wordbreak', label: 'Word Break', Component: WordBreakVisualizer },
  { key: 'decodeways', label: 'Decode Ways', Component: DecodeWaysVisualizer },
  { key: 'rotatematrix', label: 'Rotate Matrix', Component: RotateMatrixVisualizer },
  { key: 'spiralorder', label: 'Spiral Order', Component: SpiralOrderVisualizer },
  { key: 'matrixmult', label: 'Matrix Multiplication', Component: MatrixMultVisualizer },
  { key: 'search2d', label: 'Search a 2D Matrix', Component: Search2dVisualizer },
  { key: 'setzeroes', label: 'Set Matrix Zeroes', Component: SetZeroesVisualizer },
  { key: 'wordsearch', label: 'Word Search', Component: WordSearchVisualizer },
  { key: 'transpose', label: 'Transpose Matrix', Component: TransposeVisualizer },
  { key: 'diagonaltraverse', label: 'Diagonal Traverse', Component: DiagonalTraverseVisualizer },
  { key: 'maximalsquare', label: 'Maximal Square', Component: MaximalSquareVisualizer },
  { key: 'islands', label: 'Number of Islands', Component: IslandsVisualizer },
  { key: 'floodfill', label: 'Flood Fill', Component: FloodFillVisualizer },
  { key: 'matrix01', label: '01 Matrix', Component: Matrix01Visualizer },
  { key: 'rotting', label: 'Rotting Oranges', Component: RottingVisualizer },
  { key: 'gameoflife', label: 'Game of Life', Component: GameOfLifeVisualizer },
  { key: 'search2d2', label: 'Search a 2D Matrix II', Component: Search2d2Visualizer },
  { key: 'kthsmallest', label: 'Kth Smallest in a Sorted Matrix', Component: KthSmallestVisualizer },
  { key: 'rowmedian', label: 'Median in a Row-Wise Sorted Matrix', Component: RowMedianVisualizer },
  { key: 'backtracking', label: 'Backtracking', Component: BacktrackingVisualizer },
  { key: 'sudoku', label: 'Sudoku Solver', Component: SudokuVisualizer },
  { key: 'search', label: 'Search', Component: ArrayVisualizer },
  { key: 'quiz', label: 'Quiz', Component: QuizVisualizer },
  { key: 'focus', label: 'Focus Quiz', Component: FocusQuizVisualizer },
  { key: 'challenge', label: 'Challenge', Component: ChallengeVisualizer },
  { key: 'exam', label: 'Exam', Component: ExamVisualizer },
  { key: 'review', label: 'Review', Component: ReviewVisualizer },
  { key: 'learningpath', label: 'Learning Path', Component: LearningPathVisualizer },
  { key: 'analytics', label: 'Analytics', Component: AnalyticsVisualizer },
  { key: 'complexity', label: 'Complexity', Component: ComplexityVisualizer },
  { key: 'systemdesign', label: 'System Design', Component: LectureVisualizer },
  { key: 'googlemaps', label: 'Google Maps', Component: LectureVisualizer },
  { key: 'mapsscale', label: 'Google Maps at Scale', Component: LectureVisualizer },
  { key: 'lectures', label: 'Lectures', Component: LectureVisualizer },
  { key: 'flashcards', label: 'Flashcards', Component: FlashcardsVisualizer },
  { key: 'problems', label: 'Interview Problems', Component: ProblemsVisualizer },
  { key: 'notes', label: 'Notes', Component: NotesVisualizer },
  { key: 'progress', label: 'My Progress', Component: ProgressVisualizer },
  { key: 'cheatsheet', label: 'Cheat Sheet', Component: CheatSheetVisualizer },
  { key: 'interviewpacks', label: 'Interview Packs', Component: InterviewPacksVisualizer },
  { key: 'studydashboard', label: 'Study Dashboard', Component: StudyDashboardVisualizer },
];

// Modules that take a comma-separated input (and therefore accept
// initialInput). Quiz and Lectures take none.
const INPUT_MODULES = new Set([
  'sorting',
  'stack',
  'queue',
  'list',
  'skiplist',
  'bst',
  'btree',
  'heap',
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
  'hash',
  'lru',
  'lfu',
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
  'pathfinding',
  'avl',
  'rbt',
  'trie',
  'suffixtrie',
  'lca',
  'diameter',
  'pathsum',
  'subtreequeries',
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
  'quadtree',
  'kdtree',
  'rtree',
  'convexhull',
  'closestpair',
  'linesweep',
  'voronoi',
  'dp',
  'eggdrop',
  'burstballoons',
  'wordbreak',
  'decodeways',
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
  'backtracking',
  'sudoku',
  'search',
]);

// Pure helpers (exported for headless testing) for the global
// keyboard shortcuts and share-link inputs (Phase 19).
// isShortcutTypingTarget is true when focus is in an element the
// user types or activates in — a shortcut must never fire there
// (Space on a button clicks it; 'r' in an input types it).
// shortcutActionForEvent maps a keydown to an action ('toggle' |
// 'stepForward' | 'stepBack' | 'reset') or null; modified keys
// (Ctrl/Cmd/Alt) never map, so Ctrl+R still reloads the page.
// getInitialShareTarget is the module + input a share link
// (?module=<key>&input=<text>) opens on first load, or null — a
// module-only link returns null and the normal last-module /
// default logic decides instead.
export function isShortcutTypingTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  if (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    tag === 'BUTTON' ||
    tag === 'A'
  ) {
    return true;
  }
  return !!target.isContentEditable;
}

export function shortcutActionForEvent(e) {
  if (!e || e.metaKey || e.ctrlKey || e.altKey) return null;
  if (e.code === 'Space') return 'toggle';
  if (e.code === 'ArrowRight') return 'stepForward';
  if (e.code === 'ArrowLeft') return 'stepBack';
  if (e.code === 'KeyR') return 'reset';
  return null;
}

export function getInitialShareTarget() {
  const params = parseShareParams();
  const sharedModule = params.module;
  if (!sharedModule || !MODULES.some((m) => m.key === sharedModule)) {
    return null;
  }
  if (!INPUT_MODULES.has(sharedModule)) return null;
  const sharedInput = params.input;
  if (typeof sharedInput !== 'string' || sharedInput.length === 0) {
    return null;
  }
  return { module: sharedModule, input: sharedInput };
}

export default function App() {
  // Theme (Phase 11, auto-detect Phase 13, 4-theme cycle Phase 15):
  // stored in localStorage ('dsa-theme') when the user picks one;
  // otherwise the OS preference (prefers-color-scheme) decides the
  // first load, and OS changes are followed until the user picks a
  // theme. Applied via a data-theme attribute on the root element.
  // The stored choice is written ONLY by the toggle — an OS-derived
  // theme is never persisted, so it keeps following the OS.
  // Cycle: dark → light → solarized → highcontrast → dark.
  const THEMES = ['dark', 'light', 'solarized', 'highcontrast'];
  const THEME_LABELS = {
    dark: 'Dark',
    light: 'Light',
    solarized: 'Solarized',
    highcontrast: 'High contrast',
  };
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('dsa-theme');
      if (THEMES.includes(saved)) return saved;
    } catch {
      // Storage unavailable — fall through to the OS preference.
    }
    try {
      if (
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: light)').matches
      ) {
        return 'light';
      }
    } catch {
      // matchMedia unavailable — fall through to dark.
    }
    return 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Follow OS theme changes, but only while the user has no stored
  // preference — once they pick a theme with the toggle, the OS
  // stops overriding it.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    function onChange(e) {
      try {
        const saved = localStorage.getItem('dsa-theme');
        // Any stored theme (all four) means the user has picked —
        // only an absent value keeps following the OS.
        if (THEMES.includes(saved)) return;
      } catch {
        // Storage unavailable — follow the OS.
      }
      setTheme(e.matches ? 'light' : 'dark');
    }
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  function toggleTheme() {
    const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    setTheme(next);
    try {
      localStorage.setItem('dsa-theme', next);
    } catch {
      // Storage unavailable — the theme just does not persist.
    }
  }

  // The theme the toggle switches TO (the button shows the target,
  // Phase 11 convention) and its label.
  const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  const nextThemeLabel = THEME_LABELS[nextTheme];

  // Help overlay (Phase 15): '?' opens it, Esc closes it. The
  // keypress is ignored while focus is in an input, textarea,
  // select or contentEditable element, so typing '?' in a field
  // never opens the overlay. The header "?" button opens it too.
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setHelpOpen(false);
        return;
      }
      if (e.key !== '?') return;
      const target = e.target;
      const tag = target && target.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        (target && target.isContentEditable)
      ) {
        return;
      }
      setHelpOpen(true);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Global keyboard shortcuts (Phase 19): one keydown listener
  // for the whole app. Typing targets are ignored (see
  // isShortcutTypingTarget) and the action is dispatched as a
  // 'dsa-shortcut' CustomEvent — usePlayback listens for it, so
  // only the mounted visualizer answers, and a shortcut can never
  // fire twice. Space also preventDefaults so the page does not
  // scroll when toggling play.
  useEffect(() => {
    function onKeyDown(e) {
      if (isShortcutTypingTarget(e.target)) return;
      const action = shortcutActionForEvent(e);
      if (!action) return;
      if (action === 'toggle') e.preventDefault();
      window.dispatchEvent(
        new CustomEvent('dsa-shortcut', { detail: { action } }),
      );
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Shared progress (Phase 12): a ?shared= link opens My Progress
  // in a read-only, anonymous view (rendered from the URL, not
  // from local progress). A bad / unparseable param decodes to
  // null and is ignored — the normal view loads instead.
  const [sharedProgress] = useState(() => {
    try {
      const params = parseShareParams();
      return params.shared ? decodeSharedProgress(params.shared) : null;
    } catch {
      return null;
    }
  });

  // A share link (?module=graph&...) opens that module; a shared
  // progress link (?shared=...) opens My Progress; otherwise
  // reopen the last-visited module (saved progress); fall back to
  // Sorting when nothing was saved or the saved key is not a module.
  const [module, setModule] = useState(() => {
    if (sharedProgress) return 'progress';
    const shared = parseShareParams().module;
    if (shared && MODULES.some((m) => m.key === shared)) return shared;
    const last = getLastModule();
    return MODULES.some((m) => m.key === last) ? last : 'sorting';
  });
  // Grouped nav (Phase 30): the 97 modules live in 12 tabs
  // (TOPIC_GROUPS in components/TopicNav.jsx). `browse` shows
  // the active group's tile grid; a tile click — or any other
  // navigation through goToModule — hides it and runs the
  // module. The tab bar stays visible either way.
  const [activeGroup, setActiveGroup] = useState(() =>
    groupOfModule(module),
  );
  const [browse, setBrowse] = useState(false);

  // Favorites filter (Phase 21): the list of favorited module
  // keys. The favorites lib is loaded LAZILY (dynamic import)
  // so it stays out of the initial chunk — the same reason the
  // search index and lectures load on demand (the chunk was
  // 350.57 kB with a static import, 0.57 kB over the ceiling).
  // The list starts empty and fills in on mount; the count on
  // the toggle appears with it. FavoriteButton dispatches a
  // 'dsa-favorites-changed' event after every toggle, and this
  // listener re-reads the list (same event pattern as the PWA
  // update banner below). `favoritesOnly` narrows the nav to
  // favorited modules only.
  const [favorites, setFavorites] = useState([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  useEffect(() => {
    let cancelled = false;
    function refreshFavorites() {
      import('./lib/favorites.js')
        .then((mod) => {
          if (!cancelled) setFavorites(mod.getFavorites());
        })
        .catch(() => {});
    }
    refreshFavorites();
    window.addEventListener('dsa-favorites-changed', refreshFavorites);
    return () => {
      cancelled = true;
      window.removeEventListener(
        'dsa-favorites-changed',
        refreshFavorites,
      );
    };
  }, []);

  // PWA update banner (Phase 12): src/lib/pwa.js dispatches a
  // 'pwa-update-available' event when the service worker finds a
  // new build; the banner offers a Reload that activates it.
  // The Reload handler must NOT reload the page itself — the
  // library reloads once the new worker takes control (see the
  // handler below); an immediate reload races the activation
  // and the old worker serves the old bundle again.
  const [pwaUpdate, setPwaUpdate] = useState(null);

  useEffect(() => {
    function onPwaUpdate(e) {
      setPwaUpdate(e.detail || {});
    }
    window.addEventListener('pwa-update-available', onPwaUpdate);
    return () =>
      window.removeEventListener('pwa-update-available', onPwaUpdate);
  }, []);

  // Preset input from a lecture "Try it live" click. `key` is a
  // counter that increments on every Try-it click; passing it as
  // the visualizer's React key forces a remount, which is what
  // makes the new initialInput take effect (no useEffect needed).
  // `searchModule` / `searchBank` (Phase 18) carry a search
  // result's target the same way: a click sets them and bumps
  // the key, so the remounted Lectures / Quiz component starts
  // on that module / bank.
  const [preset, setPreset] = useState(() => {
    // A share link with an input (?module=<key>&input=<text>,
    // Phase 19) seeds the preset so the module mounts with that
    // input — the same remount mechanism a lecture "Try it live"
    // click uses. Without an input param the preset starts empty
    // and the module uses its own default.
    const shared = getInitialShareTarget();
    if (shared) {
      return {
        module: shared.module,
        input: shared.input,
        key: 0,
        searchModule: null,
        searchBank: null,
      };
    }
    return {
      module: null,
      input: null,
      key: 0,
      searchModule: null,
      searchBank: null,
    };
  });

  const active =
    MODULES.find((m) => m.key === module) ?? MODULES[0];
  const ActiveComponent = active.Component;

  // Grouped nav (Phase 30): the tile grid shows the active
  // group's modules, in MODULES order. Favorites shows ALL
  // favourited modules at once, across groups — the old flat
  // nav did the same, and favourites usually span groups.
  // (Integration fix 2026-11-24: scoping Favorites to the
  // active tab hid favourites in other groups.)
  const activeGroupKeys =
    TOPIC_GROUPS.find((g) => g.id === activeGroup)?.keys ?? [];
  const visibleTiles = MODULES.filter((m) =>
    favoritesOnly
      ? favorites.includes(m.key)
      : activeGroupKeys.includes(m.key),
  );

  function goToModule(key) {
    setModule(key);
    setLastModule(key);
    // Grouped nav (Phase 30): any navigation runs the module —
    // hide the tile grid and keep the tab bar on its group.
    setActiveGroup(groupOfModule(key));
    setBrowse(false);
  }

  function handleTryIt(targetModule, input) {
    setPreset((p) => ({
      module: targetModule,
      input,
      key: p.key + 1,
      searchModule: null,
      searchBank: null,
    }));
    goToModule(targetModule);
  }

  // Search (Phase 18): a search result click navigates to the
  // module and selects the module / bank, via the same remount
  // mechanism as Try-it. Exact-slide selection is not supported
  // (LectureVisualizer has no initial-slide prop) — the result
  // snippet names the slide, and the module opens on its first
  // slide.
  function handleSearchSelect(result) {
    setSearchQuery('');
    setSearchResults(null);
    setSearchOpen(false);
    if (result.kind === 'lecture') {
      setPreset((p) => ({
        module: 'lectures',
        input: null,
        key: p.key + 1,
        searchModule: result.moduleKey,
        searchBank: null,
      }));
      goToModule('lectures');
    } else {
      setPreset((p) => ({
        module: 'quiz',
        input: null,
        key: p.key + 1,
        searchModule: null,
        searchBank: result.bank,
      }));
      goToModule('quiz');
    }
  }

  // Interview Problems (Phase 19): a problem's "Quiz" button
  // navigates to Quiz with that bank selected — the same remount
  // mechanism as a search-result click (preset.searchBank →
  // QuizVisualizer's initialBank prop).
  function handleGoToQuizBank(bank) {
    setPreset((p) => ({
      module: 'quiz',
      input: null,
      key: p.key + 1,
      searchModule: null,
      searchBank: bank,
    }));
    goToModule('quiz');
  }

  // Only hand the preset input to the module it was meant for;
  // every other module falls back to its own default.
  const initialInput =
    preset.module === module && INPUT_MODULES.has(module)
      ? preset.input
      : undefined;

  // Search target (Phase 18): only for the module the search
  // result pointed at; every other module ignores it. The
  // System Design module (Phase 21), the Google Maps module
  // (Phase 22) and the Google Maps at Scale module (Phase 23)
  // are LectureVisualizers with initialModule 'systemdesign' /
  // 'googlemaps' / 'mapsscale' — they share the component with
  // Lectures, so the remount key below includes the module and
  // switching between them remounts the component.
  const initialModule =
    module === 'systemdesign'
      ? 'systemdesign'
      : module === 'googlemaps'
        ? 'googlemaps'
        : module === 'mapsscale'
          ? 'mapsscale'
          : preset.module === 'lectures' && preset.searchModule
            ? preset.searchModule
            : undefined;
  const initialBank =
    preset.module === 'quiz' && preset.searchBank
      ? preset.searchBank
      : undefined;

  // --- Search (Phase 18) ---
  //
  // Case-insensitive substring search over lecture slide titles +
  // bodies + bullets and quiz question text. The index is built
  // lazily on the first query (dynamic import) so the ~99 kB
  // LECTURE_DATA stays out of the initial chunk — the search box
  // itself costs nothing until it is used. Results: up to 5
  // lectures + up to 5 quiz questions, grouped.
  const searchIndexRef = useRef(null);
  const latestQueryRef = useRef('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  async function loadSearchIndex() {
    if (searchIndexRef.current) return searchIndexRef.current;
    const [{ LECTURE_DATA }, { QUIZ_DATA }] = await Promise.all([
      import('./data/lectureData.js'),
      import('./data/quizData.js'),
    ]);
    const lectures = [];
    for (const [moduleKey, lecture] of Object.entries(LECTURE_DATA)) {
      for (let i = 0; i < lecture.slides.length; i += 1) {
        const slide = lecture.slides[i];
        lectures.push({
          kind: 'lecture',
          moduleKey,
          moduleLabel: lecture.title,
          slideIndex: i,
          slideTitle: slide.title,
          fields: [slide.title, slide.body, ...(slide.bullets || [])].filter(
            Boolean,
          ),
        });
      }
    }
    const quiz = [];
    for (const [bank, questions] of Object.entries(QUIZ_DATA)) {
      for (let i = 0; i < questions.length; i += 1) {
        quiz.push({ kind: 'quiz', bank, index: i, text: questions[i].question });
      }
    }
    searchIndexRef.current = { lectures, quiz };
    return searchIndexRef.current;
  }

  // Snippet around the first match in `text` (up to ~90 chars),
  // with ellipses when the match is mid-text.
  function searchSnippet(text, query) {
    const lower = text.toLowerCase();
    const at = lower.indexOf(query);
    if (at === -1) {
      return text.length > 90 ? `${text.slice(0, 90)}…` : text;
    }
    const start = Math.max(0, at - 30);
    const piece = text.slice(start, start + 90);
    return (
      (start > 0 ? '…' : '') +
      piece +
      (start + 90 < text.length ? '…' : '')
    );
  }

  async function handleSearchChange(value) {
    latestQueryRef.current = value;
    setSearchQuery(value);
    const query = value.trim().toLowerCase();
    if (query.length < 2) {
      setSearchResults(null);
      setSearchLoading(false);
      setSearchOpen(false);
      return;
    }
    setSearchOpen(true);
    setSearchLoading(true);
    const index = await loadSearchIndex();
    // A newer keystroke superseded this query while the index
    // was loading — drop these results, the newer call re-runs.
    if (latestQueryRef.current !== value) return;
    const lectures = index.lectures
      .filter((entry) =>
        entry.fields.some((field) =>
          field.toLowerCase().includes(query),
        ),
      )
      .slice(0, 5)
      .map((entry) => {
        const matching =
          entry.fields.find((field) =>
            field.toLowerCase().includes(query),
          ) || entry.fields[0];
        return { ...entry, snippet: searchSnippet(matching, query) };
      });
    const quiz = index.quiz
      .filter((entry) => entry.text.toLowerCase().includes(query))
      .slice(0, 5)
      .map((entry) => ({ ...entry, snippet: searchSnippet(entry.text, query) }));
    setSearchResults({ lectures, quiz });
    setSearchLoading(false);
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-top">
          <h1>DSA Visualizer</h1>
          <div className="app-header-actions">
            {/* Help button (Phase 15): opens the shortcuts overlay.
                '?' on the keyboard does the same; Esc closes it. */}
            <button
              type="button"
              className="help-button"
              onClick={() => setHelpOpen(true)}
              aria-label="Keyboard shortcuts"
              title="Keyboard shortcuts (?)"
            >
              ?
            </button>
            {/* Theme toggle (Phase 11): shows the theme it switches
                TO — sun + "Light" while dark, moon + "Dark" while
                light; text label only for the Solarized and
                High contrast steps (Phase 15). */}
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${nextThemeLabel.toLowerCase()} theme`}
              title={`Switch to ${nextThemeLabel.toLowerCase()} theme`}
            >
              {nextTheme === 'light' ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
              ) : nextTheme === 'dark' ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" />
                </svg>
              ) : null}
              {nextThemeLabel}
            </button>
          </div>
        </div>
        {/* Search (Phase 18): lectures + quiz, top 10 grouped.
            The dropdown closes on selection, Escape, or blur
            (the 120 ms blur delay lets a result mousedown land
            first). Inline styles only — no new App.css classes. */}
        <div
          style={{
            position: 'relative',
            margin: '0 0 12px',
            maxWidth: '480px',
          }}
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setSearchQuery('');
                setSearchResults(null);
                setSearchOpen(false);
              }
            }}
            onFocus={() => {
              if (searchQuery.trim().length >= 2) setSearchOpen(true);
            }}
            onBlur={() => {
              setTimeout(() => setSearchOpen(false), 120);
            }}
            placeholder="Search lectures & quiz…"
            aria-label="Search lectures and quiz questions"
            style={{
              width: '100%',
              padding: '8px 10px',
              boxSizing: 'border-box',
              background: 'var(--surface-2)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              fontSize: '15px',
            }}
          />
          {searchOpen && (searchLoading || searchResults) && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                left: 0,
                right: 0,
                zIndex: 30,
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
                maxHeight: '320px',
                overflowY: 'auto',
                textAlign: 'left',
              }}
            >
              {searchLoading ? (
                <p className="note" style={{ padding: '8px 12px' }}>
                  Searching…
                </p>
              ) : searchResults.lectures.length === 0 &&
                searchResults.quiz.length === 0 ? (
                <p className="note" style={{ padding: '8px 12px' }}>
                  No matches for “{searchQuery.trim()}”.
                </p>
              ) : (
                <>
                  {searchResults.lectures.length > 0 && (
                    <div>
                      <p
                        className="note"
                        style={{
                          padding: '8px 12px 2px',
                          margin: 0,
                          fontWeight: 600,
                        }}
                      >
                        Lectures
                      </p>
                      {searchResults.lectures.map((result, i) => (
                        <button
                          key={`${result.moduleKey}-${result.slideIndex}-${i}`}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSearchSelect(result);
                          }}
                          style={{
                            display: 'block',
                            width: '100%',
                            textAlign: 'left',
                            padding: '8px 12px',
                            background: 'transparent',
                            color: 'var(--text)',
                            border: 'none',
                            borderBottom: '1px solid var(--border)',
                            cursor: 'pointer',
                            fontSize: '14px',
                          }}
                        >
                          <strong>{result.moduleLabel}</strong> —{' '}
                          {result.slideTitle}
                          <br />
                          <span style={{ color: 'var(--text-muted)' }}>
                            {result.snippet}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.quiz.length > 0 && (
                    <div>
                      <p
                        className="note"
                        style={{
                          padding: '8px 12px 2px',
                          margin: 0,
                          fontWeight: 600,
                        }}
                      >
                        Quiz
                      </p>
                      {searchResults.quiz.map((result, i) => (
                        <button
                          key={`${result.bank}-${result.index}-${i}`}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSearchSelect(result);
                          }}
                          style={{
                            display: 'block',
                            width: '100%',
                            textAlign: 'left',
                            padding: '8px 12px',
                            background: 'transparent',
                            color: 'var(--text)',
                            border: 'none',
                            borderBottom: '1px solid var(--border)',
                            cursor: 'pointer',
                            fontSize: '14px',
                          }}
                        >
                          <strong>{result.bank}</strong>
                          <br />
                          <span style={{ color: 'var(--text-muted)' }}>
                            {result.snippet}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
        {/* Favorites filter toggle (Phase 21): narrows the nav
            below to favorited modules only. The count refreshes
            with the 'dsa-favorites-changed' event. */}
        <button
          type="button"
          className={
            favoritesOnly ? 'nav-favorites active' : 'nav-favorites'
          }
          aria-pressed={favoritesOnly}
          onClick={() => {
            setFavoritesOnly((v) => !v);
          }}
        >
          ★ Favorites{favorites.length > 0 ? ` (${favorites.length})` : ''}
        </button>
        {/* Grouped nav (Phase 30): 12 tabs + tile grid instead of
            the flat 97-button row. A tab click opens that group's
            tiles; a tile click runs the module. The Favorites
            toggle narrows the active group's tiles to favorites. */}
        <TopicTabs
          groups={TOPIC_GROUPS}
          activeGroup={activeGroup}
          onSelectGroup={(groupId) => {
            setActiveGroup(groupId);
            setBrowse(true);
          }}
        />
        {pwaUpdate && (
          <div className="pwa-banner" role="status">
            <span>New version available.</span>
            <button
              type="button"
              className="primary"
              onClick={async () => {
                // Activate the new service worker. updateSW(true)
                // reloads the page ITSELF once the new worker takes
                // control (the library listens for the 'controlling'
                // event) — do NOT reload here: an immediate reload
                // races the activation, the old worker serves the
                // old bundle again, and the banner (and the old
                // build) never go away. That race is what kept My
                // Progress crashing after Phase 15 deployed — the
                // browser kept running the Phase 14 bundle.
                try {
                  if (typeof pwaUpdate.updateSW === 'function') {
                    await pwaUpdate.updateSW(true);
                    return;
                  }
                } catch {
                  // Fall through to the reload.
                }
                window.location.reload();
              }}
            >
              Reload
            </button>
            <button type="button" onClick={() => setPwaUpdate(null)}>
              Dismiss
            </button>
          </div>
        )}
      </header>

      <main className="app-main">
        {/* Grouped nav (Phase 30): the tile grid is the browse
            view; a running module shows with a way back to it.
            Opening the tiles unmounts the visualizer (same as
            switching modules always did) — its trace is
            re-runnable and progress is persisted. */}
        {browse ? (
          <TopicTiles
            modules={visibleTiles}
            activeGroup={activeGroup}
            activeModule={module}
            onSelectModule={goToModule}
            favoritesOnly={favoritesOnly}
            favorites={favorites}
          />
        ) : (
          <>
            <button
              type="button"
              className="back-to-topics"
              onClick={() => setBrowse(true)}
            >
              ← All topics
            </button>
        {/* Lazy visualizers (Phase 17): a plain "Loading…" panel
            while the chunk for the module loads. */}
        <Suspense fallback={<p className="note">Loading…</p>}>
          {/* The key includes the module (Phase 21): 'lectures'
              and 'systemdesign' render the same component type
              (LectureVisualizer), so without the module in the
              key, switching between them would not remount and
              the new initialModule would be ignored. For every
              other module the component type already changes, so
              the key is a no-op there. */}
          {/* Phase 28, Track C: the error boundary wraps the
              active visualizer so a render crash shows a
              friendly panel instead of a blank screen. It is
              keyed by module like the component, so switching
              modules resets it; it never clears storage. */}
          <VisualizerErrorBoundary
            key={`boundary-${module}-${preset.key}`}
            onGoHome={() => goToModule('sorting')}
          >
            <ActiveComponent
              key={`${module}-${preset.key}`}
              initialInput={initialInput}
              initialModule={initialModule}
              initialBank={initialBank}
              onTryIt={handleTryIt}
              onGoToModule={goToModule}
              onGoToQuizBank={handleGoToQuizBank}
              sharedProgress={sharedProgress}
            />
          </VisualizerErrorBoundary>
        </Suspense>
          </>
        )}
      </main>

      <footer className="app-footer">
        Learn data structures visually — backend: Spring Boot, frontend:
        React.
      </footer>

      {/* Keyboard shortcuts overlay (Phase 15). Clicking the dimmed
          backdrop or pressing Esc closes it. */}
      {helpOpen && (
        <div
          className="help-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Keyboard shortcuts"
          onClick={(e) => {
            if (e.target === e.currentTarget) setHelpOpen(false);
          }}
        >
          <div className="help-card">
            <h2>Keyboard shortcuts</h2>
            <ul className="help-list">
              <li>
                <kbd>Space</kbd> — play / pause the trace
              </li>
              <li>
                <kbd>←</kbd> / <kbd>→</kbd> — step back / forward
              </li>
              <li>
                <kbd>R</kbd> — reset the trace
              </li>
              <li>
                <kbd>?</kbd> — this help
              </li>
              <li>
                <kbd>Esc</kbd> — close
              </li>
            </ul>
            <button
              type="button"
              className="primary"
              onClick={() => setHelpOpen(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
