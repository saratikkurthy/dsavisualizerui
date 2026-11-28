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

// Path-Sum visualizer (Phase 32 — "Tree Queries"). A
// root-to-leaf path sums to the target when the node values
// along it add up exactly. One DFS carries the running sum
// down every root path and checks it at each leaf.
//
// Step contract (design §C3): 10 steps for the demo — build +
// 8 visits + final. Lines: build 2, visit 3, final 0 — the
// pseudocode's line 1 is the overview line. Build: data =
// [target]. Visit: highlight = [node], data = [running sum],
// sorted = [nodes on the current path]. Final: data = first
// found path (or []), highlight = that path. All numbers on
// screen come from data / highlight / sorted / nodes / edges
// — never from message text. The count of matching paths is
// derived here: leaf visit steps whose running sum equals
// the target.
//
// Layout: the backend's x (leaf-slot) / y (depth) positions,
// scaled to pixels here. Nodes show their value, with the
// node id in small text below.
//
// The demo: edges 0-1,0-2,1-3,1-4,2-5,2-6,4-7; values
// [5,3,8,2,4,1,6,7]; target 14. Visits (node, sum): (0,5),
// (1,8), (3,10), (4,12), (7,19), (2,13), (5,14), (6,19).
// Found: [0,2,5] (5+8+1=14).

const PSEUDOCODE = [
  'path-sum(target): DFS down every root path, keeping the running sum; record a path when a leaf hits the target',
  'build the tree (root 0); note the target',
  'visit: add the node value to the running sum; at a leaf, check the sum against the target',
];

const DEFAULT_EDGES = '0-1,0-2,1-3,1-4,2-5,2-6,4-7';
const DEFAULT_VALUES = '5,3,8,2,4,1,6,7';
const DEFAULT_TARGET = '14';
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

function parseValues(text) {
  return (text || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
}

export default function PathSumVisualizer({ initialInput }) {
  // Share link params: ?edges=<edges>&values=<values>&target=<t>&autorun=1.
  const shareParams = parseShareParams();
  const [edgesInput, setEdgesInput] = useState(
    initialInput ?? shareParams.edges ?? DEFAULT_EDGES,
  );
  const [valuesInput, setValuesInput] = useState(
    shareParams.values ?? DEFAULT_VALUES,
  );
  const [targetInput, setTargetInput] = useState(
    /^-?\d+$/.test(shareParams.target || '') ? shareParams.target : DEFAULT_TARGET,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The target/values the displayed trace was run with — kept
  // separate from the inputs so editing them after solving
  // cannot mislabel the trace.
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
  const path = step && Array.isArray(step.sorted) ? step.sorted : [];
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

  // Leaves have no outgoing (parent\u2192child) edge. The count
  // of matching paths = leaf visit steps whose running sum
  // equals the target (derived from the trace, not the
  // message).
  const parentIds = new Set(edges.map((e) => e.from));
  const isLeaf = (id) => nodes.length > 0 && !parentIds.has(id);
  const target = solved ? solved.target : null;
  const foundCount =
    target === null
      ? 0
      : steps.filter((s) => {
          if (!s || s.line !== 3) return false;
          const h = Array.isArray(s.highlight) ? s.highlight : [];
          const d = Array.isArray(s.data) ? s.data : [];
          return h.length > 0 && isLeaf(h[0]) && d[0] === target;
        }).length;

  // On the final step, highlight is the found path; otherwise
  // sorted is the current root path. Either way the shaded
  // set is `path` (the mock/real final carries the found path
  // in both).
  const shaded = isFinal ? highlighted : path;

  async function runSolve() {
    const graphEdges = parseGraphEdges(edgesInput);
    const treeError = validateTreeEdges(graphEdges);
    if (treeError) {
      setError(treeError);
      return;
    }
    const nodeIds = new Set();
    graphEdges.forEach(([u, v]) => {
      nodeIds.add(u);
      nodeIds.add(v);
    });
    const values = parseValues(valuesInput);
    if (values.length === 0 || values.some((v) => !Number.isInteger(v))) {
      setError('Enter whole-number values, one per node, e.g. "5,3,8,2,4,1,6,7".');
      return;
    }
    if (values.length !== nodeIds.size) {
      setError(
        `Values must match the node count: the tree has ${nodeIds.size} nodes, got ${values.length} values.`,
      );
      return;
    }
    const targetValue = Number(targetInput.trim());
    if (!Number.isInteger(targetValue)) {
      setError('Enter a whole-number target sum.');
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/tree/pathsum', {
        graphEdges,
        values,
        target: targetValue,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this query.');
      }
      setSteps(list);
      setSolved({ values, target: targetValue });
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
      <h2>Path Sum <FavoriteButton moduleKey='pathsum' /></h2>
      <p className="note">
        A root-to-leaf path sums to the target when the node
        values along it add up exactly. One DFS carries the
        running sum down every root path and checks it at each
        leaf. The demo looks for 14 and finds 0 → 2 → 5
        (5 + 8 + 1).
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
          Values (by node id):
          <input
            type="text"
            value={valuesInput}
            onChange={(e) => setValuesInput(e.target.value)}
            placeholder="e.g. 5,3,8,2,4,1,6,7"
          />
        </label>
        <label>
          Target sum:
          <input
            type="text"
            className="target-input"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder="14"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Paths'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'pathsum',
            edges: edgesInput,
            values: valuesInput,
            target: targetInput,
          })}
        />
        <TraceExportButton
          moduleKey='pathsum'
          algorithm='Path Sum'
          getParams={() => ({
            module: 'pathsum',
            edges: edgesInput,
            values: valuesInput,
            target: targetInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="pathsum"
        currentInput={edgesInput}
        onLoad={setEdgesInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('segmenttree', 'pathsum')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter edges, values and a target, then click Find Paths.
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
                  aria-label="Tree for path sum"
                >
                  {edges.map((e, i) => {
                    const from = byId[e.from];
                    const to = byId[e.to];
                    if (!from || !to) return null;
                    const onPath =
                      shaded.includes(e.from) && shaded.includes(e.to);
                    return (
                      <line
                        key={`e-${i}`}
                        x1={px(from)}
                        y1={py(from)}
                        x2={px(to)}
                        y2={py(to)}
                        stroke={onPath ? '#2563eb' : '#cbd5e1'}
                        strokeWidth={onPath ? 2.5 : 1.5}
                      />
                    );
                  })}
                  {nodes.map((node) => {
                    const isCurrent = highlighted.includes(node.id);
                    const onPath = shaded.includes(node.id);
                    return (
                      <g key={`n-${node.id}`}>
                        <circle
                          className="graph-node"
                          cx={px(node)}
                          cy={py(node)}
                          r={NODE_RADIUS}
                          fill={isCurrent ? '#2563eb' : onPath ? '#3b82f6' : '#64748b'}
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
                        <text
                          x={px(node)}
                          y={py(node) + NODE_RADIUS + 12}
                          textAnchor="middle"
                          dominantBaseline="central"
                          style={{ fill: 'var(--text)', fontSize: 11 }}
                        >
                          {node.id}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
              {solved && step.line === 2 && data.length > 0 && (
                <p className="kmp-phase">
                  Tree built (root 0) — target sum {data[0]}.
                </p>
              )}
              {solved && step.line === 3 && highlighted.length > 0 && (
                <p className="kmp-phase">
                  Path: {path.join(' \u2192 ')} · sum {data[0]} (target {solved.target}){isLeaf(highlighted[0]) ? (data[0] === solved.target ? ' · leaf — sum hits the target!' : ' · leaf — no match.') : '.'}
                </p>
              )}
              {solved && isFinal && (
                <p className="kmp-phase">
                  {data.length > 0
                    ? `Found ${foundCount} path${foundCount === 1 ? '' : 's'} summing to ${solved.target} — first: ${data.join(' \u2192 ')} (${data.map((id) => solved.values[id]).join(' + ')} = ${solved.target}).`
                    : `No root-to-leaf path sums to ${solved.target}.`}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Path Sum"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='pathsum' subKey='pathsum' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
