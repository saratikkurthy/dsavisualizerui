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

// Subtree Queries visualizer (Phase 32 — "Tree Queries").
// Every node's subtree sum — its own value plus all values
// below it — is computed in one post-order DFS: children
// finalize first, then the parent adds their sums to its
// own value. After this pass, any subtree sum is an O(1)
// lookup.
//
// Step contract (design §C4): 10 steps for the demo — build +
// 8 post-order steps + final. Lines: build 2, process 3,
// final 0 — the pseudocode's line 1 is the overview line.
// Build: data = [0]. Process: highlight = [node], data =
// [subtree sum], sorted = [processed nodes]. Final: data =
// flat subtree sums by node id. All numbers on screen come
// from data / highlight / sorted / nodes / edges — never
// from message text. Per-node sums accumulate here from each
// process step's data.
//
// Layout: the backend's x (leaf-slot) / y (depth) positions,
// scaled to pixels here. Nodes show their value, with the
// node id below and the finalized subtree sum above once
// processed.
//
// The demo: edges 0-1,0-2,1-3,1-4,2-5,2-6,4-7; values
// [5,3,8,2,4,1,6,7]. Post-order [3,7,4,1,5,6,2,0] with sums
// 2,7,11,16,1,6,15,36. Final sums by id: [36,16,15,2,11,1,6,7].

const PSEUDOCODE = [
  'subtree sums: one post-order DFS \u2014 a node\u2019s sum is its value plus its children\u2019s sums',
  'build the tree (root 0)',
  'process: all children done \u2014 finalize this node\u2019s subtree sum',
];

const DEFAULT_EDGES = '0-1,0-2,1-3,1-4,2-5,2-6,4-7';
const DEFAULT_VALUES = '5,3,8,2,4,1,6,7';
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

export default function SubtreeQueriesVisualizer({ initialInput }) {
  // Share link params: ?edges=<edges>&values=<values>&autorun=1.
  const shareParams = parseShareParams();
  const [edgesInput, setEdgesInput] = useState(
    initialInput ?? shareParams.edges ?? DEFAULT_EDGES,
  );
  const [valuesInput, setValuesInput] = useState(
    shareParams.values ?? DEFAULT_VALUES,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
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
  const processed = step && Array.isArray(step.sorted) ? step.sorted : [];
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

  // Accumulate subtree sums from the process steps up to the
  // current one; the final step's data carries them all.
  const sums = (() => {
    const out = {};
    for (let i = 0; i <= playback.stepIndex && i < steps.length; i++) {
      const s = steps[i];
      if (!s || s.line !== 3) continue;
      const h = Array.isArray(s.highlight) ? s.highlight : [];
      const d = Array.isArray(s.data) ? s.data : [];
      if (h.length > 0 && d.length > 0) out[h[0]] = d[0];
    }
    if (isFinal) {
      data.forEach((v, id) => {
        out[id] = v;
      });
    }
    return out;
  })();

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
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/tree/subtreequeries', {
        graphEdges,
        values,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this query.');
      }
      setSteps(list);
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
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

  return (
    <section className="visualizer">
      <h2>Subtree Queries <FavoriteButton moduleKey='subtreequeries' /></h2>
      <p className="note">
        A node's subtree sum is its own value plus everything
        below it. One post-order DFS computes all of them:
        children finalize first, then the parent adds their
        sums. The demo's root sums to 36 — the whole tree.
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
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Compute Subtree Sums'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'subtreequeries',
            edges: edgesInput,
            values: valuesInput,
          })}
        />
        <TraceExportButton
          moduleKey='subtreequeries'
          algorithm='Subtree Queries'
          getParams={() => ({
            module: 'subtreequeries',
            edges: edgesInput,
            values: valuesInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="subtreequeries"
        currentInput={edgesInput}
        onLoad={setEdgesInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('segmenttree', 'subtreequeries')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter edges and values, then click Compute Subtree Sums.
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
                  aria-label="Tree for subtree queries"
                >
                  {edges.map((e, i) => {
                    const from = byId[e.from];
                    const to = byId[e.to];
                    if (!from || !to) return null;
                    const bothDone =
                      processed.includes(e.from) && processed.includes(e.to);
                    return (
                      <line
                        key={`e-${i}`}
                        x1={px(from)}
                        y1={py(from)}
                        x2={px(to)}
                        y2={py(to)}
                        stroke={bothDone ? '#2563eb' : '#cbd5e1'}
                        strokeWidth={bothDone ? 2.5 : 1.5}
                      />
                    );
                  })}
                  {nodes.map((node) => {
                    const isCurrent = highlighted.includes(node.id);
                    const isDone = processed.includes(node.id);
                    const sum = sums[node.id];
                    return (
                      <g key={`n-${node.id}`}>
                        <circle
                          className="graph-node"
                          cx={px(node)}
                          cy={py(node)}
                          r={NODE_RADIUS}
                          fill={isCurrent ? '#2563eb' : isDone ? '#3b82f6' : '#64748b'}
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
                        {sum !== undefined && (
                          <text
                            x={px(node)}
                            y={py(node) - NODE_RADIUS - 10}
                            textAnchor="middle"
                            dominantBaseline="central"
                            style={{ fill: '#2563eb', fontSize: 11, fontWeight: 700 }}
                          >
                            Σ {sum}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              )}
              {step.line === 2 && (
                <p className="kmp-phase">
                  Tree built (root 0) — post-order DFS starts at the leaves.
                </p>
              )}
              {step.line === 3 && highlighted.length > 0 && (
                <p className="kmp-phase">
                  Processed (post-order): [{processed.join(', ')}] · subtree sum of {highlighted[0]} = {data[0]}.
                </p>
              )}
              {isFinal && data.length > 0 && (
                <p className="kmp-phase">
                  Subtree sums by node: [{data.join(', ')}].
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Subtree Queries"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='subtreequeries' subKey='subtreequeries' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
