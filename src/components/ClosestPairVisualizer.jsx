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

// Closest Pair visualizer (Phase 24 — Computational Geometry)
// — divide and conquer: sort by x, split in half, recurse on
// each half, then check the strip around the split. Only pairs
// straddling the split with |x − split| < best distance can
// beat the best, and only a constant number of neighbours per
// point need checking — so the merge is linear.
//
// Step contract (design §A2 + §B NodeDto pin): 3 left
// base-case comparisons (line 2) + 3 right (line 2) + 1 strip
// comparison (line 3) + 1 choose step (line 4) + final
// (line 0) = 9 steps. `step.nodes` is the input points in
// input order as NodeDto {id, value:0 left / 1 right of the
// split, x, y, label}. `step.data` = [bestDistMillis so far];
// `step.sorted` = [best pair indices so far] (empty before
// the first comparison); `step.highlight` = [the two point
// indices compared]; `step.edges` = the current best pair as
// one edge (weight null). Final data = [1414], sorted =
// [4, 5] on the demo. The split x is not in the trace — it is
// the midpoint of the two middle x values of the solved
// points, the same split the backend uses. Numbers shown here
// come from data / nodes / sorted / highlight, never from
// message text.
//
// A lecture "Try it live" input is the points text; the demo
// defaults need nothing else.

const PSEUDOCODE = [
  '# closest pair: split, recurse, then check the strip',
  'sort by x; split at the median x',
  'best = min(closest(left), closest(right))',
  'strip: check pairs with |x - split| < best, neighbours only',
  'return the best pair',
];

const DEFAULT_POINTS = '2,3;5,4;9,6;4,7;8,1;7,2';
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

function dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

export default function ClosestPairVisualizer({ initialInput }) {
  const shareParams = parseShareParams();
  const [pointsInput, setPointsInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_POINTS,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The points the displayed trace was built with — the split
  // and the strip read from here, so editing the inputs after
  // a run cannot mislabel the trace (the LRU solvedOps
  // precedent).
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
  const sorted =
    step && Array.isArray(step.sorted) ? step.sorted : [];
  const isFinal = step && step.line === 0;
  // Trace nodes arrive as NodeDto {id, value, x, y, label};
  // they are already the shape the drawing code uses.
  const nodes =
    step && Array.isArray(step.nodes) && step.nodes.length > 0
      ? step.nodes
      : (solvedPoints ?? parsePoints(pointsInput)).map(([x, y], i) => ({
          id: i,
          value: 0,
          x,
          y,
          label: `(${x},${y})`,
        }));
  const points = solvedPoints ?? parsePoints(pointsInput);

  // Best distance so far, from the step's data (millis).
  const bestDist = data.length > 0 ? data[0] / 1000 : null;
  // Best pair so far, from `sorted` (indices into the nodes).
  // Sorted by (x, y) for display, so the pair reads in the same
  // canonical order as the design pins it ((7,2)–(8,1), not the
  // backend's lower-index-first (8,1)–(7,2)).
  const bestPair =
    sorted.length >= 2
      ? [nodes.find((n) => n.id === sorted[0]), nodes.find((n) => n.id === sorted[1])]
          .filter(Boolean)
          .sort((a, b) => (a.x - b.x) || (a.y - b.y))
      : [];
  // The pair being compared on this step (line 2/3), from
  // `highlight`; its distance is computed here, not parsed.
  const compared =
    highlighted.length >= 2
      ? [nodes.find((n) => n.id === highlighted[0]), nodes.find((n) => n.id === highlighted[1])].filter(Boolean)
      : [];
  const comparedDist =
    compared.length === 2
      ? dist([compared[0].x, compared[0].y], [compared[1].x, compared[1].y])
      : null;

  // Split x: the midpoint of the two middle x values of the
  // solved points (for an odd count, the median point's x).
  // The demo's x-sorted points are 2, 4, 5, 7, 8, 9, so the
  // split is (5 + 7) / 2 = 6.
  const sortedXs = [...points].map(([x]) => x).sort((a, b) => a - b);
  const splitX =
    sortedXs.length === 0
      ? 0
      : sortedXs.length % 2 === 0
        ? (sortedXs[sortedXs.length / 2 - 1] + sortedXs[sortedXs.length / 2]) / 2
        : sortedXs[Math.floor(sortedXs.length / 2)];
  // Points inside the strip at the current best distance.
  const stripPoints =
    bestDist === null
      ? []
      : points.filter(([x]) => Math.abs(x - splitX) < bestDist);
  const isStripStep = step && step.line === 3;

  // Plot bounds: the points' bounding box with a 1-unit margin.
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const plotX0 = points.length > 0 ? Math.min(...xs) - 1 : 0;
  const plotY0 = points.length > 0 ? Math.min(...ys) - 1 : 0;
  const plotX1 = points.length > 0 ? Math.max(...xs) + 1 : 10;
  const plotY1 = points.length > 0 ? Math.max(...ys) + 1 : 10;
  const projX = (x) => ((x - plotX0) / (plotX1 - plotX0)) * SVG_SIZE;
  const projY = (y) => SVG_SIZE - ((y - plotY0) / (plotY1 - plotY0)) * SVG_SIZE;
  const pairText = (pair) =>
    pair.length === 2
      ? `(${pair[0].x},${pair[0].y})–(${pair[1].x},${pair[1].y})`
      : '';

  async function runSolve() {
    const pts = parsePoints(pointsInput);
    if (pts.length < 2) {
      setError('Enter at least 2 points, e.g. "2,3;5,4".');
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
      const data = await postTrace('/api/geometry/closestpair', {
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
    : step.line === 2
      ? 'Comparing a pair inside one half — the best distance only ever shrinks.'
      : step.line === 3
        ? 'Strip check — only points within the best distance of the split can beat it.'
        : step.line === 4
          ? 'Choosing the winner of the two halves and the strip.'
          : 'Done — the green pair is the closest.';

  return (
    <section className="visualizer">
      <h2>Closest Pair <FavoriteButton moduleKey='closestpair' /></h2>
      <p className="note">
        Divide and conquer: split the points in half, find the
        closest pair in each half, then check only the strip
        around the split — a pair straddling it must lie within
        the best distance. On the demo the left best is 3.162,
        the right best is 1.414, and the strip finds nothing
        better.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Points (x,y;… — 2–12):
          <input
            type="text"
            value={pointsInput}
            onChange={(e) => setPointsInput(e.target.value)}
            placeholder="e.g. 2,3;5,4;9,6;4,7;8,1;7,2"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Closest Pair'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'closestpair',
            input: pointsInput,
          })}
        />
        <TraceExportButton
          moduleKey='closestpair'
          algorithm='Closest Pair'
          getParams={() => ({
            module: 'closestpair',
            input: pointsInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="closestpair"
        currentInput={pointsInput}
        onLoad={setPointsInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('geometry', 'closestpair')} />

      {!hasSteps && (
        <p className="empty-note">
          No pair yet — enter points, then click Find Closest Pair.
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
                aria-label="Closest pair of points with split line"
              >
                {/* Split line (dashed) + the strip, once a best
                    distance exists. */}
                {hasSteps && (
                  <line
                    x1={projX(splitX)}
                    y1={0}
                    x2={projX(splitX)}
                    y2={SVG_SIZE}
                    stroke="#94a3b8"
                    strokeWidth={1.5}
                    strokeDasharray="6 4"
                  />
                )}
                {isStripStep && bestDist !== null && (
                  <rect
                    x={projX(splitX - bestDist)}
                    y={0}
                    width={projX(splitX + bestDist) - projX(splitX - bestDist)}
                    height={SVG_SIZE}
                    fill="rgba(245, 158, 11, 0.08)"
                    stroke="#f59e0b"
                    strokeWidth={1}
                    strokeDasharray="4 3"
                  />
                )}
                {/* The pair being compared (amber line). */}
                {compared.length === 2 && (
                  <line
                    x1={projX(compared[0].x)}
                    y1={projY(compared[0].y)}
                    x2={projX(compared[1].x)}
                    y2={projY(compared[1].y)}
                    stroke="#f59e0b"
                    strokeWidth={2}
                  />
                )}
                {/* The best pair so far (green line). */}
                {bestPair.length === 2 && (
                  <line
                    x1={projX(bestPair[0].x)}
                    y1={projY(bestPair[0].y)}
                    x2={projX(bestPair[1].x)}
                    y2={projY(bestPair[1].y)}
                    stroke="#22c55e"
                    strokeWidth={2.5}
                  />
                )}
                {/* Points: compared amber, best-pair green,
                    left half blue, right half indigo. */}
                {nodes.map((n) => {
                  const inCompared = compared.some((c) => c.id === n.id);
                  const inBest = bestPair.some((c) => c.id === n.id);
                  return (
                    <g key={`p-${n.id}`}>
                      <circle
                        className="graph-node"
                        cx={projX(n.x)}
                        cy={projY(n.y)}
                        r={inCompared ? 9 : 7}
                        fill={inBest ? '#22c55e' : n.value === 1 ? '#6366f1' : '#2563eb'}
                        stroke={inCompared ? '#f59e0b' : '#ffffff'}
                        strokeWidth={inCompared ? 3 : 1.5}
                      />
                      <text
                        x={projX(n.x)}
                        y={projY(n.y) - 13}
                        textAnchor="middle"
                        dominantBaseline="central"
                        style={{ fill: 'var(--text)', fontSize: 12, fontWeight: 700 }}
                      >
                        ({n.x}, {n.y})
                      </text>
                    </g>
                  );
                })}
              </svg>
              <p className="kmp-phase">{phaseLabel}</p>
              <p className="kmp-phase">
                Split at x = {splitX} (left blue, right indigo).
              </p>
              {compared.length === 2 && comparedDist !== null && (
                <p className="kmp-phase">
                  Comparing {pairText(compared)}: {comparedDist.toFixed(3)}
                </p>
              )}
              {bestPair.length === 2 && bestDist !== null && (
                <p className="kmp-phase">
                  Best so far: {pairText(bestPair)} — distance {bestDist.toFixed(3)}
                </p>
              )}
              {isStripStep && (
                <p className="kmp-phase">
                  Strip |x − {splitX}| &lt; {bestDist !== null ? bestDist.toFixed(3) : '—'}: {stripPoints.map(([x, y]) => `(${x},${y})`).join(', ') || 'no points'}.
                </p>
              )}
              {isFinal && bestPair.length === 2 && bestDist !== null && (
                <p className="kmp-phase">
                  Closest pair: {pairText(bestPair)} at distance {bestDist.toFixed(3)} (green).
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Closest Pair"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='closestpair' subKey='closestpair' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
