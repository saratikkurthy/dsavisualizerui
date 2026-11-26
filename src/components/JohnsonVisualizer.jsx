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
import {
  parseGraphEdges,
  validateJohnson,
} from '../lib/validateInput.js';

// Johnson's all-pairs shortest paths visualizer (Phase 31) —
// POST /api/graph/johnson. Bellman-Ford from an added source
// q gives potentials h; every edge is reweighted to
// w' = w + h[u] - h[v] (>= 0), so Dijkstra can run from
// every source on the reweighted graph; the true distances
// come back with dist = dist' - h[s] + h[v].
//
// Step contract (design Track B, sim-verified): build (line
// 2, `data` = h initial [0,0,0,0]) + one Step per
// Bellman-Ford relaxation round (line 3, `data` = h after
// that round, `highlight` = nodes whose h changed) + one
// reweight step (line 2, `aux` = reweighted edge weights in
// input order) + one Step per Dijkstra node visit per source
// (line 3, `data` = REWEIGHTED distances from that source
// after the settled node's relaxations, `sorted` = settled
// nodes) + final (line 0, `data` = flattened TRUE all-pairs
// matrix, row-major). A negative cycle ends with a final
// step and no reweight step — the visualizer detects that
// shape (no reweight step in the trace), never the message
// text. `nodes` / `edges` = full graph, edges with weight.
//
// The visualizer never re-derives the algorithm: h comes
// from the trace (the reweight step's data, or the latest
// Bellman-Ford round's data before it), the reweighted
// weights come from the reweight step's `aux`, and the true
// distances are the reweighted distances converted with h
// (the conversion the algorithm itself defines). Dijkstra
// runs are found by scanning the trace: a run starts at a
// line-3 step whose `sorted` has length 1, and its source
// is that step's highlight. All numbers on screen come
// from `data` / `aux` / `highlight` / `sorted` / `nodes` /
// `edges`.

const PSEUDOCODE = [
  'add a source q with 0-edges to all nodes; h = 0',
  'Bellman-Ford from q; reweight w\u2032 = w + h[u] \u2212 h[v]',
  'Dijkstra from each source; one node settled per visit',
  'dist = dist\u2032 \u2212 h[source] + h[v]',
  'return the all-pairs matrix',
];

const DEFAULT_EDGES = '0-1:1,0-2:4,1-2:-2,1-3:2,2-3:3,3-0:1';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

const INF = '\u221e';

// Potentials h at this step: the reweight step's data once it
// exists, else the latest Bellman-Ford round's data, else the
// build step's data. (h is indexed by NODE ID.)
function potentialsUpTo(steps, index) {
  let h = null;
  let reweighted = false;
  for (let i = 0; i <= index && i < steps.length; i++) {
    const s = steps[i];
    if (!s || !Array.isArray(s.data)) continue;
    if (s.line === 2 && Array.isArray(s.aux) && s.aux.length > 0) {
      h = s.data; // reweight step — the final h
      reweighted = true;
    } else if (!reweighted && s.line === 3) {
      h = s.data; // Bellman-Ford round — the latest h so far
    } else if (h === null && s.line === 2) {
      h = s.data; // build step — the initial h
    }
  }
  return h;
}

// Index of the reweight step at or before `index`, or -1.
function reweightIndexUpTo(steps, index) {
  let found = -1;
  for (let i = 0; i <= index && i < steps.length; i++) {
    const s = steps[i];
    if (s && s.line === 2 && Array.isArray(s.aux) && s.aux.length > 0) {
      found = i;
    }
  }
  return found;
}

// Dijkstra runs in the trace: [{ source, startIndex }]. A run
// starts at a line-3 step after the reweight step whose
// `sorted` has length 1; its source is that step's highlight.
function dijkstraRuns(steps) {
  const rw = reweightIndexUpTo(steps, steps.length - 1);
  const runs = [];
  if (rw < 0) return runs;
  for (let i = rw + 1; i < steps.length; i++) {
    const s = steps[i];
    if (
      s &&
      s.line === 3 &&
      Array.isArray(s.sorted) &&
      s.sorted.length === 1 &&
      Array.isArray(s.highlight) &&
      s.highlight.length === 1
    ) {
      runs.push({ source: s.highlight[0], startIndex: i });
    }
  }
  return runs;
}

export default function JohnsonVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=johnson&edges=...
  // &autorun=1. A lecture "Try it live" input takes
  // precedence over a share link's edges. Params that fail to
  // parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialEdges =
    parseGraphEdges(initialInput || '').length > 0
      ? initialInput
      : parseGraphEdges(shareParams.edges || shareParams.input || '')
          .length > 0
        ? shareParams.edges || shareParams.input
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
  // autorun=1 runs the graph once on load. The ref guards
  // against a second run (StrictMode double-invokes effects in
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
  const settled = step && Array.isArray(step.sorted) ? step.sorted : [];
  const isFinal = step && step.line === 0;

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const nodeIds = nodes.map((n) => n.id).sort((a, b) => a - b);

  const h = hasSteps ? potentialsUpTo(steps, playback.stepIndex) : null;
  const rwIdx = hasSteps
    ? reweightIndexUpTo(steps, playback.stepIndex)
    : -1;
  const reweighted =
    rwIdx >= 0 && Array.isArray(steps[rwIdx].aux) ? steps[rwIdx].aux : null;
  const runs = hasSteps ? dijkstraRuns(steps) : [];

  // The Dijkstra run the current step belongs to (the latest
  // run started at or before this step).
  const currentRun = (() => {
    let run = null;
    for (const r of runs) {
      if (r.startIndex <= playback.stepIndex) run = r;
    }
    return run;
  })();

  // Negative cycle: the final step arrived with no reweight
  // step anywhere in the trace (Bellman-Ford found a cycle
  // and the algorithm stopped). Trace shape, not message.
  const negativeCycle =
    isFinal && hasSteps && reweightIndexUpTo(steps, steps.length - 1) < 0;

  // True all-pairs matrix for the panel: on the final step it
  // is step.data (flattened, row-major); otherwise each
  // finished run contributes its row, converted from its last
  // visit step's reweighted distances with h.
  const trueMatrix = (() => {
    if (!hasSteps || !h) return null;
    if (isFinal && !negativeCycle && Array.isArray(step.data)) {
      const n = nodeIds.length;
      const rows = [];
      for (let r = 0; r < n; r++) {
        rows.push(step.data.slice(r * n, (r + 1) * n));
      }
      return rows;
    }
    const rows = nodeIds.map(() => nodeIds.map(() => null));
    for (const r of runs) {
      // Last visit step of this run at or before the current step.
      let lastIdx = -1;
      for (let i = r.startIndex; i <= playback.stepIndex && i < steps.length; i++) {
        const s = steps[i];
        if (s && s.line === 3) lastIdx = i;
        if (s && s.line !== 3) break;
      }
      if (lastIdx < 0) continue;
      const dist = steps[lastIdx].data;
      if (!Array.isArray(dist)) continue;
      const rowIdx = nodeIds.indexOf(r.source);
      if (rowIdx < 0) continue;
      // dist / h are indexed by NODE ID, not by position.
      nodeIds.forEach((v, j) => {
        const d = dist[v];
        rows[rowIdx][j] =
          d === null || d === undefined ? null : d - h[r.source] + h[v];
      });
    }
    return rows;
  })();

  // Current source's reweighted distances (step.data on a
  // Dijkstra visit step) and the same row converted to true
  // distances. dist / h are indexed by NODE ID.
  const currentDistances =
    currentRun && step && step.line === 3 && Array.isArray(step.data)
      ? step.data
      : null;
  const currentTrue =
    currentDistances && h && currentRun
      ? nodeIds.map((v) => {
          const d = currentDistances[v];
          return d === null || d === undefined
            ? null
            : d - h[currentRun.source] + h[v];
        })
      : null;

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateJohnson(graphEdges);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/johnson', {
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
    if (settled.includes(id)) return 'graph-node visited';
    return 'graph-node';
  }

  return (
    <section className="visualizer">
      <h2>Johnson&apos;s Algorithm <FavoriteButton moduleKey='johnson' /></h2>
      <p className="note">
        Johnson&apos;s runs all-pairs shortest paths on a graph
        with negative edges (but no negative cycle): Bellman-Ford
        from an added source gives potentials h, every edge is
        reweighted to w&apos; = w + h[u] − h[v] (all ≥ 0), then
        Dijkstra runs once per source and the distances convert
        back. The demo has h = [0, 0, −2, 0] and the 0→2 distance
        is −1 via 0→1→2, not 4 direct.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1:1, 1-2:-2 — negative weights allowed):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1:1,0-2:4,1-2:-2,1-3:2,2-3:3,3-0:1"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : "Run Johnson's"}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'johnson',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='johnson'
          algorithm="Johnson's Algorithm"
          getParams={() => ({
            module: 'johnson',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="johnson"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'johnson')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Run Johnson&apos;s.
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
                <p className="empty-note">No graph yet — click Run Johnson&apos;s.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Graph with negative edges"
                >
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    const midX = (from.x + to.x) / 2;
                    const midY = (from.y + to.y) / 2;
                    return (
                      <g key={`e-${i}`}>
                        <line
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className="graph-edge"
                        />
                        <text
                          x={midX}
                          y={midY - 8}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {edge.weight ?? '?'}
                        </text>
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
                        {node.value ?? node.id}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
              {/* Potentials h + reweighted edges. */}
              {h && (
                <p className="kmp-phase">
                  Potentials h = [
                  {nodeIds.map((id) => (h[id] === null || h[id] === undefined ? INF : h[id])).join(', ')}]
                </p>
              )}
              {reweighted && (
                <p className="kmp-phase">
                  Reweighted edges (w → w&apos;):{' '}
                  {edges
                    .map(
                      (e, i) =>
                        `${e.from}→${e.to}: ${e.weight} → ${reweighted[i] ?? '?'}`,
                    )
                    .join(', ')}
                </p>
              )}
              {currentRun && currentDistances && (
                <p className="kmp-phase">
                  Dijkstra from {currentRun.source} — reweighted distances:{' '}
                  [{nodeIds.map((id) => (currentDistances[id] === null || currentDistances[id] === undefined ? INF : currentDistances[id])).join(', ')}]
                  {currentTrue &&
                    ` · true: [${currentTrue.map((v) => (v === null ? INF : v)).join(', ')}]`}
                </p>
              )}
              {negativeCycle && (
                <p className="error">
                  Negative cycle detected — shortest paths are undefined.
                </p>
              )}
              {/* Source selector: jump to a Dijkstra run. */}
              {runs.length > 0 && (
                <p className="kmp-phase">
                  Dijkstra run:{' '}
                  {runs.map((r) => (
                    <button
                      key={r.source}
                      type="button"
                      className={
                        currentRun && currentRun.source === r.source
                          ? 'primary'
                          : ''
                      }
                      onClick={() => playback.goTo(r.startIndex)}
                    >
                      {r.source}
                    </button>
                  ))}
                </p>
              )}
              {/* All-pairs distance matrix (true distances). */}
              {trueMatrix && (
                <table className="fw-table" aria-label="All-pairs distance matrix">
                  <thead>
                    <tr>
                      <th>from \ to</th>
                      {nodeIds.map((id) => (
                        <th key={id}>{id}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {trueMatrix.map((row, r) => (
                      <tr key={nodeIds[r]}>
                        <th>{nodeIds[r]}</th>
                        {row.map((v, c) => (
                          <td key={c}>{v === null ? '–' : v}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Johnson's"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='johnson' subKey='johnson' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
