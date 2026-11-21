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

// Sqrt Decomposition v2 visualizer (Phase 27 — "Range Queries
// v2" continued): range ADD with lazy tags per block, and range
// MINIMUM queries. A partial block is updated element by element
// and its block min recomputed; a fully covered block only gets
// lazy[b] += x and its block min += x. A range-min query takes
// the min of the partial elements (plus their block's lazy tag)
// and the fully covered blocks' block mins.
//
// Step contract (design §A): 1 build step (line 1) + 3 update
// sub-steps (line 2: block 0 partial, block 1 fully covered,
// block 2 partial) + 1 query step per query (line 3) + final
// (line 0) = 7 steps. `step.nodes` = the array (id = index,
// value = TRUE element value = stored + lazy[block] — the user
// sees true values). `step.data` = the block mins after that
// step; `step.sorted` = the lazy tags. `step.highlight` =
// element indices touched this step, plus block highlights =
// block id + 100 (100/101/102, the Phase 26 convention — a
// fully covered block is highlighted as its block id + 100, a
// partial block by its element indices). Query steps: data =
// [answer]. All numbers on screen come from `data` /
// `highlight` / `nodes` / `sorted` — never from message text.
// The block size is ceil(sqrt(n)), computed here from the array.
//
// The demo: [3, 1, 4, 1, 5, 9, 2, 6] (block size 3, block mins
// [1, 1, 2]). Add +2 to [1, 7]: block 0 partial, block 1 fully
// covered (lazy[1] = 2), block 2 partial. Block mins after:
// [3, 3, 4]; lazy [0, 2, 0]. Stored array [3, 3, 6, 1, 5, 9,
// 4, 8]; true array [3, 3, 6, 3, 7, 11, 4, 8]. Queries:
// min [0, 7] = 3, min [4, 7] = 4.

const PSEUDOCODE = [
  'build: split into blocks of ⌈√n⌉; blockMin[b] = min of block b; lazy[b] = 0',
  'rangeAdd(l, r, x): partial blocks element by element; whole blocks get lazy[b] += x, blockMin[b] += x',
  'rangeMin(l, r): min of partial elements + lazy, and whole-block blockMin',
];

const DEFAULT_ARRAY = '3,1,4,1,5,9,2,6';
const DEFAULT_UPDATE = '1,7';
const DEFAULT_ADD = '2';
const DEFAULT_Q1 = '0,7';
const DEFAULT_Q2 = '4,7';
const MAX_VALUES = 12;
const MAX_ABS_VALUE = 999;

function parseNumbers(text) {
  return (text || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
}

// "1,7" -> [1, 7]; null when malformed.
function parseRangePair(text) {
  const parts = (text || '').split(',');
  if (parts.length !== 2) return null;
  const l = Number(parts[0].trim());
  const r = Number(parts[1].trim());
  if (!Number.isInteger(l) || !Number.isInteger(r)) return null;
  return [l, r];
}

export default function SqrtDecomp2Visualizer({ initialInput }) {
  // Share link params: ?input=<array>&values=1,7,0,7,4,7&index=2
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
  const sorted = step && Array.isArray(step.sorted) ? step.sorted : [];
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
  // Block mins from `data`; lazy tags from `sorted` (0 renders
  // as nothing). Both are per-step, so they follow the playback.
  const blockMins = data;
  const lazyTags = sorted;

  // Element indices highlighted this step (< 100) and whole
  // blocks highlighted this step (>= 100, block id + 100).
  const currentElements = new Set(highlighted.filter((h) => h < 100));
  const currentBlocks = new Set(
    highlighted.filter((h) => h >= 100).map((h) => h - 100),
  );
  const currentIndices = new Set(currentElements);
  currentBlocks.forEach((b) => {
    for (let i = b * blockSize; i < Math.min(n, (b + 1) * blockSize); i += 1) {
      currentIndices.add(i);
    }
  });

  // Which query a line-3 step is: the first line-3 step is query
  // 1, the second is query 2 (the trace runs them in order).
  const queryOrdinal = (() => {
    if (!step || step.line !== 3) return 0;
    return steps.slice(0, stepIndex).filter((s) => s.line === 3).length + 1;
  })();
  const queryRange = solved
    ? queryOrdinal === 1
      ? [solved.q1L, solved.q1R]
      : [solved.q2L, solved.q2R]
    : null;

  // The two query answers on the final step: data = [q1, q2]
  // when it holds exactly two numbers, else the last line-3
  // answers from the history. (The final step's data is the
  // block mins, not the answers, so a length check alone would
  // misread the mins as answers.)
  const finalAnswers = (() => {
    if (!isFinal) return null;
    if (data.length === 2) return { q1: data[0], q2: data[1] };
    const answers = steps
      .filter((s) => s.line === 3 && Array.isArray(s.data) && s.data.length > 0)
      .map((s) => s.data[0]);
    return { q1: answers[0] ?? null, q2: answers[1] ?? null };
  })();

  // Update-step panel info: which block(s) this sub-step touches
  // and whether it is a full-block or partial-block sub-step.
  // A block id in the highlight does NOT by itself mean the block
  // was fully covered — partial steps highlight their block too.
  // A block is fully covered only when this step CHANGED its lazy
  // tag (the backend tags only strictly-interior blocks, so a
  // partial step leaves the tag alone even when it touches every
  // element of the last block).
  const updateInfo = (() => {
    if (!step || step.line !== 2) return null;
    const fullBlocks = [...currentBlocks];
    const elemBlocks = [...new Set([...currentElements].map(blockOf))];
    const prevTags = stepIndex > 0 && Array.isArray(steps[stepIndex - 1]?.sorted)
      ? steps[stepIndex - 1].sorted
      : [];
    if (fullBlocks.length > 0) {
      const b = fullBlocks[0];
      if ((lazyTags[b] ?? 0) !== (prevTags[b] ?? 0)) {
        return {
          kind: 'full',
          block: b,
          tag: lazyTags[b] ?? null,
          min: blockMins[b] ?? null,
        };
      }
    }
    if (elemBlocks.length > 0) {
      const b = elemBlocks[0];
      const elems = [...currentElements].sort((x, y) => x - y);
      return {
        kind: 'partial',
        block: b,
        elems,
        min: blockMins[b] ?? null,
      };
    }
    return null;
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

  async function runSolve() {
    const values = readArray();
    if (!values) return;
    const upd = parseRangePair(updateInput);
    const q1 = parseRangePair(q1Input);
    const q2 = parseRangePair(q2Input);
    if (!upd || !q1 || !q2) {
      setError('Each range must look like "1,7" (left,right).');
      return;
    }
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
      const res = await postTrace('/api/range/sqrtdecomp2', {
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

  function cellClass(i) {
    let cls = 'aux-box sqrt2-cell';
    if (currentIndices.has(i)) cls += ' dist-current';
    return cls;
  }

  return (
    <section className="visualizer">
      <h2>Sqrt Decomposition v2 <FavoriteButton moduleKey='sqrtdecomp2' /></h2>
      <p className="note">
        Range add with lazy tags per block, and range minimum
        queries. A partial block is updated element by element; a
        fully covered block only gets lazy[b] += x and its block
        min += x. The demo adds +2 to [1, 7] on [3, 1, 4, 1, 5, 9,
        2, 6] (block 1 is fully covered, lazy[1] = 2), then queries
        min [0, 7] (3) and min [4, 7] (4).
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
          Update range (l,r):
          <input
            type="text"
            className="target-input"
            value={updateInput}
            onChange={(e) => setUpdateInput(e.target.value)}
            placeholder="1,7"
          />
        </label>
        <label>
          Add amount:
          <input
            type="text"
            className="target-input"
            value={addInput}
            onChange={(e) => setAddInput(e.target.value)}
            placeholder="2"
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
            placeholder="4,7"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Sqrt Decomposition v2'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'sqrtdecomp2',
            input: arrayInput,
            values: `${updateInput},${q1Input},${q2Input}`,
            index: addInput,
          })}
        />
        <TraceExportButton
          moduleKey='sqrtdecomp2'
          algorithm='Sqrt Decomposition v2'
          getParams={() => ({
            module: 'sqrtdecomp2',
            input: arrayInput,
            values: `${updateInput},${q1Input},${q2Input}`,
            index: addInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="sqrtdecomp2"
        currentInput={arrayInput}
        onLoad={setArrayInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('segmenttree', 'sqrtdecomp2')} />

      {!hasSteps && (
        <p className="empty-note">
          No query yet — enter values, an update and two queries, then click Run Sqrt Decomposition v2.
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
                      Array — {numBlocks} blocks of size {blockSize} (values shown are the true values, stored + lazy):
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
                          Block {b} min: {blockMins[b] ?? '—'}
                          {lazyTags[b] !== undefined && lazyTags[b] !== 0
                            ? ` — lazy ${lazyTags[b] > 0 ? `+${lazyTags[b]}` : lazyTags[b]}`
                            : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="kmp-phase">
                    Block mins: {blockMins.join(', ')}
                    {lazyTags.length > 0 ? ` — lazy tags: [${lazyTags.join(', ')}]` : ''}
                  </p>
                </>
              )}
              {step.line === 1 && (
                <p className="kmp-phase">
                  Built {numBlocks} blocks of size {blockSize} — block mins {blockMins.join(', ')}.
                </p>
              )}
              {updateInfo && updateInfo.kind === 'partial' && solved && (
                <p className="kmp-phase">
                  Block {updateInfo.block} (partial): {updateInfo.elems.map((i) => `a[${i}]`).join(', ')} += {solved.add} — block min is now {updateInfo.min}.
                </p>
              )}
              {updateInfo && updateInfo.kind === 'full' && solved && (
                <p className="kmp-phase">
                  Block {updateInfo.block} (fully covered): lazy[{updateInfo.block}] = {updateInfo.tag} — block min is now {updateInfo.min}.
                </p>
              )}
              {step.line === 3 && queryRange && data.length > 0 && (
                <p className="kmp-phase">
                  Query min [{queryRange[0]}, {queryRange[1]}] = {data[0]}.
                </p>
              )}
              {isFinal && finalAnswers && solved && (
                <p className="kmp-phase">
                  Min [{solved.q1L}, {solved.q1R}] = {finalAnswers.q1}, min [{solved.q2L}, {solved.q2R}] = {finalAnswers.q2}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Sqrt Decomposition v2"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='sqrtdecomp2' subKey='sqrtdecomp2' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
