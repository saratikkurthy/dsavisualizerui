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
  validateVertexCover,
} from '../lib/validateInput.js';

// Minimum vertex cover visualizer (Phase 33) — POST
// /api/graph/vertexcover. A vertex cover is a set of
// vertices touching every edge. The classic
// 2-approximation scans the edges and, whenever it finds
// one with neither end covered, takes BOTH ends — the
// result is never more than twice the optimum.
//
// Step contract (design Track A, sim-verified): build
// (line 2, `data` = [] — the cover) + one Step per edge
// checked (line 3, `data` = cover so far, `highlight` =
// [u, v]) + final (line 0, `data` = the cover). `nodes` /
// `edges` = the full graph. The demo is the path
// 0-1-2-3-4: picks (0,1) and (2,3), cover [0,1,2,3] —
// exactly twice the optimum [1,3], so the bound is tight.
//
// Cover vertices draw green; the edge being checked draws
// amber. Whether the edge was picked or already covered is
// derived from the trace: it was picked exactly when its
// endpoints entered `data` on this step. All numbers on
// screen come from `data` / `highlight` / `nodes` / `edges`.

const PSEUDOCODE = [
  '2-approximation: take both ends of every uncovered edge',
  'build: cover = {}',
  'edge: if neither end is covered, add both ends to the cover',
];

const DEFAULT_EDGES = '0-1,1-2,2-3,3-4';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function VertexCoverVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=vertexcover
  // &edges=...&autorun=1. A lecture "Try it live" input takes
  // precedence over a share link's edges. Params that fail
  // to parse are ignored (the defaults are used).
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
  const cover = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  const isEdge = step && step.line === 3;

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

  // Picked vs already covered, from the trace: on an edge
  // step, the edge was picked exactly when an endpoint is
  // in this step's cover but was not in the previous step's.
  const picked = (() => {
    if (!isEdge || playback.stepIndex === 0) return false;
    const prev = steps[playback.stepIndex - 1];
    const prevCover = prev && Array.isArray(prev.data) ? prev.data : [];
    return highlighted.some(
      (id) => cover.includes(id) && !prevCover.includes(id),
    );
  })();

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateVertexCover(graphEdges);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/vertexcover', {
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
    if (cover.includes(id)) return 'graph-node visited';
    return 'graph-node';
  }

  // The edge being checked (highlight = [u, v]) draws amber.
  function edgeClass(edge) {
    if (
      isEdge &&
      highlighted.length === 2 &&
      ((edge.from === highlighted[0] && edge.to === highlighted[1]) ||
        (edge.from === highlighted[1] && edge.to === highlighted[0]))
    ) {
      return 'graph-edge augment';
    }
    return 'graph-edge';
  }

  const fmt = (arr) => `[${arr.join(', ')}]`;

  return (
    <section className="visualizer">
      <h2>Minimum Vertex Cover <FavoriteButton moduleKey='vertexcover' /></h2>
      <p className="note">
        A vertex cover touches every edge. This 2-approximation
        scans the edges and takes BOTH ends of any edge it finds
        uncovered — never more than twice the optimum. Cover
        vertices draw green; the edge being checked draws amber.
        The demo is a path of 5 vertices: cover [0, 1, 2, 3],
        exactly twice the optimum [1, 3].
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1, 1-2 — undirected, unweighted):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1,1-2,2-3,3-4"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Vertex Cover'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'vertexcover',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='vertexcover'
          algorithm="Minimum Vertex Cover"
          getParams={() => ({
            module: 'vertexcover',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="vertexcover"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'vertexcover')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Run Vertex Cover.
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
                <p className="empty-note">No graph yet — click Run Vertex Cover.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Graph with vertex cover"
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
              <p className="kmp-phase">
                {isFinal
                  ? `Vertex cover: ${fmt(cover)} (size ${cover.length})`
                  : `Cover: ${fmt(cover)} (size ${cover.length})`}
              </p>
              {isEdge && highlighted.length === 2 && (
                <p className="kmp-phase">
                  Edge {highlighted[0]}–{highlighted[1]}:{' '}
                  {picked
                    ? 'picked — both ends added'
                    : 'already covered'}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Vertex Cover"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='vertexcover' subKey='vertexcover' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
