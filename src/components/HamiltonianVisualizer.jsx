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
  validateHamiltonian,
} from '../lib/validateInput.js';

// Hamiltonian cycle visualizer (Phase 34) — POST
// /api/graph/hamiltonian. A Hamiltonian cycle visits every
// vertex exactly once and returns to the start. The search
// backtracks from vertex 0, always trying the smallest
// unvisited neighbour first; when the path dead-ends it
// removes the last vertex and retries.
//
// Step contract (design Track A2, sim-verified): build
// (line 2) + one Step per event + final (line 0). A place
// event (line 3) carries `data` = the current path and
// `highlight` = [placed vertex]; a backtrack event
// (line 4) carries `data` = the path after the pop and
// `highlight` = [removed vertex]. The final step carries
// `data` = the cycle (path + [0]) or [] when none exists.
// `nodes` / `edges` = the full graph. The demo (edges
// 0-1,0-2,1-3,2-3,3-4,1-4): 13 steps — the search first
// walks 0→1→3→2, dead-ends twice, and finds the cycle
// [0,1,4,3,2,0].
//
// The path edges draw green and the path vertices fill
// green; the vertex just placed is ringed amber, and on a
// backtrack step the removed vertex fills amber. All
// numbers on screen come from `data` / `highlight` /
// `nodes` / `edges`.

const PSEUDOCODE = [
  'Hamiltonian cycle: backtracking search from vertex 0',
  'build: start the path at vertex 0',
  'place: extend the path to the smallest unvisited neighbour',
  'backtrack: no neighbour works — remove the last vertex and retry',
];

const DEFAULT_EDGES = '0-1,0-2,1-3,2-3,3-4,1-4';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function HamiltonianVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=hamiltonian
  // &edges=...&autorun=1. A lecture "Try it live" input
  // takes precedence over a share link's edges. Params that
  // fail to parse are ignored (the defaults are used).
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
  // against a second run (StrictMode double-invokes effects
  // in development). runSolve is a hoisted function
  // declaration, so it is defined by the time this effect
  // runs.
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
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const path = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  const isPlace = step && step.line === 3;
  const isBacktrack = step && step.line === 4;
  const found = isFinal && path.length > 0;

  // Nodes: the backend's positions when present; a circle
  // layout over the node ids seen in the edges otherwise.
  const nodes =
    step && Array.isArray(step.nodes) && step.nodes.length > 0
      ? step.nodes
      : (() => {
          const ids = [];
          edges.forEach((e) => {
            if (!ids.includes(e.from)) ids.push(e.from);
            if (!ids.includes(e.to)) ids.push(e.to);
          });
          const sortedIds = ids.sort((a, b) => a - b);
          const cx = SVG_WIDTH / 2;
          const cy = SVG_HEIGHT / 2;
          return sortedIds.map((id, i) => ({
            id,
            value: id,
            x: Math.round(
              cx +
                120 *
                  Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / sortedIds.length),
            ),
            y: Math.round(
              cy +
                120 *
                  Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / sortedIds.length),
            ),
          }));
        })();

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // The path's edges as undirected keys, from consecutive
  // pairs in `data` (on the final step the closing pair back
  // to 0 is in `data` too).
  const pathEdgeKeys = new Set();
  for (let i = 0; i + 1 < path.length; i++) {
    pathEdgeKeys.add(
      `${Math.min(path[i], path[i + 1])}-${Math.max(path[i], path[i + 1])}`,
    );
  }

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateHamiltonian(graphEdges);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/hamiltonian', {
        graphEdges,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these edges.');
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
    if (isBacktrack && highlighted.includes(id)) {
      return 'graph-node highlighted';
    }
    if (path.includes(id)) return 'graph-node visited';
    return 'graph-node';
  }

  function edgeClass(edge) {
    const key = `${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`;
    return pathEdgeKeys.has(key) ? 'graph-edge path' : 'graph-edge';
  }

  const pathText = `[${path.join(' → ')}]`;

  return (
    <section className="visualizer">
      <h2>Hamiltonian Cycle <FavoriteButton moduleKey='hamiltonian' /></h2>
      <p className="note">
        A Hamiltonian cycle visits every vertex exactly once and
        returns to the start. The search backtracks from vertex 0,
        trying the smallest unvisited neighbour first; on a dead
        end it removes the last vertex and retries. Path edges
        draw green; the removed vertex on a backtrack draws
        amber. The demo dead-ends twice before finding
        [0, 1, 4, 3, 2, 0].
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1, 0-2 — undirected, unweighted):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1,0-2,1-3,2-3,3-4,1-4"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Hamiltonian'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'hamiltonian',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='hamiltonian'
          algorithm="Hamiltonian Cycle"
          getParams={() => ({
            module: 'hamiltonian',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="hamiltonian"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'hamiltonian')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Run Hamiltonian.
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
                <p className="empty-note">No graph yet — click Run Hamiltonian.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Graph with Hamiltonian path"
                >
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    return (
                      <line
                        key={`e-${i}`}
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        className={edgeClass(edge)}
                      />
                    );
                  })}
                  {nodes.map((node) => {
                    const isCurrent =
                      isPlace && highlighted.includes(node.id);
                    return (
                      <g key={node.id}>
                        {isCurrent && (
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={NODE_RADIUS + 5}
                            fill="none"
                            stroke="#f59e0b"
                            strokeWidth={3}
                          />
                        )}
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
                    );
                  })}
                </svg>
              )}
              <p className="kmp-phase">
                {isFinal
                  ? found
                    ? `Hamiltonian cycle: ${pathText}`
                    : 'No Hamiltonian cycle exists'
                  : `Path: ${pathText}`}
              </p>
              {isPlace && highlighted.length > 0 && (
                <p className="kmp-phase">Placed {highlighted[0]}</p>
              )}
              {isBacktrack && highlighted.length > 0 && (
                <p className="kmp-phase">
                  Backtrack: remove {highlighted[0]} (dead end)
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Hamiltonian Cycle"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='hamiltonian' subKey='hamiltonian' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
