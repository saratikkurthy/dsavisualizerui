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
  validateGraphColoring,
} from '../lib/validateInput.js';

// Graph coloring visualizer (Phase 33) — POST
// /api/graph/graphcoloring. Colour the vertices so no two
// neighbours share a colour, using as few colours as the
// greedy order allows: Welsh-Powell colours the vertices in
// descending-degree order, always taking the smallest
// colour none of its neighbours uses.
//
// Step contract (design Track A, sim-verified): build
// (line 2, `data` = [0,...] — colours, 0 = uncoloured,
// `aux` = the Welsh-Powell order) + one Step per vertex
// coloured (line 3, `data` = colours so far, `highlight` =
// [v]) + final (line 0, `data` = final colours). `nodes` /
// `edges` = the full graph. The demo is two triangles with a
// bridge: order [1,3,0,2,4,5], colours [2,1,3,2,1,3] —
// 3 colours, 8 steps.
//
// Node fill comes from a palette keyed by the colour number
// in `data` (0 = uncoloured, neutral); the colour number is
// also shown under each node. The vertex just coloured is
// ringed. The order is read from the build step's `aux`
// (colour steps do not repeat it). `data` is indexed by the
// node's position in sorted-id order (the backend's dense
// indexing — identical to id order on contiguous ids). All
// numbers on screen come from `data` / `aux` / `highlight` /
// `nodes` / `edges`.

const PSEUDOCODE = [
  'Welsh-Powell: colour in descending-degree order',
  'build: order the vertices by degree (ties: lower id first)',
  'colour: give the vertex the smallest colour its neighbours do not use',
];

const DEFAULT_EDGES = '0-1,1-2,2-0,3-4,4-5,5-3,1-3';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

// Fill palette by colour number (1-based; 0 = uncoloured).
const PALETTE = [
  '#ef4444', // 1 red
  '#3b82f6', // 2 blue
  '#22c55e', // 3 green
  '#a855f7', // 4 purple
  '#f59e0b', // 5 amber
  '#06b6d4', // 6 cyan
  '#ec4899', // 7 pink
  '#84cc16', // 8 lime
  '#f97316', // 9 orange
  '#6366f1', // 10 indigo
];

export default function GraphColoringVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=graphcoloring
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
  const colors = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;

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

  // Map node id -> node, for drawing edges; and node id ->
  // dense position (sorted-id order), for indexing `data`.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const sortedIds = nodes.map((n) => n.id).sort((a, b) => a - b);
  const colorOf = (id) => colors[sortedIds.indexOf(id)] ?? 0;

  // The Welsh-Powell order rides on the build step's aux
  // only; read it from the first step that carries one.
  const order = (() => {
    for (const s of steps) {
      if (s && Array.isArray(s.aux) && s.aux.length > 0) return s.aux;
    }
    return [];
  })();

  const colorsUsed = colors.length > 0 ? Math.max(...colors) : 0;
  const coloredCount = colors.filter((c) => c > 0).length;

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateGraphColoring(graphEdges);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/graphcoloring', {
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

  return (
    <section className="visualizer">
      <h2>Graph Coloring (Welsh-Powell) <FavoriteButton moduleKey='graphcoloring' /></h2>
      <p className="note">
        Colour the vertices so neighbours never share a colour.
        Welsh-Powell colours the highest-degree vertices first,
        each taking the smallest colour its neighbours do not use.
        The demo is two triangles joined by a bridge: order
        [1, 3, 0, 2, 4, 5], 3 colours, 8 steps.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1, 1-2 — undirected, unweighted):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1,1-2,2-0,3-4,4-5,5-3,1-3"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Welsh-Powell'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'graphcoloring',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='graphcoloring'
          algorithm="Graph Coloring (Welsh-Powell)"
          getParams={() => ({
            module: 'graphcoloring',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="graphcoloring"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'graphcoloring')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Run Welsh-Powell.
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
                <p className="empty-note">No graph yet — click Run Welsh-Powell.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Graph being coloured"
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
                        className="graph-edge"
                      />
                    );
                  })}
                  {nodes.map((node) => {
                    const c = colorOf(node.id);
                    const isCurrent = highlighted.includes(node.id);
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
                          className="graph-node"
                          style={
                            c > 0
                              ? { fill: PALETTE[(c - 1) % PALETTE.length] }
                              : undefined
                          }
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
                        {c > 0 && (
                          <text
                            x={node.x}
                            y={node.y + NODE_RADIUS + 12}
                            className="graph-edge-label"
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            {`c${c}`}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              )}
              {order.length > 0 && (
                <p className="kmp-phase">
                  Order: {order.join(', ')}
                </p>
              )}
              <p className="kmp-phase">
                {isFinal
                  ? `Proper colouring with ${colorsUsed} colours`
                  : `Coloured: ${coloredCount} of ${nodes.length} · colours used so far: ${colorsUsed}`}
              </p>
            </div>
            <PseudocodePanel
              title="Pseudocode — Welsh-Powell"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='graphcoloring' subKey='graphcoloring' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
