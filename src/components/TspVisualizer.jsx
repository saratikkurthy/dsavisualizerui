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

// TSP visualizer (Phase 23 — "Graphs & Google Maps, part 2") —
// multi-stop delivery route planning: greedy first, then
// untangle. Nearest neighbour starts at the depot and always
// drives to the closest unvisited stop (ties break
// alphabetically by point name); then 2-opt reverses segments
// of the tour until no reversal shortens it.
//
// One step per nearest-neighbour stop (line 2, `data` = [tour
// length]), one per improving 2-opt swap (line 3, `data` =
// [tour length]), one no-improvement pass (line 4), and one
// final step (line 0). `step.nodes` = the points (fixed
// positions, labelled A..F, depot marked); `step.edges` = the
// CURRENT tour as ordered edges — an NN step adds one edge, a
// swap step replaces the tour. Lengths are Euclidean, shown to
// 1 decimal.
//
// Wire note: Step.data is a List<Integer>, so the tour length
// travels in TENTHS (3126 = 312.6) and the frontend divides by
// 10 for display. The demo: NN tour A-B-F-C-E-D = 312.6, swap 1
// (i=2,j=5) → 294.0 (A-B-D-E-C-F), swap 2 (i=4,j=5) → 268.1
// (A-B-D-E-F-C), which equals the brute-force optimum over all
// 120 tours. A lecture "Try it live" input is the points text,
// so the tryIt needs nothing else.

const PSEUDOCODE = [
  '# nearest neighbour, then 2-opt until no improvement',
  'tour.append(nearest(tour[-1], unvisited))  # greedy next stop',
  'cand = tour[:i] + reverse(tour[i:j+1]) + tour[j+1:]  # 2-opt swap',
  'if length(cand) >= length(tour): keep tour  # no improvement',
  'return tour',
];

const DEFAULT_POINTS = '10,50;20,20;20,80;80,20;80,80;50,50';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 16;

// The map is a fixed 100×100 plane (y up = north), drawn into
// the 560×320 canvas with a margin.
function projX(x) {
  return 120 + 3 * x;
}
function projY(y) {
  return 280 - 3 * y;
}

// "10,50;20,20;..." -> [[10,50],[20,20],...]; malformed
// entries are dropped. Points must sit inside the 0–100 map.
function parsePoints(text) {
  const out = [];
  (text || '').split(';').forEach((entry) => {
    const parts = entry.trim().split(',');
    if (parts.length !== 2) return;
    const x = Number(parts[0].trim());
    const y = Number(parts[1].trim());
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < 0 || x > 100 || y < 0 || y > 100) return;
    out.push([x, y]);
  });
  return out;
}

function pointLabel(i) {
  return String.fromCharCode(65 + i);
}

// Walk the tour edges from the depot, following from -> to.
// Returns the stop ids in visit order (the closing edge back
// to the depot is drawn but not added to the order).
function tourOrder(edgeList, depotId) {
  const byFrom = new Map();
  (edgeList || []).forEach((e) => {
    if (!byFrom.has(e.from)) byFrom.set(e.from, e.to);
  });
  const order = [depotId];
  const seen = new Set([depotId]);
  let cur = depotId;
  for (let i = 0; i < edgeList.length; i += 1) {
    const next = byFrom.get(cur);
    if (next === undefined || next === depotId || seen.has(next)) break;
    order.push(next);
    seen.add(next);
    cur = next;
  }
  return order;
}

export default function TspVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=10,50;20,20;...&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's input (the DP precedent). Params that fail to parse
  // are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_POINTS,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The points the displayed trace was solved with — the canvas
  // reads from here when a step carries no node positions, so
  // editing the input after a run cannot mislabel the trace
  // (the LRU solvedOps precedent).
  const [solvedPoints, setSolvedPoints] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the points once on load. The ref guards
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
  const data = step && Array.isArray(step.data) ? step.data : [];
  const isFinal = step && step.line === 0;

  // Tour length in tenths (see the header comment) — display
  // with 1 decimal.
  const tourLength = data.length > 0 ? (data[0] / 10).toFixed(1) : null;
  // Previous step's length, for the "swap improved it" line.
  const prevLength = playback.stepIndex > 0
    && Array.isArray(steps[playback.stepIndex - 1].data)
    && steps[playback.stepIndex - 1].data.length > 0
    ? (steps[playback.stepIndex - 1].data[0] / 10).toFixed(1)
    : null;

  // Points: the backend's positions when present (x, y in the
  // 0–100 map, label A..F); the solved input otherwise.
  const nodes = step && Array.isArray(step.nodes) && step.nodes.length > 0
    ? step.nodes.map((n) => ({
        id: n.id,
        label: n.label || pointLabel(n.id),
        x: projX(n.x),
        y: projY(n.y),
      }))
    : (solvedPoints || []).map(([x, y], i) => ({
        id: i,
        label: pointLabel(i),
        x: projX(x),
        y: projY(y),
      }));
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  const order = tourOrder(edges, 0);
  const visitedSet = new Set(order);
  const orderLabels = order.map((id) => (byId[id] ? byId[id].label : pointLabel(id)));

  async function runSolve() {
    const points = parsePoints(input);
    if (points.length < 3) {
      setError('Enter at least 3 points inside the 0–100 map, e.g. "10,50;20,20;20,80".');
      return;
    }
    if (points.length > 12) {
      setError('At most 12 points.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/spatial/tsp', {
        word: points.map(([x, y]) => `${x},${y}`).join(';'),
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these points.');
      }
      setSteps(list);
      setSolvedPoints(points);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedPoints(null);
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
    if (id === 0) return 'graph-node highlighted';
    if (visitedSet.has(id)) return 'graph-node forward';
    return 'graph-node';
  }

  return (
    <section className="visualizer">
      <h2>TSP — Nearest Neighbour + 2-Opt <FavoriteButton moduleKey='tsp' /></h2>
      <p className="note">
        Multi-stop delivery route planning: nearest neighbour
        starts at the depot (A, amber) and always drives to the
        closest unvisited stop, which jumps across the map — then
        2-opt untangles the tour by reversing segments until no
        reversal shortens it. The demo&apos;s greedy tour is 312.6;
        two swaps bring it to 268.1, which is the best of all 120
        possible tours. Lengths are Euclidean distances, shown to
        1 decimal.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Points (x,y; first point is the depot — max 12):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 10,50;20,20;20,80;80,20;80,80;50,50"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Plan Route'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'tsp',
            input,
          })}
        />
        <TraceExportButton
          moduleKey='tsp'
          algorithm='TSP — Nearest Neighbour + 2-Opt'
          getParams={() => ({
            module: 'tsp',
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="tsp"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('spatial', 'tsp')} />

      {!hasSteps && (
        <p className="empty-note">
          No route yet — enter points, then click Plan Route.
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
                <p className="empty-note">No points yet — click Plan Route.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Delivery points and tour"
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
                        className="graph-edge path"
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
                      {node.id === 0 && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={NODE_RADIUS + 5}
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth={2}
                          strokeDasharray="4 3"
                        />
                      )}
                      <text
                        x={node.x}
                        y={node.y}
                        className="graph-node-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {node.label}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + NODE_RADIUS + 12}
                        className="graph-edge-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {solvedPoints && solvedPoints[node.id]
                          ? `${solvedPoints[node.id][0]}, ${solvedPoints[node.id][1]}`
                          : ''}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
              {orderLabels.length > 0 && (
                <p className="kmp-phase">
                  Tour so far: {orderLabels.join(' → ')}
                  {tourLength !== null && <> · Length: {tourLength}</>}
                </p>
              )}
              {step.line === 3 && prevLength !== null && tourLength !== null && (
                <p className="kmp-phase">
                  2-opt swap: {prevLength} → {tourLength}
                </p>
              )}
              {step.line === 4 && (
                <p className="kmp-phase">
                  Full 2-opt pass: no improving swap — the tour is 2-optimal.
                </p>
              )}
              {isFinal && tourLength !== null && (
                <p className="kmp-phase">
                  Final tour: {orderLabels.join(' → ')} · Length: {tourLength}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — TSP (Nearest Neighbour + 2-Opt)"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='tsp' subKey='tsp' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
