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

// Tree Diameter visualizer (Phase 32 — "Tree Queries"). The
// diameter is the longest shortest path between any two nodes.
// Two BFS passes find it: BFS from the root to the farthest
// node A, then BFS from A — the farthest distance in the
// second pass is the diameter, and the path comes from the
// BFS parent pointers.
//
// Step contract (design §C2): 18 steps for the demo — build +
// 8 phase-1 visits + 8 phase-2 visits + final. Lines: build
// 2, visit 3, final 0 — the pseudocode's line 1 is the
// overview line. Build: data = [0]. Visit: highlight =
// [node], sorted = [visited this phase], data = [distance
// from the phase source]. Final: data = the diameter path,
// highlight = [its two endpoints], sorted = path nodes.
// All numbers on screen come from data / highlight / sorted
// / nodes / edges — never from message text.
//
// Phase and distances are derived here: phase 1 ends when a
// visit step's sorted holds every node (a tree BFS visits
// them all); its last node is A, the phase-2 source.
// Distances accumulate from each visit step's data.
//
// Layout: the backend's x (leaf-slot) / y (depth) positions,
// scaled to pixels here. Nodes show their id (value = id).
//
// The demo: edges 0-1,0-2,1-3,1-4,2-5,2-6,4-7. Phase 1 from
// 0 visits [0,1,2,3,4,5,6,7], farthest A=7. Phase 2 from 7
// visits [7,4,1,0,3,2,5,6], farthest B=5. Diameter 5, path
// [7,4,1,0,2,5].

const PSEUDOCODE = [
  'diameter: BFS from the root to the farthest node A, then BFS from A \u2014 the farthest distance is the diameter',
  'build the tree (root 0)',
  'visit: dequeue the node, record its distance from the phase source',
];

const DEFAULT_EDGES = '0-1,0-2,1-3,1-4,2-5,2-6,4-7';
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

export default function DiameterVisualizer({ initialInput }) {
  // Share link params: ?edges=<edges>&autorun=1.
  const shareParams = parseShareParams();
  const [edgesInput, setEdgesInput] = useState(
    initialInput ?? shareParams.edges ?? DEFAULT_EDGES,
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
  const visited = step && Array.isArray(step.sorted) ? step.sorted : [];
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

  // Phase + distance derivation: walk the trace up to the
  // current step. Phase 1 ends at the first visit step whose
  // sorted holds every node; that step's node is A, the
  // phase-2 source. Distances accumulate within a phase.
  const { phase, phaseSource, distances, farthestA } = (() => {
    const nodeCount = nodes.length;
    let ph = 1;
    let src = 0;
    let a = null;
    const dist = {};
    for (let i = 0; i <= playback.stepIndex && i < steps.length; i++) {
      const s = steps[i];
      if (!s || s.line !== 3) continue;
      const h = Array.isArray(s.highlight) ? s.highlight : [];
      const d = Array.isArray(s.data) ? s.data : [];
      const sv = Array.isArray(s.sorted) ? s.sorted : [];
      if (h.length > 0 && d.length > 0) dist[h[0]] = d[0];
      if (ph === 1 && nodeCount > 0 && sv.length === nodeCount) {
        a = h[0];
        if (i < playback.stepIndex) {
          ph = 2;
          src = a;
          Object.keys(dist).forEach((k) => delete dist[k]);
        }
      }
    }
    return { phase: ph, phaseSource: src, distances: dist, farthestA: a };
  })();

  // On the final step, data is the diameter path: consecutive
  // pairs are the path edges.
  const pathEdgeKeys = new Set();
  if (isFinal) {
    for (let i = 0; i + 1 < data.length; i++) {
      pathEdgeKeys.add(`${data[i]}-${data[i + 1]}`);
      pathEdgeKeys.add(`${data[i + 1]}-${data[i]}`);
    }
  }

  async function runSolve() {
    const graphEdges = parseGraphEdges(edgesInput);
    const treeError = validateTreeEdges(graphEdges);
    if (treeError) {
      setError(treeError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/tree/diameter', { graphEdges });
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
      <h2>Tree Diameter <FavoriteButton moduleKey='diameter' /></h2>
      <p className="note">
        The diameter is the longest shortest path between any
        two nodes. BFS from the root finds the farthest node A —
        one end of the diameter — and a second BFS from A finds
        the other end and the length. The demo tree's diameter
        is 5, from 7 to 5.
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
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Diameter'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'diameter',
            edges: edgesInput,
          })}
        />
        <TraceExportButton
          moduleKey='diameter'
          algorithm='Tree Diameter'
          getParams={() => ({
            module: 'diameter',
            edges: edgesInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="diameter"
        currentInput={edgesInput}
        onLoad={setEdgesInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('segmenttree', 'diameter')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter edges, then click Find Diameter.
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
                  aria-label="Tree for diameter"
                >
                  {edges.map((e, i) => {
                    const from = byId[e.from];
                    const to = byId[e.to];
                    if (!from || !to) return null;
                    const onPath = pathEdgeKeys.has(`${e.from}-${e.to}`);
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
                    const isVisited = visited.includes(node.id);
                    const dist = distances[node.id];
                    return (
                      <g key={`n-${node.id}`}>
                        <circle
                          className="graph-node"
                          cx={px(node)}
                          cy={py(node)}
                          r={NODE_RADIUS}
                          fill={isCurrent ? '#2563eb' : isVisited ? '#3b82f6' : '#64748b'}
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
                        {dist !== undefined && (
                          <text
                            x={px(node)}
                            y={py(node) + NODE_RADIUS + 12}
                            textAnchor="middle"
                            dominantBaseline="central"
                            style={{ fill: 'var(--text)', fontSize: 11 }}
                          >
                            d={dist}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              )}
              {step.line === 2 && (
                <p className="kmp-phase">
                  Tree built (root 0) — phase 1 BFS starts at the root.
                </p>
              )}
              {step.line === 3 && highlighted.length > 0 && (
                <p className="kmp-phase">
                  Phase {phase} — BFS from {phaseSource}: visited [{visited.join(', ')}] · {highlighted[0]} is {data[0]} edges from {phaseSource}.{phase === 1 && farthestA !== null && highlighted[0] === farthestA ? ` Farthest node: ${farthestA} — phase 2 starts here.` : ''}
                </p>
              )}
              {isFinal && data.length > 1 && (
                <p className="kmp-phase">
                  Diameter = {data.length - 1} — path: {data.join(' \u2192 ')}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Tree Diameter"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='diameter' subKey='diameter' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
