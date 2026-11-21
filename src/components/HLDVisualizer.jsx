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

// Heavy-Light Decomposition visualizer (Phase 25 — Advanced
// Trees) — split a tree into heavy paths ("chains") so a path
// query between two nodes becomes a few contiguous ranges in
// one base array. The heavy child of a node is its largest
// subtree; the heavy path follows heavy children down, and
// every light child starts a new chain.
//
// Step contract (design §A1 + §B NodeDto pin): 8 size steps
// (line 2, post-order 3, 6, 7, 4, 1, 5, 2, 0) + 8 decompose
// steps (line 3, order 0, 1, 4, 6, 7, 3, 2, 5) + 3 query
// steps (line 4, one per chain segment, in path order) +
// final (line 0) = 20 steps. `step.nodes` is one NodeDto per
// tree node in id order (`value` = subtree size during the
// size phase, chain head id during decompose/query/final — 0
// until assigned; `x`/`y` are 0, the layout is the frontend's).
// Size step: `data` = [size, heavyChild or -1]. Decompose
// step: `data` = [pos, head]. Query step: `highlight` = the
// segment nodes, `data` = [segment index], `sorted` = the full
// path (from the first query step on). Final step: `data` =
// [chain count]. `edges` = the 7 tree edges throughout.
//
// The chain colours, the base array, and every number on
// screen are computed from `data` / `sorted` / `nodes` /
// `edges`, never from message text. Segment nodes are shown in
// CHAIN order (head first — sorted by HLD position, which the
// trace carries in the decompose steps), not in
// path-traversal order: the design's middle segment is
// [0,1,4], and the path visits it as [4,1,0].
//
// A lecture "Try it live" input is the edges text; the demo
// defaults need nothing else.

const PSEUDOCODE = [
  '# heavy-light decomposition: chains + path segments',
  'dfs(u): size[u] = 1 + sum size[child]; heavy[u] = the largest child',
  'decompose(u, head): pos[u] = next; heavy child keeps the head, light children start new chains',
  'query(u, v): climb chain by chain to the LCA — one segment per chain',
];

const DEFAULT_EDGES = '0-1;0-2;1-3;1-4;2-5;4-6;4-7';
const DEFAULT_START = '7';
const DEFAULT_TARGET = '5';
const MAX_NODES = 12;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 300;
const NODE_RADIUS = 17;
const CHAIN_COLORS = ['#2563eb', '#16a34a', '#d97706', '#7c3aed', '#db2777', '#0891b2'];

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
function layoutTree(edges) {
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
      y: 44 + (maxY > 0 ? (p.y / maxY) * (SVG_HEIGHT - 100) : 0),
    };
  });
  return out;
}

export default function HLDVisualizer({ initialInput }) {
  const shareParams = parseShareParams();
  const [edgesInput, setEdgesInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_EDGES,
  );
  const [startInput, setStartInput] = useState(
    /^-?\d+$/.test(shareParams.start || '') ? shareParams.start : DEFAULT_START,
  );
  const [targetInput, setTargetInput] = useState(
    /^-?\d+$/.test(shareParams.target || '') ? shareParams.target : DEFAULT_TARGET,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The edges the displayed trace was built with — the layout
  // and the chain panels read from here, so editing the inputs
  // after a run cannot mislabel the trace.
  const [solvedEdges, setSolvedEdges] = useState(null);
  const [solvedStart, setSolvedStart] = useState(null);
  const [solvedTarget, setSolvedTarget] = useState(null);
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

  // The tree being drawn: the solved edges, or the current
  // input's edges before a run (so the empty state still shows
  // the tree shape).
  const drawEdges = solvedEdges ?? parseEdges(edgesInput);
  const layout = layoutTree(drawEdges);

  // Heads and positions as of the current step, read from the
  // decompose steps (line 3) up to and including this one:
  // each carries data [pos, head] for its highlighted node.
  // The maps stay empty through the size phase, so nothing is
  // coloured a chain colour before it is assigned one.
  const headMap = {};
  const posMap = {};
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i++) {
    const s = steps[i];
    if (s && s.line === 3 && Array.isArray(s.highlight) && s.highlight.length > 0) {
      const u = s.highlight[0];
      if (Array.isArray(s.data) && s.data.length >= 2) {
        posMap[u] = s.data[0];
        headMap[u] = s.data[1];
      }
    }
  }
  const headOrder = [...new Set(Object.values(headMap))].sort((a, b) => a - b);
  const chainColor = (head) => {
    const idx = headOrder.indexOf(head);
    return idx >= 0 ? CHAIN_COLORS[idx % CHAIN_COLORS.length] : '#94a3b8';
  };
  // Chains as of the current step, grouped by head and ordered
  // by position inside each chain.
  const chains = {};
  Object.entries(headMap).forEach(([id, head]) => {
    (chains[head] = chains[head] || []).push(Number(id));
  });
  Object.values(chains).forEach((list) =>
    list.sort((a, b) => (posMap[a] ?? 0) - (posMap[b] ?? 0)),
  );
  // Base array (by position) once any node is decomposed.
  const baseArray = Object.entries(posMap)
    .sort(([, pa], [, pb]) => pa - pb)
    .map(([id]) => Number(id));

  const phase = !step
    ? ''
    : step.line === 2
      ? 'sizes'
      : step.line === 3
        ? 'decompose'
        : step.line === 4
          ? 'query'
          : 'final';
  // The segment on this query step, in chain order (head
  // first): the highlight sorted by HLD position.
  const segmentNodes =
    phase === 'query'
      ? [...highlighted].sort((a, b) => (posMap[a] ?? 0) - (posMap[b] ?? 0))
      : [];
  // The full path, from `sorted` (populated from the first
  // query step on).
  const path = phase === 'query' || isFinal ? sorted : [];
  // The number of chain segments in the query, from the
  // trace: one query step (line 4) per segment.
  const segmentCount = steps.filter((s) => s && s.line === 4).length;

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
    // Connectivity: every node reachable from the first node.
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
    const start = Number(startInput.trim());
    const target = Number(targetInput.trim());
    if (!Number.isInteger(start) || !nodeSet.has(start)) {
      setError(`Start must be one of the tree nodes (${[...nodeSet].sort((a, b) => a - b).join(', ')}).`);
      return;
    }
    if (!Number.isInteger(target) || !nodeSet.has(target)) {
      setError(`Target must be one of the tree nodes (${[...nodeSet].sort((a, b) => a - b).join(', ')}).`);
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/tree/hld', {
        graphEdges: pairs,
        start,
        target,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this tree.');
      }
      setSteps(list);
      setSolvedEdges(pairs);
      setSolvedStart(start);
      setSolvedTarget(target);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedEdges(null);
      setSolvedStart(null);
      setSolvedTarget(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  function nodeFill(id) {
    if (highlighted.includes(id)) return '#f59e0b';
    if (headMap[id] !== undefined) return chainColor(headMap[id]);
    return '#64748b';
  }

  return (
    <section className="visualizer">
      <h2>Heavy-Light Decomposition <FavoriteButton moduleKey='hld' /></h2>
      <p className="note">
        Split the tree into heavy paths so a path query becomes a
        few contiguous ranges in one base array. The heavy child
        is the largest subtree; it keeps the chain head, every
        light child starts a new chain. On the demo the query
        7 → 5 crosses 3 segments: [7], [0, 1, 4], [2, 5].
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
        <label>
          Start:
          <input
            type="text"
            className="target-input"
            value={startInput}
            onChange={(e) => setStartInput(e.target.value)}
            placeholder="7"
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
          {loading ? 'Loading…' : 'Decompose'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'hld',
            input: edgesInput,
            start: startInput,
            target: targetInput,
          })}
        />
        <TraceExportButton
          moduleKey='hld'
          algorithm='Heavy-Light Decomposition'
          getParams={() => ({
            module: 'hld',
            input: edgesInput,
            start: startInput,
            target: targetInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="hld"
        currentInput={edgesInput}
        onLoad={setEdgesInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('segmenttree', 'hld')} />

      {!hasSteps && (
        <p className="empty-note">
          No decomposition yet — enter tree edges, then click Decompose.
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
              <svg
                className="graph-svg"
                width={SVG_WIDTH}
                height={SVG_HEIGHT}
                viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                role="img"
                aria-label="Tree with heavy-light chains"
              >
                {edges.map((e, i) => {
                  const from = layout[e.from];
                  const to = layout[e.to];
                  if (!from || !to) return null;
                  const heavy =
                    headMap[e.from] !== undefined &&
                    headMap[e.to] !== undefined &&
                    headMap[e.from] === headMap[e.to];
                  return (
                    <line
                      key={`e-${i}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={heavy ? chainColor(headMap[e.from]) : '#cbd5e1'}
                      strokeWidth={heavy ? 3.5 : 1.5}
                    />
                  );
                })}
                {nodeIds.map((id) => {
                  const p = layout[id];
                  if (!p) return null;
                  const n = byId[id];
                  return (
                    <g key={`n-${id}`}>
                      <circle
                        className="graph-node"
                        cx={p.x}
                        cy={p.y}
                        r={highlighted.includes(id) ? 21 : NODE_RADIUS}
                        fill={nodeFill(id)}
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
                        {phase === 'sizes'
                          ? `size ${n ? n.value : 0}`
                          : headMap[id] !== undefined
                            ? `pos ${posMap[id]} · head ${headMap[id]}`
                            : ''}
                      </text>
                    </g>
                  );
                })}
              </svg>
              {phase === 'sizes' && highlighted.length > 0 && data.length >= 2 && (
                <p className="kmp-phase">
                  Subtree size of node {highlighted[0]}: {data[0]}
                  {data[1] === -1
                    ? ' — no heavy child (leaf).'
                    : ` — heavy child ${data[1]}.`}
                </p>
              )}
              {phase === 'decompose' && highlighted.length > 0 && data.length >= 2 && (
                <p className="kmp-phase">
                  Node {highlighted[0]} → position {data[0]}, chain head {data[1]}.
                </p>
              )}
              {baseArray.length > 0 && (
                <p className="kmp-phase">
                  Base array (by position): [{baseArray.join(', ')}]
                </p>
              )}
              {Object.keys(chains).length > 0 && (
                <p className="kmp-phase">
                  Chains: {Object.entries(chains)
                    .sort(([ha], [hb]) => Number(ha) - Number(hb))
                    .map(([head, list]) => `head ${head} [${list.join(', ')}]`)
                    .join('; ')}.
                </p>
              )}
              {phase === 'query' && data.length >= 1 && (
                <p className="kmp-phase">
                  Segment {data[0] + 1} of {segmentCount}: [{segmentNodes.join(', ')}]
                  {path.length > 0 ? ` — full path: ${path.join(' → ')}.` : '.'}
                </p>
              )}
              {isFinal && data.length >= 1 && (
                <p className="kmp-phase">
                  {data[0]} chains — path {solvedStart} → {solvedTarget} crosses {segmentCount} segments
                  {path.length > 0 ? `: ${path.join(' → ')}.` : '.'}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Heavy-Light Decomposition"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='hld' subKey='hld' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
