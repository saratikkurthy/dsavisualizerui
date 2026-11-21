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

// Sqrt Decomposition visualizer (Phase 26 — "Range Queries v2").
// The array is split into blocks of ⌈√n⌉ with one sum per block;
// a range query adds the partial blocks element by element and
// whole blocks by their block sum; a point update rewrites one
// element and adjusts its block sum by the delta.
//
// One trace per run: build (line 1) + the query's parts (line 2)
// + one update (line 3) + the same query again (line 2) + final
// (line 0). `step.data` = the block sums (build), the partial sum
// so far (query), the new block sum (update), the final answer.
// `step.highlight` = [the element index] for a single element or
// [the block id + 100] for a whole block — the +100 keeps element
// and block highlights from ever colliding. `step.nodes` = the
// array (id = index, value = element). All numbers on screen come
// from `data` / `highlight` / `nodes` — never from message text.
// The block size is ceil(sqrt(n)), computed here from the array.
//
// The demo: [3, 1, 4, 1, 5, 9, 2, 6] (n = 8, block size 3),
// block sums [8, 15, 8]. Query [2, 6] = a[2] + block 1 + a[6] =
// 4 + 15 + 2 = 21. Update a[3] = 7 (was 1) → block sums
// [8, 21, 8]; the same query is then 4 + 21 + 2 = 27.

const PSEUDOCODE = [
  'build: split into blocks of ⌈√n⌉; blockSum[b] = sum of block b',
  'query(l, r): add the partial blocks element by element, whole blocks by blockSum',
  'update(i, v): a[i] = v; blockSum[block(i)] += v − old',
];

const DEFAULT_ARRAY = '3,1,4,1,5,9,2,6';
const DEFAULT_LEFT = '2';
const DEFAULT_RIGHT = '6';
const DEFAULT_UPDATE_INDEX = '3';
const DEFAULT_UPDATE_VALUE = '7';
const MAX_VALUES = 12;
const MAX_ABS_VALUE = 999;

function parseNumbers(text) {
  return (text || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
}

export default function SqrtDecompVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=<array>&left=2&right=6
  // &index=3&value=7&autorun=1. A lecture "Try it live" input
  // takes precedence over a share link's input (the DP precedent).
  const shareParams = parseShareParams();
  const [arrayInput, setArrayInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_ARRAY,
  );
  const [leftInput, setLeftInput] = useState(
    /^-?\d+$/.test(shareParams.left || '') ? shareParams.left : DEFAULT_LEFT,
  );
  const [rightInput, setRightInput] = useState(
    /^-?\d+$/.test(shareParams.right || '') ? shareParams.right : DEFAULT_RIGHT,
  );
  const [updateIndexInput, setUpdateIndexInput] = useState(
    /^-?\d+$/.test(shareParams.index || '')
      ? shareParams.index
      : DEFAULT_UPDATE_INDEX,
  );
  const [updateValueInput, setUpdateValueInput] = useState(
    /^-?\d+$/.test(shareParams.value || '')
      ? shareParams.value
      : DEFAULT_UPDATE_VALUE,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The range + update the displayed trace was run with — kept
  // separate from the inputs so editing an input after solving
  // cannot mislabel the trace.
  const [solved, setSolved] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the demo once on load. The ref guards against
  // a second run (StrictMode double-invokes effects in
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
  const stepIndex = playback.stepIndex;
  const data = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;

  // The array at this step, from `nodes` (never from the message).
  const arr =
    step && Array.isArray(step.nodes)
      ? step.nodes.map((n) => n.value)
      : [];
  const n = arr.length;
  // Block size is ceil(sqrt(n)) — computed here, never from text.
  const blockSize = n > 0 ? Math.ceil(Math.sqrt(n)) : 0;
  const numBlocks = blockSize > 0 ? Math.ceil(n / blockSize) : 0;
  const blockOf = (i) => Math.floor(i / blockSize);
  const blockSums = [];
  for (let b = 0; b < numBlocks; b += 1) {
    let s = 0;
    for (let i = b * blockSize; i < Math.min(n, (b + 1) * blockSize); i += 1) {
      s += arr[i];
    }
    blockSums.push(s);
  }

  // The part this step adds: an element (highlight < 100) or a
  // whole block (highlight = block id + 100).
  const currentPart = (() => {
    if (highlighted.length === 0) return null;
    const h = highlighted[0];
    if (h >= 100) return { kind: 'block', block: h - 100 };
    return { kind: 'elem', index: h };
  })();

  // The parts of the current query run, in order: the line-2
  // steps since the most recent non-line-2 step before this one.
  // (The trace has two query runs — before and after the update —
  // and this scan separates them by the update step between.)
  const runParts = (() => {
    if (!step || step.line !== 2) return [];
    let start = -1;
    for (let j = stepIndex - 1; j >= 0; j -= 1) {
      if (steps[j].line !== 2) {
        start = j;
        break;
      }
    }
    const parts = [];
    for (let j = start + 1; j <= stepIndex; j += 1) {
      const s = steps[j];
      if (!s || s.line !== 2 || !Array.isArray(s.highlight) || s.highlight.length === 0) continue;
      const h = s.highlight[0];
      parts.push(
        h >= 100 ? { kind: 'block', block: h - 100 } : { kind: 'elem', index: h },
      );
    }
    return parts;
  })();
  const partText = (p) =>
    p.kind === 'block'
      ? `block ${p.block} = ${blockSums[p.block]}`
      : `a[${p.index}] = ${arr[p.index]}`;
  // Indices touched by earlier parts of this run (green border)
  // vs the part being added now (amber border).
  const settledIndices = new Set();
  runParts.slice(0, -1).forEach((p) => {
    if (p.kind === 'block') {
      for (let i = p.block * blockSize; i < Math.min(n, (p.block + 1) * blockSize); i += 1) {
        settledIndices.add(i);
      }
    } else {
      settledIndices.add(p.index);
    }
  });
  const currentIndices = new Set();
  if (currentPart) {
    if (currentPart.kind === 'block') {
      for (let i = currentPart.block * blockSize; i < Math.min(n, (currentPart.block + 1) * blockSize); i += 1) {
        currentIndices.add(i);
      }
    } else {
      currentIndices.add(currentPart.index);
    }
  }

  // The pre-update answer (the last query step before the update
  // step) and the post-update answer (the final step's data).
  const finalParts = (() => {
    if (!isFinal) return null;
    const updAt = steps.findIndex((s) => s.line === 3);
    let pre = null;
    if (updAt > 0) {
      for (let j = updAt - 1; j >= 0; j -= 1) {
        if (steps[j].line === 2 && Array.isArray(steps[j].data) && steps[j].data.length > 0) {
          pre = steps[j].data[0];
          break;
        }
      }
    }
    return { pre, post: data.length > 0 ? data[0] : null };
  })();

  // The update step: the old value comes from the previous step's
  // nodes, the new value from this step's nodes.
  const updateInfo = (() => {
    if (!step || step.line !== 3 || highlighted.length === 0) return null;
    const idx = highlighted[0];
    const prev = steps[stepIndex - 1];
    const oldVal =
      prev && Array.isArray(prev.nodes) && prev.nodes[idx]
        ? prev.nodes[idx].value
        : null;
    return {
      index: idx,
      oldVal,
      newVal: arr[idx],
      block: blockOf(idx),
      newBlockSum: data.length > 0 ? data[0] : null,
    };
  })();

  function readArray() {
    const values = parseNumbers(arrayInput);
    if (values.length === 0) {
      setError('Enter at least one value, e.g. "3,1,4,1,5,9,2,6".');
      return null;
    }
    if (values.some((v) => !Number.isFinite(v))) {
      setError('Values must be numbers.');
      return null;
    }
    if (values.length > MAX_VALUES) {
      setError(`At most ${MAX_VALUES} values — the blocks must stay drawable.`);
      return null;
    }
    if (values.some((v) => Math.abs(v) > MAX_ABS_VALUE)) {
      setError(`Values must be between -${MAX_ABS_VALUE} and ${MAX_ABS_VALUE}.`);
      return null;
    }
    return values;
  }

  function readRange(values) {
    const left = Number(leftInput.trim());
    const right = Number(rightInput.trim());
    if (!Number.isInteger(left) || !Number.isInteger(right)) {
      setError('The range bounds must be whole numbers.');
      return null;
    }
    if (left < 0 || right < 0 || left >= values.length || right >= values.length) {
      setError(
        `The range must stay inside 0..${values.length - 1} for ${values.length} values.`,
      );
      return null;
    }
    if (left > right) {
      setError('The left bound must not be greater than the right bound.');
      return null;
    }
    return [left, right];
  }

  async function runSolve() {
    const values = readArray();
    if (!values) return;
    const range = readRange(values);
    if (!range) return;
    const [left, right] = range;
    const updIndex = Number(updateIndexInput.trim());
    if (!Number.isInteger(updIndex) || updIndex < 0 || updIndex >= values.length) {
      setError(
        `The update index must stay inside 0..${values.length - 1} for ${values.length} values.`,
      );
      return;
    }
    const updValue = Number(updateValueInput.trim());
    if (!Number.isFinite(updValue) || Math.abs(updValue) > MAX_ABS_VALUE) {
      setError(`The new value must be between -${MAX_ABS_VALUE} and ${MAX_ABS_VALUE}.`);
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/range/sqrtdecomp', {
        word: values.join(','),
        values: [left, right],
        index: updIndex,
        capacity: updValue,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this query.');
      }
      setSteps(list);
      setSolved({ left, right, updIndex, updValue });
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

  function cellClass(i) {
    let cls = 'aux-box sqrt-cell';
    if (currentIndices.has(i)) cls += ' dist-current';
    else if (settledIndices.has(i)) cls += ' dist-settled';
    return cls;
  }

  return (
    <section className="visualizer">
      <h2>Sqrt Decomposition <FavoriteButton moduleKey='sqrtdecomp' /></h2>
      <p className="note">
        Split the array into blocks of about √n and keep one sum per
        block: a range query adds the partial blocks element by
        element and whole blocks by their block sum, and a point
        update rewrites one element and adjusts its block sum by
        the delta. The demo queries [2, 6] (21), updates a[3] to 7,
        and queries [2, 6] again (27).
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
          Query left:
          <input
            type="text"
            className="target-input"
            value={leftInput}
            onChange={(e) => setLeftInput(e.target.value)}
            placeholder="2"
          />
        </label>
        <label>
          Query right:
          <input
            type="text"
            className="target-input"
            value={rightInput}
            onChange={(e) => setRightInput(e.target.value)}
            placeholder="6"
          />
        </label>
        <label>
          Update index:
          <input
            type="text"
            className="target-input"
            value={updateIndexInput}
            onChange={(e) => setUpdateIndexInput(e.target.value)}
            placeholder="3"
          />
        </label>
        <label>
          Update value:
          <input
            type="text"
            className="target-input"
            value={updateValueInput}
            onChange={(e) => setUpdateValueInput(e.target.value)}
            placeholder="7"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Sqrt Decomposition'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'sqrtdecomp',
            input: arrayInput,
            left: leftInput,
            right: rightInput,
            index: updateIndexInput,
            value: updateValueInput,
          })}
        />
        <TraceExportButton
          moduleKey='sqrtdecomp'
          algorithm='Sqrt Decomposition'
          getParams={() => ({
            module: 'sqrtdecomp',
            input: arrayInput,
            left: leftInput,
            right: rightInput,
            index: updateIndexInput,
            value: updateValueInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="sqrtdecomp"
        currentInput={arrayInput}
        onLoad={setArrayInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('segmenttree', 'sqrtdecomp')} />

      {!hasSteps && (
        <p className="empty-note">
          No query yet — enter values, a range and an update, then click Run Sqrt Decomposition.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Array in blocks + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {arr.length === 0 ? (
                <p className="empty-note">Array is empty.</p>
              ) : (
                <>
                  <div className="aux-panel">
                    <p className="aux-title">
                      Array — {numBlocks} blocks of size {blockSize}:
                    </p>
                    {Array.from({ length: numBlocks }, (_, b) => (
                      <div key={b}>
                        <div className="aux-boxes">
                          {arr.map((value, i) =>
                            blockOf(i) === b ? (
                              <div className={cellClass(i)} key={i}>
                                <span className="aux-index">a[{i}]</span>
                                <span className="aux-value">{value}</span>
                              </div>
                            ) : null,
                          )}
                        </div>
                        <p className="aux-title">
                          Block {b} sum: {blockSums[b]}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="kmp-phase">
                    Block sums: {blockSums.join(', ')}
                  </p>
                </>
              )}
              {step.line === 1 && (
                <p className="kmp-phase">
                  Built {numBlocks} blocks of size {blockSize} — sums {blockSums.join(', ')}.
                </p>
              )}
              {step.line === 2 && (
                <p className="kmp-phase">
                  Partial sum: {data.length > 0 ? data[0] : '—'}
                  {runParts.length > 0 && (
                    <> — {runParts.map(partText).join(' + ')}</>
                  )}
                </p>
              )}
              {step.line === 3 && updateInfo && (
                <p className="kmp-phase">
                  a[{updateInfo.index}]: {updateInfo.oldVal} → {updateInfo.newVal} —
                  block {updateInfo.block} sum is now {updateInfo.newBlockSum}.
                </p>
              )}
              {isFinal && finalParts && solved && (
                <p className="kmp-phase">
                  Query [{solved.left}, {solved.right}] = {finalParts.pre} before the update, {finalParts.post} after.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Sqrt Decomposition"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='sqrtdecomp' subKey='sqrtdecomp' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
