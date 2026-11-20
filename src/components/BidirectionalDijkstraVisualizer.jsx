import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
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
import CopyTraceButton from './CopyTraceButton.jsx';
import SavedInputsBar from './SavedInputsBar.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Bidirectional Dijkstra visualizer (Phase 22 — "How Google Maps
// Works") — two Dijkstra frontiers, one from the source and one
// from the target, alternating settles (forward first). After each
// settle, mu is the best path length seen so far over every edge
// whose two endpoint distances are both known; the search stops
// when the smallest unsettled forward distance plus the smallest
// unsettled backward distance reaches mu. The demo graph is a
// street network — the main road 0-1-2-3-4-5 plus the side street
// 2-6-7 that plain Dijkstra wastes time on — and it settles 5
// nodes against plain Dijkstra's 8. One step per settle (line 2
// forward / 6 backward, `data` = distF, `aux` = distB, -1 =
// unknown), one per relax (line 3 / 7, `highlight` = [from, to]),
// one per mu improvement (line 4 / 8, `highlight` = the meeting
// edge, `sorted` = the best path so far), and one final step
// (line 0, `sorted` = the shortest path).
//
// The graph is drawn from the solved input, not from step.nodes:
// the demo graph gets fixed street positions (main road y=50,
// side street below node 2) and any other graph falls back to a
// circle layout, so the layout never depends on what the backend
// sends. A lecture "Try it live" input is the edges text;
// start defaults to 0 and target to 5, which are the demo values,
// so the tryIt needs neither.

const PSEUDOCODE = [
  'distF = {source: 0}, distB = {target: 0}, mu = ∞',
  'u = extract-min forward; settle u',
  'relax every neighbour of u',
  'mu = min over edges with both ends known',
  'if minF + minB >= mu: stop',
  'v = extract-min backward; settle v',
  'relax every neighbour of v',
  'mu = min over edges with both ends known',
  'if minF + minB >= mu: stop',
];

const DEFAULT_EDGES = '0-1:2,0-2:4,1-2:1,1-3:5,2-3:1,2-4:4,2-6:1,3-4:2,3-5:6,4-5:1,6-7:1';
const DEFAULT_START = 0;
const DEFAULT_TARGET = 5;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

// Fixed street positions for the demo graph — main road y=50,
// side street 6-7 below node 2.
const STREET_POS = {
  0: [20, 50],
  1: [120, 50],
  2: [220, 50],
  3: [320, 50],
  4: [420, 50],
  5: [520, 50],
  6: [220, 150],
  7: [220, 250],
};

// "0-1:4,0-2, ..." -> [[0,1,4],[0,2,1],...] — the
// GraphVisualizer parser (a weight after a colon, default 1;
// malformed entries are ignored; nodes must be 0..20).
function parseEdges(text) {
  const pairs = [];
  (text || '').split(',').forEach((entry) => {
    const compact = entry.replace(/\s+/g, '');
    const m = compact.match(/^(\d+)-(\d+)(?::(-?\d+))?$/);
    if (!m) return;
    const from = Number(m[1]);
    const to = Number(m[2]);
    const weight = m[3] !== undefined ? Number(m[3]) : 1;
    if (from < 0 || from > 20 || to < 0 || to > 20) return;
    if (!Number.isFinite(weight)) return;
    pairs.push([from, to, weight]);
  });
  return pairs;
}

function parseNodeId(text, fallback) {
  const n = Number(String(text ?? '').trim());
  return Number.isInteger(n) && n >= 0 && n <= 20 ? n : fallback;
}

// Circle layout fallback, used when the graph is not the demo
// street network — the Bridges precedent.
function circleLayout(ids) {
  const cx = SVG_WIDTH / 2;
  const cy = SVG_HEIGHT / 2;
  const r = 120;
  return ids.map((id, i) => ({
    id,
    value: id,
    x: Math.round(cx + r * Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / ids.length)),
    y: Math.round(cy + r * Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / ids.length)),
  }));
}

// Node positions for a graph: the fixed street map when every
// node has one, a circle otherwise.
function layoutNodes(ids) {
  const sorted = [...ids].sort((a, b) => a - b);
  if (sorted.every((id) => STREET_POS[id] !== undefined)) {
    return sorted.map((id) => ({
      id,
      value: id,
      x: STREET_POS[id][0],
      y: STREET_POS[id][1],
    }));
  }
  return circleLayout(sorted);
}

export default function BidirectionalDijkstraVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=0-1:2,...&start=0
  // &target=5&autorun=1. A lecture "Try it live" input takes
  // precedence over a share link's input (the DP precedent).
  // Params that fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_EDGES,
  );
  const [startInput, setStartInput] = useState(
    shareParams.start !== undefined
      ? String(parseNodeId(shareParams.start, DEFAULT_START))
      : String(DEFAULT_START),
  );
  const [targetInput, setTargetInput] = useState(
    shareParams.target !== undefined
      ? String(parseNodeId(shareParams.target, DEFAULT_TARGET))
      : String(DEFAULT_TARGET),
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The graph the displayed trace was solved with — the canvas,
  // the compare fetch and the best-path line read from here, so
  // editing the inputs after a run cannot mislabel the trace
  // (the LRU solvedOps precedent).
  const [solvedEdges, setSolvedEdges] = useState(null);
  const [solvedStart, setSolvedStart] = useState(null);
  // Routing compare (Phase 22, Track B): { dijkstra, bidirectional }
  // settled-node counts, or null when the Dijkstra fetch fails.
  const [compare, setCompare] = useState(null);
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

  // Routing compare: once a trace loads, run plain Dijkstra on
  // the same graph and count its line-2 steps (settled nodes).
  // The counts come from the traces, never from message text.
  // A failed fetch hides the line instead of showing a guess.
  useEffect(() => {
    if (steps.length === 0 || !solvedEdges) {
      setCompare(null);
      return undefined;
    }
    let cancelled = false;
    postTrace('/api/graph/dijkstra', {
      graphEdges: solvedEdges,
      start: solvedStart,
    })
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data.steps) ? data.steps : [];
        setCompare({
          dijkstra: list.filter((s) => s.line === 2).length,
          bidirectional: steps.filter(
            (s) => s.line === 2 || s.line === 6,
          ).length,
        });
      })
      .catch(() => {
        if (!cancelled) setCompare(null);
      });
    return () => {
      cancelled = true;
    };
    // Re-run when a new trace loads (steps identity changes);
    // solvedEdges/solvedStart are set in the same tick as steps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps]);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const distF = step && Array.isArray(step.data) ? step.data : [];
  const distB = step && Array.isArray(step.aux) ? step.aux : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];

  // Settled sets from the trace history up to the current step:
  // line-2 steps settle forward, line-6 steps settle backward.
  const forwardSettled = new Set();
  const backwardSettled = new Set();
  let meetingEdge = null;
  let bestPath = [];
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i += 1) {
    const s = steps[i];
    if (s.line === 2 && s.highlight && s.highlight.length > 0) {
      forwardSettled.add(s.highlight[0]);
    } else if (s.line === 6 && s.highlight && s.highlight.length > 0) {
      backwardSettled.add(s.highlight[0]);
    } else if (
      (s.line === 4 || s.line === 8) &&
      s.highlight &&
      s.highlight.length === 2
    ) {
      meetingEdge = s.highlight;
    }
    if (Array.isArray(s.sorted) && s.sorted.length > 0) {
      bestPath = s.sorted;
    }
  }
  // The best path's edges, for the green path drawing.
  const pathEdgeKeys = new Set();
  for (let i = 0; i + 1 < bestPath.length; i += 1) {
    const a = bestPath[i];
    const b = bestPath[i + 1];
    pathEdgeKeys.add(`${Math.min(a, b)}-${Math.max(a, b)}`);
  }
  const meetingKey = meetingEdge
    ? `${Math.min(meetingEdge[0], meetingEdge[1])}-${Math.max(meetingEdge[0], meetingEdge[1])}`
    : null;
  // The edge being relaxed right now (line 3 / 7 steps highlight
  // exactly its two endpoints).
  const activeEdgeKey =
    (step && (step.line === 3 || step.line === 7) && highlighted.length === 2)
      ? `${Math.min(highlighted[0], highlighted[1])}-${Math.max(highlighted[0], highlighted[1])}`
      : null;

  // Nodes and edges come from the solved input (see the header
  // comment — the layout is the frontend's, not the backend's).
  const nodeIds = [];
  const drawEdges = [];
  if (solvedEdges) {
    solvedEdges.forEach(([u, v, w]) => {
      if (!nodeIds.includes(u)) nodeIds.push(u);
      if (!nodeIds.includes(v)) nodeIds.push(v);
      drawEdges.push({ from: u, to: v, weight: w });
    });
  }
  const nodes = layoutNodes(nodeIds);
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  async function runSolve() {
    const graphEdges = parseEdges(input);
    if (graphEdges.length === 0) {
      setError('Enter at least one edge, e.g. "0-1:2,1-2:1".');
      return;
    }
    if (graphEdges.length > 12) {
      setError('At most 12 edges.');
      return;
    }
    if (graphEdges.some(([, , w]) => w <= 0)) {
      setError('Weights must be positive — bidirectional Dijkstra needs non-negative weights.');
      return;
    }
    const start = parseNodeId(startInput, DEFAULT_START);
    const target = parseNodeId(targetInput, DEFAULT_TARGET);
    const ids = new Set();
    graphEdges.forEach(([u, v]) => {
      ids.add(u);
      ids.add(v);
    });
    if (!ids.has(start)) {
      setError(`Start node ${start} is not in the graph.`);
      return;
    }
    if (!ids.has(target)) {
      setError(`Target node ${target} is not in the graph.`);
      return;
    }
    if (start === target) {
      setError('Start and target must be different.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/bidijkstra', {
        graphEdges,
        start,
        target,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these edges.');
      }
      setSteps(list);
      setSolvedEdges(graphEdges);
      setSolvedStart(start);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedEdges(null);
      setSolvedStart(null);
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
    const fwd = forwardSettled.has(id);
    const bwd = backwardSettled.has(id);
    if (fwd && bwd) return 'graph-node highlighted';
    if (fwd) return 'graph-node forward';
    if (bwd) return 'graph-node backward';
    return 'graph-node';
  }

  function edgeClass(edge) {
    const key = `${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`;
    if (meetingKey && key === meetingKey) return 'graph-edge meeting';
    if (activeEdgeKey && key === activeEdgeKey) return 'graph-edge augment';
    if (pathEdgeKeys.has(key)) return 'graph-edge path';
    return 'graph-edge';
  }

  function distPair(id) {
    const show = (v) => (v === undefined || v === null || v < 0 ? '–' : v);
    return `${show(distF[id])} / ${show(distB[id])}`;
  }

  return (
    <section className="visualizer">
      <h2>Bidirectional Dijkstra <FavoriteButton moduleKey='bidijkstra' /></h2>
      <p className="note">
        Two Dijkstra frontiers at once: one grows from the start,
        one from the target, and they meet in the middle. A node
        settles forward in blue, backward in purple; the meeting
        edge draws amber and the best path so far draws green.
        Distances under each node read forward / backward. The
        demo settles 5 nodes where plain Dijkstra settles 8 —
        that saving is why maps search from both ends.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1:2, 1-2:1 — weight after a colon, max 12):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1:2,0-2:4,1-2:1,1-3:5,2-3:1,2-4:4,2-6:1,3-4:2,3-5:6,4-5:1,6-7:1"
          />
        </label>
        <label>
          Start:
          <input
            type="text"
            className="target-input"
            value={startInput}
            onChange={(e) => setStartInput(e.target.value)}
            placeholder="0"
          />
        </label>
        <label>
          Target:
          <input
            type="text"
            className="target-input"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder="5"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Route'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'bidijkstra',
            input,
            start: startInput,
            target: targetInput,
          })}
        />
        <TraceExportButton
          moduleKey='bidijkstra'
          algorithm='Bidirectional Dijkstra'
          getParams={() => ({
            module: 'bidijkstra',
            input,
            start: startInput,
            target: targetInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="bidijkstra"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('graph', 'bidijkstra')} />

      {!hasSteps && (
        <p className="empty-note">
          No route yet — enter edges, then click Find Route.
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
                <p className="empty-note">No graph yet — click Find Route.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Graph"
                >
                  {drawEdges.map((edge, i) => {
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
                          className={edgeClass(edge)}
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
                      <text
                        x={node.x}
                        y={node.y + NODE_RADIUS + 12}
                        className="graph-edge-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {distPair(node.id)}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
              {/* Best path so far — the sorted list of the latest
                  mu step (or the final path on the last step). */}
              {bestPath.length > 0 && (
                <p className="kmp-phase">
                  Best path so far: {bestPath.join(' → ')}
                </p>
              )}
              {meetingEdge && (
                <p className="kmp-phase">
                  Meeting edge: ({meetingEdge[0]}, {meetingEdge[1]})
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Bidirectional Dijkstra"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='bidijkstra' subKey='bidijkstra' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
          {/* Routing compare (Track B): settled-node counts from
              the two traces. Hidden when the Dijkstra fetch fails. */}
          {compare && (
            <p className="kmp-phase">
              Dijkstra settled {compare.dijkstra} nodes · bidirectional settled {compare.bidirectional}
            </p>
          )}
        </>
      )}
    </section>
  );
}
