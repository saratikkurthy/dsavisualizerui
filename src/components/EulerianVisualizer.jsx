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
  validateEulerian,
} from '../lib/validateInput.js';

// Eulerian path visualizer (Phase 32) — POST
// /api/graph/eulerian. Can you draw the graph without
// lifting the pen or retracing an edge? Hierholzer's
// algorithm walks unused edges, pushing each node onto a
// stack; when it gets stuck, it pops nodes into the
// circuit. A trail exists exactly when the graph is
// connected and has 0 odd-degree nodes (a circuit) or 2
// (a trail between them).
//
// Step contract (design Track A, sim-verified): build
// (line 2, `data` = [0]; the message states the degrees) +
// one Step per edge traversed (line 3, `data` = [edge
// index], `highlight` = [from, to], `sorted` = nodes
// currently on the stack) + final (line 0, `data` = the
// trail). `nodes` / `edges` = the full graph. The demo is
// two triangles sharing node 2: 8 steps, circuit
// [0, 1, 2, 3, 4, 2, 0].
//
// The edge just traversed draws amber; edges already used
// (accumulated from the traverse steps' `data`) draw green;
// stack nodes (`sorted`) are marked visited. Degrees are
// computed from `edges`. All numbers on screen come from
// `data` / `highlight` / `sorted` / `nodes` / `edges`.

const PSEUDOCODE = [
  'Hierholzer: walk unused edges, backtrack when stuck',
  'check degrees: 0 or 2 odd-degree nodes',
  'traverse an unused edge; push the next node',
  'when stuck, pop the node into the circuit',
  'reverse the popped nodes for the trail',
];

const DEFAULT_EDGES = '0-1,1-2,2-0,2-3,3-4,4-2';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function EulerianVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=eulerian&edges=...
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
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const sorted = step && Array.isArray(step.sorted) ? step.sorted : [];
  const isFinal = step && step.line === 0;
  const isTraverse = step && step.line === 3;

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

  // Degrees, computed from `edges`; the odd-degree list is
  // what decides whether a trail exists.
  const degreeOf = {};
  nodes.forEach((n) => {
    degreeOf[n.id] = 0;
  });
  edges.forEach((e) => {
    if (degreeOf[e.from] !== undefined) degreeOf[e.from] += 1;
    if (degreeOf[e.to] !== undefined) degreeOf[e.to] += 1;
  });
  const nodeIds = nodes.map((n) => n.id).sort((a, b) => a - b);
  const oddNodes = nodeIds.filter((id) => (degreeOf[id] ?? 0) % 2 === 1);

  // Edges used so far: data[0] of every traverse step up to
  // this one. The current step's edge is the one just
  // traversed.
  const usedEdges = new Set();
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i++) {
    const s = steps[i];
    if (s && s.line === 3 && Array.isArray(s.data) && s.data.length > 0) {
      usedEdges.add(s.data[0]);
    }
  }
  const currentEdge =
    isTraverse && Array.isArray(step.data) && step.data.length > 0
      ? step.data[0]
      : -1;

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateEulerian(graphEdges);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/eulerian', {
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
    if (sorted.includes(id)) return 'graph-node visited';
    return 'graph-node';
  }

  function edgeClass(edge, i) {
    if (i === currentEdge) return 'graph-edge augment';
    if (usedEdges.has(i)) return 'graph-edge mst';
    return 'graph-edge';
  }

  return (
    <section className="visualizer">
      <h2>Eulerian Path <FavoriteButton moduleKey='eulerian' /></h2>
      <p className="note">
        Can you draw the graph without lifting the pen or
        retracing an edge? Hierholzer&apos;s algorithm walks
        unused edges, stacking each node it visits; when it gets
        stuck, it pops nodes into the circuit. A trail exists
        exactly when the graph is connected with 0 odd-degree
        nodes (a circuit) or 2 (a trail). The demo — two
        triangles sharing node 2 — has the circuit
        0 → 1 → 2 → 3 → 4 → 2 → 0.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1, 1-2 — undirected, unweighted):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1,1-2,2-0,2-3,3-4,4-2"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Hierholzer'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'eulerian',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='eulerian'
          algorithm="Eulerian Path"
          getParams={() => ({
            module: 'eulerian',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="eulerian"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'eulerian')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Run Hierholzer.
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
                <p className="empty-note">No graph yet — click Run Hierholzer.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Undirected graph with traversed edges"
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
                        className={edgeClass(edge, i)}
                      />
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
              {/* Degrees (computed from `edges`), the stack
                  (`sorted`), and the final trail (`data`). */}
              <p className="kmp-phase">
                Degrees: {nodeIds
                  .map((id) => `${id}: ${degreeOf[id] ?? 0}`)
                  .join(', ')} · odd-degree:{' '}
                {oddNodes.length > 0 ? oddNodes.join(', ') : 'none'}
              </p>
              {!isFinal && (
                <p className="kmp-phase">
                  Stack: [{sorted.join(', ')}] · edges used:{' '}
                  {usedEdges.size} of {edges.length}
                </p>
              )}
              {isFinal && Array.isArray(step.data) && (
                <p className="kmp-phase">
                  {oddNodes.length === 0 ? 'Circuit' : 'Trail'}:{' '}
                  {step.data.join(' → ')}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Hierholzer"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='eulerian' subKey='eulerian' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
