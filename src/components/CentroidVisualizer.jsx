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

// Centroid Decomposition visualizer (Phase 25 — Advanced
// Trees) — recursively split a tree at its centroid: the node
// whose removal leaves the smallest largest piece. The
// centroids form a new tree (the centroid tree) of height
// O(log n), so a query that climbs from a node to the centroid
// root touches O(log n) centroids.
//
// Step contract (design §A2 + §B NodeDto pin): 8 pick steps
// (line 2, in pick order 1, 2, 0, 5, 3, 4, 6, 7) + final
// (line 0) = 9 steps. Pick step: `highlight` = [centroid],
// `data` = [level, parent or -1], `sorted` = [pick order so
// far], `nodes` value = level once picked else -1, `edges` =
// the centroid-tree edges built so far. Final step: `data` =
// [max level], `sorted` = the full pick order. `step.nodes`
// is one NodeDto per tree node in id order (`x`/`y` are 0,
// the layout is the frontend's).
//
// Both drawings read from the trace: the original tree is
// coloured by the picked levels in `nodes`, and the centroid
// tree is drawn from `step.edges`. Every number on screen
// comes from `data` / `sorted` / `nodes` / `edges`, never from
// message text.
//
// A lecture "Try it live" input is the edges text; the demo
// defaults need nothing else.

const PSEUDOCODE = [
  '# centroid decomposition: recurse on the middle of the tree',
  'centroid = the node whose removal leaves the smallest largest piece',
  'recurse on each remaining component; the centroid becomes their parent',
  'levels grow by 1 per recursion — a query climbs at most log n centroids',
];

const DEFAULT_EDGES = '0-1;0-2;1-3;1-4;2-5;4-6;4-7';
const MAX_NODES = 12;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 260;
const NODE_RADIUS = 17;
const LEVEL_COLORS = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#7c3aed'];

// "0-1;0-2;..." -> [[0,1],[0,2],...]; malformed entries are dropped.
function parseEdges(text) {
  const out = [];
  (text || '').split(';').forEach((entry) => {
    const parts = entry.trim().split('-');
    if (parts.length !== 2) return;
    const a = Number(parts[0].trim());
    const b = Number(parts[1].trim());
    if (Number.isInteger(a) && Number.isInteger(b)) out.push([a, b]);
  });
  return out;
}

// Tidy tree layout from parent->child pairs (children in input
// order). Returns { id: { x, y } } in SVG coordinates; leaves
// take successive x slots, a parent sits over its children.
// `height` is the SVG height to spread the levels over.
function layoutTree(edges, height) {
  const children = {};
  const isChild = new Set();
  edges.forEach(([a, b]) => {
    (children[a] = children[a] || []).push(b);
    isChild.add(b);
  });
  const all = new Set();
  edges.forEach(([a, b]) => {
    all.add(a);
    all.add(b);
  });
  const roots = [...all].filter((n) => !isChild.has(n));
  const pos = {};
  let nextX = 0;
  // Cycle-safe: the layout reads the raw input before a run,
  // so a cyclic or disconnected edge list must not recurse
  // forever — visited nodes are never walked twice, and every
  // unvisited node gets its own walk (forest-safe).
  const visited = new Set();
  function walk(u, depth) {
    if (visited.has(u)) return;
    visited.add(u);
    const kids = (children[u] || []).filter((c) => !visited.has(c));
    if (kids.length === 0) {
      pos[u] = { x: nextX, y: depth };
      nextX += 1;
      return;
    }
    kids.forEach((c) => walk(c, depth + 1));
    const xs = kids.map((c) => pos[c].x);
    pos[u] = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: depth };
  }
  roots.forEach((r) => walk(r, 0));
  [...all].forEach((n) => {
    if (!visited.has(n)) walk(n, 0);
  });
  const maxX = Math.max(0, nextX - 1);
  const maxY = Math.max(0, ...Object.values(pos).map((p) => p.y));
  const out = {};
  Object.entries(pos).forEach(([id, p]) => {
    out[id] = {
      x: 50 + (maxX > 0 ? (p.x / maxX) * (SVG_WIDTH - 100) : (SVG_WIDTH - 100) / 2),
      y: 44 + (maxY > 0 ? (p.y / maxY) * (height - 100) : 0),
    };
  });
  return out;
}

export default function CentroidVisualizer({ initialInput }) {
  const shareParams = parseShareParams();
  const [edgesInput, setEdgesInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_EDGES,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The edges the displayed trace was built with — both
  // drawings read from here, so editing the input after a run
  // cannot mislabel the trace.
  const [solvedEdges, setSolvedEdges] = useState(null);
  const playback = usePlayback(steps);
  const celebrating = useCelebration(steps, playback.stepIndex);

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
  const data = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const sorted =
    step && Array.isArray(step.sorted) ? step.sorted : [];
  const isFinal = step && step.line === 0;
  const nodes =
    step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges =
    step && Array.isArray(step.edges) ? step.edges : [];
  const nodeIds = nodes.map((n) => n.id);
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  // Level of each node once picked (-1 until then), from the
  // trace's node values.
  const levelOf = {};
  nodes.forEach((n) => {
    levelOf[n.id] = n.value;
  });

  // The original tree (solved edges, or the current input's
  // edges before a run) and the centroid tree so far (from
  // step.edges; root = the first picked centroid).
  const drawEdges = solvedEdges ?? parseEdges(edgesInput);
  const treeLayout = layoutTree(drawEdges, SVG_HEIGHT);
  const centroidLayout =
    edges.length > 0
      ? layoutTree(
          edges.map((e) => [e.from, e.to]),
          SVG_HEIGHT,
        )
      : {};
  const centroidRoot = sorted.length > 0 ? sorted[0] : null;

  async function runSolve() {
    const pairs = parseEdges(edgesInput);
    const nodeSet = new Set();
    pairs.forEach(([a, b]) => {
      nodeSet.add(a);
      nodeSet.add(b);
    });
    if (pairs.length === 0) {
      setError('Enter at least one edge, e.g. "0-1;0-2".');
      return;
    }
    if (nodeSet.size > MAX_NODES) {
      setError(`At most ${MAX_NODES} nodes — the tree must stay drawable.`);
      return;
    }
    if (nodeSet.size < 2 || pairs.length !== nodeSet.size - 1) {
      setError('The edges must form a tree: n − 1 edges over n nodes.');
      return;
    }
    const adj = {};
    pairs.forEach(([a, b]) => {
      (adj[a] = adj[a] || []).push(b);
      (adj[b] = adj[b] || []).push(a);
    });
    const seen = new Set();
    const stack = [pairs[0][0]];
    while (stack.length > 0) {
      const u = stack.pop();
      if (seen.has(u)) continue;
      seen.add(u);
      (adj[u] || []).forEach((v) => {
        if (!seen.has(v)) stack.push(v);
      });
    }
    if (seen.size !== nodeSet.size) {
      setError('The edges must form one connected tree.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/tree/centroid', {
        graphEdges: pairs,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this tree.');
      }
      setSteps(list);
      setSolvedEdges(pairs);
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

  function levelFill(id) {
    const level = levelOf[id];
    if (highlighted.includes(id)) return '#f59e0b';
    if (level !== undefined && level >= 0) {
      return LEVEL_COLORS[level % LEVEL_COLORS.length];
    }
    return '#64748b';
  }

  return (
    <section className="visualizer">
      <h2>Centroid Decomposition <FavoriteButton moduleKey='centroid' /></h2>
      <p className="note">
        Recursively split the tree at its centroid — the node
        whose removal leaves the smallest largest piece. The
        centroids form a new tree of height O(log n): on the
        demo the first centroid is 1 (level 0), then 2, 3 and 4
        at level 1, and 0, 5, 6, 7 at level 2.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Tree edges (parent-child;…):
          <input
            type="text"
            value={edgesInput}
            onChange={(e) => setEdgesInput(e.target.value)}
            placeholder="e.g. 0-1;0-2;1-3;1-4;2-5;4-6;4-7"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Centroids'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'centroid',
            input: edgesInput,
          })}
        />
        <TraceExportButton
          moduleKey='centroid'
          algorithm='Centroid Decomposition'
          getParams={() => ({
            module: 'centroid',
            input: edgesInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="centroid"
        currentInput={edgesInput}
        onLoad={setEdgesInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('segmenttree', 'centroid')} />

      {!hasSteps && (
        <p className="empty-note">
          No centroids yet — enter tree edges, then click Find Centroids.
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
              <p className="aux-title">Original tree — coloured by centroid level once picked:</p>
              <svg
                className="graph-svg"
                width={SVG_WIDTH}
                height={SVG_HEIGHT}
                viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                role="img"
                aria-label="Original tree coloured by centroid level"
              >
                {drawEdges.map(([a, b], i) => {
                  const from = treeLayout[a];
                  const to = treeLayout[b];
                  if (!from || !to) return null;
                  return (
                    <line
                      key={`e-${i}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke="#cbd5e1"
                      strokeWidth={1.5}
                    />
                  );
                })}
                {nodeIds.map((id) => {
                  const p = treeLayout[id];
                  if (!p) return null;
                  return (
                    <g key={`n-${id}`}>
                      <circle
                        className="graph-node"
                        cx={p.x}
                        cy={p.y}
                        r={highlighted.includes(id) ? 21 : NODE_RADIUS}
                        fill={levelFill(id)}
                        stroke={highlighted.includes(id) ? '#f59e0b' : '#ffffff'}
                        strokeWidth={highlighted.includes(id) ? 3 : 1.5}
                      />
                      <text
                        x={p.x}
                        y={p.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        style={{ fill: '#ffffff', fontSize: 13, fontWeight: 700 }}
                      >
                        {id}
                      </text>
                      <text
                        x={p.x}
                        y={p.y + NODE_RADIUS + 12}
                        textAnchor="middle"
                        dominantBaseline="central"
                        style={{ fill: 'var(--text)', fontSize: 11 }}
                      >
                        {levelOf[id] !== undefined && levelOf[id] >= 0
                          ? `level ${levelOf[id]}`
                          : 'not picked'}
                      </text>
                    </g>
                  );
                })}
              </svg>
              {edges.length > 0 && (
                <>
                  <p className="aux-title">Centroid tree so far — parent pointers from the trace:</p>
                  <svg
                    className="graph-svg"
                    width={SVG_WIDTH}
                    height={SVG_HEIGHT}
                    viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                    role="img"
                    aria-label="Centroid tree built so far"
                  >
                    {edges.map((e, i) => {
                      const from = centroidLayout[e.from];
                      const to = centroidLayout[e.to];
                      if (!from || !to) return null;
                      return (
                        <line
                          key={`c-${i}`}
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          stroke="#2563eb"
                          strokeWidth={2}
                        />
                      );
                    })}
                    {nodeIds
                      .filter((id) => centroidLayout[id] || id === centroidRoot)
                      .map((id) => {
                        const p = centroidLayout[id] ?? {
                          x: SVG_WIDTH / 2,
                          y: 44,
                        };
                        return (
                          <g key={`c-${id}`}>
                            <circle
                              className="graph-node"
                              cx={p.x}
                              cy={p.y}
                              r={highlighted.includes(id) ? 21 : NODE_RADIUS}
                              fill={levelFill(id)}
                              stroke={highlighted.includes(id) ? '#f59e0b' : '#ffffff'}
                              strokeWidth={highlighted.includes(id) ? 3 : 1.5}
                            />
                            <text
                              x={p.x}
                              y={p.y}
                              textAnchor="middle"
                              dominantBaseline="central"
                              style={{ fill: '#ffffff', fontSize: 13, fontWeight: 700 }}
                            >
                              {id}
                            </text>
                            <text
                              x={p.x}
                              y={p.y + NODE_RADIUS + 12}
                              textAnchor="middle"
                              dominantBaseline="central"
                              style={{ fill: 'var(--text)', fontSize: 11 }}
                            >
                              {levelOf[id] !== undefined && levelOf[id] >= 0
                                ? `level ${levelOf[id]}`
                                : ''}
                            </text>
                          </g>
                        );
                      })}
                  </svg>
                </>
              )}
              {!isFinal && highlighted.length > 0 && data.length >= 2 && (
                <p className="kmp-phase">
                  Centroid #{sorted.length}: node {highlighted[0]} at level {data[0]}
                  {data[1] === -1
                    ? ' — root of the centroid tree.'
                    : `, parent ${data[1]}.`}
                </p>
              )}
              {sorted.length > 0 && (
                <p className="kmp-phase">
                  Pick order so far: {sorted.join(' → ')}.
                </p>
              )}
              {isFinal && data.length >= 1 && (
                <p className="kmp-phase">
                  Centroid tree complete — {sorted.length} centroids, max level {data[0]}.
                  Pick order: {sorted.join(' → ')}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Centroid Decomposition"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='centroid' subKey='centroid' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
