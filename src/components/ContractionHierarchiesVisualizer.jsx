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

// Contraction Hierarchies visualizer (Phase 22 — "How Google
// Maps Works") — the preprocessing that lets a map answer a route
// query in milliseconds. Two phases in one playback:
//
// Preprocessing: nodes are contracted in the given order. When a
// node x is contracted, every pair of its neighbours gets a
// shortcut (u, v, w(u,x)+w(x,v)) unless a path without x is
// already at least that short. One step per contraction (line 1,
// `data` = the ranks array, -1 = unranked, `edges` = the current
// edge list) and one step per shortcut added (line 4,
// `highlight` = [u, v], `edges` = the list including the new
// shortcut). A shortcut is any edge in step.edges whose
// (from, to, weight) triple is not in the original input —
// contracting node 2 rewrites edge 0-1 from weight 4 to weight 3,
// which is a shortcut by that test.
//
// Query: alternating upward Dijkstra from the source and the
// target (forward first) — an upward edge only climbs to a
// higher-ranked node. After each settle, mu is the best
// source-to-target length through a node known from both sides;
// the search stops a side when its smallest unsettled key
// reaches mu. One step per settle (line 6 forward / 8 backward,
// `data` = distF, `aux` = distB), one per relax (line 7 / 9),
// one mu step (line 10, `sorted` = [meeting node]), and one
// final step (line 0, `sorted` = the unpacked path — shortcuts
// expanded back into the real roads).
//
// A lecture "Try it live" input is the edges text; start
// defaults to 0, target to 5, and the order to the demo order
// '2,1,4,0,3,5', so the tryIt needs none of them.

const PSEUDOCODE = [
  'for x in order: contract x',
  '  for each pair (u, v) of neighbours of x:',
  '    if the best u–v path without x is longer:',
  '      add shortcut (u, v, w(u,x)+w(x,v))',
  'distF = {source: 0}; distB = {target: 0}',
  'u = extract-min forward upward; settle u',
  'relax upward neighbours of u',
  'v = extract-min backward upward; settle v',
  'relax upward neighbours of v',
  'mu = min over v of distF[v] + distB[v]',
];

const DEFAULT_EDGES = '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3';
const DEFAULT_START = 0;
const DEFAULT_TARGET = 5;
const DEFAULT_ORDER = '2,1,4,0,3,5';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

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

// "2,1,4,0,3,5" -> [2,1,4,0,3,5]; malformed entries are dropped.
function parseOrder(text) {
  return (text || '')
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n >= 0 && n <= 20);
}

// Circle layout fallback, used only when a step carries no node
// positions (the backend normally supplies them, like the other
// graph endpoints) — the MaxFlow precedent.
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

export default function ContractionHierarchiesVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=0-1:4,...&start=0
  // &target=5&values=2,1,4,0,3,5&autorun=1. A lecture "Try it
  // live" input takes precedence over a share link's input (the
  // DP precedent). Params that fail to parse are ignored (the
  // defaults are used).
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
  const [orderInput, setOrderInput] = useState(
    shareParams.values !== undefined ? shareParams.values : DEFAULT_ORDER,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The edges the displayed trace was solved with — the shortcut
  // test reads from here, so editing the inputs after a run
  // cannot mislabel the trace (the LRU solvedOps precedent).
  const [solvedEdges, setSolvedEdges] = useState(null);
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
  const data = step && Array.isArray(step.data) ? step.data : [];
  const aux = step && Array.isArray(step.aux) ? step.aux : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];
  const sorted = step && Array.isArray(step.sorted) ? step.sorted : [];
  const isPreprocessing = step && (step.line === 1 || step.line === 4);
  const isFinal = step && step.line === 0;

  // Shortcuts so far: edges in the current step whose
  // (from, to, weight) triple is not in the original input.
  const originalKeys = new Set();
  if (solvedEdges) {
    solvedEdges.forEach(([u, v, w]) => {
      originalKeys.add(`${Math.min(u, v)}-${Math.max(u, v)}:${w}`);
    });
  }
  const shortcutKeys = new Set();
  edges.forEach((e) => {
    const key = `${Math.min(e.from, e.to)}-${Math.max(e.from, e.to)}:${e.weight}`;
    if (!originalKeys.has(key)) {
      shortcutKeys.add(key);
    }
  });
  const shortcutTriples = edges
    .filter((e) => {
      const key = `${Math.min(e.from, e.to)}-${Math.max(e.from, e.to)}:${e.weight}`;
      return !originalKeys.has(key);
    })
    .map((e) => `(${Math.min(e.from, e.to)}, ${Math.max(e.from, e.to)}, ${e.weight})`);

  // Contracted nodes so far (preprocessing): [node, rank] pairs
  // sorted by rank, from the ranks array.
  const contracted = [];
  if (isPreprocessing) {
    data.forEach((rank, id) => {
      if (rank !== undefined && rank !== null && rank >= 0) {
        contracted.push([id, rank]);
      }
    });
    contracted.sort((a, b) => a[1] - b[1]);
  }

  // Query phase: settled sets from the trace history (line-6
  // steps settle forward, line-8 steps settle backward), and the
  // meeting node from the latest mu step (line 10).
  const forwardSettled = new Set();
  const backwardSettled = new Set();
  let meetingNode = null;
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i += 1) {
    const s = steps[i];
    if (s.line === 6 && s.highlight && s.highlight.length > 0) {
      forwardSettled.add(s.highlight[0]);
    } else if (s.line === 8 && s.highlight && s.highlight.length > 0) {
      backwardSettled.add(s.highlight[0]);
    } else if (
      s.line === 10 &&
      Array.isArray(s.sorted) &&
      s.sorted.length > 0
    ) {
      meetingNode = s.sorted[0];
    }
  }
  // The unpacked path's edges (final step only — sorted holds
  // the path there).
  const pathEdgeKeys = new Set();
  if (isFinal) {
    for (let i = 0; i + 1 < sorted.length; i += 1) {
      const a = sorted[i];
      const b = sorted[i + 1];
      pathEdgeKeys.add(`${Math.min(a, b)}-${Math.max(a, b)}`);
    }
  }
  // The edge being relaxed right now (line 7 / 9 steps highlight
  // exactly its two endpoints).
  const activeEdgeKey =
    step && (step.line === 7 || step.line === 9) && highlighted.length === 2
      ? `${Math.min(highlighted[0], highlighted[1])}-${Math.max(highlighted[0], highlighted[1])}`
      : null;

  // Nodes: the backend's positions when present; a circle
  // layout over the node ids seen in the edges otherwise.
  const nodes = step && Array.isArray(step.nodes) && step.nodes.length > 0
    ? step.nodes
    : (() => {
        const ids = [];
        edges.forEach((e) => {
          if (!ids.includes(e.from)) ids.push(e.from);
          if (!ids.includes(e.to)) ids.push(e.to);
        });
        return circleLayout(ids.sort((a, b) => a - b));
      })();

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  async function runSolve() {
    const graphEdges = parseEdges(input);
    if (graphEdges.length === 0) {
      setError('Enter at least one edge, e.g. "0-1:4,0-2:2".');
      return;
    }
    if (graphEdges.length > 12) {
      setError('At most 12 edges.');
      return;
    }
    if (graphEdges.some(([, , w]) => w <= 0)) {
      setError('Weights must be positive — contraction hierarchies need non-negative weights.');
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
    // The contraction order: empty means "let the backend use
    // the default (ascending node id)"; otherwise it must list
    // each node exactly once.
    const orderText = orderInput.trim();
    let values;
    if (orderText !== '') {
      const order = parseOrder(orderText);
      const orderSet = new Set(order);
      if (
        order.length !== ids.size ||
        orderSet.size !== order.length ||
        ![...ids].every((id) => orderSet.has(id))
      ) {
        setError('Order must list each node exactly once, e.g. "2,1,4,0,3,5".');
        return;
      }
      values = order;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const body = { graphEdges, start, target };
      if (values !== undefined) body.values = values;
      const data = await postTrace('/api/graph/ch', body);
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these edges.');
      }
      setSteps(list);
      setSolvedEdges(graphEdges);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedEdges(null);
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
    if (isPreprocessing) {
      if (highlighted.includes(id)) return 'graph-node highlighted';
      const rank = data[id];
      if (rank !== undefined && rank !== null && rank >= 0) {
        return 'graph-node contracted';
      }
      return 'graph-node';
    }
    if (meetingNode !== null && id === meetingNode) {
      return 'graph-node highlighted';
    }
    if (forwardSettled.has(id) && backwardSettled.has(id)) {
      return 'graph-node highlighted';
    }
    if (forwardSettled.has(id)) return 'graph-node forward';
    if (backwardSettled.has(id)) return 'graph-node backward';
    return 'graph-node';
  }

  function edgeClass(edge) {
    const pairKey = `${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`;
    const tripleKey = `${pairKey}:${edge.weight}`;
    if (activeEdgeKey && pairKey === activeEdgeKey) return 'graph-edge augment';
    if (pathEdgeKeys.has(pairKey)) return 'graph-edge path';
    if (shortcutKeys.has(tripleKey)) return 'graph-edge shortcut';
    return 'graph-edge';
  }

  // Caption under a node: its rank while preprocessing, its
  // upward forward / backward distances while querying.
  function nodeCaption(id) {
    if (isPreprocessing) {
      const rank = data[id];
      return rank === undefined || rank === null || rank < 0
        ? '–'
        : `rank ${rank}`;
    }
    const show = (v) => (v === undefined || v === null || v < 0 ? '–' : v);
    return `${show(data[id])} / ${show(aux[id])}`;
  }

  const phaseLabel = !step
    ? ''
    : isPreprocessing
      ? 'Preprocessing — contracting nodes in rank order; dashed edges are shortcuts.'
      : isFinal
        ? 'Done — the unpacked path is the real route.'
        : 'Query — upward search from both ends.';

  return (
    <section className="visualizer">
      <h2>Contraction Hierarchies <FavoriteButton moduleKey='ch' /></h2>
      <p className="note">
        How a map answers a route in milliseconds: first contract
        the graph — remove nodes in rank order, adding a shortcut
        wherever the best detour goes through the removed node —
        then the query only ever climbs to higher-ranked nodes, so
        it visits a handful of junctions instead of the whole map.
        Contracted nodes grey out; shortcuts draw dashed; the
        meeting node draws amber and the unpacked path draws
        green.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1:4, 0-2:2 — weight after a colon, max 12):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3"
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
        <label>
          Contraction order (blank = ascending):
          <input
            type="text"
            value={orderInput}
            onChange={(e) => setOrderInput(e.target.value)}
            placeholder="e.g. 2,1,4,0,3,5"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Shortest Path'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'ch',
            input,
            start: startInput,
            target: targetInput,
            values: orderInput,
          })}
        />
        <TraceExportButton
          moduleKey='ch'
          algorithm='Contraction Hierarchies'
          getParams={() => ({
            module: 'ch',
            input,
            start: startInput,
            target: targetInput,
            values: orderInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="ch"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('graph', 'ch')} />

      {!hasSteps && (
        <p className="empty-note">
          No hierarchy yet — enter edges, then click Find Shortest Path.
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
                <p className="empty-note">No graph yet — click Find Shortest Path.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Graph"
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
                        {nodeCaption(node.id)}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
              <p className="kmp-phase">{phaseLabel}</p>
              {contracted.length > 0 && (
                <p className="kmp-phase">
                  Contracted:{' '}
                  {contracted.map(([id, rank]) => `${id} (rank ${rank})`).join(', ')}
                </p>
              )}
              {shortcutTriples.length > 0 && (
                <p className="kmp-phase">
                  Shortcuts so far: {shortcutTriples.join(', ')}
                </p>
              )}
              {isFinal && sorted.length > 0 && (
                <p className="kmp-phase">
                  Unpacked path: {sorted.join(' → ')}
                </p>
              )}
              {!isPreprocessing && meetingNode !== null && (
                <p className="kmp-phase">
                  Meeting node: {meetingNode}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Contraction Hierarchies"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='ch' subKey='ch' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
