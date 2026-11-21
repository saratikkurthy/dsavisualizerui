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

// R-Tree visualizer (Phase 23 — Graphs & Google Maps, part 2) —
// how a real map database (PostGIS) indexes bounding boxes. Each
// rectangle is stored in a leaf; a leaf holds at most M entries,
// and when it overflows it splits by the Guttman linear split —
// the two seeds are the pair with the greatest normalized
// separation, and the rest go to the group needing the least
// enlargement (ties: smaller area, then fewer entries, then the
// first group). After every insert the ancestor MBRs are
// refreshed (adjust-tree): a stale parent MBR hides a child from
// queries. A query visits only the nodes whose MBR overlaps the
// rectangle.
//
// Step contract (design §A3 + §B NodeDto pin): descend line 2,
// insert-store line 3, split line 4, new-root line 5,
// query-visit line 6, query-match line 7, final line 0.
// `step.nodes` is the MBR hierarchy as a flat BFS list of
// NodeDto {id, value:1 leaf / 0 internal, x:mbr x0, y:mbr y0,
// label:"x0,y0,x1,y1", keys:entry indices} — adapted below to
// {mbr, entries, leaf} for the drawing code (a leaf's entries
// are rectangle keys R1…, an internal node's are 'child:<index>'
// references into the list). `step.data` is the rect just
// inserted [x1,y1,x2,y2] (insert steps) or the query rect (query
// steps); `step.highlight` is the index into `nodes` of the node
// the step is about. The final step's message lists the matching
// rectangles.
//
// The matching rectangles are also computed here (solved rects
// overlapping the solved query rect) so they draw green on the
// final step — no message parsing. A lecture "Try it live" input
// is the rectangles text; the query rect defaults to
// (12,12,30,30) and capacity M to 4, so the tryIt needs neither.

const PSEUDOCODE = [
  '# insert a rectangle, then answer an overlap query',
  'leaf = choose_leaf(root, rect)           # descend: least enlargement',
  'leaf.entries.append(rect)                # store in the leaf',
  'if len(leaf.entries) > M: split(leaf)    # linear split',
  'if split was the root: new root with the two groups',
  'if overlaps(node.mbr, rect): visit(node) # query: visit',
  'if node is leaf: collect overlapping entries  # query: match',
  'return matches',
];

const DEFAULT_RECTS = '10,10,20,20;15,15,25,25;60,10,70,20;65,15,75,25;10,60,20,70;60,60,70,70';
const DEFAULT_QUERY = '12,12,30,30';
const DEFAULT_CAPACITY = '4';
const SVG_SIZE = 480;
const SCALE = SVG_SIZE / 100;

// "10,10,20,20;15,15,25,25;..." -> [[10,10,20,20],...];
// malformed entries are dropped.
function parseRects(text) {
  const out = [];
  (text || '').split(';').forEach((entry) => {
    const parts = entry.trim().split(',').map((s) => Number(s.trim()));
    if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return;
    out.push(parts);
  });
  return out;
}

// "12,12,30,30" -> [12,12,30,30] or null.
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

function overlaps(a, b) {
  return !(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]);
}

const rectLabel = (i) => `R${i + 1}`;

export default function RTreeVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=10,10,20,20;...&values=
  // 12,12,30,30&capacity=4&autorun=1. A lecture "Try it live"
  // input takes precedence over a share link's input (the DP
  // precedent). Params that fail to parse are ignored (the
  // defaults are used).
  const shareParams = parseShareParams();
  const [rectsInput, setRectsInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_RECTS,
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
  // The rectangles / query rect / capacity the displayed trace
  // was built with — the match computation and the labels read
  // from here, so editing the inputs after a run cannot mislabel
  // the trace (the LRU solvedOps precedent).
  const [solvedRects, setSolvedRects] = useState(null);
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
  // Trace nodes arrive as NodeDto (label = MBR string, keys =
  // entry indices); adapt them to the {mbr, entries, leaf} shape
  // the drawing code uses. A node already in that shape passes
  // through untouched.
  const adaptRtNode = (n) => {
    if (!n || Array.isArray(n.mbr)) return n;
    const mbr = typeof n.label === 'string'
      ? n.label.split(',').map(Number)
      : [n.x, n.y, n.x, n.y];
    const keys = Array.isArray(n.keys) ? n.keys : [];
    return {
      mbr,
      entries: n.value === 1
        ? keys.map((i) => rectLabel(i))
        : keys.map((i) => `child:${i}`),
      leaf: n.value === 1,
    };
  };
  const nodes = step && Array.isArray(step.nodes) ? step.nodes.map(adaptRtNode) : [];
  const data = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  const isQueryStep = step && (step.line === 6 || step.line === 7 || step.line === 0);
  // The query rect for the overlay: the step's data on query
  // steps, the solved rect otherwise.
  const queryRect =
    isQueryStep && data.length === 4 ? data : solvedRect;
  const rects = solvedRects ?? parseRects(rectsInput);
  const capacity = solvedCapacity ?? Number(capacityInput);

  // Matching rectangles on the final step: solved rects
  // overlapping the solved query rect (computed, never parsed
  // from the message).
  const matchSet = new Set();
  if (isFinal && solvedRects && solvedRect) {
    solvedRects.forEach((r, i) => {
      if (overlaps(r, solvedRect)) matchSet.add(rectLabel(i));
    });
  }

  // The rectangles drawn on the canvas: the leaf entries from
  // the trace's nodes when loaded (authoritative), the input
  // rects before any run.
  const drawnRects = [];
  if (hasSteps) {
    const seen = new Set();
    nodes.forEach((n) => {
      if (!n.leaf) return;
      (n.entries || []).forEach((key) => {
        if (seen.has(key)) return;
        seen.add(key);
        const i = rects.findIndex((_, j) => rectLabel(j) === key);
        if (i >= 0) drawnRects.push({ key, rect: rects[i] });
      });
    });
    // Rects not yet in any leaf (e.g. mid-insert snapshots that
    // predate them) are not drawn — the trace owns the picture.
  } else {
    rects.forEach((r, i) => drawnRects.push({ key: rectLabel(i), rect: r }));
  }

  // The highlighted node's entries, for the status line.
  const activeNode = highlighted.length > 0 ? nodes[highlighted[0]] : null;
  const activeEntries = activeNode
    ? activeNode.entries || []
    : [];

  const projX = (x) => x * SCALE;
  const projY = (y) => SVG_SIZE - y * SCALE;

  async function runSolve() {
    const rs = parseRects(rectsInput);
    if (rs.length === 0) {
      setError('Enter at least one rectangle, e.g. "10,10,20,20".');
      return;
    }
    if (rs.length > 12) {
      setError('At most 12 rectangles.');
      return;
    }
    if (rs.some((r) => !rectValid(r))) {
      setError(
        'Each rectangle is "x1,y1,x2,y2" with 0 ≤ x1 < x2 ≤ 100 and 0 ≤ y1 < y2 ≤ 100.',
      );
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
    if (!Number.isInteger(cap) || cap < 2 || cap > 8) {
      setError('Capacity M must be a whole number from 2 to 8.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/spatial/rtree', {
        word: rectsInput,
        values: rect,
        capacity: cap,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these rectangles.');
      }
      setSteps(list);
      setSolvedRects(rs);
      setSolvedRect(rect);
      setSolvedCapacity(cap);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedRects(null);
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
    : step.line === 2
      ? 'Choosing a leaf — descend to the child needing the least enlargement.'
      : step.line === 3
        ? 'Storing the rectangle in the leaf; ancestor MBRs refresh.'
        : step.line === 4
          ? 'Splitting the leaf — the two seeds start the two new groups.'
          : step.line === 5
            ? 'The split was the root: a new root holds the two groups.'
            : step.line === 6 || step.line === 7
              ? 'Querying — visiting nodes whose MBR overlaps the rectangle.'
              : 'Done — the green rectangles are the query result.';

  return (
    <section className="visualizer">
      <h2>R-Tree <FavoriteButton moduleKey='rtree' /></h2>
      <p className="note">
        How a real map database indexes bounding boxes: rectangles
        live in leaves of at most M entries, internal nodes hold
        the minimum bounding rectangle of their children, and a
        query only visits nodes whose MBR overlaps the rectangle.
        When a leaf overflows, the linear split seeds the two new
        groups with the most separated pair. The demo splits the
        root on R5 into [R4, R3] and [R1, R2, R5]; the query
        (12, 12)–(30, 30) visits 2 nodes and returns R1 and R2.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Rectangles (x1,y1,x2,y2;… — max 12, inside 0–100):
          <input
            type="text"
            value={rectsInput}
            onChange={(e) => setRectsInput(e.target.value)}
            placeholder="e.g. 10,10,20,20;15,15,25,25;60,10,70,20"
          />
        </label>
        <label>
          Query rect (x0,y0,x1,y1):
          <input
            type="text"
            className="target-input"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="e.g. 12,12,30,30"
          />
        </label>
        <label>
          Capacity M (2–8):
          <input
            type="text"
            className="target-input"
            value={capacityInput}
            onChange={(e) => setCapacityInput(e.target.value)}
            placeholder="4"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Build R-Tree & Query'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'rtree',
            input: rectsInput,
            values: queryInput,
            capacity: capacityInput,
          })}
        />
        <TraceExportButton
          moduleKey='rtree'
          algorithm='R-Tree'
          getParams={() => ({
            module: 'rtree',
            input: rectsInput,
            values: queryInput,
            capacity: capacityInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="rtree"
        currentInput={rectsInput}
        onLoad={setRectsInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('spatial', 'rtree')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter rectangles, then click Build R-Tree &amp; Query.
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
                aria-label="R-tree minimum bounding rectangles on a 100 by 100 map"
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
                {/* Internal-node MBRs (dashed blue); the step's
                    node draws amber. */}
                {nodes.map((n, i) => {
                  if (n.leaf) return null;
                  const [x0, y0, x1, y1] = n.mbr;
                  const isActive = highlighted.includes(i);
                  return (
                    <rect
                      key={`m-${i}`}
                      x={projX(x0)}
                      y={projY(y1)}
                      width={(x1 - x0) * SCALE}
                      height={(y1 - y0) * SCALE}
                      fill={isActive ? 'rgba(245, 158, 11, 0.10)' : 'none'}
                      stroke={isActive ? '#f59e0b' : '#2563eb'}
                      strokeWidth={isActive ? 3 : 1.5}
                      strokeDasharray="8 4"
                    />
                  );
                })}
                {/* Leaf rectangles, labelled; matches draw green
                    on the final step. */}
                {drawnRects.map(({ key, rect: r }) => {
                  const isMatch = matchSet.has(key);
                  return (
                    <g key={`r-${key}`}>
                      <rect
                        x={projX(r[0])}
                        y={projY(r[3])}
                        width={(r[2] - r[0]) * SCALE}
                        height={(r[3] - r[1]) * SCALE}
                        fill={isMatch ? 'rgba(34, 197, 94, 0.35)' : 'rgba(37, 99, 235, 0.15)'}
                        stroke={isMatch ? '#22c55e' : '#2563eb'}
                        strokeWidth={isMatch ? 2.5 : 1.5}
                      />
                      <text
                        x={projX((r[0] + r[2]) / 2)}
                        y={projY((r[1] + r[3]) / 2)}
                        textAnchor="middle"
                        dominantBaseline="central"
                        style={{ fill: 'var(--text)', fontSize: 13, fontWeight: 700 }}
                      >
                        {key}
                      </text>
                    </g>
                  );
                })}
                {/* Leaf MBR outlines for the highlighted leaf. */}
                {nodes.map((n, i) => {
                  if (!n.leaf || !highlighted.includes(i)) return null;
                  const [x0, y0, x1, y1] = n.mbr;
                  return (
                    <rect
                      key={`hl-${i}`}
                      x={projX(x0)}
                      y={projY(y1)}
                      width={(x1 - x0) * SCALE}
                      height={(y1 - y0) * SCALE}
                      fill="rgba(245, 158, 11, 0.10)"
                      stroke="#f59e0b"
                      strokeWidth={3}
                      strokeDasharray="8 4"
                    />
                  );
                })}
              </svg>
              <p className="kmp-phase">{phaseLabel}</p>
              <p className="kmp-phase">
                Capacity M: {capacity} (m = {Math.max(1, Math.floor(capacity / 2))}) · Query rect:{' '}
                {queryRect ? `${queryRect.join(', ')}` : '—'}
              </p>
              {activeNode && (
                <p className="kmp-phase">
                  Node ({activeNode.mbr.join(', ')}):{' '}
                  {activeNode.leaf
                    ? `leaf — entries ${activeEntries.join(', ') || '—'}`
                    : `internal — children ${activeEntries.join(', ') || '—'}`}
                </p>
              )}
              {isFinal && (
                <p className="kmp-phase">
                  Matches: {[...matchSet].join(', ') || 'none'} (green).
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — R-Tree"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='rtree' subKey='rtree' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
