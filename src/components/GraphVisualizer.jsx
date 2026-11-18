import { useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import PlayerControls from './PlayerControls.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';

// Graph visualizer (BFS / DFS) — Visualgo layout: canvas (SVG
// graph) + pseudocode side by side, status line, then the media
// controls at the bottom. The edge list is typed as text ("0-1,
// 0-2, ...") and parsed into [[from, to], ...] pairs here (malformed
// entries are ignored). Steps carry the full graph as `nodes`
// [{id, value, x, y}] and `edges` [{from, to}]; `highlight` holds
// the node ids being visited/discovered and `sorted` holds the
// visited node ids (green = done).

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
};

const DEFAULT_EDGES = '0-1,0-2,1-3,1-4,2-5,3-5';
const DEFAULT_START = '0';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

// "0-1,0-2, ..." -> [[0,1],[0,2],...]; malformed entries ignored.
function parseEdges(text) {
  const pairs = [];
  text.split(',').forEach((entry) => {
    const parts = entry.split('-');
    if (parts.length !== 2) return;
    const from = Number(parts[0].trim());
    const to = Number(parts[1].trim());
    if (Number.isFinite(from) && Number.isFinite(to)) {
      pairs.push([from, to]);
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
  const [action, setAction] = useState('bfs'); // 'bfs' | 'dfs'
  const playback = usePlayback(steps);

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

  function nodeClass(id) {
    if (highlighted.includes(id)) return 'graph-node highlighted';
    if (visited.includes(id)) return 'graph-node visited';
    return 'graph-node';
  }

  return (
    <section className="visualizer">
      <h2>Graph — BFS / DFS</h2>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (comma-separated, e.g. 0-1,0-2):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1,0-2,1-3,1-4,2-5,3-5"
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
      </div>

      {error && <p className="error">{error}</p>}

      {!hasSteps && (
        <p className="empty-note">No graph yet — click BFS or DFS.</p>
      )}

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div className="canvas">
              {nodes.length === 0 ? (
                <p className="empty-note">No graph yet — click BFS or DFS.</p>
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
            </div>
            <PseudocodePanel
              title={`Pseudocode — ${action === 'bfs' ? 'BFS' : 'DFS'}`}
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
            disabled={!hasSteps}
          />
        </>
      )}
    </section>
  );
}
