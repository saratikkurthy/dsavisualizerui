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

// Strongly Connected Components visualizer (Phase 19) —
// Kosaraju's algorithm, two passes. Pass 1: DFS from the lowest
// unvisited node, neighbours in ascending order; one step per
// node finished (line 2, `highlight` = the node just finished).
// Pass 2: DFS on the reversed graph in reverse finish order; one
// step per SCC found (line 3, `highlight` = the whole SCC).
// The edges are directed (0-1 means 0 can reach 1), but the
// drawing shows them as plain lines, like the other graph
// visualizers — the direction lives in the trace, not the picture.
//
// SCC colours: each component gets its own colour from the
// palette below, read off the step messages ("SCC 1: [6, 7]."
// on pass-2 steps, and the final step's list of all components).
// Finished nodes from pass 1 draw green (the `visited` class),
// mirroring how GraphVisualizer marks visited nodes.

const PSEUDOCODE = [
  'Kosaraju()',
  '  DFS pass 1: record finish times',
  '  reverse every edge',
  '  DFS pass 2 in reverse finish order — each tree is an SCC',
];

const DEFAULT_EDGES = '0-1,1-2,2-0,1-3,3-4,4-5,5-3,6-5,6-7,7-6';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

// One fill + stroke per component (more components than colours
// wrap around — the demo has 3).
const SCC_FILL = [
  'rgba(34, 197, 94, 0.35)',
  'rgba(59, 130, 246, 0.35)',
  'rgba(245, 158, 11, 0.35)',
  'rgba(239, 68, 68, 0.35)',
  'rgba(168, 85, 247, 0.35)',
  'rgba(20, 184, 166, 0.35)',
];
const SCC_STROKE = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#a855f7', '#14b8a6'];

// "0-1,0-2, ..." -> [[0,1],[0,2],...]; the GraphVisualizer
// edge format, weights dropped — SCC edges are unweighted.
// Malformed entries are ignored.
function parseEdges(text) {
  const pairs = [];
  text.split(',').forEach((entry) => {
    const compact = entry.replace(/\s+/g, '');
    const m = compact.match(/^(\d+)-(\d+)$/);
    if (!m) return;
    pairs.push([Number(m[1]), Number(m[2])]);
  });
  return pairs;
}

// SCC groups named by the steps seen so far (up to the current
// step, so scrubbing backwards un-colours later components):
// "SCC 1: [6, 7]." on pass-2 steps, and the final step's
// "3 strongly connected components: [6, 7], [0, 1, 2], [3, 4, 5]."
// Returns an array of node-id arrays, in discovery order.
function parseSccGroups(steps, upTo) {
  const groups = [];
  for (let i = 0; i <= upTo && i < steps.length; i++) {
    const msg = steps[i].message || '';
    const m = msg.match(/^SCC (\d+): \[([^\]]*)\]/);
    if (m) {
      const idx = Number(m[1]) - 1;
      groups[idx] = m[2]
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n));
      continue;
    }
    const f = msg.match(/strongly connected components: (.*)$/);
    if (f) {
      [...f[1].matchAll(/\[([^\]]*)\]/g)].forEach((g, j) => {
        groups[j] = g[1]
          .split(',')
          .map((s) => Number(s.trim()))
          .filter((n) => Number.isFinite(n));
      });
    }
  }
  return groups;
}

// Nodes finished in pass 1 so far, in finish order ("Finish 2
// (order 1)."). These draw green, like visited nodes elsewhere.
function parseFinished(steps, upTo) {
  const out = [];
  for (let i = 0; i <= upTo && i < steps.length; i++) {
    const m = (steps[i].message || '').match(/^Finish (\d+)/);
    if (m) out.push(Number(m[1]));
  }
  return out;
}

export default function SccVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?edges=0-1,1-2&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's edges (the DP precedent). Params that fail to parse
  // are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? (shareParams.edges || DEFAULT_EDGES),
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
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // SCC membership and finish order, from the steps seen so far
  // (scrubbing backwards rewinds them).
  const sccGroups = parseSccGroups(steps, playback.stepIndex);
  const sccOf = {};
  sccGroups.forEach((group, gi) => {
    (group || []).forEach((id) => {
      sccOf[id] = gi;
    });
  });
  const finished = parseFinished(steps, playback.stepIndex);
  const finishedSet = new Set(finished);

  async function runSolve() {
    const graphEdges = parseEdges(input);
    if (graphEdges.length === 0) {
      setError('Enter at least one edge, e.g. "0-1,1-2,2-0".');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/scc', { graphEdges });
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
    if (finishedSet.has(id)) return 'graph-node visited';
    return 'graph-node';
  }

  function nodeStyle(id) {
    const gi = sccOf[id];
    if (gi === undefined) return undefined;
    return {
      fill: SCC_FILL[gi % SCC_FILL.length],
      stroke: SCC_STROKE[gi % SCC_STROKE.length],
    };
  }

  return (
    <section className="visualizer">
      <h2>Strongly Connected Components <FavoriteButton moduleKey='scc' /></h2>
      <p className="note">
        A strongly connected component is a set of nodes where every
        node can reach every other. Kosaraju finds them in two DFS
        passes: finish times first, then the reversed graph in
        reverse finish order. Edges are directed (0-1 means 0 can
        reach 1).
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1, 1-2, 2-0 — directed, max 12):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1,1-2,2-0,1-3,3-4,4-5,5-3,6-5,6-7,7-6"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find SCCs'}
        </button>
        <ShareButton getParams={() => ({ module: 'scc', input })} />
        <TraceExportButton
          moduleKey='scc'
          algorithm='Strongly Connected Components'
          getParams={() => ({ module: 'scc', input })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="scc"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('graph', 'scc')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Find SCCs.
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
                <p className="empty-note">No graph yet — click Find SCCs.</p>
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
                        style={nodeStyle(node.id)}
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
              {/* Finish order so far (pass 1): pass 2 walks this
                  list backwards, which is why the order matters. */}
              {finished.length > 0 && (
                <p className="kmp-phase">
                  Finish order so far: {finished.join(', ')}
                  {sccGroups.length > 0 &&
                    ` — components found: ${sccGroups.length}`}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Kosaraju"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='scc' subKey='scc' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
