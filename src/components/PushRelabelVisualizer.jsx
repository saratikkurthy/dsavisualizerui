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
  validatePushRelabel,
} from '../lib/validateInput.js';

// Push-Relabel maximum flow visualizer (Phase 32) — POST
// /api/graph/pushrelabel. Unlike Dinic (which sends flow
// along augmenting paths), push-relabel floods the network
// first: the source edges are saturated, leaving excess
// flow at the source's neighbours. Each node has a height;
// flow may only be pushed DOWNHILL (from a node to a
// neighbour one lower), and a stuck node is relabelled
// (raised) until it can push again. When no node holds
// excess, the preflow is a maximum flow.
//
// Step contract (design Track A, sim-verified): build
// (line 2, `data` = flow after saturating the source
// edges, `aux` = heights) + one Step per push (line 3,
// `data` = flow per edge, `aux` = heights, `highlight` =
// [u, v]) + one Step per relabel (line 4, `highlight` =
// [u]) + final (line 0). `nodes` / `edges` = full graph
// (GraphService circular layout, edges with weight =
// capacity, input order). The demo is the Dinic network:
// 22 steps, max flow 19.
//
// Excess is NOT in the trace — the visualizer computes it
// from `data` (inflow − outflow per node), exactly as the
// design pins. Heights come from `aux`, in node-id order
// over the step's nodes. The pushed edge and amount on a
// push step are computed by diffing `data` against the
// previous step (the Dinic bottleneck precedent), never
// from message text. All numbers on screen come from
// `data` / `aux` / `highlight` / `nodes` / `edges`.

const PSEUDOCODE = [
  'height[source] = n; all other heights 0',
  'saturate every source edge (preflow)',
  'push: send flow downhill where h[u] = h[v] + 1',
  'relabel: h[u] = 1 + min height of residual neighbours',
  'discharge active nodes until no excess remains',
];

const DEFAULT_EDGES =
  '0-1:10,0-2:10,1-2:2,1-3:4,1-4:8,2-4:9,3-5:10,4-3:6,4-5:10';
const DEFAULT_SOURCE = 0;
const DEFAULT_SINK = 5;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

function parseNodeId(text, fallback) {
  const n = Number(String(text ?? '').trim());
  return Number.isInteger(n) && n >= 0 && n <= 9 ? n : fallback;
}

export default function PushRelabelVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=pushrelabel&edges=...
  // &start=0&target=5&autorun=1. A lecture "Try it live" input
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
  const [sourceInput, setSourceInput] = useState(
    shareParams.start !== undefined
      ? String(parseNodeId(shareParams.start, DEFAULT_SOURCE))
      : String(DEFAULT_SOURCE),
  );
  const [sinkInput, setSinkInput] = useState(
    shareParams.target !== undefined
      ? String(parseNodeId(shareParams.target, DEFAULT_SINK))
      : String(DEFAULT_SINK),
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the network once on load. The ref guards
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
  const flows = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  // The source/sink the displayed trace was solved with (the
  // S/T markers read from here, so editing the inputs after a
  // run cannot mislabel the graph — the LRU solvedOps precedent).
  const [solvedEnds, setSolvedEnds] = useState(null);
  const source = solvedEnds ? solvedEnds.source : DEFAULT_SOURCE;
  const sink = solvedEnds ? solvedEnds.sink : DEFAULT_SINK;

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

  // Heights from `aux`, in node-id order over the step's
  // nodes (the design's [6, 0, 0, 0, 0, 0] for ids 0..5).
  const heightOf = {};
  if (step && Array.isArray(step.aux)) {
    [...nodes]
      .sort((a, b) => a.id - b.id)
      .forEach((n, k) => {
        heightOf[n.id] = step.aux[k];
      });
  }

  // Excess per node, computed from `data` (inflow − outflow).
  // The source's excess goes negative (it pushed flow out);
  // the sink's excess is the flow delivered so far.
  const excessOf = {};
  nodes.forEach((n) => {
    excessOf[n.id] = 0;
  });
  edges.forEach((e, i) => {
    const f = flows[i] ?? 0;
    if (excessOf[e.to] !== undefined) excessOf[e.to] += f;
    if (excessOf[e.from] !== undefined) excessOf[e.from] -= f;
  });
  const flowIntoSink = excessOf[sink] ?? 0;
  const activeNodes = nodes
    .map((n) => n.id)
    .filter(
      (id) => id !== source && id !== sink && (excessOf[id] ?? 0) > 0,
    )
    .sort((a, b) => a - b);
  const isFinal = step && step.line === 0;

  // The pushed edge on a push step (line 3): the one edge
  // whose flow changed since the previous step. The amount
  // is the absolute change (a push along a reverse residual
  // edge lowers the forward flow).
  const pushInfo = (() => {
    if (!step || step.line !== 3 || playback.stepIndex === 0) return null;
    const prev = steps[playback.stepIndex - 1];
    if (!prev || !Array.isArray(prev.data)) return null;
    for (let i = 0; i < flows.length; i++) {
      const before = prev.data[i] ?? 0;
      if (flows[i] !== before) {
        return { edgeIndex: i, amount: Math.abs(flows[i] - before) };
      }
    }
    return null;
  })();

  // The relabelled node's old height, from the previous
  // step's `aux` (same node-id order).
  const relabelInfo = (() => {
    if (!step || step.line !== 4 || playback.stepIndex === 0) return null;
    const u = highlighted[0];
    const prev = steps[playback.stepIndex - 1];
    if (u === undefined || !prev || !Array.isArray(prev.aux)) return null;
    const prevNodes =
      prev && Array.isArray(prev.nodes) && prev.nodes.length > 0
        ? prev.nodes
        : nodes;
    const k = [...prevNodes]
      .sort((a, b) => a.id - b.id)
      .findIndex((n) => n.id === u);
    if (k < 0) return null;
    return { node: u, from: prev.aux[k], to: heightOf[u] };
  })();

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const start = parseNodeId(sourceInput, DEFAULT_SOURCE);
    const target = parseNodeId(sinkInput, DEFAULT_SINK);
    const validationError = validatePushRelabel(graphEdges, {
      source: start,
      sink: target,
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
      const data = await postTrace('/api/graph/pushrelabel', {
        graphEdges,
        start,
        target,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these edges.');
      }
      setSteps(list);
      setSolvedEnds({ source: start, sink: target });
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
      setSteps([]);
      setSolvedEnds(null);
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
    if ((excessOf[id] ?? 0) > 0 && id !== source && id !== sink) {
      return 'graph-node visited';
    }
    return 'graph-node';
  }

  // On a push step (line 3) the edge whose flow changed
  // draws amber (the augment treatment), whichever direction
  // the push travelled.
  function edgeClass(edge, i) {
    if (pushInfo && pushInfo.edgeIndex === i) {
      return 'graph-edge augment';
    }
    return 'graph-edge';
  }

  // The marker under a node: S/T and the excess, when either
  // applies (e.g. "S · ex -20", "ex 9", "T · ex 19").
  function underLabel(id) {
    const parts = [];
    if (id === source) parts.push('S');
    if (id === sink) parts.push('T');
    const ex = excessOf[id] ?? 0;
    if (ex !== 0) parts.push(`ex ${ex}`);
    return parts.join(' · ');
  }

  return (
    <section className="visualizer">
      <h2>Push-Relabel Max Flow <FavoriteButton moduleKey='pushrelabel' /></h2>
      <p className="note">
        Push-Relabel floods the network first: every source edge
        is saturated, leaving excess flow at the source&apos;s
        neighbours. Each node has a height (shown above it), and
        flow may only be pushed downhill — from a node to a
        neighbour exactly one lower. A node that cannot push is
        relabelled (raised) until it can. The excess under each
        node drains away; when none is left, the flow is maximum.
        The demo (the Dinic network) reaches a max flow of 19 in
        22 steps.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1:10, 0-2:10 — capacity after the colon):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1:10,0-2:10,1-3:4,3-5:10"
          />
        </label>
        <label>
          Source:
          <input
            type="text"
            className="target-input"
            value={sourceInput}
            onChange={(e) => setSourceInput(e.target.value)}
            placeholder="0"
          />
        </label>
        <label>
          Sink:
          <input
            type="text"
            className="target-input"
            value={sinkInput}
            onChange={(e) => setSinkInput(e.target.value)}
            placeholder="5"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Push-Relabel'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'pushrelabel',
            edges: input,
            input,
            start: sourceInput,
            target: sinkInput,
          })}
        />
        <TraceExportButton
          moduleKey='pushrelabel'
          algorithm="Push-Relabel Max Flow"
          getParams={() => ({
            module: 'pushrelabel',
            edges: input,
            input,
            start: sourceInput,
            target: sinkInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="pushrelabel"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'pushrelabel')} />

      {!hasSteps && (
        <p className="empty-note">
          No network yet — enter edges, then click Run Push-Relabel.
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
                <p className="empty-note">No network yet — click Run Push-Relabel.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Flow network with node heights and excess"
                >
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    const midX = (from.x + to.x) / 2;
                    const midY = (from.y + to.y) / 2;
                    const flow = flows[i] ?? 0;
                    return (
                      <g key={`e-${i}`}>
                        <line
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className={edgeClass(edge, i)}
                        />
                        <text
                          x={midX}
                          y={midY - 8}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {`${flow}/${edge.weight ?? '?'}`}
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
                      {heightOf[node.id] !== undefined && (
                        <text
                          x={node.x}
                          y={node.y - NODE_RADIUS - 6}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {`h${heightOf[node.id]}`}
                        </text>
                      )}
                      {underLabel(node.id) !== '' && (
                        <text
                          x={node.x}
                          y={node.y + NODE_RADIUS + 12}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {underLabel(node.id)}
                        </text>
                      )}
                    </g>
                  ))}
                </svg>
              )}
              {/* Heights, excess and the current action. Heights
                  come from `aux`; excess is computed from `data`
                  (inflow − outflow); the push amount is the
                  flow change since the previous step. */}
              <p className="kmp-phase">
                Heights: [
                {[...nodes]
                  .sort((a, b) => a.id - b.id)
                  .map((n) => heightOf[n.id] ?? '–')
                  .join(', ')}
                ] · Excess: [
                {[...nodes]
                  .sort((a, b) => a.id - b.id)
                  .map((n) => excessOf[n.id] ?? 0)
                  .join(', ')}
                ]
              </p>
              <p className="kmp-phase">
                {isFinal
                  ? `Max flow = ${flowIntoSink} (source ${source} → sink ${sink})`
                  : `Flow into sink: ${flowIntoSink} · active: ${
                      activeNodes.length > 0
                        ? activeNodes.join(', ')
                        : 'none'
                    }`}
                {pushInfo && highlighted.length >= 2
                  ? ` · push ${highlighted[0]} → ${highlighted[1]}: ${pushInfo.amount}`
                  : ''}
                {relabelInfo
                  ? ` · relabel ${relabelInfo.node}: h ${relabelInfo.from} → ${relabelInfo.to}`
                  : ''}
              </p>
            </div>
            <PseudocodePanel
              title="Pseudocode — Push-Relabel"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='pushrelabel' subKey='pushrelabel' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
