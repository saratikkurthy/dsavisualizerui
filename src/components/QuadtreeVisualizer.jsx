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

// Quadtree visualizer (Phase 23 — Graphs & Google Maps, part 2) —
// how Maps tiles the world and finds points in a region. The map
// is a fixed 100×100 plane; each node holds up to `capacity`
// points, and when a leaf overflows it splits into four quadrants
// (NW, NE, SW, SE — y up = north, so a point on a boundary goes
// to the NE/SE side or the N side). A region query visits only
// the nodes that overlap the rectangle and prunes the rest, so
// "points in this area" never scans the whole map.
//
// Step contract (design §A1 + §B NodeDto pin): insert-store line
// 2, insert-split line 3, query-visit line 4, query-prune line 5,
// final line 0. `step.nodes` is the tree as a flat BFS list of
// NodeDto {id, value:depth, x:x0, y:y0, label:"x0,y0,x1,y1",
// keys:points flattened [x1,y1,...]} — adapted below to
// {bounds, points} for the drawing code. `step.data` is the
// point just inserted [x,y] (insert steps), the query rect
// [x0,y0,x1,y1] (query steps), or the result points flattened
// (final step); `step.highlight` is the index into `nodes` of
// the node the step is about. The final step's message lists
// the query result points.
//
// The result points are also computed here (solved points inside
// the solved query rect) so they draw green on the final step —
// no message parsing. A lecture "Try it live" input is the
// points text; the query rect defaults to the NE quadrant
// (50,50,100,100) and capacity to 2, so the tryIt needs neither.

const PSEUDOCODE = [
  '# build the tree, then answer a region query',
  'node.points.append(p)                    # store p in its leaf',
  'if len(node.points) > capacity: split(node)   # split into NW, NE, SW, SE',
  'if overlaps(node.bounds, rect): collect(node, rect)  # visit this node',
  'else: skip(node)                          # prune: rect misses this node',
  'return collected points',
];

const DEFAULT_POINTS = '10,10;20,80;70,20;80,80;55,55;60,60';
const DEFAULT_QUERY = '50,50,100,100';
const DEFAULT_CAPACITY = '2';
const SVG_SIZE = 480;
const SCALE = SVG_SIZE / 100;

// "10,10;20,80;..." -> [[10,10],[20,80],...]; malformed entries
// are dropped.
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

// "50,50,100,100" -> [50,50,100,100] or null.
function parseRect(text) {
  const parts = (text || '').split(',').map((s) => Number(s.trim()));
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
    return null;
  }
  return parts;
}

function rectValid(r) {
  return (
    r &&
    r[0] >= 0 && r[1] >= 0 && r[2] <= 100 && r[3] <= 100 &&
    r[0] < r[2] && r[1] < r[3]
  );
}

const pointLabel = (i) => String.fromCharCode(65 + i);

export default function QuadtreeVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=10,10;...&values=
  // 50,50,100,100&capacity=2&autorun=1. A lecture "Try it live"
  // input takes precedence over a share link's input (the DP
  // precedent). Params that fail to parse are ignored (the
  // defaults are used).
  const shareParams = parseShareParams();
  const [pointsInput, setPointsInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_POINTS,
  );
  const [queryInput, setQueryInput] = useState(
    shareParams.values !== undefined ? shareParams.values : DEFAULT_QUERY,
  );
  const [capacityInput, setCapacityInput] = useState(
    shareParams.capacity !== undefined
      ? String(shareParams.capacity)
      : DEFAULT_CAPACITY,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The points / query rect / capacity the displayed trace was
  // built with — the result computation and the labels read from
  // here, so editing the inputs after a run cannot mislabel the
  // trace (the LRU solvedOps precedent).
  const [solvedPoints, setSolvedPoints] = useState(null);
  const [solvedRect, setSolvedRect] = useState(null);
  const [solvedCapacity, setSolvedCapacity] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 builds the tree once on load. The ref guards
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
  // Trace nodes arrive as NodeDto (label = bounds string,
  // keys = points flattened); adapt them to the {bounds, points}
  // shape the drawing code uses. A node already in that shape
  // passes through untouched.
  const adaptQtNode = (n) => {
    if (!n || Array.isArray(n.bounds)) return n;
    const bounds = typeof n.label === 'string'
      ? n.label.split(',').map(Number)
      : [0, 0, 100, 100];
    const points = [];
    const flat = Array.isArray(n.keys) ? n.keys : [];
    for (let i = 0; i + 1 < flat.length; i += 2) points.push([flat[i], flat[i + 1]]);
    return { bounds, points };
  };
  const nodes = step && Array.isArray(step.nodes) ? step.nodes.map(adaptQtNode) : [];
  const data = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  const isQueryStep = step && (step.line === 4 || step.line === 5 || step.line === 0);
  // The query rect for the overlay: the step's data on query
  // steps, the solved rect otherwise.
  const queryRect =
    isQueryStep && data.length === 4 ? data : solvedRect;
  // The points the displayed trace was built with (for labels
  // and the result computation); fall back to the parsed input
  // before any run.
  const points = solvedPoints ?? parsePoints(pointsInput);
  const capacity = solvedCapacity ?? Number(capacityInput);

  // Result points on the final step: solved points inside the
  // solved query rect (computed, never parsed from the message).
  const resultSet = new Set();
  if (isFinal && solvedPoints && solvedRect) {
    const [rx0, ry0, rx1, ry1] = solvedRect;
    solvedPoints.forEach(([x, y]) => {
      if (x >= rx0 && x < rx1 && y >= ry0 && y < ry1) {
        resultSet.add(`${x},${y}`);
      }
    });
  }

  // All points currently drawn: the nodes' points when a trace is
  // loaded (authoritative), the input points before any run.
  const drawnPoints = [];
  if (hasSteps) {
    const seen = new Set();
    nodes.forEach((n) => {
      (n.points || []).forEach(([x, y]) => {
        const key = `${x},${y}`;
        if (!seen.has(key)) {
          seen.add(key);
          drawnPoints.push([x, y]);
        }
      });
    });
  } else {
    points.forEach((p) => drawnPoints.push(p));
  }
  // Labels follow input order (A = first point entered).
  const labelOf = ([x, y]) => {
    const i = points.findIndex(([px, py]) => px === x && py === y);
    return i >= 0 ? pointLabel(i) : '';
  };

  // The highlighted node's bounds + point count, for the status line.
  const activeNode = highlighted.length > 0 ? nodes[highlighted[0]] : null;

  const projX = (x) => x * SCALE;
  const projY = (y) => SVG_SIZE - y * SCALE;

  async function runSolve() {
    const pts = parsePoints(pointsInput);
    if (pts.length === 0) {
      setError('Enter at least one point, e.g. "10,10;20,80".');
      return;
    }
    if (pts.length > 12) {
      setError('At most 12 points.');
      return;
    }
    if (pts.some(([x, y]) => x < 0 || x > 100 || y < 0 || y > 100)) {
      setError('Each point is "x,y" with both coordinates between 0 and 100.');
      return;
    }
    const rect = parseRect(queryInput);
    if (!rectValid(rect)) {
      setError(
        'The query rectangle is "x0,y0,x1,y1" with 0 ≤ x0 < x1 ≤ 100 and 0 ≤ y0 < y1 ≤ 100.',
      );
      return;
    }
    const cap = Number(String(capacityInput).trim());
    if (!Number.isInteger(cap) || cap < 1 || cap > 16) {
      setError('Capacity must be a whole number from 1 to 16.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/spatial/quadtree', {
        word: pointsInput,
        values: rect,
        capacity: cap,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these points.');
      }
      setSteps(list);
      setSolvedPoints(pts);
      setSolvedRect(rect);
      setSolvedCapacity(cap);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedPoints(null);
      setSolvedRect(null);
      setSolvedCapacity(null);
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
    : step.line === 2 || step.line === 3
      ? 'Building the tree — inserting points; a full leaf splits into four quadrants.'
      : step.line === 4 || step.line === 5
        ? 'Querying the region — visiting nodes that overlap the rectangle, pruning the rest.'
        : 'Done — the green points are the query result.';

  return (
    <section className="visualizer">
      <h2>Quadtree <FavoriteButton moduleKey='quadtree' /></h2>
      <p className="note">
        How Maps tiles the world: the 100×100 map splits into four
        quadrants whenever a leaf holds more than <em>capacity</em>{' '}
        points, so a region query only visits the nodes that overlap
        the rectangle and prunes the rest. The demo splits the root
        on point C and the north-east node on point F; the query
        (50, 50)–(100, 100) visits 9 nodes and returns E, F and D.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Points (x,y;… — max 12, inside 0–100):
          <input
            type="text"
            value={pointsInput}
            onChange={(e) => setPointsInput(e.target.value)}
            placeholder="e.g. 10,10;20,80;70,20;80,80;55,55;60,60"
          />
        </label>
        <label>
          Query rect (x0,y0,x1,y1):
          <input
            type="text"
            className="target-input"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="e.g. 50,50,100,100"
          />
        </label>
        <label>
          Capacity (1–16):
          <input
            type="text"
            className="target-input"
            value={capacityInput}
            onChange={(e) => setCapacityInput(e.target.value)}
            placeholder="2"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Build Quadtree & Query'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'quadtree',
            input: pointsInput,
            values: queryInput,
            capacity: capacityInput,
          })}
        />
        <TraceExportButton
          moduleKey='quadtree'
          algorithm='Quadtree'
          getParams={() => ({
            module: 'quadtree',
            input: pointsInput,
            values: queryInput,
            capacity: capacityInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="quadtree"
        currentInput={pointsInput}
        onLoad={setPointsInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('spatial', 'quadtree')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter points, then click Build Quadtree &amp; Query.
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
                aria-label="Quadtree on a 100 by 100 map"
              >
                {/* The map border. */}
                <rect
                  x={0}
                  y={0}
                  width={SVG_SIZE}
                  height={SVG_SIZE}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth={2}
                />
                {/* The query rectangle overlay (query steps). */}
                {queryRect && (
                  <rect
                    x={projX(queryRect[0])}
                    y={projY(queryRect[3])}
                    width={(queryRect[2] - queryRect[0]) * SCALE}
                    height={(queryRect[3] - queryRect[1]) * SCALE}
                    fill="rgba(37, 99, 235, 0.10)"
                    stroke="#2563eb"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                  />
                )}
                {/* Node rectangles; the step's node draws amber. */}
                {nodes.map((n, i) => {
                  const [x0, y0, x1, y1] = n.bounds;
                  const isActive = highlighted.includes(i);
                  return (
                    <rect
                      key={`n-${i}`}
                      x={projX(x0)}
                      y={projY(y1)}
                      width={(x1 - x0) * SCALE}
                      height={(y1 - y0) * SCALE}
                      fill={isActive ? 'rgba(245, 158, 11, 0.12)' : 'none'}
                      stroke={isActive ? '#f59e0b' : '#94a3b8'}
                      strokeWidth={isActive ? 3 : 1}
                    />
                  );
                })}
                {/* Points, labelled in input order; result points
                    draw green on the final step. */}
                {drawnPoints.map(([x, y]) => {
                  const isResult = resultSet.has(`${x},${y}`);
                  return (
                    <g key={`p-${x}-${y}`}>
                      <circle
                        cx={projX(x)}
                        cy={projY(y)}
                        r={7}
                        fill={isResult ? '#22c55e' : '#2563eb'}
                        stroke="#ffffff"
                        strokeWidth={1.5}
                      />
                      <text
                        x={projX(x)}
                        y={projY(y) - 12}
                        textAnchor="middle"
                        dominantBaseline="central"
                        style={{ fill: 'var(--text)', fontSize: 13, fontWeight: 700 }}
                      >
                        {labelOf([x, y])}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <p className="kmp-phase">{phaseLabel}</p>
              <p className="kmp-phase">
                Capacity: {capacity} · Query rect:{' '}
                {queryRect ? `${queryRect.join(', ')}` : '—'}
              </p>
              {activeNode && (
                <p className="kmp-phase">
                  Node ({activeNode.bounds.join(', ')}):{' '}
                  {activeNode.points.length} point
                  {activeNode.points.length === 1 ? '' : 's'}
                  {activeNode.depth > 0 ? ` · depth ${activeNode.depth}` : ''}
                </p>
              )}
              {isFinal && (
                <p className="kmp-phase">
                  Result: {resultSet.size} point
                  {resultSet.size === 1 ? '' : 's'} in the query rect
                  (green).
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Quadtree"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='quadtree' subKey='quadtree' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
