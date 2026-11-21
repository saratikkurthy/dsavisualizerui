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

// Persistent Segment Tree — K-th Smallest visualizer (Phase 27 —
// "Range Queries v3"). One version per prefix: version i is the
// tree over the first i elements, built by copying only the
// O(log n) nodes on the path to the new element. The k-th
// smallest in [l, r] is found by walking versions r+1 and l
// side by side: at each node, leftCount = count(left[v]) −
// count(left[u]); k ≤ leftCount goes left, otherwise right with
// k − leftCount.
//
// Step contract (design §A): 1 build step (line 1) + 3 walk
// steps per query (line 2) + final (line 0) = 8 steps. The build
// step's `nodes` are the version-8 tree (13 nodes over the 7
// compressed values, value = count, label = the compressed-value
// range as "[lo,hi]" with ACTUAL values) and its `data` is the
// version roots [0, 1, 5, 9, 13, 17, 21, 24, 28]. A walk step's
// `nodes` are the walk path so far in version r (accumulating:
// root, then root+child, then +grandchild), `edges` the
// parent->child edges along the path, `data` = [k remaining,
// leftCount], `highlight` = [current node id]. The LEFT version
// (l−1) is NOT drawn — its role is carried by leftCount in
// `data`. All numbers on screen come from `data` / `highlight` /
// `nodes` / `edges` — never from message text. Node positions
// are computed here from the label ranges and the edge depth
// (the Phase 25 PST precedent), never from backend x/y.
//
// The demo: [3, 1, 4, 1, 5, 9, 2, 6] (compressed values
// [1, 2, 3, 4, 5, 6, 9]). Query 1 ([1, 5], k = 3) -> 4, walking
// (0,6,left=3) -> (0,3,left=2) -> (2,3,left=0). Query 2
// ([0, 7], k = 6) -> 5, walking (0,6,left=5) -> (4,6,left=2)
// -> (4,5,left=1).

const PSEUDOCODE = [
  'build versions: root[i] = update(root[i−1], a[i]) — copy O(log n) nodes on the path, share the rest',
  'kth(u, v, k): leftCount = count(left[v]) − count(left[u]); k ≤ leftCount → go left, else go right with k − leftCount',
];

const DEFAULT_ARRAY = '3,1,4,1,5,9,2,6';
const DEFAULT_Q1 = '1,5,3';
const DEFAULT_Q2 = '0,7,6';
const MAX_VALUES = 8;
const MAX_ABS_VALUE = 99;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 300;
const NODE_RADIUS = 17;

function parseNumbers(text) {
  return (text || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
}

// "1,5,3" -> [1, 5, 3]; null when malformed.
function parseQueryTriple(text) {
  const parts = (text || '').split(',');
  if (parts.length !== 3) return null;
  const nums = parts.map((s) => Number(s.trim()));
  if (nums.some((v) => !Number.isInteger(v))) return null;
  return nums;
}

// "[lo,hi]" -> [lo, hi]; null when the label is not a range.
function parseRange(label) {
  const m = /^\[(-?\d+),(-?\d+)\]$/.exec(label || '');
  return m ? [Number(m[1]), Number(m[2])] : null;
}

export default function PstKthVisualizer({ initialInput }) {
  // Share link params: ?input=<array>&values=1,5,3,0,7,6&autorun=1
  // (values = query 1 triple, query 2 triple, in the backend wire
  // order). A lecture "Try it live" input takes precedence over a
  // share link's input.
  const shareParams = parseShareParams();
  const shareQueries = (() => {
    const nums = parseNumbers(shareParams.values || '');
    return nums.length === 6 ? nums : null;
  })();
  const [arrayInput, setArrayInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_ARRAY,
  );
  const [q1Input, setQ1Input] = useState(
    shareQueries ? `${shareQueries[0]},${shareQueries[1]},${shareQueries[2]}` : DEFAULT_Q1,
  );
  const [q2Input, setQ2Input] = useState(
    shareQueries ? `${shareQueries[3]},${shareQueries[4]},${shareQueries[5]}` : DEFAULT_Q2,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The queries the displayed trace was run with — kept separate
  // from the inputs so editing an input after solving cannot
  // mislabel the trace.
  const [solved, setSolved] = useState(null);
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
  const stepIndex = playback.stepIndex;
  const data = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // The version roots, from the build step's data (the first
  // step, line 1). Empty when no trace has run yet.
  const roots = (() => {
    const build = steps.find((s) => s.line === 1);
    return build && Array.isArray(build.data) ? build.data : [];
  })();

  // Depth of each node in this step, via the edges, from the
  // root (the node with no parent among this step's edges).
  const depthOf = {};
  const rootId = (() => {
    const hasParent = new Set(edges.map((e) => e.to));
    const root = nodes.find((nd) => !hasParent.has(nd.id));
    if (!root) return undefined;
    const children = {};
    edges.forEach((e) => {
      (children[e.from] = children[e.from] || []).push(e.to);
    });
    const queue = [[root.id, 0]];
    while (queue.length > 0) {
      const [u, d] = queue.shift();
      if (depthOf[u] !== undefined) continue;
      depthOf[u] = d;
      (children[u] || []).forEach((c) => queue.push([c, d + 1]));
    }
    return root.id;
  })();
  const maxDepth = Math.max(0, ...Object.values(depthOf));
  // The value span of the nodes on screen, from their labels.
  const span = (() => {
    let lo = Infinity;
    let hi = -Infinity;
    nodes.forEach((nd) => {
      const r = parseRange(nd.label);
      if (r) {
        lo = Math.min(lo, r[0]);
        hi = Math.max(hi, r[1]);
      }
    });
    return Number.isFinite(lo) ? [lo, hi] : [0, 1];
  })();
  function nodePos(id) {
    const nd = byId[id];
    const range = nd ? parseRange(nd.label) : null;
    const mid = range ? (range[0] + range[1]) / 2 : span[0];
    const width = Math.max(1, span[1] - span[0] + 1);
    const x =
      50 + (((mid - span[0] + 0.5) / width) * (SVG_WIDTH - 100));
    const y =
      46 + (maxDepth > 0 ? ((depthOf[id] ?? 0) / maxDepth) * (SVG_HEIGHT - 110) : 0);
    return { x, y };
  }

  // Walk-step info: k remaining and leftCount from data, the
  // decision from k vs leftCount, the version from the path's
  // root id looked up in the roots array, and the query it
  // belongs to (the one whose r + 1 is that version).
  const walkInfo = (() => {
    if (!step || step.line !== 2 || nodes.length === 0 || data.length < 2) {
      return null;
    }
    const [k, leftCount] = data;
    const goLeft = k <= leftCount;
    const pathRoot = nodes[0].id;
    // The path's root id is a HEAP id (1 = the value-range root),
    // not a persistent node id, so the roots-array lookup collides
    // (root 1 is also version 1's root). Use it only as a first
    // guess for the query, then derive the version from the query
    // (version = r + 1), which the fallback below always resolves.
    const rootVersion = roots.indexOf(pathRoot);
    let query = null;
    if (solved && rootVersion >= 0) {
      if (rootVersion === solved.q1.r + 1) query = { ...solved.q1, ordinal: 1 };
      else if (rootVersion === solved.q2.r + 1) query = { ...solved.q2, ordinal: 2 };
    }
    if (!query && solved) {
      // Fallback: the first half of the walk steps is query 1.
      const walksBefore = steps
        .slice(0, stepIndex)
        .filter((s) => s.line === 2).length;
      query = walksBefore < 3 ? { ...solved.q1, ordinal: 1 } : { ...solved.q2, ordinal: 2 };
    }
    const version = query && solved
      ? (query.ordinal === 1 ? solved.q1.r + 1 : solved.q2.r + 1)
      : rootVersion;
    return {
      k,
      leftCount,
      goLeft,
      newK: goLeft ? k : k - leftCount,
      version,
      query,
      currentId: highlighted[0],
    };
  })();

  // The final answers: data = [answer 1, answer 2].
  const finalAnswers = isFinal && data.length >= 2
    ? { q1: data[0], q2: data[1] }
    : null;

  async function runSolve() {
    const values = parseNumbers(arrayInput);
    if (values.length === 0) {
      setError('Enter at least one value, e.g. "3,1,4,1,5,9,2,6".');
      return;
    }
    if (values.some((v) => !Number.isFinite(v))) {
      setError('Values must be numbers.');
      return;
    }
    if (values.length > MAX_VALUES) {
      setError(`At most ${MAX_VALUES} values — the tree must stay drawable.`);
      return;
    }
    if (values.some((v) => Math.abs(v) > MAX_ABS_VALUE)) {
      setError(`Values must be between -${MAX_ABS_VALUE} and ${MAX_ABS_VALUE}.`);
      return;
    }
    const q1 = parseQueryTriple(q1Input);
    const q2 = parseQueryTriple(q2Input);
    if (!q1 || !q2) {
      setError('Each query must look like "l,r,k" (left,right,k).');
      return;
    }
    for (const [l, r, k, what] of [[q1[0], q1[1], q1[2], 'first query'], [q2[0], q2[1], q2[2], 'second query']]) {
      if (l < 0 || r < 0 || l >= values.length || r >= values.length) {
        setError(`The ${what} range must stay inside 0..${values.length - 1} for ${values.length} values.`);
        return;
      }
      if (l > r) {
        setError(`The ${what} range's left bound must not be greater than its right bound.`);
        return;
      }
      if (k < 1 || k > r - l + 1) {
        setError(`The ${what}'s k must stay inside 1..${r - l + 1} for a range of ${r - l + 1} elements.`);
        return;
      }
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/range/pstkth', {
        word: values.join(','),
        values: [q1[0], q1[1], q1[2], q2[0], q2[1], q2[2]],
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this query.');
      }
      setSteps(list);
      setSolved({
        values,
        q1: { l: q1[0], r: q1[1], k: q1[2] },
        q2: { l: q2[0], r: q2[1], k: q2[2] },
      });
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolved(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  return (
    <section className="visualizer">
      <h2>Persistent Segment Tree — K-th Smallest <FavoriteButton moduleKey='pstkth' /></h2>
      <p className="note">
        One version per prefix: version i is the tree over the
        first i elements. The k-th smallest in [l, r] is found by
        walking versions r+1 and l side by side — at each node,
        leftCount is how many elements of the range fall in the
        left half, so k ≤ leftCount goes left, otherwise right
        with k − leftCount. The demo finds the 3rd smallest in
        [1, 5] (4) and the 6th smallest in [0, 7] (5) of
        [3, 1, 4, 1, 5, 9, 2, 6].
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Values (comma-separated, max {MAX_VALUES}, |value| &le; {MAX_ABS_VALUE}):
          <input
            type="text"
            value={arrayInput}
            onChange={(e) => setArrayInput(e.target.value)}
            placeholder="e.g. 3,1,4,1,5,9,2,6"
          />
        </label>
        <label>
          Query 1 (l,r,k):
          <input
            type="text"
            className="target-input"
            value={q1Input}
            onChange={(e) => setQ1Input(e.target.value)}
            placeholder="1,5,3"
          />
        </label>
        <label>
          Query 2 (l,r,k):
          <input
            type="text"
            className="target-input"
            value={q2Input}
            onChange={(e) => setQ2Input(e.target.value)}
            placeholder="0,7,6"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find K-th Smallest'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'pstkth',
            input: arrayInput,
            values: `${q1Input},${q2Input}`,
          })}
        />
        <TraceExportButton
          moduleKey='pstkth'
          algorithm='Persistent Segment Tree — K-th Smallest'
          getParams={() => ({
            module: 'pstkth',
            input: arrayInput,
            values: `${q1Input},${q2Input}`,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="pstkth"
        currentInput={arrayInput}
        onLoad={setArrayInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('segmenttree', 'pstkth')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter values and two queries, then click Find K-th Smallest.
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
                <p className="empty-note">Tree is empty.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Persistent segment tree walk"
                >
                  {edges.map((e, i) => {
                    const from = nodePos(e.from);
                    const to = nodePos(e.to);
                    return (
                      <line
                        key={`e-${i}`}
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke="#cbd5e1"
                        strokeWidth={1.5}
                      />
                    );
                  })}
                  {nodes.map((nd) => {
                    const p = nodePos(nd.id);
                    const isCurrent = highlighted.includes(nd.id);
                    const isRoot = nd.id === rootId;
                    return (
                      <g key={`n-${nd.id}`}>
                        <circle
                          className="graph-node"
                          cx={p.x}
                          cy={p.y}
                          r={NODE_RADIUS}
                          fill={isCurrent ? '#2563eb' : isRoot ? '#1d4ed8' : '#64748b'}
                          stroke="#ffffff"
                          strokeWidth={isCurrent ? 3 : 1.5}
                        />
                        <text
                          x={p.x}
                          y={p.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          style={{ fill: '#ffffff', fontSize: 12, fontWeight: 700 }}
                        >
                          {nd.value}
                        </text>
                        <text
                          x={p.x}
                          y={p.y + NODE_RADIUS + 12}
                          textAnchor="middle"
                          dominantBaseline="central"
                          style={{ fill: 'var(--text)', fontSize: 11 }}
                        >
                          {nd.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
              {step.line === 1 && roots.length > 0 && (
                <p className="kmp-phase">
                  Built {roots.length} versions — roots [{roots.join(', ')}]. Showing version {roots.length - 1} ({nodes.length} nodes).
                </p>
              )}
              {walkInfo && walkInfo.query && (
                <p className="kmp-phase">
                  Query {walkInfo.query.ordinal} ([{walkInfo.query.l}, {walkInfo.query.r}], k = {walkInfo.query.k})
                  {walkInfo.version >= 0 ? ` — walking version ${walkInfo.version}` : ''}: at {byId[walkInfo.currentId] ? byId[walkInfo.currentId].label : `node ${walkInfo.currentId}`}, k = {walkInfo.k}, leftCount = {walkInfo.leftCount} — go {walkInfo.goLeft ? 'left' : 'right'}
                  {!walkInfo.goLeft && walkInfo.newK !== walkInfo.k ? ` (k becomes ${walkInfo.newK})` : ''}.
                </p>
              )}
              {walkInfo && walkInfo.query && (
                <p className="kmp-phase">
                  The left version (v{walkInfo.query.l}) is not drawn — its counts are subtracted via leftCount.
                </p>
              )}
              {isFinal && finalAnswers && solved && (
                <p className="kmp-phase">
                  K-th smallest [{solved.q1.l}, {solved.q1.r}], k = {solved.q1.k} is {finalAnswers.q1}; [{solved.q2.l}, {solved.q2.r}], k = {solved.q2.k} is {finalAnswers.q2}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Persistent Segment Tree: K-th Smallest"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='pstkth' subKey='pstkth' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
