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

// Boruvka's minimum spanning tree visualizer (Phase 29) — the
// ONE new endpoint of this phase (POST /api/graph/boruvka).
// Boruvka's is the oldest MST algorithm (1926): every component
// picks its cheapest outgoing edge SIMULTANEOUSLY. Each
// component's pick is computed from the PHASE-START partition —
// the picks are then emitted in component order (smallest node
// first) and an edge already added by an earlier pick in the
// same phase is skipped. A sequential implementation (union
// immediately and re-pick) gives a DIFFERENT trace — component
// {2} would not pick 1-2 at all — so the visualizer follows the
// simultaneous semantics and never re-derives picks.
//
// Step contract (design §A, sim-verified): 1 build step (line 2,
// data = [0, 6], highlight = [], mstEdges = []) + per pick one
// consider step (line 2) and one add/skip step (line 3) + final
// (line 0). `data` is [totalWeight, liveComponentCount] — the
// component count is the LIVE union-find count at that moment
// (it drops on every add, not at phase end). `highlight` is
// [u, v] on consider/add/skip steps. `sorted` holds the nodes
// with at least one MST edge, ascending (Kruskal-style).
// `mstEdges` holds the MST edges in ADD order. A skip step is
// recognised from the step data alone: on a line-3 step the
// mstEdges list did NOT grow since the previous step (an add
// step appends exactly one edge) — the visualizer draws the
// skipped edge dashed red with its label struck through. The
// skipped edge IS in mstEdges (it was added by an earlier pick
// in the same phase), so membership cannot tell add from skip;
// only the length change can. The demo (the same
// DEFAULT_EDGES graph as GraphVisualizer) runs 2 phases and
// finishes with the same MST as Prim's/Kruskal's, total 13, in
// 18 steps. All numbers on screen come from `data` /
// `highlight` / `sorted` / `mstEdges` / `nodes` / `edges` —
// never from message text.

const PSEUDOCODE = [
  "# Boruvka's MST: every component picks its cheapest edge",
  'each component picks its cheapest outgoing edge',
  'add it unless it is already in the MST',
  '// repeat until one component remains',
];

const DEFAULT_EDGES =
  '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function BoruvkaVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=boruvka&edges=...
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
  // data = [totalWeight, liveComponentCount].
  const stats = step && Array.isArray(step.data) && step.data.length >= 2
    ? step.data
    : null;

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

  // Skip step: a line-3 step whose mstEdges did NOT grow since
  // the previous step (an add step appends exactly one edge).
  // The highlighted edge was already added by an earlier pick
  // in this phase — unlike Kruskal's, where a skipped edge is
  // never in the MST, here it IS in mstEdges, so membership
  // cannot tell add from skip; only the length change can.
  const prevMstEdges =
    playback.stepIndex > 0 &&
    Array.isArray(steps[playback.stepIndex - 1]?.mstEdges)
      ? steps[playback.stepIndex - 1].mstEdges
      : [];
  const skipEdgeKey =
    step &&
    step.line === 3 &&
    highlighted.length === 2 &&
    mstEdges.length === prevMstEdges.length
      ? `${Math.min(highlighted[0], highlighted[1])}-${Math.max(highlighted[0], highlighted[1])}`
      : null;

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateGraphEdges(graphEdges, {
      algo: "Boruvka's",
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
      const data = await postTrace('/api/graph/boruvka', {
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
      <h2>Boruvka&apos;s Minimum Spanning Tree <FavoriteButton moduleKey='boruvka' /></h2>
      <p className="note">
        Boruvka&apos;s grows every component at once: in each phase
        every component picks its cheapest outgoing edge, all picks
        computed from the same phase-start partition, then the
        picked edges are added — an edge already added by an
        earlier pick in the same phase is skipped. Each phase at
        least halves the number of components. The demo runs 2
        phases for a total weight of 13.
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
          {loading ? 'Loading…' : "Run Boruvka's"}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'boruvka',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='boruvka'
          algorithm="Boruvka's Minimum Spanning Tree"
          getParams={() => ({
            module: 'boruvka',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="boruvka"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'boruvka')} />

      {!hasSteps && (
        <p className="empty-note">
          No MST yet — enter edges, then click Run Boruvka&apos;s.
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
                <p className="empty-note">No graph yet — click Run Boruvka&apos;s.</p>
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
                    // skipped edge (line 3, mstEdges unchanged —
                    // it was already added by an earlier pick in
                    // this phase) draws dashed red with its label
                    // struck through; everything else stays
                    // muted. The skip check comes FIRST: the
                    // skipped edge IS in the MST (that is why it
                    // is skipped), so testing inMst first would
                    // hide the skip.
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
                            isSkipped
                              ? 'graph-edge skipped'
                              : inMst
                                ? 'graph-edge mst'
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
              {/* Boruvka's state: step.data is [totalWeight,
                  liveComponentCount] — the component count drops
                  on every add, not at phase end. */}
              {stats && (
                <div className="aux-panel mst-stats">
                  <p className="aux-title">Boruvka&apos;s state:</p>
                  <div className="aux-boxes">
                    <div className="aux-box">
                      <span className="aux-index">total weight</span>
                      <span className="aux-value">{stats[0]}</span>
                    </div>
                    <div className="aux-box">
                      <span className="aux-index">components</span>
                      <span className="aux-value">{stats[1]}</span>
                    </div>
                  </div>
                </div>
              )}
              <p className="kmp-phase">{mstText}</p>
              {skipEdgeKey && (
                <p className="kmp-phase">
                  Edge {skipEdgeKey.replace('-', '–')} skipped — it
                  was already added by an earlier pick in this
                  phase.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Boruvka's"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='boruvka' subKey='boruvka' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
