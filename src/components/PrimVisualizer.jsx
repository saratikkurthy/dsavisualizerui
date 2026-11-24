import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import BackendErrorPanel from './BackendErrorPanel.jsx';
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
import { parseGraphEdges, validateGraphEdges } from '../lib/validateInput.js';

// Prim's minimum spanning tree visualizer (Phase 29) — wires up
// the Phase 8 backend endpoint (/api/graph/prim), which had no
// frontend until now. Prim's grows ONE tree from the start node:
// repeatedly add the unsettled node with the smallest key, where
// key[v] is the cheapest single edge connecting v to the tree.
// Keys are EDGE weights, not path distances from the start (that
// is Dijkstra) — the service javadoc says so explicitly, and the
// key table below is labelled "min edge weight" for that reason.
//
// Step contract (design §A, read from the REAL service output —
// the frontend adapts to it, never the reverse): NO build step,
// step 0 is already a relax step. Relax steps (line 3) come
// BEFORE the add step for the node being processed. `data` is
// the key array (index = node id, JSON null = infinity),
// `highlight` is [the neighbour id] on relax steps and [u] on
// add steps (line 2), `sorted` is the MST order so far, and
// `mstEdges` holds the MST edges so far as [parent, child] pairs
// in add order. The demo (the same DEFAULT_EDGES graph as
// GraphVisualizer) adds 0, 2, 1, 3, 4, 5 for a total of 13 in
// 16 steps (9 relax + 6 add + 1 final). All numbers on screen
// come from `data` / `highlight` / `sorted` / `mstEdges` /
// `nodes` / `edges` — never from message text.

const PSEUDOCODE = [
  "# Prim's MST: grow the tree one cheapest edge at a time",
  'add the unsettled node with the smallest key',
  'relax its edges: key[v] = min(key[v], w)',
  '// repeat until every node is in the MST',
];

const DEFAULT_EDGES =
  '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3';
const DEFAULT_START = '0';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function PrimVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=prim&edges=...&start=0
  // &autorun=1. A lecture "Try it live" input takes precedence
  // over a share link's edges. Params that fail to parse are
  // ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialEdges =
    parseGraphEdges(initialInput || '').length > 0
      ? initialInput
      : parseGraphEdges(shareParams.edges || '').length > 0
        ? shareParams.edges
        : DEFAULT_EDGES;
  const [input, setInput] = useState(initialEdges);
  const [startInput, setStartInput] = useState(
    /^-?\d+$/.test(shareParams.start || '')
      ? shareParams.start
      : DEFAULT_START,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the graph once on load. The ref guards against
  // a second run (StrictMode double-invokes effects in
  // development). runSolve is a hoisted function declaration, so
  // it is defined by the time this effect runs.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoRan.current && shareParams.autorun === '1') {
      autoRan.current = true;
      runSolve();
    }
    // Mount-only: the share params never change during the
    // component's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const visited = step && Array.isArray(step.sorted) ? step.sorted : [];
  const keys = step && Array.isArray(step.data) ? step.data : null;
  const isFinal = step && step.line === 0;

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // Edge weight by normalised "min-max" key (the backend emits
  // edges with from < to already, but the lookup is direction
  // agnostic — mstEdges pairs are [parent, child]).
  const weightByKey = new Map();
  edges.forEach((e) => {
    weightByKey.set(`${Math.min(e.from, e.to)}-${Math.max(e.from, e.to)}`, e.weight);
  });

  // Edges in the MST so far (Prim's / Kruskal's only):
  // step.mstEdges is a list of [from, to] pairs. Normalised both
  // ways for the lookup below.
  const mstEdges =
    step && Array.isArray(step.mstEdges) ? step.mstEdges : [];
  const mstEdgeKeys = new Set();
  mstEdges.forEach(([a, b]) => {
    mstEdgeKeys.add(`${Math.min(a, b)}-${Math.max(a, b)}`);
  });
  const mstTotal = mstEdges.reduce(
    (sum, [a, b]) =>
      sum + (weightByKey.get(`${Math.min(a, b)}-${Math.max(a, b)}`) ?? 0),
    0,
  );
  const mstText =
    mstEdges.length === 0
      ? 'MST edges: none yet.'
      : `${isFinal ? 'MST complete: ' : 'MST edges: '}${mstEdges
          .map(
            ([a, b]) =>
              `${a}-${b} (${weightByKey.get(`${Math.min(a, b)}-${Math.max(a, b)}`) ?? '?'})`,
          )
          .join(', ')} · total ${mstTotal}`;

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const startRaw = startInput.trim();
    const start = /^-?\d+$/.test(startRaw) ? Number(startRaw) : NaN;
    const validationError = validateGraphEdges(graphEdges, {
      algo: "Prim's",
      start,
    });
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/prim', {
        graphEdges,
        start,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this graph.');
      }
      setSteps(list);
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
      setSteps([]);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  function nodeClass(id) {
    if (highlighted.includes(id)) return 'graph-node highlighted';
    if (visited.includes(id)) return 'graph-node visited';
    return 'graph-node';
  }

  return (
    <section className="visualizer">
      <h2>Prim&apos;s Minimum Spanning Tree <FavoriteButton moduleKey='prim' /></h2>
      <p className="note">
        Prim&apos;s grows one tree from the start node: at each step
        it adds the unsettled node with the smallest key, where
        key[v] is the cheapest single edge connecting v to the
        tree — an edge weight, not a path distance from the start
        (that is Dijkstra). The demo adds 0, 2, 1, 3, 4, 5 for a
        total weight of 13.
      </p>

      {/* Input row */}
      <div className="input-row">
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
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : "Run Prim's"}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'prim',
            edges: input,
            start: startInput,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='prim'
          algorithm="Prim's Minimum Spanning Tree"
          getParams={() => ({
            module: 'prim',
            edges: input,
            start: startInput,
            input,
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="prim"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'prim')} />

      {!hasSteps && (
        <p className="empty-note">
          No MST yet — enter edges and a start node, then click Run Prim&apos;s.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {nodes.length === 0 ? (
                <p className="empty-note">No graph yet — click Run Prim&apos;s.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Graph with minimum spanning tree"
                >
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    const midX = (from.x + to.x) / 2;
                    const midY = (from.y + to.y) / 2;
                    // Edges in the MST so far draw in green;
                    // everything else stays muted.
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
              {/* Key table: step.data is the key array (index =
                  node id, null = infinity). Nodes already in the
                  MST get a green border, the node being relaxed
                  or added is amber. */}
              {keys && (
                <div className="aux-panel dist-table">
                  <p className="aux-title">Keys (min edge weight):</p>
                  <div className="aux-boxes">
                    {keys.map((d, i) => {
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
              <p className="kmp-phase">{mstText}</p>
            </div>
            <PseudocodePanel
              title="Pseudocode — Prim's"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='prim' subKey='prim' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
