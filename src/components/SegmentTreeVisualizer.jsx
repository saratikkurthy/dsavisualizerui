import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import useCelebration from '../hooks/useCelebration.js';
import PlayerControls from './PlayerControls.jsx';
import Confetti from './Confetti.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';
import ComplexityCard from './ComplexityCard.jsx';
import { getComplexity } from '../data/complexityData.js';
import ShareButton from './ShareButton.jsx';
import CopyTraceButton from './CopyTraceButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Segment Tree visualizer — Visualgo layout: canvas (SVG tree) +
// pseudocode side by side, status line, then the media controls
// at the bottom. Mode tabs (like DPVisualizer's problem tabs)
// switch between Build, Range Sum and Update.
//
// The backend uses an iterative segment tree: an array of size
// 2n, leaves at indices n..2n-1, internal node i =
// tree[2i] + tree[2i+1]. `Step.data` is the tree array (index 0
// is unused and kept as 0 so array positions match tree
// indices); the tree is drawn from `nodes`/`edges` (node id =
// tree index, value = the sum); `highlight` is the list of tree
// indices the step touches, so the same ids highlight both the
// SVG node and the array cell below.
//
// - Build: one step per internal node, computed bottom-up
//   (i = n-1 down to 1). Final message: "Segment tree built.
//   Total sum 36."
// - Range Sum: index = left, target = right (inclusive). Steps
//   show each tree node visited and the running sum. Final
//   message: "Range sum [1, 4] = 24."
// - Update: index = position, value = the new value. Steps:
//   the leaf, then each ancestor recomputed up to the root.
//   Final message: "Updated position 2 to 10. New total 41."
//   After an update the values input is refreshed from the final
//   tree's leaves (like RBT after insert/delete), so updates can
//   be repeated without retyping.

const PSEUDOCODE = {
  build: [
    'build(values)',
    '  tree = array of size 2n; leaves n..2n-1 hold the values',
    '  for i = n-1 down to 1',
    '    tree[i] = tree[2i] + tree[2i+1]',
    '  // root tree[1] is the total sum',
  ],
  query: [
    'rangeSum(l, r)',
    '  l += n; r += n; sum = 0',
    '  while l <= r',
    '    if l is odd: sum += tree[l]; l += 1',
    '    if r is even: sum += tree[r]; r -= 1',
    '    l /= 2; r /= 2',
  ],
  update: [
    'update(pos, value)',
    '  i = pos + n; tree[i] = value',
    '  i /= 2',
    '  while i >= 1: tree[i] = tree[2i] + tree[2i+1]',
    '  // walk up to the root',
  ],
};

const MODE_LABELS = {
  build: 'Build',
  query: 'Range Sum',
  update: 'Update',
};

const DEFAULT_VALUES = '1,3,5,7,9,11';
const DEFAULT_LEFT = '1';
const DEFAULT_RIGHT = '4';
const DEFAULT_INDEX = '2';
const DEFAULT_VALUE = '10';
const MAX_VALUES = 8;
const MAX_ABS_VALUE = 999;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

// "1, 3, 5" -> [1, 3, 5]. Non-numeric entries are dropped by the
// caller (an empty result is an error, not a silent default).
function parseNumbers(text) {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
}

export default function SegmentTreeVisualizer({ initialInput }) {
  // Share link params (Phase 13):
  // ?mode=query&values=1,3,5,7,9,11&index=1&target=4&autorun=1
  // ?mode=update&values=1,3,5,7,9,11&index=2&value=10&autorun=1
  // Params that fail to parse are ignored (the defaults are used).
  // A lecture "Try it live" input still takes precedence for the
  // values. `index` is the shared field for the query left bound
  // and the update position — the `mode` param says which one it
  // is; `target` is the query right bound, `value` the new value.
  const shareParams = parseShareParams();
  const initialMode = (() => {
    const m = shareParams.mode;
    return m && MODE_LABELS[m] ? m : 'build';
  })();
  const [mode, setMode] = useState(initialMode);
  const [valuesInput, setValuesInput] = useState(
    initialInput ?? (shareParams.values || DEFAULT_VALUES),
  );
  const [leftInput, setLeftInput] = useState(
    /^-?\d+$/.test(shareParams.index || '') && initialMode === 'query'
      ? shareParams.index
      : DEFAULT_LEFT,
  );
  const [rightInput, setRightInput] = useState(
    /^-?\d+$/.test(shareParams.target || '')
      ? shareParams.target
      : DEFAULT_RIGHT,
  );
  const [indexInput, setIndexInput] = useState(
    /^-?\d+$/.test(shareParams.index || '') && initialMode === 'update'
      ? shareParams.index
      : DEFAULT_INDEX,
  );
  const [valueInput, setValueInput] = useState(
    /^-?\d+$/.test(shareParams.value || '')
      ? shareParams.value
      : DEFAULT_VALUE,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The values the displayed tree was built from — used for the
  // leaf count after an update. Kept separate from the inputs so
  // editing an input after solving cannot mislabel the array.
  const [solved, setSolved] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the shared mode once on load. The ref guards
  // against a second run (StrictMode double-invokes effects in
  // development). runSolve is a hoisted function declaration, so
  // it is defined by the time this effect runs.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoRan.current && shareParams.autorun === '1') {
      autoRan.current = true;
      runSolve(initialMode);
    }
    // Mount-only: the share params never change during the
    // component's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  // Highlight is the list of tree indices this step touches
  // (node ids — the same ids index the array below). A single
  // number is accepted too, defensively.
  const highlighted = (() => {
    if (!step) return [];
    if (Array.isArray(step.highlight)) return step.highlight;
    if (Number.isFinite(step.highlight)) return [step.highlight];
    return [];
  })();
  const treeArray =
    step && Array.isArray(step.data) ? step.data : [];

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  function switchMode(next) {
    if (next === mode) return;
    setMode(next);
    setSteps([]);
    setError('');
    setSolved(null);
    playback.reset();
  }

  // Shared validation for the values input (all three modes).
  // Returns the parsed values, or null after setting the error.
  function readValues() {
    const values = parseNumbers(valuesInput);
    if (values.length === 0) {
      setError('Enter at least one value.');
      return null;
    }
    if (values.some((v) => !Number.isFinite(v))) {
      setError('Values must be numbers.');
      return null;
    }
    if (values.length > MAX_VALUES) {
      setError(
        `At most ${MAX_VALUES} values — the tree must stay drawable.`,
      );
      return null;
    }
    if (values.some((v) => Math.abs(v) > MAX_ABS_VALUE)) {
      setError(`Values must be between -${MAX_ABS_VALUE} and ${MAX_ABS_VALUE}.`);
      return null;
    }
    return values;
  }

  async function runSolve(which = mode) {
    if (which === 'query') return runQuery();
    if (which === 'update') return runUpdate();
    return runBuild();
  }

  async function runBuild() {
    const values = readValues();
    if (!values) return;
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/segmenttree/build', { values });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this build.');
      }
      setSteps(list);
      setSolved({ mode: 'build', values });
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

  async function runQuery() {
    const values = readValues();
    if (!values) return;
    const left = Number(leftInput.trim());
    const right = Number(rightInput.trim());
    if (!Number.isInteger(left) || !Number.isInteger(right)) {
      setError('The range bounds must be whole numbers.');
      return;
    }
    if (left < 0 || right < 0 || left >= values.length || right >= values.length) {
      setError(
        `The range must stay inside 0..${values.length - 1} for ${values.length} values.`,
      );
      return;
    }
    if (left > right) {
      setError('The left bound must not be greater than the right bound.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/segmenttree/query', {
        values,
        index: left,
        target: right,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this query.');
      }
      setSteps(list);
      setSolved({ mode: 'query', values, left, right });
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

  async function runUpdate() {
    const values = readValues();
    if (!values) return;
    const index = Number(indexInput.trim());
    const value = Number(valueInput.trim());
    if (!Number.isInteger(index)) {
      setError('The position must be a whole number.');
      return;
    }
    if (index < 0 || index >= values.length) {
      setError(
        `The position must stay inside 0..${values.length - 1} for ${values.length} values.`,
      );
      return;
    }
    if (!Number.isFinite(value) || Math.abs(value) > MAX_ABS_VALUE) {
      setError(`The new value must be between -${MAX_ABS_VALUE} and ${MAX_ABS_VALUE}.`);
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/segmenttree/update', {
        values,
        index,
        value,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this update.');
      }
      setSteps(list);
      setSolved({ mode: 'update', values, index, value });
      // Refresh the values input from the final tree's leaves, so
      // updates can be repeated without retyping (RBT precedent).
      // Leaves are tree[n..2n-1] of the final step's array.
      const last = list[list.length - 1];
      if (last && Array.isArray(last.data)) {
        const n = values.length;
        const leaves = last.data.slice(n, 2 * n);
        if (leaves.length === n && leaves.every((v) => Number.isFinite(v))) {
          setValuesInput(leaves.join(','));
        }
      }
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

  const codeLines = PSEUDOCODE[mode];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;
  const isFinal = step && step.line === 0;

  function nodeClass(id) {
    if (highlighted.includes(id)) return 'bst-node highlighted';
    return 'bst-node';
  }

  function arrayCellClass(index) {
    if (index === 0) return 'aux-box seg-unused';
    if (highlighted.includes(index)) {
      return isFinal ? 'aux-box seg-current seg-final' : 'aux-box seg-current';
    }
    return 'aux-box';
  }

  return (
    <section className="visualizer">
      <h2>Segment Tree — {MODE_LABELS[mode]}</h2>

      {/* Mode selector */}
      <div className="dp-tabs" role="tablist" aria-label="Segment tree mode">
        {Object.keys(MODE_LABELS).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            className={mode === key ? 'dp-tab active' : 'dp-tab'}
            onClick={() => switchMode(key)}
          >
            {MODE_LABELS[key]}
          </button>
        ))}
      </div>

      {/* Input row — values are shared; each mode adds its own */}
      <div className="input-row">
        <label>
          Values (comma-separated, max {MAX_VALUES}, |value| &le; {MAX_ABS_VALUE}):
          <input
            type="text"
            value={valuesInput}
            onChange={(e) => setValuesInput(e.target.value)}
            placeholder="e.g. 1,3,5,7,9,11"
          />
        </label>
        {mode === 'query' && (
          <>
            <label>
              Left (inclusive):
              <input
                type="text"
                className="target-input"
                value={leftInput}
                onChange={(e) => setLeftInput(e.target.value)}
                placeholder="1"
              />
            </label>
            <label>
              Right (inclusive):
              <input
                type="text"
                className="target-input"
                value={rightInput}
                onChange={(e) => setRightInput(e.target.value)}
                placeholder="4"
              />
            </label>
          </>
        )}
        {mode === 'update' && (
          <>
            <label>
              Position:
              <input
                type="text"
                className="target-input"
                value={indexInput}
                onChange={(e) => setIndexInput(e.target.value)}
                placeholder="2"
              />
            </label>
            <label>
              New value:
              <input
                type="text"
                className="target-input"
                value={valueInput}
                onChange={(e) => setValueInput(e.target.value)}
                placeholder="10"
              />
            </label>
          </>
        )}
        <button
          type="button"
          className="primary"
          onClick={() => runSolve()}
          disabled={loading}
        >
          {loading ? 'Loading…' : mode === 'build' ? 'Build' : mode === 'query' ? 'Query' : 'Update'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'segmenttree',
            mode,
            values: valuesInput,
            index: mode === 'query' ? leftInput : mode === 'update' ? indexInput : undefined,
            target: mode === 'query' ? rightInput : undefined,
            value: mode === 'update' ? valueInput : undefined,
          })}
        />
      </div>

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('segmenttree', mode)} />

      {!hasSteps && (
        <p className="empty-note">
          {mode === 'build'
            ? 'No tree yet — enter values, then click Build.'
            : mode === 'query'
              ? 'No query yet — enter values and a range, then click Query.'
              : 'No update yet — enter values, a position and a new value, then click Update.'}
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
                  aria-label="Segment tree"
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
                        className="bst-edge"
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
                      <text
                        x={node.x}
                        y={node.y}
                        className="bst-node-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {node.value}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
              {/* Tree array: index 0 is unused (kept as 0 so array
                  positions match tree indices); the highlighted
                  cells are the tree nodes this step touches. */}
              {treeArray.length > 0 && (
                <div className="aux-panel">
                  <p className="aux-title">Tree array (index 0 unused):</p>
                  <div className="aux-boxes">
                    {treeArray.map((value, i) => (
                      <div className={arrayCellClass(i)} key={i}>
                        <span className="aux-index">tree[{i}]</span>
                        <span className="aux-value">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <PseudocodePanel
              title={`Pseudocode — Segment Tree ${MODE_LABELS[mode]}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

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
