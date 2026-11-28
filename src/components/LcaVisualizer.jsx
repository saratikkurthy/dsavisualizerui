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
import CopyTraceButton from './CopyTraceButton.jsx';
import SavedInputsBar from './SavedInputsBar.jsx';
import { parseShareParams } from '../lib/shareLink.js';
import { parseGraphEdges } from '../lib/validateInput.js';

// LCA visualizer (Phase 32 — "Tree Queries"). The lowest common
// ancestor of two nodes a and b is found by marking every
// ancestor of a (including a) up to the root, then climbing
// from b until a marked node — that node is the LCA.
//
// Step contract (design §C1): 8 steps for the demo — build +
// 4 marks + 2 climbs + final. Lines: build 2, mark 3, climb 4,
// final 0 — the pseudocode's line 1 is the overview line.
// Build: data = [depth(a), depth(b)]. Mark/climb: highlight =
// [current node], sorted = [marked ancestors], data =
// [depth(node)]. Final: highlight = [LCA], data = [LCA id,
// depth]. All numbers on screen come from data / highlight /
// sorted / nodes / edges — never from message text.
//
// Layout: the backend's x (leaf-slot) / y (depth) positions,
// scaled to pixels here. Nodes show their id (value = id).
//
// The demo: edges 0-1,0-2,1-3,1-4,2-5,2-6,4-7; a=7, b=3.
// Marked [7,4,1,0]; climb [3,1]; LCA = 1 (depth 1).

const PSEUDOCODE = [
  'lca(a, b): mark every ancestor of a, then climb from b to the first marked node',
  'build the tree (root 0); note depth(a) and depth(b)',
  'mark: walk from a up to the root, marking each ancestor',
  'climb: walk from b up until a marked node \u2014 that node is the LCA',
];

const DEFAULT_EDGES = '0-1,0-2,1-3,1-4,2-5,2-6,4-7';
const DEFAULT_A = '7';
const DEFAULT_B = '3';
const MIN_NODES = 2;
const MAX_NODES = 10;
const NODE_RADIUS = 17;
const X_STEP = 64;
const Y_STEP = 56;

// Validate the parsed edge list against the backend's tree
// rules (n\u22121 edges, connected, node ids 0..9, root 0
// present, 2..10 nodes) plus the frontend drawing limit.
// Returns an error string or null.
function validateTreeEdges(edges) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1,0-2,1-3".';
  }
  const nodes = new Set();
  for (const [u, v] of edges) {
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Node ids must be between 0 and 9.';
    }
    if (u === v) {
      return 'A tree has no self-loops \u2014 remove the edge from a node to itself.';
    }
    nodes.add(u);
    nodes.add(v);
  }
  if (!nodes.has(0)) {
    return 'The tree is rooted at node 0 \u2014 node 0 must appear in the edge list.';
  }
  if (nodes.size < MIN_NODES || nodes.size > MAX_NODES) {
    return `Enter ${MIN_NODES}..${MAX_NODES} nodes \u2014 the tree must stay drawable.`;
  }
  if (edges.length !== nodes.size - 1) {
    return `A tree on ${nodes.size} nodes has exactly ${nodes.size - 1} edges (got ${edges.length}) \u2014 remove a cycle edge or add a missing one.`;
  }
  // Connectivity: BFS from the root must reach every node.
  const adj = {};
  edges.forEach(([u, v]) => {
    (adj[u] = adj[u] || []).push(v);
    (adj[v] = adj[v] || []).push(u);
  });
  const seen = new Set([0]);
  const queue = [0];
  while (queue.length > 0) {
    const u = queue.shift();
    (adj[u] || []).forEach((w) => {
      if (!seen.has(w)) {
        seen.add(w);
        queue.push(w);
      }
    });
  }
  if (seen.size !== nodes.size) {
    return 'The edges must form one connected tree.';
  }
  return null;
}

export default function LcaVisualizer({ initialInput }) {
  // Share link params: ?edges=<edges>&start=<a>&target=<b>&autorun=1.
  const shareParams = parseShareParams();
  const [edgesInput, setEdgesInput] = useState(
    initialInput ?? shareParams.edges ?? DEFAULT_EDGES,
  );
  const [aInput, setAInput] = useState(
    /^-?\d+$/.test(shareParams.start || '') ? shareParams.start : DEFAULT_A,
  );
  const [bInput, setBInput] = useState(
    /^-?\d+$/.test(shareParams.target || '') ? shareParams.target : DEFAULT_B,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The a/b the displayed trace was run with \u2014 kept separate
  // from the inputs so editing them after solving cannot
  // mislabel the trace.
  const [solved, setSolved] = useState(null);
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
  const marked = step && Array.isArray(step.sorted) ? step.sorted : [];
  const isFinal = step && step.line === 0;
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const maxX = nodes.reduce((m, n) => Math.max(m, n.x ?? 0), 0);
  const maxY = nodes.reduce((m, n) => Math.max(m, n.y ?? 0), 0);
  const svgWidth = Math.max(300, 80 + maxX * X_STEP);
  const svgHeight = 76 + maxY * Y_STEP;
  const px = (n) => 40 + (n.x ?? 0) * X_STEP;
  const py = (n) => 36 + (n.y ?? 0) * Y_STEP;

  async function runSolve() {
    const graphEdges = parseGraphEdges(edgesInput);
    const treeError = validateTreeEdges(graphEdges);
    if (treeError) {
      setError(treeError);
      return;
    }
    const a = Number(aInput.trim());
    const b = Number(bInput.trim());
    if (!Number.isInteger(a) || !Number.isInteger(b)) {
      setError('Enter numeric node ids for a and b.');
      return;
    }
    const nodeIds = new Set();
    graphEdges.forEach(([u, v]) => {
      nodeIds.add(u);
      nodeIds.add(v);
    });
    if (!nodeIds.has(a) || !nodeIds.has(b)) {
      setError(
        `a and b must be nodes in the tree (${[...nodeIds].sort((x, y) => x - y).join(', ')}).`,
      );
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/tree/lca', {
        graphEdges,
        start: a,
        target: b,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this query.');
      }
      setSteps(list);
      setSolved({ a, b });
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
      setSteps([]);
      setSolved(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  return (
    <section className="visualizer">
      <h2>Lowest Common Ancestor <FavoriteButton moduleKey='lca' /></h2>
      <p className="note">
        The lowest common ancestor (LCA) of two nodes is the
        deepest node that is an ancestor of both. Mark every
        ancestor of a up to the root, then climb from b — the
        first marked node you meet is the LCA. The demo tree is
        rooted at 0, with a = 7 and b = 3 (their LCA is 1).
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (parent-child pairs, root 0):
          <input
            type="text"
            value={edgesInput}
            onChange={(e) => setEdgesInput(e.target.value)}
            placeholder="e.g. 0-1,0-2,1-3,1-4,2-5,2-6,4-7"
          />
        </label>
        <label>
          Node a:
          <input
            type="text"
            className="target-input"
            value={aInput}
            onChange={(e) => setAInput(e.target.value)}
            placeholder="7"
          />
        </label>
        <label>
          Node b:
          <input
            type="text"
            className="target-input"
            value={bInput}
            onChange={(e) => setBInput(e.target.value)}
            placeholder="3"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find LCA'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'lca',
            edges: edgesInput,
            start: aInput,
            target: bInput,
          })}
        />
        <TraceExportButton
          moduleKey='lca'
          algorithm='Lowest Common Ancestor'
          getParams={() => ({
            module: 'lca',
            edges: edgesInput,
            start: aInput,
            target: bInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="lca"
        currentInput={edgesInput}
        onLoad={setEdgesInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('segmenttree', 'lca')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter edges and two nodes, then click Find LCA.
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
                <p className="empty-note">Tree is empty.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={svgWidth}
                  height={svgHeight}
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  role="img"
                  aria-label="Tree for lowest common ancestor"
                >
                  {edges.map((e, i) => {
                    const from = byId[e.from];
                    const to = byId[e.to];
                    if (!from || !to) return null;
                    const onMarkedPath =
                      marked.includes(e.from) && marked.includes(e.to);
                    return (
                      <line
                        key={`e-${i}`}
                        x1={px(from)}
                        y1={py(from)}
                        x2={px(to)}
                        y2={py(to)}
                        stroke={onMarkedPath ? '#2563eb' : '#cbd5e1'}
                        strokeWidth={onMarkedPath ? 2.5 : 1.5}
                      />
                    );
                  })}
                  {nodes.map((node) => {
                    const isCurrent = highlighted.includes(node.id);
                    const isMarked = marked.includes(node.id);
                    const isA = solved && node.id === solved.a;
                    const isB = solved && node.id === solved.b;
                    return (
                      <g key={`n-${node.id}`}>
                        <circle
                          className="graph-node"
                          cx={px(node)}
                          cy={py(node)}
                          r={NODE_RADIUS}
                          fill={isCurrent ? '#2563eb' : isMarked ? '#3b82f6' : '#64748b'}
                          stroke="#ffffff"
                          strokeWidth={isCurrent ? 3 : 1.5}
                        />
                        <text
                          x={px(node)}
                          y={py(node)}
                          textAnchor="middle"
                          dominantBaseline="central"
                          style={{ fill: '#ffffff', fontSize: 12, fontWeight: 700 }}
                        >
                          {node.value}
                        </text>
                        {(isA || isB) && (
                          <text
                            x={px(node)}
                            y={py(node) + NODE_RADIUS + 12}
                            textAnchor="middle"
                            dominantBaseline="central"
                            style={{ fill: 'var(--text)', fontSize: 11, fontWeight: 700 }}
                          >
                            {isA && isB ? 'a = b' : isA ? 'a' : 'b'}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              )}
              {solved && step.line === 2 && data.length >= 2 && (
                <p className="kmp-phase">
                  Tree built (root 0) — depth({solved.a}) = {data[0]}, depth({solved.b}) = {data[1]}.
                </p>
              )}
              {solved && step.line === 3 && highlighted.length > 0 && (
                <p className="kmp-phase">
                  Marking ancestors of {solved.a}: [{marked.join(', ')}] — now at {highlighted[0]} (depth {data[0]}).
                </p>
              )}
              {solved && step.line === 4 && highlighted.length > 0 && (
                <p className="kmp-phase">
                  Climbing from {solved.b}: at {highlighted[0]} (depth {data[0]}){marked.includes(highlighted[0]) ? ' — marked! This is the LCA.' : ' — not marked yet.'}
                </p>
              )}
              {solved && isFinal && data.length >= 2 && (
                <p className="kmp-phase">
                  LCA of {solved.a} and {solved.b} is {data[0]} (depth {data[1]}).
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Lowest Common Ancestor"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='lca' subKey='lca' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
