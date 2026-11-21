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

// Convex Hull visualizer (Phase 24 — Computational Geometry) —
// Graham scan: pick the lowest point, sort the rest by polar
// angle around it, then walk the sorted points keeping only
// left turns. A right turn (or a collinear point) pops the
// last hull point, so the hull that remains is the smallest
// convex polygon containing every point.
//
// Step contract (design §A1 + §B NodeDto pin): sort line 1,
// scan line 2 (one per point in sorted order), final line 0.
// `step.nodes` is the input points in input order as NodeDto
// {id, value:1 if on the hull so far, x, y, label:"A"…}.
// `step.data` = [hull size so far]; `step.highlight` = [the
// point being processed]; `step.swapped` = [the popped point
// index] on the two pop steps, [] elsewhere; `step.edges` =
// the current hull, closed back to the first point (edge count
// = hull size once the hull has 2+ points). The final step's
// data is [6] on the demo. Numbers shown here come from
// data / nodes / edges / swapped, never from message text.
//
// A lecture "Try it live" input is the points text; the demo
// defaults need nothing else.

const PSEUDOCODE = [
  '# Graham scan: sort by angle, keep only left turns',
  'sort points by polar angle around the lowest point',
  'for p in sorted order: while cross(hull[-2], hull[-1], p) <= 0: pop hull',
  'push p — a left turn keeps it on the hull',
  'the hull is the closed polygon through the kept points',
];

const DEFAULT_POINTS = '1,1;2,4;4,6;6,5;7,2;5,1;3,3;4,2';
const SVG_SIZE = 480;

// "1,1;2,4;..." -> [[1,1],[2,4],...]; malformed entries are dropped.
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

function pointName(i) {
  return String.fromCharCode(65 + i);
}

export default function ConvexHullVisualizer({ initialInput }) {
  const shareParams = parseShareParams();
  const [pointsInput, setPointsInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_POINTS,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The points the displayed trace was built with — the hull
  // labels read from here, so editing the inputs after a run
  // cannot mislabel the trace (the LRU solvedOps precedent).
  const [solvedPoints, setSolvedPoints] = useState(null);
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
  const swapped =
    step && Array.isArray(step.swapped) ? step.swapped : [];
  const edges =
    step && Array.isArray(step.edges) ? step.edges : [];
  const isFinal = step && step.line === 0;
  // Trace nodes arrive as NodeDto {id, value, x, y, label};
  // they are already the shape the drawing code uses (no
  // adapter needed — the Phase 23 lesson is to read NodeDto
  // directly, not invent a custom node shape).
  const nodes =
    step && Array.isArray(step.nodes) && step.nodes.length > 0
      ? step.nodes
      : (solvedPoints ?? parsePoints(pointsInput)).map(([x, y], i) => ({
          id: i,
          value: 0,
          x,
          y,
          label: pointName(i),
        }));
  const points = solvedPoints ?? parsePoints(pointsInput);

  // Hull size so far, from the step's data.
  const hullSize = data.length > 0 ? data[0] : 0;
  // Hull points in cycle order: follow step.edges from the
  // first edge's `from`, then `to`, and so on. With no edges
  // yet (hull of 0–1 points), fall back to the flagged nodes
  // in input order.
  let hullOrder = [];
  if (edges.length > 0) {
    const next = new Map();
    edges.forEach((e) => next.set(e.from, e.to));
    let cur = edges[0].from;
    for (let i = 0; i < edges.length; i += 1) {
      hullOrder.push(cur);
      if (!next.has(cur)) break;
      cur = next.get(cur);
      if (cur === edges[0].from) break;
    }
  } else {
    hullOrder = nodes.filter((n) => n.value === 1).map((n) => n.id);
  }
  const hullNames = hullOrder.map((id) => pointName(id)).join(' → ');
  // The popped point of this step, if any (from `swapped`).
  const popped =
    swapped.length > 0 ? nodes.find((n) => n.id === swapped[0]) : null;
  const current =
    highlighted.length > 0
      ? nodes.find((n) => n.id === highlighted[0])
      : null;

  // Plot bounds: the points' bounding box with a 1-unit margin
  // (the demo gives [0,0,8,7]).
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const plotX0 = points.length > 0 ? Math.min(...xs) - 1 : 0;
  const plotY0 = points.length > 0 ? Math.min(...ys) - 1 : 0;
  const plotX1 = points.length > 0 ? Math.max(...xs) + 1 : 10;
  const plotY1 = points.length > 0 ? Math.max(...ys) + 1 : 10;
  const projX = (x) => ((x - plotX0) / (plotX1 - plotX0)) * SVG_SIZE;
  const projY = (y) => SVG_SIZE - ((y - plotY0) / (plotY1 - plotY0)) * SVG_SIZE;
  const hullPath =
    hullOrder.length >= 2
      ? hullOrder.map((id) => {
          const n = nodes.find((m) => m.id === id);
          return n ? `${projX(n.x)},${projY(n.y)}` : '';
        }).join(' ')
      : '';

  async function runSolve() {
    const pts = parsePoints(pointsInput);
    if (pts.length < 3) {
      setError('Enter at least 3 points, e.g. "1,1;2,4;4,6".');
      return;
    }
    if (pts.length > 12) {
      setError('At most 12 points.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/geometry/convexhull', {
        word: pointsInput,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these points.');
      }
      setSteps(list);
      setSolvedPoints(pts);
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

  const phaseLabel = !step
    ? ''
    : step.line === 1
      ? 'Sorting the points by polar angle around the lowest point.'
      : step.line === 2
        ? 'Scanning in sorted order — a right turn pops the last hull point.'
        : 'Done — the green polygon is the convex hull.';

  return (
    <section className="visualizer">
      <h2>Convex Hull <FavoriteButton moduleKey='convexhull' /></h2>
      <p className="note">
        Graham scan: sort the points by polar angle around the
        lowest point, then walk them keeping only left turns — a
        right turn pops the last hull point. On the demo the hull
        has 6 points and (4,2) pops when (6,5) arrives, then
        (3,3) pops when (4,6) arrives.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Points (x,y;… — 3–12):
          <input
            type="text"
            value={pointsInput}
            onChange={(e) => setPointsInput(e.target.value)}
            placeholder="e.g. 1,1;2,4;4,6;6,5;7,2;5,1;3,3;4,2"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Convex Hull'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'convexhull',
            input: pointsInput,
          })}
        />
        <TraceExportButton
          moduleKey='convexhull'
          algorithm='Convex Hull'
          getParams={() => ({
            module: 'convexhull',
            input: pointsInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="convexhull"
        currentInput={pointsInput}
        onLoad={setPointsInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('geometry', 'convexhull')} />

      {!hasSteps && (
        <p className="empty-note">
          No hull yet — enter points, then click Find Convex Hull.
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
                aria-label="Convex hull polygon and points"
              >
                {/* Hull polygon (green fill) once it has 2+ points. */}
                {hullOrder.length >= 2 && (
                  <polygon
                    points={hullPath}
                    fill="rgba(34, 197, 94, 0.15)"
                    stroke="#22c55e"
                    strokeWidth={2}
                  />
                )}
                {/* Points: on the hull green, the point being
                    processed amber, a popped point grey with a
                    strike line. */}
                {nodes.map((n) => {
                  const isCurrent =
                    current !== null && current !== undefined && n.id === current.id;
                  const onHull = n.value === 1;
                  const isPopped =
                    popped !== null && popped !== undefined && n.id === popped.id;
                  return (
                    <g key={`p-${n.id}`}>
                      <circle
                        className="graph-node"
                        cx={projX(n.x)}
                        cy={projY(n.y)}
                        r={isCurrent ? 9 : 7}
                        fill={isPopped ? '#94a3b8' : onHull ? '#22c55e' : '#2563eb'}
                        stroke={isCurrent ? '#f59e0b' : '#ffffff'}
                        strokeWidth={isCurrent ? 3 : 1.5}
                      />
                      <text
                        x={projX(n.x)}
                        y={projY(n.y) - 13}
                        textAnchor="middle"
                        dominantBaseline="central"
                        style={{ fill: 'var(--text)', fontSize: 12, fontWeight: 700 }}
                      >
                        {n.label ?? pointName(n.id)} ({n.x}, {n.y})
                      </text>
                    </g>
                  );
                })}
              </svg>
              <p className="kmp-phase">{phaseLabel}</p>
              <p className="kmp-phase">
                Hull so far: {hullSize} point{hullSize === 1 ? '' : 's'}
                {hullNames ? ` — ${hullNames}` : ''}
              </p>
              {popped && (
                <p className="kmp-phase">
                  Popped: {popped.label ?? pointName(popped.id)} ({popped.x},{popped.y}) — right turn.
                </p>
              )}
              {isFinal && (
                <p className="kmp-phase">
                  Hull: {hullNames} ({hullSize} points, green).
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Convex Hull"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='convexhull' subKey='convexhull' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
