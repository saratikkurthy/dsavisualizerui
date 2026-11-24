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

// Kruskal's minimum spanning tree visualizer (Phase 29) — wires
// up the Phase 8 backend endpoint (/api/graph/kruskal), which had
// no frontend until now. Kruskal's sorts all edges by weight
// (stable: equal weights keep input order) and adds each edge
// unless its endpoints are already connected (union-find) —
// then it would form a cycle and is skipped. Once n − 1 edges
// are in the MST the loop breaks early: the remaining edges are
// NEVER considered, so they simply never appear in the trace.
//
// Step contract (design §A, read from the REAL service output —
// the frontend adapts to it, never the reverse): `data` is []
// on EVERY step. `highlight` is [u, v] on every consider / add /
// skip step. `sorted` holds the nodes with at least one MST
// edge, ascending. `mstEdges` holds the MST edges in ADD order.
// Consider steps are line 2, add/skip steps line 3, final line
// 0. A skip step is recognised from the step data alone: on a
// line-3 step the highlighted edge is NOT in mstEdges (an add
// step's mstEdges already contains it) — the visualizer draws
// the skipped edge dashed red with its label struck through,
// and does NOT invent a cycle path (the service sends none).
// The demo (the same DEFAULT_EDGES graph as GraphVisualizer)
// adds 1-2, 0-2, 3-4, 4-5, skips 0-1, adds 1-3 for a total of
// 13 in 13 steps; edges 3-5, 2-3, 2-4 are never considered. All
// numbers on screen come from `data` / `highlight` / `sorted` /
// `mstEdges` / `nodes` / `edges` — never from message text.

const PSEUDOCODE = [
  "# Kruskal's MST: cheapest edge first, skip cycles",
  'consider the next cheapest edge',
  'add it unless it forms a cycle',
  '// stop when the MST has n - 1 edges',
];

const DEFAULT_EDGES =
  '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function KruskalVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=kruskal&edges=...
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
  const isFinal = step && step.line === 0;

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // Edge weight by normalised "min-max" key.
  const weightByKey = new Map();
  edges.forEach((e) => {
    weightByKey.set(`${Math.min(e.from, e.to)}-${Math.max(e.from, e.to)}`, e.weight);
  });

  // Edges in the MST so far: step.mstEdges is a list of [from,
  // to] pairs in add order. Normalised both ways for the lookup.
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

  // Skip step: a line-3 step whose highlighted edge is NOT in
  // mstEdges (an add step's mstEdges already contains it).
  const skipEdgeKey =
    step &&
    step.line === 3 &&
    highlighted.length === 2 &&
    !mstEdgeKeys.has(
      `${Math.min(highlighted[0], highlighted[1])}-${Math.max(highlighted[0], highlighted[1])}`,
    )
      ? `${Math.min(highlighted[0], highlighted[1])}-${Math.max(highlighted[0], highlighted[1])}`
      : null;

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateGraphEdges(graphEdges, {
      algo: "Kruskal's",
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
      const data = await postTrace('/api/graph/kruskal', {
        graphEdges,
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
      <h2>Kruskal&apos;s Minimum Spanning Tree <FavoriteButton moduleKey='kruskal' /></h2>
      <p className="note">
        Kruskal&apos;s sorts all edges by weight and adds each one
        unless it would form a cycle — union-find tells whether its
        endpoints are already connected. Equal weights keep input
        order, and the loop stops as soon as the MST has n − 1
        edges, so the heaviest edges may never be considered. The
        demo adds 1-2, 0-2, 3-4, 4-5, skips 0-1, adds 1-3 for a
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
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : "Run Kruskal's"}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'kruskal',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='kruskal'
          algorithm="Kruskal's Minimum Spanning Tree"
          getParams={() => ({
            module: 'kruskal',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="kruskal"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'kruskal')} />

      {!hasSteps && (
        <p className="empty-note">
          No MST yet — enter edges, then click Run Kruskal&apos;s.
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
                <p className="empty-note">No graph yet — click Run Kruskal&apos;s.</p>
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
                    const edgeKey = `${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`;
                    // Edges in the MST so far draw in green; a
                    // skipped edge (line 3, not in the MST) draws
                    // dashed red with its label struck through;
                    // everything else stays muted.
                    const inMst = mstEdgeKeys.has(edgeKey);
                    const isSkipped = skipEdgeKey === edgeKey;
                    return (
                      <g key={`e-${i}`}>
                        <line
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className={
                            inMst
                              ? 'graph-edge mst'
                              : isSkipped
                                ? 'graph-edge skipped'
                                : 'graph-edge'
                          }
                        />
                        {edge.weight != null && (
                          <text
                            x={midX}
                            y={midY - 8}
                            className="graph-edge-label"
                            textAnchor="middle"
                            dominantBaseline="central"
                            style={
                              isSkipped
                                ? { textDecoration: 'line-through' }
                                : undefined
                            }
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
              <p className="kmp-phase">{mstText}</p>
              {skipEdgeKey && (
                <p className="kmp-phase">
                  Edge {skipEdgeKey.replace('-', '–')} skipped — its
                  endpoints are already connected, so it would form
                  a cycle.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Kruskal's"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='kruskal' subKey='kruskal' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
