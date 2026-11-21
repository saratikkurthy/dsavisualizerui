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

// Yen's K-shortest paths visualizer (Phase 23 — "Graphs & Google
// Maps, part 2") — the alternative routes Google Maps shows you.
// Yen's algorithm finds the shortest path, then for each path
// found so far it tries every spur node: freeze the root path up
// to the spur node, ban the root nodes and the next edge of every
// earlier path that shares the root, and run Dijkstra from the
// spur node to the target. Each successful spur run is a
// candidate; the cheapest candidate (ties broken by the
// lexicographically smallest node sequence) becomes the next
// path, and losing candidates stay in the pool for later rounds.
//
// One step per chosen path (line 2, `data` = [k], `sorted` = the
// chosen path), two steps per spur attempt — the spur node (line
// 3, `highlight` = [spur node], `sorted` = the root path) and
// then the candidate (line 4, `data` = [k, length], `sorted` =
// the candidate path, `highlight` = the full candidate path —
// the spur node is the preceding spur step's node) or the
// no-spur step (line 5, `data` = [k])
// — and one final step (line 0). `step.edges` is the current edge
// list: banned edges are EXCLUDED during a spur search, so the
// edge simply is not there. Path lengths are computed in the
// frontend from the path and the solved edge weights, never
// parsed out of a message.
//
// The demo is the CH demo graph; K=3 gives 13 via
// [0,2,1,3,4,5], 14 via [0,1,3,4,5] (beating the tied 14 via
// [0,2,1,3,5] on lexicographic order) and 14 via [0,2,1,3,5].
// A lecture "Try it live" input is the edges text; start
// defaults to 0, target to 5, K to 3, so the tryIt needs none
// of them.

const PSEUDOCODE = [
  '# K shortest paths: spur deviations off each path found so far',
  'A.append(min(B))                          # k-th shortest path chosen',
  'spur = A[k-1][i]; root = A[k-1][:i+1]     # spur node + root path',
  'spur_path = dijkstra(spur, t); B.append(root + spur_path[1:])  # candidate',
  'if no spur path: skip this spur node      # no spur path',
  'return A  # the K shortest paths',
];

const DEFAULT_EDGES = '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3';
const DEFAULT_START = 0;
const DEFAULT_TARGET = 5;
const DEFAULT_K = 3;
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

function parseK(text, fallback) {
  const n = Number(String(text ?? '').trim());
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : fallback;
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

export default function YenVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=0-1:4,...&start=0
  // &target=5&k=3&autorun=1. A lecture "Try it live" input takes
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
  const [kInput, setKInput] = useState(
    shareParams.k !== undefined
      ? String(parseK(shareParams.k, DEFAULT_K))
      : String(DEFAULT_K),
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The edges the displayed trace was solved with — path
  // lengths are computed from here, so editing the inputs after
  // a run cannot mislabel the trace (the LRU solvedOps
  // precedent).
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
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];
  const sorted = step && Array.isArray(step.sorted) ? step.sorted : [];
  const isFinal = step && step.line === 0;

  // Path length from the solved edge weights (undirected), or
  // null when the path uses an edge that is not in the input.
  const weightMap = new Map();
  if (solvedEdges) {
    solvedEdges.forEach(([u, v, w]) => {
      weightMap.set(`${Math.min(u, v)}-${Math.max(u, v)}`, w);
    });
  }
  function pathLength(path) {
    if (!Array.isArray(path) || path.length < 2) return null;
    let total = 0;
    for (let i = 0; i + 1 < path.length; i += 1) {
      const w = weightMap.get(
        `${Math.min(path[i], path[i + 1])}-${Math.max(path[i], path[i + 1])}`,
      );
      if (w === undefined) return null;
      total += w;
    }
    return total;
  }

  // Paths found so far: one entry per chosen step (line 2) up to
  // the current step, in k order. The length comes from the
  // weights, never from message text.
  const foundPaths = [];
  // The latest candidate (line 4) up to the current step.
  let latestCandidate = null;
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i += 1) {
    const s = steps[i];
    if (s.line === 2 && Array.isArray(s.sorted) && s.sorted.length > 0) {
      const k = Array.isArray(s.data) && s.data.length > 0 ? s.data[0] : foundPaths.length + 1;
      if (!foundPaths.some((p) => p.k === k)) {
        foundPaths.push({ k, path: s.sorted, length: pathLength(s.sorted) });
      }
    } else if (s.line === 4 && Array.isArray(s.sorted) && s.sorted.length > 0) {
      latestCandidate = {
        k: Array.isArray(s.data) && s.data.length > 0 ? s.data[0] : null,
        length: Array.isArray(s.data) && s.data.length > 1 ? s.data[1] : pathLength(s.sorted),
        path: s.sorted,
      };
    }
  }

  // The path drawn green: the candidate path on a candidate
  // step, the chosen path on a chosen/final step, otherwise the
  // latest chosen path.
  let currentPath = [];
  if ((step && (step.line === 4 || step.line === 2 || step.line === 0)) && sorted.length > 0) {
    currentPath = sorted;
  } else if (foundPaths.length > 0) {
    currentPath = foundPaths[foundPaths.length - 1].path;
  }
  const pathEdgeKeys = new Set();
  for (let i = 0; i + 1 < currentPath.length; i += 1) {
    const a = currentPath[i];
    const b = currentPath[i + 1];
    pathEdgeKeys.add(`${Math.min(a, b)}-${Math.max(a, b)}`);
  }
  const pathNodeSet = new Set(currentPath);
  // The spur node of a spur / candidate / no-spur step draws
  // amber (the active-node rule, Bridges precedent). Spur and
  // no-spur steps highlight [spur] directly, but a candidate
  // step (line 4) highlights the full candidate path (design
  // §A4) — so its spur is the preceding spur step's node.
  let spurNode = null;
  if (step && (step.line === 3 || step.line === 5) && highlighted.length > 0) {
    spurNode = highlighted[0];
  } else if (step && step.line === 4) {
    const prev = steps[playback.stepIndex - 1];
    if (prev && prev.line === 3 && Array.isArray(prev.highlight) && prev.highlight.length > 0) {
      spurNode = prev.highlight[0];
    }
  }
  // The root path of a spur step (its `sorted`, when the backend
  // sends one) — shown under the canvas.
  const rootPath = step && step.line === 3 && sorted.length > 0 ? sorted : [];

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
      setError("Weights must be positive — Yen's algorithm needs non-negative weights.");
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
    const k = parseK(kInput, DEFAULT_K);
    if (String(k) !== String(kInput).trim()) {
      setError('K must be a whole number from 1 to 5.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/yen', {
        graphEdges,
        start,
        target,
        index: k,
      });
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
    if (spurNode !== null && id === spurNode) return 'graph-node highlighted';
    if (pathNodeSet.has(id)) return 'graph-node forward';
    return 'graph-node';
  }

  function edgeClass(edge) {
    const key = `${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`;
    if (pathEdgeKeys.has(key)) return 'graph-edge path';
    return 'graph-edge';
  }

  return (
    <section className="visualizer">
      <h2>Yen&apos;s K-Shortest Paths <FavoriteButton moduleKey='yen' /></h2>
      <p className="note">
        The alternative routes Google Maps shows you: after the
        shortest path, Yen&apos;s algorithm tries every spur node
        on it — freeze the root path, ban the next edge of every
        earlier path that shares the root, and run Dijkstra from
        the spur node. Each spur run is a candidate; the cheapest
        becomes the next path, and the losers stay in the pool.
        The spur node draws amber, the current path draws green,
        and banned edges simply disappear from the graph during
        a spur search.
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
          K (1–5 paths):
          <input
            type="text"
            className="target-input"
            value={kInput}
            onChange={(e) => setKInput(e.target.value)}
            placeholder="3"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find K Shortest Paths'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'yen',
            input,
            start: startInput,
            target: targetInput,
            k: kInput,
          })}
        />
        <TraceExportButton
          moduleKey='yen'
          algorithm="Yen's K-Shortest Paths"
          getParams={() => ({
            module: 'yen',
            input,
            start: startInput,
            target: targetInput,
            k: kInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="yen"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('graph', 'yen')} />

      {!hasSteps && (
        <p className="empty-note">
          No paths yet — enter edges, then click Find K Shortest Paths.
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
                <p className="empty-note">No graph yet — click Find K Shortest Paths.</p>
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
                    </g>
                  ))}
                </svg>
              )}
              {spurNode !== null && (
                <p className="kmp-phase">
                  Spur node: {spurNode}
                  {rootPath.length > 0 && (
                    <> · Root path: {rootPath.join(' → ')}</>
                  )}
                </p>
              )}
              {latestCandidate && (
                <p className="kmp-phase">
                  Candidate for path {latestCandidate.k}: {latestCandidate.length}
                  {' '}via {latestCandidate.path.join(' → ')}
                </p>
              )}
              {foundPaths.length > 0 && (
                <p className="kmp-phase">
                  Paths found: {foundPaths.map((p) => `path ${p.k}: ${p.length} via ${p.path.join(' → ')}`).join('; ')}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Yen's K-Shortest Paths"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='yen' subKey='yen' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
