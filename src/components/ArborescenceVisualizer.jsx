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
import SavedInputsBar from './SavedInputsBar.jsx';
import CopyTraceButton from './CopyTraceButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';
import {
  parseGraphEdges,
  validateArborescence,
} from '../lib/validateInput.js';

// Edmonds' minimum spanning arborescence visualizer
// (Phase 32) — POST /api/graph/arborescence. The directed
// cousin of the MST: the cheapest set of edges that reaches
// every node from a root (each non-root node gets exactly
// one incoming edge, and the result is a tree). Chu-Liu /
// Edmonds picks the cheapest incoming edge per node; when
// the picks form a cycle, the cycle is contracted into one
// node and the algorithm recurses, then expands.
//
// Step contract (design Track A, sim-verified): build
// (line 2, `mstEdges` = [], `data` = [0]) + select (line 3,
// `mstEdges` = the selected edge INDICES at this level,
// `data` = [sum of their original weights]) + cycle
// (line 4, `highlight` = cycle member ids, original nodes)
// + expand (line 5, `mstEdges` = assembled edges so far) +
// final (line 0, `mstEdges` = [2, 4, 5], `data` = [13]).
// `nodes` / `edges` = the ORIGINAL graph throughout —
// contraction is narrated, never rendered as merged nodes.
// Edges are directed (arrowheads, the PageRank pattern).
//
// `mstEdges` entries are indices into `edges` (the design
// pins indices, unlike Prim/Kruskal's [from, to] pairs); the
// normaliser below also accepts pairs defensively (the Prim
// precedent), so either wire shape renders. All numbers on
// screen come from `data` / `highlight` / `mstEdges` /
// `nodes` / `edges`.

const PSEUDOCODE = [
  'minimum arborescence rooted at r',
  'start: no edges chosen',
  'select the cheapest incoming edge per node',
  'cycle found: contract it into one node, recurse',
  'expand: keep the entry edge, drop the replaced one',
];

const DEFAULT_EDGES = '0-1:10,1-2:1,2-1:1,2-3:5,3-2:4,0-3:8,1-3:3';
const DEFAULT_ROOT = 0;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

function parseNodeId(text, fallback) {
  const n = Number(String(text ?? '').trim());
  return Number.isInteger(n) && n >= 0 && n <= 9 ? n : fallback;
}

export default function ArborescenceVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=arborescence&edges=...
  // &start=0&autorun=1. A lecture "Try it live" input takes
  // precedence over a share link's edges. Params that fail to
  // parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialEdges =
    parseGraphEdges(initialInput || '').length > 0
      ? initialInput
      : parseGraphEdges(shareParams.edges || shareParams.input || '')
          .length > 0
        ? shareParams.edges || shareParams.input
        : DEFAULT_EDGES;
  const [input, setInput] = useState(initialEdges);
  const [rootInput, setRootInput] = useState(
    shareParams.start !== undefined
      ? String(parseNodeId(shareParams.start, DEFAULT_ROOT))
      : String(DEFAULT_ROOT),
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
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
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  const isCycle = step && step.line === 4;
  const total =
    step && Array.isArray(step.data) && step.data.length > 0
      ? step.data[0]
      : null;
  // The root the displayed trace was solved with (the root
  // marker reads from here, so editing the input after a run
  // cannot mislabel the graph — the Dinic solvedEnds precedent).
  const [solvedRoot, setSolvedRoot] = useState(null);
  const root = solvedRoot !== null ? solvedRoot : DEFAULT_ROOT;

  // Nodes: the backend's positions when present; a circle
  // layout over the node ids seen in the edges otherwise.
  const nodes =
    step && Array.isArray(step.nodes) && step.nodes.length > 0
      ? step.nodes
      : (() => {
          const ids = [];
          edges.forEach((e) => {
            if (!ids.includes(e.from)) ids.push(e.from);
            if (!ids.includes(e.to)) ids.push(e.to);
          });
          const sortedIds = ids.sort((a, b) => a - b);
          const cx = SVG_WIDTH / 2;
          const cy = SVG_HEIGHT / 2;
          return sortedIds.map((id, i) => ({
            id,
            value: id,
            x: Math.round(
              cx +
                120 *
                  Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / sortedIds.length),
            ),
            y: Math.round(
              cy +
                120 *
                  Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / sortedIds.length),
            ),
          }));
        })();

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // Chosen edges, normalised to edge indices: a number is an
  // index into `edges` (the design's pin); a [from, to] pair
  // (the Prim/Kruskal shape) matches the directed edge, then
  // either direction.
  const chosenIdx = new Set();
  const chosenList = [];
  if (step && Array.isArray(step.mstEdges)) {
    step.mstEdges.forEach((entry) => {
      let idx = -1;
      if (typeof entry === 'number' && edges[entry]) {
        idx = entry;
      } else if (Array.isArray(entry) && entry.length === 1
          && typeof entry[0] === 'number' && edges[entry[0]]) {
        idx = entry[0];
      } else if (Array.isArray(entry) && entry.length >= 2) {
        idx = edges.findIndex(
          (e) => e.from === entry[0] && e.to === entry[1],
        );
        if (idx < 0) {
          idx = edges.findIndex(
            (e) => e.from === entry[1] && e.to === entry[0],
          );
        }
      }
      if (idx >= 0 && !chosenIdx.has(idx)) {
        chosenIdx.add(idx);
        chosenList.push(edges[idx]);
      }
    });
  }
  const chosenText =
    chosenList.length === 0
      ? 'No edges chosen yet'
      : `${isFinal ? 'Minimum arborescence' : step.line === 5 ? 'Assembled' : 'Selected'}: ${chosenList
          .map((e) => `${e.from}→${e.to} (${e.weight ?? '?'})`)
          .join(', ')}${total !== null ? ` · total ${total}` : ''}`;

  // Reciprocal pairs (1→2 and 2→1 in the demo) are offset
  // perpendicular so both arrows stay visible (PageRank).
  const pairCount = {};
  edges.forEach((e) => {
    const key = `${Math.min(e.from, e.to)}-${Math.max(e.from, e.to)}`;
    pairCount[key] = (pairCount[key] || 0) + 1;
  });
  const pairSeen = {};

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const start = parseNodeId(rootInput, DEFAULT_ROOT);
    const validationError = validateArborescence(graphEdges, {
      root: start,
    });
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/arborescence', {
        graphEdges,
        start,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this graph.');
      }
      setSteps(list);
      setSolvedRoot(start);
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
      setSteps([]);
      setSolvedRoot(null);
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
    return 'graph-node';
  }

  return (
    <section className="visualizer">
      <h2>Edmonds&apos; Arborescence <FavoriteButton moduleKey='arborescence' /></h2>
      <p className="note">
        An arborescence is the directed spanning tree: the
        cheapest edges that reach every node from the root, with
        exactly one incoming edge per node. Edmonds&apos; picks
        the cheapest incoming edge for each node — but the picks
        can form a cycle (in the demo, 1 and 2 pick each other).
        The cycle is contracted into one node, the algorithm
        recurses, and on the way back out the cycle keeps the
        edge that entered it. The demo tree costs 13.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1:10, 1-2:1 — directed, weight after a colon):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1:10,1-2:1,2-1:1,0-3:8"
          />
        </label>
        <label>
          Root:
          <input
            type="text"
            className="target-input"
            value={rootInput}
            onChange={(e) => setRootInput(e.target.value)}
            placeholder="0"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Edmonds'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'arborescence',
            edges: input,
            input,
            start: rootInput,
          })}
        />
        <TraceExportButton
          moduleKey='arborescence'
          algorithm="Edmonds' Arborescence"
          getParams={() => ({
            module: 'arborescence',
            edges: input,
            input,
            start: rootInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="arborescence"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'arborescence')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Run Edmonds.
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
                <p className="empty-note">No graph yet — click Run Edmonds.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Directed graph with chosen arborescence edges"
                >
                  <defs>
                    <marker
                      id="arb-arrow"
                      viewBox="0 0 10 10"
                      refX="9"
                      refY="5"
                      markerWidth="7"
                      markerHeight="7"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
                    </marker>
                    <marker
                      id="arb-arrow-mst"
                      viewBox="0 0 10 10"
                      refX="9"
                      refY="5"
                      markerWidth="7"
                      markerHeight="7"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#22c55e" />
                    </marker>
                  </defs>
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    const key = `${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`;
                    const reciprocal = (pairCount[key] || 0) > 1;
                    const seen = pairSeen[key] || 0;
                    pairSeen[key] = seen + 1;
                    // Shorten the line so the arrow stops at the
                    // target circle's edge (PageRank pattern).
                    const dx = to.x - from.x;
                    const dy = to.y - from.y;
                    const len = Math.hypot(dx, dy) || 1;
                    const ux = dx / len;
                    const uy = dy / len;
                    const off = reciprocal ? (seen === 0 ? 6 : -6) : 0;
                    const px = -uy * off;
                    const py = ux * off;
                    const x1 = from.x + ux * (NODE_RADIUS + 2) + px;
                    const y1 = from.y + uy * (NODE_RADIUS + 2) + py;
                    const x2 = to.x - ux * (NODE_RADIUS + 2) + px;
                    const y2 = to.y - uy * (NODE_RADIUS + 2) + py;
                    const chosen = chosenIdx.has(i);
                    return (
                      <g key={`e-${i}`}>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          className={chosen ? 'graph-edge mst' : 'graph-edge'}
                          markerEnd={
                            chosen
                              ? 'url(#arb-arrow-mst)'
                              : 'url(#arb-arrow)'
                          }
                        />
                        {edge.weight != null && (
                          <text
                            x={(x1 + x2) / 2}
                            y={(y1 + y2) / 2 - 8}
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
                        {node.value ?? node.id}
                      </text>
                      {node.id === root && (
                        <text
                          x={node.x}
                          y={node.y + NODE_RADIUS + 12}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          root
                        </text>
                      )}
                    </g>
                  ))}
                </svg>
              )}
              {/* Selection state: the chosen edges and their
                  total come from `mstEdges` + `data`; the cycle
                  members from `highlight`. */}
              <p className="kmp-phase">{chosenText}</p>
              {isCycle && (
                <p className="kmp-phase">
                  Cycle {'{'}
                  {highlighted.join(', ')}
                  {'}'} — contract it into one node and recurse
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Edmonds"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='arborescence' subKey='arborescence' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
