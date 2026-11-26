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
  validateDinic,
} from '../lib/validateInput.js';

// Dinic's maximum flow visualizer (Phase 31) — POST
// /api/graph/dinic. Like Max Flow (Edmonds-Karp), but each BFS
// round builds a LEVEL GRAPH and the DFS pushes a whole
// blocking flow through it before the next BFS.
//
// Step contract (design Track B, sim-verified): one Step per
// BFS node visit (line 2, `sorted` = BFS-visited nodes in
// that round) + one Step per blocking-flow augmentation
// (line 4, `highlight` = path nodes) + final (line 0).
// `data` = flow per edge in input-edge order; `aux` =
// residual capacity per edge in the same order. `nodes` /
// `edges` = full graph (GraphService circular layout, edges
// with weight = capacity, parallel edges stay distinct).
//
// The level graph is NOT in the trace — the visualizer
// derives it from the current step's `aux` (residual) with
// the design's pinned rule: forward-only BFS from the source
// over edges with residual > 0. The design pins phase-1
// levels [0,1,1,2,2,3] and phase-2 [0,-1,1,3,2,4]; the
// harness asserts both, so a backend that followed reverse
// edges instead (which would give level[1]=3 in phase 2)
// shows up in the integration diff. The levels are computed
// from the aux at the current BFS round's first visit step —
// the residual does not change during a BFS round, so the
// levels are the same for every visit step in the round.
// A BFS round starts at a visit step whose `sorted` has
// length 1 (just the source).
//
// The bottleneck on an augment step is computed from the
// trace, never from message text: total flow (flow out of
// the source) after this step minus total flow after the
// previous step. All numbers on screen come from `data` /
// `aux` / `highlight` / `sorted` / `nodes` / `edges`.

const PSEUDOCODE = [
  'flow = 0; residual = capacities',
  'while BFS builds levels from s and reaches t:',
  '  DFS finds a blocking flow (level[u] + 1 edges only)',
  '  push the bottleneck along each augmenting path',
  '  (repeat DFS until no path is left in this level graph)',
  'return flow',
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

// Forward-only BFS levels from the source over edges with
// residual > 0 (aux[i] is the residual of edges[i]).
// Unreached nodes stay -1.
function bfsLevels(edges, aux, source) {
  const nodes = new Set();
  edges.forEach((e) => {
    nodes.add(e.from);
    nodes.add(e.to);
  });
  const level = {};
  nodes.forEach((id) => {
    level[id] = -1;
  });
  level[source] = 0;
  const queue = [source];
  while (queue.length > 0) {
    const u = queue.shift();
    edges.forEach((e, i) => {
      if (
        e.from === u &&
        (aux[i] ?? 0) > 0 &&
        level[e.to] < 0
      ) {
        level[e.to] = level[u] + 1;
        queue.push(e.to);
      }
    });
  }
  return level;
}

export default function DinicVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=dinic&edges=...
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

  // Total flow so far (from step.data, never from message
  // text): flow out of the source on this step.
  const flowSoFar = (() => {
    if (!step || !Array.isArray(step.data)) return 0;
    let total = 0;
    edges.forEach((e, i) => {
      if (e.from === source) total += step.data[i] ?? 0;
    });
    return total;
  })();

  // Bottleneck on an augment step (line 4): the flow gained
  // since the previous step.
  const bottleneck =
    step && step.line === 4 && playback.stepIndex > 0
      ? flowSoFar -
        (() => {
          const prev = steps[playback.stepIndex - 1];
          if (!prev || !Array.isArray(prev.data)) return 0;
          let total = 0;
          edges.forEach((e, i) => {
            if (e.from === source) total += prev.data[i] ?? 0;
          });
          return total;
        })()
      : null;

  // Level graph for the current BFS round: the round starts
  // at the latest visit step (line 2) whose sorted has length
  // 1 (just the source); levels come from that step's aux.
  // The round number counts BFS rounds started so far.
  const { levels, round } = (() => {
    if (!hasSteps) return { levels: null, round: 0 };
    let startIdx = -1;
    let rounds = 0;
    for (let i = 0; i <= playback.stepIndex && i < steps.length; i++) {
      const s = steps[i];
      if (
        s &&
        s.line === 2 &&
        Array.isArray(s.sorted) &&
        s.sorted.length === 1
      ) {
        startIdx = i;
        rounds += 1;
      }
    }
    if (startIdx < 0) return { levels: null, round: 0 };
    const startStep = steps[startIdx];
    const aux =
      startStep && Array.isArray(startStep.aux) ? startStep.aux : [];
    const roundEdges =
      startStep && Array.isArray(startStep.edges) ? startStep.edges : edges;
    return {
      levels: bfsLevels(roundEdges, aux, source),
      round: rounds,
    };
  })();
  const levelOf = (id) => (levels ? levels[id] : undefined);
  const sinkUnreached =
    levels !== null && levels[sink] !== undefined && levels[sink] < 0;

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const start = parseNodeId(sourceInput, DEFAULT_SOURCE);
    const target = parseNodeId(sinkInput, DEFAULT_SINK);
    const validationError = validateDinic(graphEdges, {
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
      const data = await postTrace('/api/graph/dinic', {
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
    return 'graph-node';
  }

  // On an augment step (line 4) the highlighted nodes are the
  // path, so the edges between consecutive path nodes draw
  // amber too. On BFS visit steps the highlight is just the
  // visited node, so no edge is singled out.
  function edgeClass(edge) {
    if (step && step.line === 4) {
      const i = highlighted.indexOf(edge.from);
      if (i >= 0 && highlighted[i + 1] === edge.to) {
        return 'graph-edge augment';
      }
    }
    return 'graph-edge';
  }

  return (
    <section className="visualizer">
      <h2>Dinic&apos;s Max Flow <FavoriteButton moduleKey='dinic' /></h2>
      <p className="note">
        Dinic&apos;s builds a level graph with BFS, then pushes a
        whole blocking flow through it with DFS before the next
        BFS — each augmenting path is a shortest path in the
        residual network, so far fewer phases are needed than
        Edmonds-Karp. Every edge shows flow/capacity; the level
        of each node is shown under it. The demo runs 2 phases
        for a max flow of 19.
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
          {loading ? 'Loading…' : "Run Dinic's"}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'dinic',
            edges: input,
            input,
            start: sourceInput,
            target: sinkInput,
          })}
        />
        <TraceExportButton
          moduleKey='dinic'
          algorithm="Dinic's Max Flow"
          getParams={() => ({
            module: 'dinic',
            edges: input,
            input,
            start: sourceInput,
            target: sinkInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="dinic"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'dinic')} />

      {!hasSteps && (
        <p className="empty-note">
          No network yet — enter edges, then click Run Dinic&apos;s.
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
                <p className="empty-note">No network yet — click Run Dinic&apos;s.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Flow network"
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
                          className={edgeClass(edge)}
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
                      {(node.id === source || node.id === sink) && (
                        <text
                          x={node.x}
                          y={node.y + NODE_RADIUS + 12}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {node.id === source ? 'S' : 'T'}
                        </text>
                      )}
                      {levelOf(node.id) !== undefined &&
                        levelOf(node.id) >= 0 && (
                          <text
                            x={node.x}
                            y={node.y - NODE_RADIUS - 6}
                            className="graph-edge-label"
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            {`L${levelOf(node.id)}`}
                          </text>
                        )}
                    </g>
                  ))}
                </svg>
              )}
              {/* Level graph + flow so far. The levels are
                  derived from the residual (see the header
                  comment); the round number counts the BFS
                  rounds started so far (the last one may not
                  have reached the sink). */}
              {levels && (
                <p className="kmp-phase">
                  Level graph (BFS round {round}):{' '}
                  {Object.keys(levels)
                    .map((id) => Number(id))
                    .sort((a, b) => a - b)
                    .map((id) => `${id}: ${levels[id] < 0 ? '–' : levels[id]}`)
                    .join(', ')}
                  {sinkUnreached ? ' — sink unreachable' : ''}
                </p>
              )}
              <p className="kmp-phase">
                Flow so far: {flowSoFar} (source {source} → sink {sink})
                {bottleneck !== null ? ` · bottleneck ${bottleneck}` : ''}
              </p>
            </div>
            <PseudocodePanel
              title="Pseudocode — Dinic's"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='dinic' subKey='dinic' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
