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

// Bridges & Articulation Points visualizer (Phase 21) — one
// Tarjan DFS that tracks, per node, its discovery time disc and
// the earliest discovery time reachable from it, low. One step
// per node visit (line 1, `highlight` = the node, `data` = disc
// array, `aux` = low array, -1 = not yet known), one step per
// back edge (line 8, `highlight` = both endpoints — the edge
// between them is the active edge), one step per return from a
// child (line 6, `highlight` = [child, parent], `mstEdges` =
// bridges found so far), and one final step (line 0, `sorted` =
// articulation points). A tree edge (u, v) is a bridge when
// low[v] > disc[u]; u is an articulation point when some child v
// has low[v] >= disc[u] (the root needs more than one child).
//
// A lecture "Try it live" input is the edges text
// ('0-1,1-2,2-0,...'); start defaults to 0, which is the demo
// root, so the tryIt needs no start.

const PSEUDOCODE = [
  'disc[u] = low[u] = ++time',
  'for each neighbour v of u:',
  '  if v is unvisited:',
  '    DFS(v, u)',
  '    low[u] = min(low[u], low[v])',
  '    if low[v] > disc[u]: (u, v) is a bridge',
  '  else if v != parent:          // back edge',
  '    low[u] = min(low[u], disc[v])',
  'u is an articulation point if any child v has low[v] >= disc[u] (root: more than one child)',
];

const DEFAULT_EDGES = '0-1,1-2,2-0,1-3,3-4,4-5,5-3,3-6';
const DEFAULT_START = 0;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

// "0-1,1-2, ..." -> [[0,1],[1,2],...]; the SCC edge format
// (GraphVisualizer weights dropped — bridges are unweighted).
// Malformed entries are ignored; nodes must be 0..20 (the
// backend validates the same way).
function parseEdges(text) {
  const pairs = [];
  (text || '').split(',').forEach((entry) => {
    const compact = entry.replace(/\s+/g, '');
    const m = compact.match(/^(\d+)-(\d+)$/);
    if (!m) return;
    const u = Number(m[1]);
    const v = Number(m[2]);
    if (u < 0 || u > 20 || v < 0 || v > 20) return;
    pairs.push([u, v]);
  });
  return pairs;
}

function parseNodeId(text, fallback) {
  const n = Number(String(text ?? '').trim());
  return Number.isInteger(n) && n >= 0 && n <= 20 ? n : fallback;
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

export default function BridgesVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=0-1,1-2&start=0
  // &autorun=1. A lecture "Try it live" input takes precedence
  // over a share link's input (the DP precedent). Params that
  // fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_EDGES,
  );
  const [startInput, setStartInput] = useState(
    shareParams.start !== undefined
      ? String(parseNodeId(shareParams.start, DEFAULT_START))
      : String(DEFAULT_START),
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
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
  const disc = step && Array.isArray(step.data) ? step.data : [];
  const low = step && Array.isArray(step.aux) ? step.aux : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];
  // Bridges found so far (step.mstEdges is a list of [from, to]
  // pairs); articulation points on the final step (step.sorted).
  const bridgeKeys = new Set();
  if (step && Array.isArray(step.mstEdges)) {
    step.mstEdges.forEach(([a, b]) => {
      bridgeKeys.add(`${Math.min(a, b)}-${Math.max(a, b)}`);
    });
  }
  const articulation = new Set(
    step && Array.isArray(step.sorted) ? step.sorted : [],
  );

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
    if (graphEdges.length < 2) {
      setError('Enter at least 2 edges, e.g. "0-1,1-2,2-0".');
      return;
    }
    if (graphEdges.length > 12) {
      setError('At most 12 edges.');
      return;
    }
    const start = parseNodeId(startInput, DEFAULT_START);
    const nodeIds = new Set();
    graphEdges.forEach(([u, v]) => {
      nodeIds.add(u);
      nodeIds.add(v);
    });
    if (!nodeIds.has(start)) {
      setError(`Start node ${start} is not in the graph.`);
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/bridges', {
        graphEdges,
        start,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these edges.');
      }
      setSteps(list);
      playback.reset();
    } catch (err) {
      setError(err.message);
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
    if (articulation.has(id)) return 'graph-node articulation';
    return 'graph-node';
  }

  // A bridge draws red; the edge being examined right now
  // (back edge or return — highlight holds exactly its two
  // endpoints) draws amber, like the MaxFlow augment path.
  function edgeClass(edge) {
    const key = `${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`;
    if (bridgeKeys.has(key)) return 'graph-edge bridge';
    if (
      highlighted.length === 2 &&
      highlighted.includes(edge.from) &&
      highlighted.includes(edge.to)
    ) {
      return 'graph-edge augment';
    }
    return 'graph-edge';
  }

  function discLow(id) {
    const d = disc[id];
    const l = low[id];
    const show = (v) => (v === undefined || v === null || v < 0 ? '–' : v);
    return `${show(d)}/${show(l)}`;
  }

  return (
    <section className="visualizer">
      <h2>Bridges &amp; Articulation Points <FavoriteButton moduleKey='bridges' /></h2>
      <p className="note">
        One DFS finds the graph&apos;s weak spots: a bridge is an
        edge whose removal disconnects the graph, and an
        articulation point is a node whose removal does. Each node
        shows disc/low — its discovery time, and the earliest
        discovery time reachable from it. Bridges draw red;
        articulation points draw purple.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1, 1-2, 2-0 — undirected, max 12):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1,1-2,2-0,1-3,3-4,4-5,5-3,3-6"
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
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Bridges'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'bridges',
            input,
            start: startInput,
          })}
        />
        <TraceExportButton
          moduleKey='bridges'
          algorithm='Bridges & Articulation Points'
          getParams={() => ({
            module: 'bridges',
            input,
            start: startInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="bridges"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('graph', 'bridges')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Find Bridges.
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
                <p className="empty-note">No graph yet — click Find Bridges.</p>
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
                    return (
                      <g key={`e-${i}`}>
                        <line
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className={edgeClass(edge)}
                        />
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
                        {discLow(node.id)}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
              {/* Bridges found so far, and the articulation
                  points (final step only — earlier steps carry
                  none, which is honest: a node is only known to
                  be one once its children have returned). */}
              {bridgeKeys.size > 0 && (
                <p className="kmp-phase">
                  Bridges so far:{' '}
                  {[...bridgeKeys].map((k) => `(${k.replace('-', ', ')})`).join(', ')}
                </p>
              )}
              {articulation.size > 0 && (
                <p className="kmp-phase">
                  Articulation points: {[...articulation].join(', ')}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Tarjan Bridges"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='bridges' subKey='bridges' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
