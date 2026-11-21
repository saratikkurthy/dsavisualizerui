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

// Line Sweep visualizer (Phase 24 — Computational Geometry) —
// finding every segment intersection without testing every
// pair: sweep a vertical line left to right, keep the segments
// it crosses in y-order (the status), and test only neighbours
// in the status. A crossing pair must become adjacent in the
// status before it crosses, so neighbour tests find them all.
//
// Step contract (design §A3 + §B NodeDto pin): 9 event steps
// (line 2: start/end; line 3: crossing found) + final (line 0)
// = 10 steps. `step.nodes` is the distinct endpoints in input
// order as NodeDto {id, value:0, x, y, label}; `step.edges`
// is the segments ({from, to} = endpoint ids, weight null).
// `step.data` = [intersections found so far]; `step.sorted` =
// [active segment indices, in y-order at the sweep x];
// `step.highlight` = [endpoint node ids of the event, or the
// two segment indices on a crossing]. Intersection coordinates
// are NOT in the trace — they are computed here from the
// solved segments (the same parametric test as the sim), in
// the order the crossing steps report them. Numbers shown here
// come from data / nodes / edges / sorted / highlight, never
// from message text.
//
// A lecture "Try it live" input is the segments text; the
// demo defaults need nothing else.

const PSEUDOCODE = [
  '# line sweep: sort events by x, keep active segments in y-order',
  'event start: insert the segment into the status',
  'event end: remove the segment from the status',
  'neighbours in the status cross: record the intersection',
  'return all intersections found',
];

const DEFAULT_SEGMENTS = '1,1,6,6;1,6,6,1;2,0,2,7';
const SVG_SIZE = 480;

// "x1,y1,x2,y2;..." -> [[x1,y1,x2,y2],...]; malformed dropped.
function parseSegments(text) {
  const out = [];
  (text || '').split(';').forEach((entry) => {
    const parts = entry.trim().split(',');
    if (parts.length !== 4) return;
    const nums = parts.map((s) => Number(s.trim()));
    if (nums.some((n) => !Number.isFinite(n))) return;
    out.push(nums);
  });
  return out;
}

// Segment–segment intersection (parametric, the sim's test);
// returns [x, y] or null. Shared endpoints do not count.
function segIntersect(a, b) {
  const [x1, y1, x2, y2] = a;
  const [x3, y3, x4, y4] = b;
  const d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
  if (d === 0) return null;
  const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d;
  const u = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d;
  if (t <= 0 || t >= 1 || u <= 0 || u >= 1) return null;
  return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
}

const fmt = (n) => {
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
};
const fmtPt = ([x, y]) => `(${fmt(x)},${fmt(y)})`;

export default function LineSweepVisualizer({ initialInput }) {
  const shareParams = parseShareParams();
  const [segmentsInput, setSegmentsInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_SEGMENTS,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The segments the displayed trace was built with — the
  // intersections and the labels read from here, so editing
  // the inputs after a run cannot mislabel the trace (the LRU
  // solvedOps precedent).
  const [solvedSegments, setSolvedSegments] = useState(null);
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
  const edges =
    step && Array.isArray(step.edges) ? step.edges : [];
  const isFinal = step && step.line === 0;
  // Trace nodes arrive as NodeDto {id, value, x, y, label};
  // they are already the shape the drawing code uses.
  const segments = solvedSegments ?? parseSegments(segmentsInput);
  const nodes =
    step && Array.isArray(step.nodes) && step.nodes.length > 0
      ? step.nodes
      : segments.flatMap(([x1, y1, x2, y2]) => [
          { id: -1, value: 0, x: x1, y: y1, label: `(${x1},${y1})` },
          { id: -1, value: 0, x: x2, y: y2, label: `(${x2},${y2})` },
        ]);
  // Segment endpoints from step.edges when loaded (authoritative),
  // else from the solved input segments.
  const drawnSegments =
    edges.length > 0
      ? edges.map((e, i) => {
          const a = nodes.find((n) => n.id === e.from);
          const b = nodes.find((n) => n.id === e.to);
          return {
            index: i,
            name: `S${i + 1}`,
            a: a ? [a.x, a.y] : segments[i]?.slice(0, 2),
            b: b ? [b.x, b.y] : segments[i]?.slice(2, 4),
          };
        })
      : segments.map((s, i) => ({
          index: i,
          name: `S${i + 1}`,
          a: s.slice(0, 2),
          b: s.slice(2, 4),
        }));

  // Intersections found so far: one per line-3 step up to the
  // current step, computed from the two highlighted segments
  // (the trace carries the count in data, not the coordinates).
  const found = [];
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i += 1) {
    const s = steps[i];
    if (s.line === 3 && Array.isArray(s.highlight) && s.highlight.length >= 2) {
      const [ia, ib] = s.highlight;
      const sa = segments[ia];
      const sb = segments[ib];
      if (sa && sb) {
        const p = segIntersect(sa, sb);
        if (p) found.push({ point: p, segments: [ia, ib] });
      }
    }
  }
  const foundCount = data.length > 0 ? data[0] : 0;
  const activeNames =
    sorted.length > 0
      ? sorted.map((i) => `S${i + 1}`).join(', ')
      : 'none';

  // Sweep line x: the event endpoint's x, or the crossing's x.
  let sweepX = null;
  if (step && step.line === 3 && found.length > 0) {
    sweepX = found[found.length - 1].point[0];
  } else if (step && highlighted.length > 0) {
    const n = nodes.find((m) => m.id === highlighted[0]);
    if (n) sweepX = n.x;
  }
  // This step's event, described from the trace: a start/end
  // names its segment, a crossing names both.
  let eventText = '';
  if (step && step.line === 2 && highlighted.length > 0) {
    const n = nodes.find((m) => m.id === highlighted[0]);
    const segIdx = edges.findIndex(
      (e) => e.from === highlighted[0] || e.to === highlighted[0],
    );
    const isStart =
      segIdx >= 0 && edges[segIdx].from === highlighted[0];
    eventText = n
      ? `Event ${fmtPt([n.x, n.y])}: S${segIdx + 1} ${isStart ? 'starts' : 'ends'}`
      : '';
  } else if (step && step.line === 3 && highlighted.length >= 2) {
    const last = found[found.length - 1];
    eventText = last
      ? `Crossing: S${highlighted[0] + 1} × S${highlighted[1] + 1} at ${fmtPt(last.point)}`
      : '';
  }

  // Plot bounds: the segments' bounding box with a 1-unit margin.
  const allX = segments.flatMap(([x1, , x2]) => [x1, x2]);
  const allY = segments.flatMap(([, y1, , y2]) => [y1, y2]);
  const plotX0 = allX.length > 0 ? Math.min(...allX) - 1 : 0;
  const plotY0 = allY.length > 0 ? Math.min(...allY) - 1 : 0;
  const plotX1 = allX.length > 0 ? Math.max(...allX) + 1 : 10;
  const plotY1 = allY.length > 0 ? Math.max(...allY) + 1 : 10;
  const projX = (x) => ((x - plotX0) / (plotX1 - plotX0)) * SVG_SIZE;
  const projY = (y) => SVG_SIZE - ((y - plotY0) / (plotY1 - plotY0)) * SVG_SIZE;

  async function runSolve() {
    const segs = parseSegments(segmentsInput);
    if (segs.length === 0) {
      setError('Enter at least one segment, e.g. "1,1,6,6".');
      return;
    }
    if (segs.length > 6) {
      setError('At most 6 segments.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/geometry/linesweep', {
        word: segmentsInput,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these segments.');
      }
      setSteps(list);
      setSolvedSegments(segs);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedSegments(null);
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
      ? 'An endpoint event — the segment enters or leaves the status.'
      : step.line === 3
        ? 'A crossing — two neighbours in the status intersect.'
        : 'Done — the red dots are every intersection.';

  return (
    <section className="visualizer">
      <h2>Line Sweep <FavoriteButton moduleKey='linesweep' /></h2>
      <p className="note">
        Sweep a vertical line left to right and keep the segments
        it crosses in y-order: only neighbours in that status can
        cross next, so no pair is ever tested twice. On the demo
        the three segments cross 3 times — (2,2), (2,5) and
        (3.5,3.5).
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Segments (x1,y1,x2,y2;… — max 6):
          <input
            type="text"
            value={segmentsInput}
            onChange={(e) => setSegmentsInput(e.target.value)}
            placeholder="e.g. 1,1,6,6;1,6,6,1;2,0,2,7"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Intersections'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'linesweep',
            input: segmentsInput,
          })}
        />
        <TraceExportButton
          moduleKey='linesweep'
          algorithm='Line Sweep'
          getParams={() => ({
            module: 'linesweep',
            input: segmentsInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="linesweep"
        currentInput={segmentsInput}
        onLoad={setSegmentsInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('geometry', 'linesweep')} />

      {!hasSteps && (
        <p className="empty-note">
          No sweep yet — enter segments, then click Find Intersections.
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
                aria-label="Line sweep over segments with intersections"
              >
                {/* Sweep line at the current event x. */}
                {sweepX !== null && (
                  <line
                    x1={projX(sweepX)}
                    y1={0}
                    x2={projX(sweepX)}
                    y2={SVG_SIZE}
                    stroke="#f59e0b"
                    strokeWidth={1.5}
                    strokeDasharray="6 4"
                  />
                )}
                {/* Segments: active ones blue, the crossing pair amber. */}
                {drawnSegments.map((s) => {
                  const isCrossing =
                    step.line === 3 &&
                    highlighted.includes(s.index);
                  const isActive = sorted.includes(s.index);
                  return (
                    <g key={`s-${s.index}`}>
                      <line
                        x1={projX(s.a[0])}
                        y1={projY(s.a[1])}
                        x2={projX(s.b[0])}
                        y2={projY(s.b[1])}
                        stroke={isCrossing ? '#f59e0b' : '#2563eb'}
                        strokeWidth={isCrossing ? 3 : isActive ? 2.5 : 1.5}
                      />
                      <text
                        x={(projX(s.a[0]) + projX(s.b[0])) / 2}
                        y={(projY(s.a[1]) + projY(s.b[1])) / 2 - 10}
                        textAnchor="middle"
                        dominantBaseline="central"
                        style={{ fill: 'var(--text)', fontSize: 12, fontWeight: 700 }}
                      >
                        {s.name}
                      </text>
                    </g>
                  );
                })}
                {/* Endpoints. */}
                {nodes.filter((n) => n.id >= 0).map((n) => (
                  <g key={`p-${n.id}`}>
                    <circle
                      className="graph-node"
                      cx={projX(n.x)}
                      cy={projY(n.y)}
                      r={highlighted.includes(n.id) ? 8 : 6}
                      fill="#2563eb"
                      stroke={highlighted.includes(n.id) ? '#f59e0b' : '#ffffff'}
                      strokeWidth={highlighted.includes(n.id) ? 3 : 1.5}
                    />
                    <text
                      x={projX(n.x)}
                      y={projY(n.y) - 11}
                      textAnchor="middle"
                      dominantBaseline="central"
                      style={{ fill: 'var(--text)', fontSize: 11, fontWeight: 700 }}
                    >
                      ({n.x}, {n.y})
                    </text>
                  </g>
                ))}
                {/* Found intersections (red dots). */}
                {found.map((f, i) => (
                  <g key={`x-${i}`}>
                    <circle
                      cx={projX(f.point[0])}
                      cy={projY(f.point[1])}
                      r={8}
                      fill="#dc2626"
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                    <text
                      x={projX(f.point[0])}
                      y={projY(f.point[1]) - 13}
                      textAnchor="middle"
                      dominantBaseline="central"
                      style={{ fill: '#dc2626', fontSize: 12, fontWeight: 700 }}
                    >
                      {fmtPt(f.point)}
                    </text>
                  </g>
                ))}
              </svg>
              <p className="kmp-phase">{phaseLabel}</p>
              {eventText && <p className="kmp-phase">{eventText}</p>}
              <p className="kmp-phase">
                Active: {activeNames}
              </p>
              <p className="kmp-phase">
                Intersections found: {foundCount}
                {found.length > 0 ? ` — ${found.map((f) => fmtPt(f.point)).join(', ')}` : ''}
              </p>
              {isFinal && (
                <p className="kmp-phase">
                  {foundCount} intersections: {found.map((f) => fmtPt(f.point)).join(', ')} (red).
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Line Sweep"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='linesweep' subKey='linesweep' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
