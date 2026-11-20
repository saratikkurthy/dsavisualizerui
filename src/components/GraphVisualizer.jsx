import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import useCelebration from '../hooks/useCelebration.js';
import PlayerControls from './PlayerControls.jsx';
import Confetti from './Confetti.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';
import CodePanel from './CodePanel.jsx';
import ComplexityCard from './ComplexityCard.jsx';
import { getComplexity } from '../data/complexityData.js';
import ShareButton from './ShareButton.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import TraceExportButton from './TraceExportButton.jsx';
import SavedInputsBar from './SavedInputsBar.jsx';
import CopyTraceButton from './CopyTraceButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Graph visualizer (BFS / DFS / Dijkstra / Prim's / Kruskal's /
// Bellman-Ford / Topo Sort / Floyd-Warshall) — Visualgo layout:
// canvas (SVG graph) + pseudocode side by side, status line, then
// the media controls at the bottom. The edge list is typed as text
// ("0-1:4, 0-2, ..." — a weight after a colon, default 1; negative
// weights are allowed, e.g. "0-1:-3" for Bellman-Ford) and parsed
// into [[from, to, weight], ...] here (malformed entries are
// ignored). Steps carry the full graph as `nodes`
// [{id, value, x, y}] and `edges` [{from, to, weight?}];
// `highlight` holds the node ids being visited/discovered and
// `sorted` holds the visited node ids (green = done). Dijkstra /
// Bellman-Ford steps also carry `data` = the distances array
// (null = infinity); Prim's carries `data` = the keys array;
// Topo Sort carries `data` = the in-degree array. Floyd-Warshall
// carries `table` = the distance matrix (null = no path yet);
// `highlight` is [k, k], the intermediate node of the iteration.

const PSEUDOCODE = {
  bfs: [
    'BFS(start)',
    '  queue = [start]; visited = {start}',
    '  while queue is not empty',
    '    visit node = queue.pop()',
    '    enqueue each unvisited neighbour',
  ],
  dfs: [
    'DFS(start)',
    '  stack = [start]; visited = {start}',
    '  while stack is not empty',
    '    visit node = stack.pop()',
    '    push each unvisited neighbour',
  ],
  // Dijkstra: the backend emits line 2 for settle steps and line 3
  // for relax steps, so line 2 is the settling line and line 3 the
  // relaxation line.
  dijkstra: [
    'Dijkstra(start)',
    '  settle the unsettled node with the smallest distance',
    '  relax its edges: dist[v] = min(dist[v], dist[u] + w)',
    '  // repeat until all reachable nodes are settled',
  ],
  // Prim's: the backend emits line 2 for add steps and line 3 for
  // relax steps, so line 2 is the adding line and line 3 the
  // relaxation line. The key is the cheapest edge into the MST —
  // not a path distance from the start (that is Dijkstra).
  prim: [
    "Prim(start)",
    '  add the unsettled node with the smallest key',
    '  relax its edges: key[v] = min(key[v], w)',
    '  // repeat until every node is in the MST',
  ],
  // Kruskal's: the backend emits line 2 for consider steps and
  // line 3 for add/skip steps, so line 2 is the considering line
  // and line 3 the add/skip line.
  kruskal: [
    'Kruskal()',
    '  sort all edges by weight',
    '  add the edge unless it forms a cycle',
    '  // stop when the MST has n - 1 edges',
  ],
  // Bellman-Ford: the backend emits line 2 for every relaxation
  // step and iteration summary, so line 2 is the relaxation line.
  bellmanford: [
    'Bellman-Ford(start)',
    '  relax every edge: dist[v] = min(dist[v], dist[u] + w)',
    '  repeat V - 1 times (stop early if nothing improves)',
    '  // if an edge still relaxes: negative cycle',
  ],
  // Topo Sort: the backend emits line 2 for output steps and line
  // 3 for "ready" steps, so line 2 is the output line and line 3
  // the ready line.
  toposort: [
    'Topological sort()',
    '  output a node with in-degree 0',
    '  lower its neighbours; newly-ready nodes join the queue',
    '  // if fewer than V nodes output: cycle',
  ],
  // Floyd-Warshall: the backend emits line 2 for every k
  // iteration, so line 2 is the iteration line.
  floydwarshall: [
    'Floyd-Warshall()',
    '  dist = the edge weights (∞ where there is no edge)',
    '  for k in 0..V-1',
    '    dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])',
    '  // a negative dist[i][i] means a negative cycle',
  ],
  // Union-Find: the backend emits line 2 for find steps and line
  // 3 for union steps, so line 2 is the find line and line 3 the
  // union line.
  unionfind: [
    'UnionFind(elements)',
    '  find(x): follow parents to the root, compressing the path',
    '  union(a, b): ra = find(a); rb = find(b)',
    '  if ra == rb: already in the same set',
    '  else: attach the shorter tree under the taller (rank)',
  ],
};

const DEFAULT_EDGES = '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3';
const DEFAULT_START = '0';
const DEFAULT_ELEMENTS = '0,1,2,3,4,5';
const DEFAULT_PAIRS = '0-1,1-2,3-4';
const MAX_ELEMENTS = 8;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

// "0-1:4,0-2, ..." -> [[0,1,4],[0,2,1],...]; a weight after a
// colon is kept, a plain "a-b" defaults to weight 1. Negative
// weights are allowed ("0-1:-3") — Bellman-Ford needs them, and
// the old split('-') parser silently dropped them (it split
// "0-1:-3" into three parts). Malformed entries are ignored. The
// backend accepts 2- or 3-element edges (BFS/DFS ignore the
// weight).
function parseEdges(text) {
  const pairs = [];
  text.split(',').forEach((entry) => {
    const compact = entry.replace(/\s+/g, '');
    const m = compact.match(/^(\d+)-(\d+)(?::(-?\d+))?$/);
    if (!m) return;
    const from = Number(m[1]);
    const to = Number(m[2]);
    const weight = m[3] !== undefined ? Number(m[3]) : 1;
    if (!Number.isFinite(weight)) return;
    pairs.push([from, to, weight]);
  });
  return pairs;
}

export default function GraphVisualizer({ initialInput }) {
  // Share link params (Phase 11):
  // ?algo=dijkstra&edges=0-1:4,0-2:2&start=0&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  // The shared algo is also the initial action (validated against
  // the pseudocode keys, which are exactly the supported actions).
  const shareAction = Object.keys(PSEUDOCODE).includes(shareParams.algo)
    ? shareParams.algo
    : 'bfs';
  const [input, setInput] = useState(
    initialInput ?? (shareParams.edges || DEFAULT_EDGES),
  );
  const [startInput, setStartInput] = useState(
    /^-?\d+$/.test(shareParams.start || '')
      ? shareParams.start
      : DEFAULT_START,
  );
  // Union-Find inputs (Phase 13): the element set and the union
  // pairs. `values` / `edges` share params feed them when the
  // shared algo is unionfind — `values` is the element set,
  // `edges` the pairs ("0-1,1-2,3-4", parsed like the weighted
  // edge input; the weight, if any, is ignored).
  const [elementsInput, setElementsInput] = useState(
    shareAction === 'unionfind' && shareParams.values
      ? shareParams.values
      : DEFAULT_ELEMENTS,
  );
  const [pairsInput, setPairsInput] = useState(
    shareAction === 'unionfind' && shareParams.edges
      ? shareParams.edges
      : DEFAULT_PAIRS,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState(shareAction); // 'bfs' | 'dfs' | 'dijkstra' | 'prim' | 'kruskal' | 'bellmanford' | 'toposort' | 'floydwarshall'
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the shared algorithm once on load. The ref
  // guards against a second run (StrictMode double-invokes effects
  // in development). runOperation is a hoisted function
  // declaration, so it is defined by the time this effect runs.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoRan.current && shareParams.autorun === '1') {
      autoRan.current = true;
      runOperation(shareAction);
    }
    // Mount-only: the share params never change during the
    // component's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];
  const visited = step && Array.isArray(step.sorted) ? step.sorted : [];

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  async function runOperation(op) {
    // Union-Find (Phase 13) is a different input shape — an
    // element set plus union pairs — and a different endpoint, so
    // it branches before the graph-edge parsing below.
    if (op === 'unionfind') return runUnionFind();
    const graphEdges = parseEdges(input);
    if (graphEdges.length === 0) {
      setError('Enter at least one edge, e.g. "0-1,0-2".');
      return;
    }
    // Kruskal's, Topo Sort and Floyd-Warshall need no start node
    // (Kruskal's works edge by edge; Topo Sort outputs in-degree
    // order; Floyd-Warshall computes all pairs); the other
    // operations do.
    const needsStart =
      op !== 'kruskal' && op !== 'toposort' && op !== 'floydwarshall';
    const start = Number(startInput.trim());
    if (needsStart && !Number.isFinite(start)) {
      setError('Enter a numeric start node.');
      return;
    }
    setAction(op);
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const body = needsStart ? { graphEdges, start } : { graphEdges };
      const data = await postTrace(`/api/graph/${op}`, body);
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this operation.');
      }
      setSteps(list);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  // Union-Find (Phase 13): POST /api/unionfind/union
  // {values, graphEdges}. `values` is the element set, and
  // `graphEdges` the union pairs in order. The backend answers
  // with one step per union: `Step.data` is the parent array
  // after that union and `highlight` is the pair being unioned.
  // No nodes/edges come back — the forest is drawn from the
  // parent array (see the canvas branch below).
  async function runUnionFind() {
    const elements = elementsInput
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    if (elements.length === 0) {
      setError('Enter at least one element, e.g. "0,1,2,3,4,5".');
      return;
    }
    if (elements.length > MAX_ELEMENTS) {
      setError(`At most ${MAX_ELEMENTS} elements — the forest must stay drawable.`);
      return;
    }
    if (new Set(elements).size !== elements.length) {
      setError('Elements must be distinct.');
      return;
    }
    const elementSet = new Set(elements);
    const pairs = parseEdges(pairsInput).map(([a, b]) => [a, b]);
    if (pairs.length === 0) {
      setError('Enter at least one union pair, e.g. "0-1,1-2,3-4".');
      return;
    }
    for (const [a, b] of pairs) {
      if (!elementSet.has(a) || !elementSet.has(b)) {
        setError(
          `Pair ${a}-${b} uses an element outside the set (${elements.join(',')}).`,
        );
        return;
      }
      if (a === b) {
        setError(`Pair ${a}-${b} unions an element with itself.`);
        return;
      }
    }
    setAction('unionfind');
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/unionfind/union', {
        values: elements,
        graphEdges: pairs,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these unions.');
      }
      setSteps(list);
      setSolvedElements(elements);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const codeLines = PSEUDOCODE[action];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;
  const actionLabel =
    action === 'bfs'
      ? 'BFS'
      : action === 'dfs'
        ? 'DFS'
        : action === 'dijkstra'
          ? 'Dijkstra'
          : action === 'prim'
            ? "Prim's"
            : action === 'kruskal'
              ? "Kruskal's"
              : action === 'bellmanford'
                ? 'Bellman-Ford'
                : action === 'toposort'
                  ? 'Topo Sort'
                  : action === 'unionfind'
                    ? 'Union-Find'
                    : 'Floyd-Warshall';
  const startNode = Number(startInput.trim());
  // Distances (Dijkstra / Bellman-Ford) / keys (Prim's) / in-degree
  // (Topo Sort): step.data is the array (index = node id, null =
  // infinity). BFS/DFS/Kruskal's leave data empty, so the table
  // stays hidden for them.
  const showTable =
    (action === 'dijkstra' ||
      action === 'prim' ||
      action === 'bellmanford' ||
      action === 'toposort') &&
    step &&
    Array.isArray(step.data);
  const tableTitle =
    action === 'dijkstra'
      ? `Distances from ${Number.isFinite(startNode) ? startNode : '?'}`
      : action === 'bellmanford'
        ? `Distances from ${Number.isFinite(startNode) ? startNode : '?'}`
        : action === 'toposort'
          ? 'In-degree'
          : 'Keys (cheapest edge into the MST)';
  const distances = showTable ? step.data : null;
  // Floyd-Warshall distance matrix: step.table is the matrix
  // (rows/cols = nodes, null = no path yet, diagonal 0).
  // `highlight` is [k, k] — the intermediate node of this
  // iteration, drawn as the pivot cell. The matrix is shown even
  // if the step carries no nodes/edges, because it is the whole
  // output of this algorithm.
  const matrix =
    action === 'floydwarshall' && step && Array.isArray(step.table)
      ? step.table
      : null;
  const pivot =
    action === 'floydwarshall' &&
    step &&
    Array.isArray(step.highlight) &&
    step.highlight.length === 2
      ? step.highlight
      : null;
  // NOTE: startNode used to be declared AFTER tableTitle, which
  // read it in a template literal — a temporal-dead-zone crash
  // the first time Dijkstra (or any start-based table) rendered.
  // It now lives above tableTitle.
  // Edges in the MST so far (Prim's / Kruskal's only): step.mstEdges
  // is a list of [from, to] pairs. Normalised both ways (the backend
  // may emit an edge in either direction) for the lookup below.
  const mstEdgeKeys = new Set();
  if (step && Array.isArray(step.mstEdges)) {
    step.mstEdges.forEach(([a, b]) => {
      mstEdgeKeys.add(`${Math.min(a, b)}-${Math.max(a, b)}`);
    });
  }

  // Union-Find forest (Phase 13): the parent array is
  // step.data, indexed by POSITION in the element set (the
  // backend works with positions 0..n-1; the element values are
  // only labels). A root is its own parent. Each element is a
  // node, positioned by element index (x) and depth via the
  // parent chain (y); an edge runs child -> parent. Roots draw
  // green (visited), the pair being unioned (step.highlight)
  // draws amber. Union by rank keeps the depth at most
  // log2(n), so the layout fits the canvas; the depth is
  // capped at 4 anyway, and the parent walk is cycle-guarded.
  const ufParents =
    action === 'unionfind' && step && Array.isArray(step.data)
      ? step.data
      : null;
  // The element set the displayed forest was solved with (the
  // labels). Kept separate from the input so editing the input
  // after solving cannot mislabel the forest.
  const [solvedElements, setSolvedElements] = useState(null);
  const ufElements =
    solvedElements ||
    elementsInput
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
  const ufForest = (() => {
    if (!ufParents) return null;
    const depthOf = (i) => {
      let depth = 0;
      let cur = i;
      const seen = new Set([i]);
      while (
        Number.isInteger(ufParents[cur]) &&
        ufParents[cur] !== cur &&
        ufParents[cur] >= 0 &&
        ufParents[cur] < ufParents.length &&
        !seen.has(ufParents[cur])
      ) {
        cur = ufParents[cur];
        seen.add(cur);
        depth += 1;
      }
      return depth;
    };
    const nodes = ufParents.map((parent, i) => ({
      id: i,
      label: ufElements[i] !== undefined ? ufElements[i] : i,
      x: 35 + i * 70,
      y: 40 + Math.min(depthOf(i), 4) * 55,
      root: parent === i,
    }));
    const edges = ufParents
      .map((parent, i) =>
        parent !== i &&
        Number.isInteger(parent) &&
        parent >= 0 &&
        parent < ufParents.length
          ? { from: i, to: parent }
          : null,
      )
      .filter(Boolean);
    return { nodes, edges };
  })();
  const ufById = {};
  if (ufForest) {
    ufForest.nodes.forEach((n) => {
      ufById[n.id] = n;
    });
  }

  function nodeClass(id) {
    if (highlighted.includes(id)) return 'graph-node highlighted';
    if (visited.includes(id)) return 'graph-node visited';
    return 'graph-node';
  }

  return (
    <section className="visualizer">
      <h2>Graph — BFS / DFS / Dijkstra / Prim&apos;s / Kruskal&apos;s / Bellman-Ford / Topo Sort / Floyd-Warshall / Union-Find <FavoriteButton moduleKey='graph' /></h2>

      {/* Input row — Union-Find takes an element set and union
          pairs instead of an edge list and a start node. */}
      <div className="input-row">
        {action === 'unionfind' ? (
          <>
            <label>
              Elements (comma-separated, distinct, max {MAX_ELEMENTS}):
              <input
                type="text"
                value={elementsInput}
                onChange={(e) => setElementsInput(e.target.value)}
                placeholder="e.g. 0,1,2,3,4,5"
              />
            </label>
            <label>
              Union pairs (e.g. 0-1, 1-2 — applied in order):
              <input
                type="text"
                value={pairsInput}
                onChange={(e) => setPairsInput(e.target.value)}
                placeholder="e.g. 0-1,1-2,3-4"
              />
            </label>
          </>
        ) : (
          <>
            <label>
              Edges (e.g. 0-1:4, 0-2 — weight after a colon, defaults to 1):
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g. 0-1:4,0-2:2,1-2:1,1-3:5"
              />
            </label>
            <label>
              Start node:
              <input
                type="text"
                className="target-input"
                value={startInput}
                onChange={(e) => setStartInput(e.target.value)}
                placeholder="0"
              />
            </label>
          </>
        )}
        <button
          type="button"
          className="primary"
          onClick={() => runOperation('bfs')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'BFS'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('dfs')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'DFS'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('dijkstra')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Dijkstra'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('prim')}
          disabled={loading}
        >
          {loading ? 'Loading…' : "Prim's"}
        </button>
        <button
          type="button"
          onClick={() => runOperation('kruskal')}
          disabled={loading}
        >
          {loading ? 'Loading…' : "Kruskal's"}
        </button>
        <button
          type="button"
          onClick={() => runOperation('bellmanford')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Bellman-Ford'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('toposort')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Topo Sort'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('floydwarshall')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Floyd-Warshall'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('unionfind')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Union-Find'}
        </button>
        <ShareButton
          getParams={() =>
            action === 'unionfind'
              ? {
                  module: 'graph',
                  algo: 'unionfind',
                  values: elementsInput,
                  edges: pairsInput,
                  input: pairsInput,
                }
              : {
                  module: 'graph',
                  algo: action,
                  edges: input,
                  start: startInput,
                  input,
                }
          }
        />
        <TraceExportButton
          moduleKey='graph'
          algorithm='Graph'
          getParams={() =>
            action === 'unionfind'
              ? {
                  module: 'graph',
                  algo: 'unionfind',
                  values: elementsInput,
                  edges: pairsInput,
                  input: pairsInput,
                }
              : {
                  module: 'graph',
                  algo: action,
                  edges: input,
                  start: startInput,
                  input,
                }
          }
          steps={steps}
        />
      </div>

      {/* Saved inputs (Phase 19): the edges string, or the union
          pairs for union-find (the node set is not saved — the
          pairs define the unions). */}
      <SavedInputsBar
        moduleKey="graph"
        currentInput={action === 'unionfind' ? pairsInput : input}
        onLoad={(text) => {
          if (action === 'unionfind') setPairsInput(text);
          else setInput(text);
        }}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('graph', action)} />

      {!hasSteps && (
        <p className="empty-note">No graph yet — click BFS, DFS, Dijkstra, Prim&apos;s, Kruskal&apos;s, Bellman-Ford, Topo Sort, Floyd-Warshall or Union-Find.</p>
      )}

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {action === 'unionfind' ? (
                // Union-Find forest: no nodes/edges come back from
                // the backend — the forest is drawn from the parent
                // array (ufForest). Roots are green, the pair being
                // unioned is amber.
                !ufForest ? (
                  <p className="empty-note">No forest yet — click Union-Find.</p>
                ) : (
                  <svg
                    className="graph-svg"
                    width={SVG_WIDTH}
                    height={SVG_HEIGHT}
                    viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                    role="img"
                    aria-label="Union-find forest"
                  >
                    {ufForest.edges.map((edge, i) => {
                      const from = ufById[edge.from];
                      const to = ufById[edge.to];
                      if (!from || !to) return null;
                      return (
                        <line
                          key={`e-${i}`}
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className="graph-edge"
                        />
                      );
                    })}
                    {ufForest.nodes.map((node) => {
                      const isPair =
                        highlighted.includes(node.id) ||
                        highlighted.includes(node.label);
                      const cls = isPair
                        ? 'graph-node highlighted'
                        : node.root
                          ? 'graph-node visited'
                          : 'graph-node';
                      return (
                        <g key={node.id}>
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={NODE_RADIUS}
                            className={cls}
                          />
                          <text
                            x={node.x}
                            y={node.y}
                            className="graph-node-label"
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            {node.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )
              ) : nodes.length === 0 ? (
                <p className="empty-note">No graph yet — click BFS, DFS, Dijkstra, Prim&apos;s, Kruskal&apos;s, Bellman-Ford, Topo Sort or Floyd-Warshall.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Graph"
                >
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    const midX = (from.x + to.x) / 2;
                    const midY = (from.y + to.y) / 2;
                    // Edges in the MST so far (Prim's / Kruskal's)
                    // draw in green; everything else stays muted.
                    const inMst = mstEdgeKeys.has(
                      `${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`,
                    );
                    return (
                      <g key={`e-${i}`}>
                        <line
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className={inMst ? 'graph-edge mst' : 'graph-edge'}
                        />
                        {edge.weight != null && (
                          <text
                            x={midX}
                            y={midY - 8}
                            className="graph-edge-label"
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            {edge.weight}
                          </text>
                        )}
                      </g>
                    );
                  })}
                  {nodes.map((node) => (
                    <g key={node.id}>
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={NODE_RADIUS}
                        className={nodeClass(node.id)}
                      />
                      <text
                        x={node.x}
                        y={node.y}
                        className="graph-node-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {node.id}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
              {/* Distances table (Dijkstra / Bellman-Ford), keys
                  table (Prim's), in-degree table (Topo Sort):
                  step.data is the array, null = infinity. Settled /
                  output nodes get a green border, the node being
                  settled / added / output amber. For Bellman-Ford
                  the highlighted nodes are the edge being relaxed. */}
              {distances && (
                <div className="aux-panel dist-table">
                  <p className="aux-title">{tableTitle}:</p>
                  <div className="aux-boxes">
                    {distances.map((d, i) => {
                      const isSettled =
                        step.sorted && step.sorted.includes(i);
                      const isCurrent =
                        step.highlight && step.highlight.includes(i);
                      const cls = `aux-box${isCurrent ? ' dist-current' : ''}${isSettled ? ' dist-settled' : ''}`;
                      return (
                        <div className={cls} key={i}>
                          <span className="aux-index">node {i}</span>
                          <span className="aux-value">
                            {d == null ? '∞' : d}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {/* Floyd-Warshall distance matrix: one step per k
                  (the pivot cell [k, k] is amber); null = no path
                  yet, diagonal 0. The final step is the complete
                  all-pairs matrix — or a negative cycle, when a
                  diagonal cell goes below 0. */}
              {matrix && matrix.length > 0 && (
                <div className="aux-panel fw-matrix">
                  <p className="aux-title">Distance matrix (∞ = no path):</p>
                  <table className="fw-table" aria-label="Floyd-Warshall distance matrix">
                    <thead>
                      <tr>
                        <th scope="col">
                          <span className="fw-corner">from \ to</span>
                        </th>
                        {matrix[0].map((_, j) => (
                          <th scope="col" key={j}>
                            {j}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {matrix.map((row, i) => (
                        <tr key={i}>
                          <th scope="row" className="fw-row-label">
                            {i}
                          </th>
                          {row.map((value, j) => {
                            const isPivot =
                              pivot && pivot[0] === i && pivot[1] === j;
                            return (
                              <td
                                key={j}
                                className={isPivot ? 'fw-cell fw-pivot' : 'fw-cell'}
                              >
                                {value == null ? '∞' : value}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {/* Union-Find parent array: one box per element,
                  value = its parent (roots are green, the pair
                  being unioned is amber). The parent is shown as
                  the element value it points at, not the
                  position — the array itself is positional. */}
              {ufParents && (
                <div className="aux-panel">
                  <p className="aux-title">Parent array (green = root):</p>
                  <div className="aux-boxes">
                    {ufParents.map((parent, i) => {
                      const isPair =
                        highlighted.includes(i) ||
                        highlighted.includes(ufElements[i]);
                      const isRoot = parent === i;
                      const parentLabel =
                        Number.isInteger(parent) &&
                        parent >= 0 &&
                        parent < ufElements.length
                          ? ufElements[parent]
                          : parent;
                      const cls = `aux-box${isPair ? ' dist-current' : ''}${isRoot ? ' dist-settled' : ''}`;
                      return (
                        <div className={cls} key={i}>
                          <span className="aux-index">
                            parent[{ufElements[i] !== undefined ? ufElements[i] : i}]
                          </span>
                          <span className="aux-value">{parentLabel}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <PseudocodePanel
              title={`Pseudocode — ${actionLabel}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='graph' subKey={action} currentLine={steps[playback.stepIndex]?.line ?? 0} />

          {/* Status line */}
          <p className="message">{step.message}</p>

          {/* Media controls at the bottom */}
          <PlayerControls
            isPlaying={playback.isPlaying}
            onTogglePlay={playback.togglePlay}
            onStepForward={playback.stepForward}
            onStepBack={playback.stepBack}
            onReset={playback.reset}
            speed={playback.speed}
            onSpeedChange={playback.setSpeed}
            stepIndex={playback.stepIndex}
            totalSteps={steps.length}
            steps={steps}
            onGoTo={playback.goTo}
            disabled={!hasSteps}
          />
          <CopyTraceButton steps={steps} />
        </>
      )}
    </section>
  );
}
