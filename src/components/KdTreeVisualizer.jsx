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

// K-d Tree visualizer (Phase 23 — Graphs & Google Maps, part 2) —
// how Maps finds the single nearest place. The points are built
// into a tree once: at each level the points are split by the
// lower median on the axis that alternates x, y, x, … (sorting
// ties break by the other coordinate). A nearest-neighbour search
// walks down to a leaf, then unwinds — and whenever the distance
// from the query to the splitting plane is already worse than the
// best distance found, the whole far side is pruned without ever
// being visited.
//
// Step contract (design §A2 + §B NodeDto pin): visit line 2,
// prune line 3, final line 0. The trace is the search only
// (4 visits + 1 prune + final = 6 steps on the demo); the built
// tree is the initial render. `step.nodes` is the tree as a flat
// BFS list of NodeDto {id, value:axis 0|1, x, y, keys:region
// [rx0,ry0,rx1,ry1]} — adapted below to {point, axis, bounds}
// for the drawing code. `step.data` is the flat list
// [bestX, bestY, distMillis] after the step (÷1000 when
// rendering); `step.highlight` is the index into `nodes` of the
// node visited or pruned. The final step's message gives the
// nearest point and its distance.
//
// The tree is also built here (the same lower-median rule) so the
// canvas shows it before any run — the backend's step.nodes take
// over once a trace loads. A lecture "Try it live" input is the
// points text; the query defaults to (9, 2), so the tryIt needs
// nothing else.

const PSEUDOCODE = [
  '# nearest neighbour: walk down, then unwind, pruning far sides',
  'visit(node): d = dist(q, node.point); best = min(best, d)',
  'if |q[axis] - node.point[axis]| >= best.dist: prune far side',
  'else: search far side',
  'return best point',
];

const DEFAULT_POINTS = '2,3;5,4;9,6;4,7;8,1;7,2';
const DEFAULT_QUERY = '9,2';
const SVG_SIZE = 480;

// "2,3;5,4;..." -> [[2,3],[5,4],...]; malformed entries are dropped.
function parsePoints(text) {
  const out = [];
  (text || '').split(';').forEach((entry) => {
    const parts = entry.trim().split(',');
    if (parts.length !== 2) return;
    const x = Number(parts[0].trim());
    const y = Number(parts[1].trim());
    if (Number.isFinite(x) && Number.isFinite(y)) out.push([x, y]);
  });
  return out;
}

// "9,2" -> [9,2] or null.
function parseQuery(text) {
  const parts = (text || '').split(',').map((s) => Number(s.trim()));
  if (parts.length !== 2 || parts.some((n) => !Number.isFinite(n))) {
    return null;
  }
  return parts;
}

// The tree, built here for the pre-run render (the sim's rule:
// lower median, axis alternates x/y, sorting ties break by the
// other coordinate). Returns a flat pre-order list of
// {point, axis, bounds} — the same shape as step.nodes.
function buildTree(points) {
  const out = [];
  // Root region: [0,0,10,10] expanded to contain every point
  // with a 1-unit margin (the demo points give exactly [0,0,10,10]).
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const root = [
    Math.min(0, Math.min(...xs) - 1),
    Math.min(0, Math.min(...ys) - 1),
    Math.max(10, Math.max(...xs) + 1),
    Math.max(10, Math.max(...ys) + 1),
  ];

  function rec(pts, depth, bounds) {
    if (pts.length === 0) return;
    const axis = depth % 2;
    const sorted = [...pts].sort(
      (a, b) => a[axis] - b[axis] || a[1 - axis] - b[1 - axis],
    );
    const mid = Math.floor((sorted.length - 1) / 2);
    const pt = sorted[mid];
    out.push({ point: pt, axis, bounds: [...bounds] });
    const [x0, y0, x1, y1] = bounds;
    if (axis === 0) {
      rec(sorted.slice(0, mid), depth + 1, [x0, y0, pt[0], y1]);
      rec(sorted.slice(mid + 1), depth + 1, [pt[0], y0, x1, y1]);
    } else {
      rec(sorted.slice(0, mid), depth + 1, [x0, y0, x1, pt[1]]);
      rec(sorted.slice(mid + 1), depth + 1, [x0, pt[1], x1, y1]);
    }
  }

  rec(points, 0, root);
  return out;
}

export default function KdTreeVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=2,3;...&values=9,2
  // &autorun=1. A lecture "Try it live" input takes precedence
  // over a share link's input (the DP precedent). Params that
  // fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [pointsInput, setPointsInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_POINTS,
  );
  const [queryInput, setQueryInput] = useState(
    shareParams.values !== undefined ? shareParams.values : DEFAULT_QUERY,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The points / query the displayed trace was searched with —
  // the best line and the counts read from here, so editing the
  // inputs after a run cannot mislabel the trace (the LRU
  // solvedOps precedent).
  const [solvedPoints, setSolvedPoints] = useState(null);
  const [solvedQuery, setSolvedQuery] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 searches once on load. The ref guards against a
  // second run (StrictMode double-invokes effects in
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
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  // The tree: the trace's nodes once loaded, the locally built
  // tree before any run.
  const points = solvedPoints ?? parsePoints(pointsInput);
  const query = solvedQuery ?? parseQuery(queryInput) ?? [9, 2];
  // Trace nodes arrive as NodeDto {id, value:axis, x, y,
  // keys:region}; adapt them to the {point, axis, bounds} shape
  // the drawing code (and the local buildTree fallback) uses.
  // A node already in that shape passes through untouched.
  const adaptKdNode = (n) =>
    n && Array.isArray(n.point)
      ? n
      : { point: [n.x, n.y], axis: n.value, bounds: n.keys };
  const nodes =
    step && Array.isArray(step.nodes) && step.nodes.length > 0
      ? step.nodes.map(adaptKdNode)
      : buildTree(points);
  // Best so far, from the step's data: [bestX, bestY, distMillis]
  // (design §A5 — flat list, millis; divide by 1000 to render).
  const bestPoint =
    data.length >= 3 && typeof data[0] === 'number' && typeof data[1] === 'number'
      ? [data[0], data[1]]
      : null;
  const bestDist =
    data.length >= 3 && typeof data[2] === 'number' ? data[2] / 1000 : null;
  // Visited / pruned counts from the trace history (line-2 visits,
  // line-3 prunes) up to the current step.
  let visited = 0;
  let pruned = 0;
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i += 1) {
    if (steps[i].line === 2) visited += 1;
    else if (steps[i].line === 3) pruned += 1;
  }

  // Plot bounds: the tree's root region (or [0,0,10,10] before a
  // run), expanded to contain the query point.
  const rootBounds = nodes.length > 0 ? nodes[0].bounds : [0, 0, 10, 10];
  const plotX0 = Math.min(rootBounds[0], query[0] - 1);
  const plotY0 = Math.min(rootBounds[1], query[1] - 1);
  const plotX1 = Math.max(rootBounds[2], query[0] + 1);
  const plotY1 = Math.max(rootBounds[3], query[1] + 1);
  const projX = (x) => ((x - plotX0) / (plotX1 - plotX0)) * SVG_SIZE;
  const projY = (y) => SVG_SIZE - ((y - plotY0) / (plotY1 - plotY0)) * SVG_SIZE;

  async function runSolve() {
    const pts = parsePoints(pointsInput);
    if (pts.length === 0) {
      setError('Enter at least one point, e.g. "2,3;5,4".');
      return;
    }
    if (pts.length > 12) {
      setError('At most 12 points.');
      return;
    }
    const q = parseQuery(queryInput);
    if (!q) {
      setError('The query point is "x,y", e.g. "9,2".');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/spatial/kdtree', {
        word: pointsInput,
        values: q,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these points.');
      }
      setSteps(list);
      setSolvedPoints(pts);
      setSolvedQuery(q);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedPoints(null);
      setSolvedQuery(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  const phaseLabel = !step
    ? ''
    : step.line === 2
      ? 'Walking down the tree — each visit measures the distance to the query.'
      : step.line === 3
        ? 'Pruning — the far side is farther than the best distance, so it is never visited.'
        : 'Done — the green point is the nearest neighbour.';

  return (
    <section className="visualizer">
      <h2>K-d Tree <FavoriteButton moduleKey='kdtree' /></h2>
      <p className="note">
        How Maps finds the single nearest place: the points are
        split by the lower median, alternating the x and y axes,
        so a search walks down to a leaf and then unwinds — and
        any side farther away than the best distance found so far
        is pruned without being visited. On the demo the query
        (9, 2) visits 4 nodes, prunes the whole left subtree at
        the root, and lands on (8, 1) at distance 1.414.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Points (x,y;… — max 12):
          <input
            type="text"
            value={pointsInput}
            onChange={(e) => setPointsInput(e.target.value)}
            placeholder="e.g. 2,3;5,4;9,6;4,7;8,1;7,2"
          />
        </label>
        <label>
          Query point (x,y):
          <input
            type="text"
            className="target-input"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="e.g. 9,2"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Nearest Neighbour'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'kdtree',
            input: pointsInput,
            values: queryInput,
          })}
        />
        <TraceExportButton
          moduleKey='kdtree'
          algorithm='K-d Tree'
          getParams={() => ({
            module: 'kdtree',
            input: pointsInput,
            values: queryInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="kdtree"
        currentInput={pointsInput}
        onLoad={setPointsInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('spatial', 'kdtree')} />

      {!hasSteps && (
        <p className="empty-note">
          No search yet — enter points and a query, then click Find Nearest Neighbour.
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
                width={SVG_SIZE}
                height={SVG_SIZE}
                viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
                role="img"
                aria-label="K-d tree splitting planes and points"
              >
                {/* Region rectangles (faint) + splitting lines. */}
                {nodes.map((n, i) => {
                  const [x0, y0, x1, y1] = n.bounds;
                  const isActive = highlighted.includes(i);
                  const isBest =
                    bestPoint &&
                    n.point[0] === bestPoint[0] &&
                    n.point[1] === bestPoint[1];
                  return (
                    <g key={`n-${i}`}>
                      <rect
                        x={projX(x0)}
                        y={projY(y1)}
                        width={projX(x1) - projX(x0)}
                        height={projY(y0) - projY(y1)}
                        fill={isActive ? 'rgba(245, 158, 11, 0.08)' : 'none'}
                        stroke={isActive ? '#f59e0b' : '#e2e8f0'}
                        strokeWidth={isActive ? 2 : 1}
                      />
                      {/* Splitting line through the point, clipped
                          to the region. */}
                      {n.axis === 0 ? (
                        <line
                          x1={projX(n.point[0])}
                          y1={projY(y0)}
                          x2={projX(n.point[0])}
                          y2={projY(y1)}
                          stroke={isBest ? '#22c55e' : '#94a3b8'}
                          strokeWidth={isBest ? 2 : 1}
                        />
                      ) : (
                        <line
                          x1={projX(x0)}
                          y1={projY(n.point[1])}
                          x2={projX(x1)}
                          y2={projY(n.point[1])}
                          stroke={isBest ? '#22c55e' : '#94a3b8'}
                          strokeWidth={isBest ? 2 : 1}
                        />
                      )}
                    </g>
                  );
                })}
                {/* Dashed line from the query to the best point. */}
                {bestPoint && (
                  <line
                    x1={projX(query[0])}
                    y1={projY(query[1])}
                    x2={projX(bestPoint[0])}
                    y2={projY(bestPoint[1])}
                    stroke="#22c55e"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                  />
                )}
                {/* Points; the visited/pruned node draws amber,
                    the best point draws green. */}
                {nodes.map((n, i) => {
                  const isActive = highlighted.includes(i);
                  const isBest =
                    bestPoint &&
                    n.point[0] === bestPoint[0] &&
                    n.point[1] === bestPoint[1];
                  return (
                    <g key={`p-${i}`}>
                      <circle
                        cx={projX(n.point[0])}
                        cy={projY(n.point[1])}
                        r={isActive ? 9 : 7}
                        fill={isBest ? '#22c55e' : '#2563eb'}
                        stroke={isActive ? '#f59e0b' : '#ffffff'}
                        strokeWidth={isActive ? 3 : 1.5}
                      />
                      <text
                        x={projX(n.point[0])}
                        y={projY(n.point[1]) - 13}
                        textAnchor="middle"
                        dominantBaseline="central"
                        style={{ fill: 'var(--text)', fontSize: 12, fontWeight: 700 }}
                      >
                        ({n.point[0]}, {n.point[1]})
                      </text>
                    </g>
                  );
                })}
                {/* The query point (red diamond). */}
                <g>
                  <rect
                    x={projX(query[0]) - 7}
                    y={projY(query[1]) - 7}
                    width={14}
                    height={14}
                    transform={`rotate(45 ${projX(query[0])} ${projY(query[1])})`}
                    fill="#dc2626"
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                  <text
                    x={projX(query[0])}
                    y={projY(query[1]) - 16}
                    textAnchor="middle"
                    dominantBaseline="central"
                    style={{ fill: '#dc2626', fontSize: 12, fontWeight: 700 }}
                  >
                    query ({query[0]}, {query[1]})
                  </text>
                </g>
              </svg>
              <p className="kmp-phase">{phaseLabel}</p>
              <p className="kmp-phase">
                Visited: {visited} · Pruned: {pruned}
              </p>
              {bestPoint && bestDist !== null && (
                <p className="kmp-phase">
                  Best so far: ({bestPoint[0]}, {bestPoint[1]}) — distance{' '}
                  {bestDist.toFixed(3)}
                </p>
              )}
              {isFinal && bestPoint && (
                <p className="kmp-phase">
                  Nearest to ({query[0]}, {query[1]}) is ({bestPoint[0]},{' '}
                  {bestPoint[1]}) at distance {bestDist.toFixed(3)} (green).
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — K-d Tree"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='kdtree' subKey='kdtree' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
