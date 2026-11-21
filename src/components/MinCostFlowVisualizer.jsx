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

// Min-Cost Max-Flow visualizer (Phase 25 — "Matching &
// Flow") — successive shortest paths (SPFA). Each round finds
// the cheapest s→t path left in the residual network and
// pushes its bottleneck. Reverse residual edges carry
// NEGATIVE costs, so the shortest path needs SPFA (or
// Bellman-Ford) — Dijkstra cannot handle them.
//
// One step per augmentation (line 2) + one final step
// (line 0). `step.data` = [flow so far, cost so far];
// `step.sorted` = the flow on each edge, in input order;
// `step.edges` weight = the flow on that edge;
// `step.highlight` = the augmenting path nodes in order.
// The frontend knows each edge's capacity and cost from the
// input fields (the design's wire rule).
//
// The demo: s=0, a=1, b=2, t=3; edges 0→1 (2,1), 0→2 (2,3),
// 1→3 (2,1), 2→3 (2,1), 1→2 (1,1). Augment 1: 0→1→3,
// bottleneck 2, path cost 2, cost so far 4. Augment 2:
// 0→2→3, bottleneck 2, path cost 4, cost so far 12. Max
// flow 4, min cost 12 — the 1→2 shortcut (3 a unit) is
// dearer than 0→1→3 (2 a unit), so the optimum never uses
// it. A lecture "Try it live" input is the edges text
// ("u-v:cap/cost").

const PSEUDOCODE = [
  'flow = 0, cost = 0; residual = capacities',
  'SPFA: shortest s→t path in residual (negative reverse costs)',
  'push bottleneck; cost += bottleneck × path cost',
];

const DEFAULT_EDGES = '0-1:2/1,0-2:2/3,1-3:2/1,2-3:2/1,1-2:1/1';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

// "0-1:2/1,0-2:2/3, ..." -> [{ u, v, cap, cost }, ...].
// Malformed entries are ignored; cap 1..99, cost 0..99,
// node ids 0..9 (the backend validates the same way).
function parseEdges(text) {
  const out = [];
  (text || '').split(',').forEach((entry) => {
    const compact = entry.replace(/\s+/g, '');
    const m = compact.match(/^(\d+)-(\d+):(\d+)\/(\d+)$/);
    if (!m) return;
    const u = Number(m[1]);
    const v = Number(m[2]);
    const cap = Number(m[3]);
    const cost = Number(m[4]);
    if (u < 0 || u > 9 || v < 0 || v > 9) return;
    if (cap < 1 || cap > 99 || cost < 0 || cost > 99) return;
    out.push({ u, v, cap, cost });
  });
  return out;
}

// Layered layout for the 4-node demo (s left, t right, the
// middle nodes stacked); a circle layout otherwise.
function layoutFor(ids) {
  const isDemo = ids.length === 4 && ids[0] === 0 && ids[3] === 3;
  if (isDemo) {
    return {
      0: { x: 80, y: 160 },
      1: { x: 280, y: 70 },
      2: { x: 280, y: 250 },
      3: { x: 480, y: 160 },
    };
  }
  const cx = SVG_WIDTH / 2;
  const cy = SVG_HEIGHT / 2;
  const r = 120;
  const out = {};
  ids.forEach((id, i) => {
    out[id] = {
      x: Math.round(cx + r * Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / ids.length)),
      y: Math.round(cy + r * Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / ids.length)),
    };
  });
  return out;
}

export default function MinCostFlowVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=0-1:2/1,...&autorun=1.
  // A lecture "Try it live" input takes precedence over a
  // share link's input (the DP precedent).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_EDGES,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the network once on load. The ref guards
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
  const data = step && Array.isArray(step.data) ? step.data : [];
  const sorted = step && Array.isArray(step.sorted) ? step.sorted : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  const flowSoFar = data.length > 0 ? data[0] : 0;
  const costSoFar = data.length > 1 ? data[1] : 0;
  // The edges / costs the displayed trace was solved with —
  // the labels read from here, so editing the inputs after a
  // run cannot mislabel the trace (the LRU solvedOps precedent).
  const [solvedEdges, setSolvedEdges] = useState(null);

  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const nodeIds = [];
  const addId = (id) => {
    if (!nodeIds.includes(id)) nodeIds.push(id);
  };
  edges.forEach((e) => {
    addId(e.from);
    addId(e.to);
  });
  if (solvedEdges) {
    solvedEdges.forEach(({ u, v }) => {
      addId(u);
      addId(v);
    });
  }
  nodeIds.sort((a, b) => a - b);
  const layout = layoutFor(nodeIds);
  const nodeLabel = {};
  if (step && Array.isArray(step.nodes)) {
    step.nodes.forEach((n) => {
      nodeLabel[n.id] = n.label || String(n.id);
    });
  }
  nodeIds.forEach((id) => {
    if (nodeLabel[id] === undefined) nodeLabel[id] = String(id);
  });

  // Capacity / cost per edge, from the solved input (the
  // design's wire rule — the trace carries flows, not caps).
  const edgeInfo = {};
  (solvedEdges || []).forEach(({ u, v, cap, cost }) => {
    edgeInfo[`${u}-${v}`] = { cap, cost };
  });
  // Consecutive pairs of the highlighted path, for amber edges.
  const pathPairs = new Set();
  for (let i = 0; i + 1 < highlighted.length; i += 1) {
    pathPairs.add(`${highlighted[i]}-${highlighted[i + 1]}`);
  }

  async function runSolve() {
    const parsed = parseEdges(input);
    if (parsed.length === 0) {
      setError('Enter at least one edge, e.g. "0-1:2/1,0-2:2/3".');
      return;
    }
    if (parsed.length > 9) {
      setError('At most 9 edges.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/flow/mincostflow', {
        graphEdges: parsed.map(({ u, v, cap }) => [u, v, cap]),
        values: parsed.map(({ cost }) => cost),
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these edges.');
      }
      setSteps(list);
      setSolvedEdges(parsed);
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

  function nodeClass(id) {
    if (highlighted.includes(id)) return 'graph-node highlighted';
    return 'graph-node';
  }

  function edgeClass(e) {
    if (pathPairs.has(`${e.from}-${e.to}`)) return 'graph-edge augment';
    return 'graph-edge';
  }

  return (
    <section className="visualizer">
      <h2>Min-Cost Max-Flow <FavoriteButton moduleKey='mincostflow' /></h2>
      <p className="note">
        Successive shortest paths: each round pushes the
        bottleneck along the cheapest s→t path left, and the
        reverse edges carry negative costs — so SPFA, not
        Dijkstra, finds each path. The demo pushes 2 along
        0→1→3 (cost 4) then 2 along 0→2→3 (cost 12): flow 4,
        min cost 12. The 1→2 shortcut costs 3 a unit, dearer
        than 0→1→3 at 2, so the optimum never uses it.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (u-v:cap/cost):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1:2/1,0-2:2/3,1-3:2/1,2-3:2/1,1-2:1/1"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Min-Cost Flow'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'mincostflow',
            input,
          })}
        />
        <TraceExportButton
          moduleKey='mincostflow'
          algorithm='Min-Cost Max-Flow'
          getParams={() => ({
            module: 'mincostflow',
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="mincostflow"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('graph', 'mincostflow')} />

      {!hasSteps && (
        <p className="empty-note">
          No flow yet — enter edges, then click Find Min-Cost Flow.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Network + pseudocode side by side */}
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
                aria-label="Flow network with costs"
              >
                {edges.map((e, i) => {
                  const from = layout[e.from];
                  const to = layout[e.to];
                  if (!from || !to) return null;
                  const midX = (from.x + to.x) / 2;
                  const midY = (from.y + to.y) / 2;
                  const flow = sorted[i] ?? e.weight ?? 0;
                  const info = edgeInfo[`${e.from}-${e.to}`] || {};
                  return (
                    <g key={`e-${i}`}>
                      <line
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        className={edgeClass(e)}
                      />
                      <text
                        x={midX}
                        y={midY - 8}
                        className="graph-edge-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {`${flow}/${info.cap ?? '?'} · $${info.cost ?? '?'}`}
                      </text>
                    </g>
                  );
                })}
                {nodeIds.map((id) => {
                  const n = layout[id];
                  if (!n) return null;
                  return (
                    <g key={id}>
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={NODE_RADIUS}
                        className={nodeClass(id)}
                      />
                      <text
                        x={n.x}
                        y={n.y}
                        className="graph-node-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {nodeLabel[id]}
                      </text>
                      {(id === nodeIds[0] || id === nodeIds[nodeIds.length - 1]) && (
                        <text
                          x={n.x}
                          y={n.y + NODE_RADIUS + 12}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {id === nodeIds[0] ? 'S' : 'T'}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
              <p className="kmp-phase">
                {isFinal
                  ? `Min-cost max-flow: flow ${flowSoFar}, cost ${costSoFar}.`
                  : `Flow so far: ${flowSoFar}, cost so far: ${costSoFar}.`}
              </p>
              {highlighted.length > 0 && (
                <p className="kmp-phase">
                  Path: {highlighted.map((id) => nodeLabel[id]).join(' → ')}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Min-Cost Max-Flow"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='mincostflow' subKey='mincostflow' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
