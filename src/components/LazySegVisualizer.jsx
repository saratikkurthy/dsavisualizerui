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

// Lazy Segment Tree visualizer (Phase 27 — "Range Queries v3").
// A segment tree with lazy propagation: a range add touches only
// the nodes fully inside the range (their sum is updated and a
// lazy tag is left on them) and pulls the sums back up on the way
// out; a range query adds the fully-covered nodes it meets.
//
// Step contract (design §A): 1 build step (line 1) + update
// steps (line 2: one per FULL node and one per pull) + query
// steps (line 3: one per visited node, plus a summary step for
// the first query — the original SegmentTreeService query ends
// with a summary step; the second query's summary is the final
// step) + final (line 0) = 11 steps. `step.nodes` = the whole
// tree (heap ids 1..15, value = segment sum, label = "[l,r]");
// `step.edges` = the 14 parent->child edges. Lazy tags go in
// `step.data` as flat [nodeId, tag] pairs on build/update steps
// (e.g. the FULL-5 step has data [5, 10]; after the update the
// tag list is [5, 10, 6, 10]); query steps carry data = [answer]
// and the final step carries both answers [76, 58]. The lazy
// tags shown on a query/final step are taken from the latest
// build/update step at or before it, so either backend choice
// renders. `step.highlight` = the node ids touched this step.
// All numbers on screen come from `data` / `highlight` /
// `nodes` — never from message text. Node positions are computed
// here from the heap ids (depth = floor(log2(id))), never from
// backend x/y.
//
// The demo: [1, 2, 3, 4, 5, 6, 7, 8]; add +10 to [2, 5]; query
// sum [0, 7] = 76, sum [2, 5] = 58. The update fully covers
// nodes 5 ([2,3]: 7 -> 27, lazy 10) and 6 ([4,5]: 11 -> 31,
// lazy 10); the pulls are node 2 -> 30, node 3 -> 46, root ->
// 76. The array is now [1, 2, 13, 14, 15, 16, 7, 8].

const PSEUDOCODE = [
  'build: tree[1] is the total; tree[i] = tree[2i] + tree[2i+1]',
  'update(node, l, r, add): if fully covered, add to tree[node] and lazy[node]; else push, recurse, pull',
  'query(node, l, r): if fully covered, return tree[node]; else push and add the children',
];

const DEFAULT_ARRAY = '1,2,3,4,5,6,7,8';
const DEFAULT_UPDATE = '2,5';
const DEFAULT_ADD = '10';
const DEFAULT_Q1 = '0,7';
const DEFAULT_Q2 = '2,5';
const MAX_VALUES = 8;
const MAX_ABS_VALUE = 999;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

function parseNumbers(text) {
  return (text || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
}

// "2,5" -> [2, 5]; null when malformed.
function parseRangePair(text) {
  const parts = (text || '').split(',');
  if (parts.length !== 2) return null;
  const l = Number(parts[0].trim());
  const r = Number(parts[1].trim());
  if (!Number.isInteger(l) || !Number.isInteger(r)) return null;
  return [l, r];
}

// `data` parses as flat [nodeId, tag] pairs when it has even
// length and every even entry is a tree node id (1..15).
function parseTagPairs(data) {
  if (!Array.isArray(data) || data.length % 2 !== 0) return null;
  const map = {};
  for (let k = 0; k < data.length; k += 2) {
    const id = data[k];
    const tag = data[k + 1];
    if (!Number.isInteger(id) || id < 1 || id > 15 || !Number.isFinite(tag)) {
      return null;
    }
    map[id] = tag;
  }
  return map;
}

export default function LazySegVisualizer({ initialInput }) {
  // Share link params: ?input=<array>&values=2,5,0,7,2,5&index=10
  // &autorun=1 (values = update range, query 1 range, query 2
  // range, in the backend wire order). A lecture "Try it live"
  // input takes precedence over a share link's input.
  const shareParams = parseShareParams();
  const shareRanges = (() => {
    const nums = parseNumbers(shareParams.values || '');
    return nums.length === 6 ? nums : null;
  })();
  const [arrayInput, setArrayInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_ARRAY,
  );
  const [updateInput, setUpdateInput] = useState(
    shareRanges ? `${shareRanges[0]},${shareRanges[1]}` : DEFAULT_UPDATE,
  );
  const [addInput, setAddInput] = useState(
    /^-?\d+$/.test(shareParams.index || '') ? shareParams.index : DEFAULT_ADD,
  );
  const [q1Input, setQ1Input] = useState(
    shareRanges ? `${shareRanges[2]},${shareRanges[3]}` : DEFAULT_Q1,
  );
  const [q2Input, setQ2Input] = useState(
    shareRanges ? `${shareRanges[4]},${shareRanges[5]}` : DEFAULT_Q2,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The ranges + add the displayed trace was run with — kept
  // separate from the inputs so editing an input after solving
  // cannot mislabel the trace.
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

  // Lazy tags for this step: the latest build/update step (line 1
  // or 2) at or before it whose data parses as tag pairs. The
  // build step's empty data is a valid (empty) tag list.
  const lazyTags = (() => {
    for (let j = stepIndex; j >= 0; j -= 1) {
      const s = steps[j];
      if (!s || (s.line !== 1 && s.line !== 2)) continue;
      const map = parseTagPairs(Array.isArray(s.data) ? s.data : []);
      if (map) return map;
    }
    return {};
  })();
  // The current step's own tag pairs (update steps only).
  const stepTags = step && (step.line === 1 || step.line === 2)
    ? parseTagPairs(data) || {}
    : {};

  // Heap layout from node ids: depth = floor(log2(id)), offset
  // within the level. The design pins heap ids, so this matches
  // the backend's tree for any n.
  function nodePos(id) {
    const depth = Math.floor(Math.log2(id));
    const levelSize = 2 ** depth;
    const offset = id - levelSize;
    const x = 50 + ((offset + 0.5) / levelSize) * (SVG_WIDTH - 100);
    const y = 42 + depth * 72;
    return { x, y };
  }

  // The array at this step: the leaves (nodes with no children
  // in this step's edges), ordered by the left end of their
  // "[l,r]" label — with each leaf's TRUE value: its stored
  // value plus every lazy tag on the path from the root (the
  // tags are only pushed when an operation descends, so the
  // leaves still hold their old sums). After the demo update
  // this reads [1, 2, 13, 14, 15, 16, 7, 8].
  const leafValues = (() => {
    const hasChild = new Set(edges.map((e) => e.from));
    const rangeOf = (nd) => {
      const m = /^\[(\d+),(\d+)\]$/.exec(nd.label || '');
      return m ? [Number(m[1]), Number(m[2])] : null;
    };
    const tagAbove = (id) => {
      let total = 0;
      let u = Math.floor(id / 2);
      while (u >= 1) {
        total += lazyTags[u] || 0;
        u = Math.floor(u / 2);
      }
      return total;
    };
    return nodes
      .filter((nd) => !hasChild.has(nd.id) && rangeOf(nd))
      .sort((a, b) => rangeOf(a)[0] - rangeOf(b)[0])
      .map((nd) => nd.value + tagAbove(nd.id));
  })();
  const n = solved ? solved.values.length : parseNumbers(arrayInput).length;

  // Which query a line-3 step belongs to: the first line-3 step
  // is query 1, the second is query 2 (the trace runs them in
  // order, one step per query).
  const queryPhase = (() => {
    if (!step || step.line !== 3) return 0;
    return steps.slice(0, stepIndex).filter((s) => s && s.line === 3).length;
  })();
  const queryRange = solved
    ? queryPhase === 0
      ? [solved.q1L, solved.q1R]
      : [solved.q2L, solved.q2R]
    : null;

  // The two query answers on the final step: data = [q1, q2] when
  // it holds exactly two numbers, else the first and second
  // line-3 query steps from the history, in order. (The final
  // step's data is the lazy-tag pairs, not the answers, so a
  // length check alone would misread the tags as answers.)
  const finalAnswers = (() => {
    if (!isFinal) return null;
    if (data.length === 2) return { q1: data[0], q2: data[1] };
    const answers = steps
      .filter((s) => s && s.line === 3 && Array.isArray(s.data) && s.data.length > 0)
      .map((s) => s.data[0]);
    return { q1: answers[0] ?? null, q2: answers[1] ?? null };
  })();

  // Update-step panel info: FULL when the highlighted node just
  // got a lazy tag (it appears in this step's tag pairs), PULL
  // otherwise.
  const updateInfo = (() => {
    if (!step || step.line !== 2 || highlighted.length === 0) return null;
    const id = highlighted[0];
    const nd = byId[id];
    if (!nd) return null;
    if (!Array.isArray(step.data) || step.data.length === 0) {
      // An update step with no tag pairs is a descent into the
      // node (an "enter" step), not a pull — nothing was tagged
      // or recomputed yet.
      return {
        kind: 'enter',
        id,
        label: nd.label,
        sum: nd.value,
      };
    }
    if (stepTags[id] !== undefined) {
      return {
        kind: 'full',
        id,
        label: nd.label,
        sum: nd.value,
        tag: stepTags[id],
      };
    }
    const left = byId[id * 2];
    const right = byId[id * 2 + 1];
    return {
      kind: 'pull',
      id,
      label: nd.label,
      sum: nd.value,
      left: left ? left.value : null,
      right: right ? right.value : null,
    };
  })();

  function readArray() {
    const values = parseNumbers(arrayInput);
    if (values.length === 0) {
      setError('Enter at least one value, e.g. "1,2,3,4,5,6,7,8".');
      return null;
    }
    if (values.some((v) => !Number.isFinite(v))) {
      setError('Values must be numbers.');
      return null;
    }
    if (values.length > MAX_VALUES) {
      setError(`At most ${MAX_VALUES} values — the tree must stay drawable.`);
      return null;
    }
    if (values.some((v) => Math.abs(v) > MAX_ABS_VALUE)) {
      setError(`Values must be between -${MAX_ABS_VALUE} and ${MAX_ABS_VALUE}.`);
      return null;
    }
    return values;
  }

  function readRange(text, what) {
    const pair = parseRangePair(text);
    if (!pair) {
      setError(`The ${what} range must look like "2,5" (left,right).`);
      return null;
    }
    return pair;
  }

  async function runSolve() {
    const values = readArray();
    if (!values) return;
    const upd = readRange(updateInput, 'update');
    if (!upd) return;
    const q1 = readRange(q1Input, 'first query');
    if (!q1) return;
    const q2 = readRange(q2Input, 'second query');
    if (!q2) return;
    const add = Number(addInput.trim());
    if (!Number.isInteger(add) || add === 0) {
      setError('The add amount must be a non-zero whole number.');
      return;
    }
    if (Math.abs(add) > MAX_ABS_VALUE) {
      setError(`The add amount must be between -${MAX_ABS_VALUE} and ${MAX_ABS_VALUE}.`);
      return;
    }
    for (const [l, r, what] of [[upd[0], upd[1], 'update'], [q1[0], q1[1], 'first query'], [q2[0], q2[1], 'second query']]) {
      if (l < 0 || r < 0 || l >= values.length || r >= values.length) {
        setError(`The ${what} range must stay inside 0..${values.length - 1} for ${values.length} values.`);
        return;
      }
      if (l > r) {
        setError(`The ${what} range's left bound must not be greater than its right bound.`);
        return;
      }
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/range/lazyseg', {
        word: values.join(','),
        values: [upd[0], upd[1], q1[0], q1[1], q2[0], q2[1]],
        index: add,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this query.');
      }
      setSteps(list);
      setSolved({
        values,
        updL: upd[0],
        updR: upd[1],
        add,
        q1L: q1[0],
        q1R: q1[1],
        q2L: q2[0],
        q2R: q2[1],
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

  function nodeClass(id) {
    if (highlighted.includes(id)) return 'bst-node highlighted';
    return 'bst-node';
  }

  return (
    <section className="visualizer">
      <h2>Lazy Segment Tree <FavoriteButton moduleKey='lazyseg' /></h2>
      <p className="note">
        A segment tree with lazy propagation: a range add touches
        only the nodes fully inside the range (their sum is updated
        and a lazy tag is left on them) and pulls the sums back up
        on the way out. The demo adds +10 to [2, 5] on
        [1, 2, 3, 4, 5, 6, 7, 8], then queries sum [0, 7] (76) and
        sum [2, 5] (58).
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Values (comma-separated, max {MAX_VALUES}, |value| &le; {MAX_ABS_VALUE}):
          <input
            type="text"
            value={arrayInput}
            onChange={(e) => setArrayInput(e.target.value)}
            placeholder="e.g. 1,2,3,4,5,6,7,8"
          />
        </label>
        <label>
          Update range (l,r):
          <input
            type="text"
            className="target-input"
            value={updateInput}
            onChange={(e) => setUpdateInput(e.target.value)}
            placeholder="2,5"
          />
        </label>
        <label>
          Add amount:
          <input
            type="text"
            className="target-input"
            value={addInput}
            onChange={(e) => setAddInput(e.target.value)}
            placeholder="10"
          />
        </label>
        <label>
          Query 1 range (l,r):
          <input
            type="text"
            className="target-input"
            value={q1Input}
            onChange={(e) => setQ1Input(e.target.value)}
            placeholder="0,7"
          />
        </label>
        <label>
          Query 2 range (l,r):
          <input
            type="text"
            className="target-input"
            value={q2Input}
            onChange={(e) => setQ2Input(e.target.value)}
            placeholder="2,5"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Lazy Segment Tree'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'lazyseg',
            input: arrayInput,
            values: `${updateInput},${q1Input},${q2Input}`,
            index: addInput,
          })}
        />
        <TraceExportButton
          moduleKey='lazyseg'
          algorithm='Lazy Segment Tree'
          getParams={() => ({
            module: 'lazyseg',
            input: arrayInput,
            values: `${updateInput},${q1Input},${q2Input}`,
            index: addInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="lazyseg"
        currentInput={arrayInput}
        onLoad={setArrayInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('segmenttree', 'lazyseg')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter values, an update and two queries, then click Run Lazy Segment Tree.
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
                  className="bst-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Lazy segment tree"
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
                        className="bst-edge"
                      />
                    );
                  })}
                  {nodes.map((nd) => {
                    const p = nodePos(nd.id);
                    const tag = lazyTags[nd.id];
                    return (
                      <g key={`n-${nd.id}`}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={NODE_RADIUS}
                          className={nodeClass(nd.id)}
                        />
                        <text
                          x={p.x}
                          y={p.y}
                          className="bst-node-label"
                          textAnchor="middle"
                          dominantBaseline="central"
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
                        {tag !== undefined && tag !== 0 && (
                          <text
                            x={p.x}
                            y={p.y - NODE_RADIUS - 6}
                            textAnchor="middle"
                            dominantBaseline="central"
                            style={{ fill: '#b45309', fontSize: 11, fontWeight: 700 }}
                          >
                            lazy {tag > 0 ? `+${tag}` : tag}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              )}
              {leafValues.length > 0 && (
                <div className="aux-panel">
                  <p className="aux-title">Array now:</p>
                  <div className="aux-boxes">
                    {leafValues.map((value, i) => (
                      <div className="aux-box lazyseg-cell" key={i}>
                        <span className="aux-index">a[{i}]</span>
                        <span className="aux-value">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {step.line === 1 && byId[1] && byId[2] && byId[3] && (
                <p className="kmp-phase">
                  Built the segment tree — root sum {byId[1].value}; [0,3] = {byId[2].value}, [4,7] = {byId[3].value}.
                </p>
              )}
              {updateInfo && updateInfo.kind === 'enter' && (
                <p className="kmp-phase">
                  Enter node {updateInfo.id} {updateInfo.label} — descending to apply the range add.
                </p>
              )}
              {updateInfo && updateInfo.kind === 'full' && (
                <p className="kmp-phase">
                  Node {updateInfo.id} {updateInfo.label} fully covered: sum {updateInfo.sum}, lazy {updateInfo.tag > 0 ? `+${updateInfo.tag}` : updateInfo.tag}.
                </p>
              )}
              {updateInfo && updateInfo.kind === 'pull' && (
                <p className="kmp-phase">
                  Pull: node {updateInfo.id} {updateInfo.label} is now {updateInfo.sum}
                  {updateInfo.left !== null && updateInfo.right !== null
                    ? ` (${updateInfo.left} + ${updateInfo.right}).`
                    : '.'}
                </p>
              )}
              {step.line === 3 && queryRange && data.length > 0 && (
                <p className="kmp-phase">
                  {highlighted.length === 0
                    ? `Query [${queryRange[0]}, ${queryRange[1]}] = ${data[0]}.`
                    : `Query [${queryRange[0]}, ${queryRange[1]}]: visit node ${highlighted[0]} — running sum ${data[0]}.`}
                </p>
              )}
              {isFinal && finalAnswers && solved && (
                <p className="kmp-phase">
                  Sum [{solved.q1L}, {solved.q1R}] = {finalAnswers.q1}, sum [{solved.q2L}, {solved.q2R}] = {finalAnswers.q2}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Lazy Segment Tree"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='lazyseg' subKey='lazyseg' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
