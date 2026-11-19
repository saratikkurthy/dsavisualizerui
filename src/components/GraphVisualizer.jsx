import { useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import useCelebration from '../hooks/useCelebration.js';
import PlayerControls from './PlayerControls.jsx';
import Confetti from './Confetti.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';

// Graph visualizer (BFS / DFS / Dijkstra) — Visualgo layout: canvas (SVG
// graph) + pseudocode side by side, status line, then the media
// controls at the bottom. The edge list is typed as text ("0-1:4,
// 0-2, ..." — a weight after a colon, default 1) and parsed into
// [[from, to, weight], ...] here (malformed entries are ignored).
// Steps carry the full graph as `nodes` [{id, value, x, y}] and
// `edges` [{from, to, weight?}]; `highlight` holds the node ids
// being visited/discovered and `sorted` holds the visited node ids
// (green = done). Dijkstra steps also carry `data` = the distances
// array (null = infinity).

const PSEUDOCODE = {
  bfs: [
    'BFS(start)',
    '  queue = [start]; visited = {start}',
    '  while queue is not empty',
    '    visit node = queue.pop()',
    '    enqueue each unvisited neighbour',
  ],
  dfs: [
    'DFS(start)',
    '  stack = [start]; visited = {start}',
    '  while stack is not empty',
    '    visit node = stack.pop()',
    '    push each unvisited neighbour',
  ],
  // Dijkstra: the backend emits line 2 for settle steps and line 3
  // for relax steps, so line 2 is the settling line and line 3 the
  // relaxation line.
  dijkstra: [
    'Dijkstra(start)',
    '  settle the unsettled node with the smallest distance',
    '  relax its edges: dist[v] = min(dist[v], dist[u] + w)',
    '  // repeat until all reachable nodes are settled',
  ],
};

const DEFAULT_EDGES = '0-1:4,0-2:2,1-2:1,1-3:5,2-3:8,2-4:10,3-4:2,3-5:6,4-5:3';
const DEFAULT_START = '0';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

// "0-1:4,0-2, ..." -> [[0,1,4],[0,2,1],...]; a weight after a
// colon is kept, a plain "a-b" defaults to weight 1. Malformed
// entries are ignored. The backend accepts 2- or 3-element edges
// (BFS/DFS ignore the weight).
function parseEdges(text) {
  const pairs = [];
  text.split(',').forEach((entry) => {
    const parts = entry.split('-');
    if (parts.length !== 2) return;
    const from = Number(parts[0].trim());
    const rest = parts[1].trim().split(':');
    const to = Number(rest[0].trim());
    if (!Number.isFinite(from) || !Number.isFinite(to)) return;
    if (rest.length > 1) {
      const weight = Number(rest[1].trim());
      if (!Number.isFinite(weight)) return;
      pairs.push([from, to, weight]);
    } else {
      pairs.push([from, to, 1]);
    }
  });
  return pairs;
}

export default function GraphVisualizer({ initialInput }) {
  const [input, setInput] = useState(initialInput ?? DEFAULT_EDGES);
  const [startInput, setStartInput] = useState(DEFAULT_START);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState('bfs'); // 'bfs' | 'dfs' | 'dijkstra'
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];
  const visited = step && Array.isArray(step.sorted) ? step.sorted : [];

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  async function runOperation(op) {
    const graphEdges = parseEdges(input);
    if (graphEdges.length === 0) {
      setError('Enter at least one edge, e.g. "0-1,0-2".');
      return;
    }
    const start = Number(startInput.trim());
    if (!Number.isFinite(start)) {
      setError('Enter a numeric start node.');
      return;
    }
    setAction(op);
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/graph/${op}`, {
        graphEdges,
        start,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this operation.');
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

  const codeLines = PSEUDOCODE[action];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;
  const actionLabel =
    action === 'bfs' ? 'BFS' : action === 'dfs' ? 'DFS' : 'Dijkstra';
  // Distances for Dijkstra: step.data is the distances array
  // (index = node id, null = infinity). Other actions leave it empty.
  const distances =
    action === 'dijkstra' && step && Array.isArray(step.data)
      ? step.data
      : null;
  const startNode = Number(startInput.trim());

  function nodeClass(id) {
    if (highlighted.includes(id)) return 'graph-node highlighted';
    if (visited.includes(id)) return 'graph-node visited';
    return 'graph-node';
  }

  return (
    <section className="visualizer">
      <h2>Graph — BFS / DFS / Dijkstra</h2>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1:4, 0-2 — weight after a colon, defaults to 1):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1:4,0-2:2,1-2:1,1-3:5"
          />
        </label>
        <label>
          Start node:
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
          onClick={() => runOperation('bfs')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'BFS'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('dfs')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'DFS'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('dijkstra')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Dijkstra'}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {!hasSteps && (
        <p className="empty-note">No graph yet — click BFS, DFS or Dijkstra.</p>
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
                <p className="empty-note">No graph yet — click BFS, DFS or Dijkstra.</p>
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
                          className="graph-edge"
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
              {/* Distances table (Dijkstra only): step.data is the
                  distances array, null = infinity. Settled nodes
                  get a green border, the node being settled amber. */}
              {distances && (
                <div className="aux-panel dist-table">
                  <p className="aux-title">
                    Distances from {Number.isFinite(startNode) ? startNode : '?'}:
                  </p>
                  <div className="aux-boxes">
                    {distances.map((d, i) => {
                      const isSettled =
                        step.sorted && step.sorted.includes(i);
                      const isCurrent =
                        step.highlight && step.highlight.includes(i);
                      const cls = `aux-box${isCurrent ? ' dist-current' : ''}${isSettled ? ' dist-settled' : ''}`;
                      return (
                        <div className={cls} key={i}>
                          <span className="aux-index">node {i}</span>
                          <span className="aux-value">
                            {d == null ? '∞' : d}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <PseudocodePanel
              title={`Pseudocode — ${actionLabel}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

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
        </>
      )}
    </section>
  );
}
