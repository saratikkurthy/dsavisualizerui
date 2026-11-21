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

// Mo's Algorithm visualizer (Phase 26 — "Range Queries v2").
// Many offline range queries are answered by sorting them and
// sliding ONE window across the array: each query is reached by
// adding or removing elements at either end, and a frequency map
// over the window gives the distinct count in O(1) per move.
//
// One trace per run: sort (line 1) + one move step per add/remove
// (line 2) + final (line 0). The sort step's `data` = the sorted
// query order (indices into the input order). A move step's
// `highlight` = [the index moved], `data` = [distinct count so
// far], `sorted` = [current window l, r]. The final step's `data`
// = [total moves] and `sorted` = the answers in input order.
// The frequency map is derived here from the array + the window
// bounds — never from message text — and the move (add/remove,
// left/right) is derived from the window's change since the
// previous move step.
//
// The demo: [1, 2, 1, 3, 2, 1, 4, 2] with queries in input order
// (4,7), (0,3), (1,6), (2,5); block size 3, odd-even sort gives
// order [1, 3, 2, 0] — (0,3), (2,5), (1,6), (4,7) — in 14 moves,
// answers in input order [3, 3, 4, 3].

const PSEUDOCODE = [
  'sort queries by block of l (odd blocks: r descending)',
  'slide the window: add/remove at either end; keep a frequency map',
];

const DEFAULT_ARRAY = '1,2,1,3,2,1,4,2';
const DEFAULT_QUERIES = '4-7,0-3,1-6,2-5';
const MAX_VALUES = 12;
const MAX_ABS_VALUE = 999;
const MAX_QUERIES = 6;

function parseNumbers(text) {
  return (text || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
}

// "4-7,0-3,1-6,2-5" -> [[4,7],[0,3],[1,6],[2,5]].
// Malformed entries are dropped by the caller (an empty result
// is an error, not a silent default).
function parseQueries(text) {
  const pairs = [];
  (text || '').split(',').forEach((entry) => {
    const m = entry.trim().match(/^(\d+)\s*-\s*(\d+)$/);
    if (!m) return;
    pairs.push([Number(m[1]), Number(m[2])]);
  });
  return pairs;
}

export default function MosVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=<array>&queries=4-7,0-3,
  // 1-6,2-5&autorun=1. A lecture "Try it live" input takes
  // precedence over a share link's input (the DP precedent).
  const shareParams = parseShareParams();
  const [arrayInput, setArrayInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_ARRAY,
  );
  const [queriesInput, setQueriesInput] = useState(
    shareParams.queries ?? DEFAULT_QUERIES,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The queries the displayed trace was run with — kept separate
  // from the inputs so editing an input after solving cannot
  // mislabel the trace.
  const [solvedQueries, setSolvedQueries] = useState(null);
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
  const sorted = step && Array.isArray(step.sorted) ? step.sorted : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;

  // The array at this step, from `nodes` (never from the message).
  const arr =
    step && Array.isArray(step.nodes)
      ? step.nodes.map((n) => n.value)
      : [];

  // The current window [l, r] — only move steps have one.
  const window =
    step && step.line === 2 && sorted.length >= 2
      ? [sorted[0], sorted[1]]
      : null;
  // The window before this move: the previous move step's window,
  // or the empty window [0, -1] for the first move.
  const prevWindow = (() => {
    if (!window) return null;
    for (let j = stepIndex - 1; j >= 0; j -= 1) {
      const s = steps[j];
      if (s && s.line === 2 && Array.isArray(s.sorted) && s.sorted.length >= 2) {
        return [s.sorted[0], s.sorted[1]];
      }
    }
    return [0, -1];
  })();
  // The move this step makes, from the window's change since the
  // previous move step (never from message text).
  const moveDesc = (() => {
    if (!window || !prevWindow) return null;
    const [pl, pr] = prevWindow;
    const [l, r] = window;
    if (l < pl) return `Add a[${l}] = ${arr[l]} at the left`;
    if (l > pl) return `Remove a[${pl}] = ${arr[pl]} from the left`;
    if (r > pr) return `Add a[${r}] = ${arr[r]} at the right`;
    if (r < pr) return `Remove a[${pr}] = ${arr[pr]} from the right`;
    return null;
  })();

  // The frequency map over the current window, derived from the
  // array + the window bounds.
  const freq = {};
  if (window) {
    for (let i = window[0]; i <= window[1]; i += 1) {
      const v = arr[i];
      freq[v] = (freq[v] || 0) + 1;
    }
  }
  const freqText = Object.keys(freq)
    .map(Number)
    .sort((a, b) => a - b)
    .map((v) => `${v}×${freq[v]}`)
    .join(' · ');
  const distinct = data.length > 0 ? data[0] : null;

  // The sorted query order, from the sort step's `data`.
  const sortStep = steps.find((s) => s.line === 1);
  const sortOrder =
    sortStep && Array.isArray(sortStep.data) ? sortStep.data : [];
  const queries = solvedQueries || [];

  // Which queries are answered by this step, in sorted order:
  // replay the move steps up to here; a query is answered the
  // moment the window reaches its bounds.
  const answered = {};
  let answeredCount = 0;
  if (queries.length > 0 && sortOrder.length > 0) {
    let ptr = 0;
    for (let j = 0; j <= stepIndex; j += 1) {
      const s = steps[j];
      if (!s || s.line !== 2 || !Array.isArray(s.sorted) || s.sorted.length < 2) continue;
      if (ptr >= sortOrder.length) break;
      const target = queries[sortOrder[ptr]];
      if (target && s.sorted[0] === target[0] && s.sorted[1] === target[1]) {
        answered[sortOrder[ptr]] = Array.isArray(s.data) && s.data.length > 0 ? s.data[0] : null;
        ptr += 1;
      }
    }
    answeredCount = ptr;
  }
  const currentTarget =
    answeredCount < sortOrder.length ? sortOrder[answeredCount] : null;

  // The final answers in input order, from the final step's `sorted`.
  const finalAnswers = isFinal && sorted.length > 0 ? sorted : null;
  const totalMoves = isFinal && data.length > 0 ? data[0] : null;

  function readArray() {
    const values = parseNumbers(arrayInput);
    if (values.length === 0) {
      setError('Enter at least one value, e.g. "1,2,1,3,2,1,4,2".');
      return null;
    }
    if (values.some((v) => !Number.isFinite(v))) {
      setError('Values must be numbers.');
      return null;
    }
    if (values.length > MAX_VALUES) {
      setError(`At most ${MAX_VALUES} values — the window must stay drawable.`);
      return null;
    }
    if (values.some((v) => Math.abs(v) > MAX_ABS_VALUE)) {
      setError(`Values must be between -${MAX_ABS_VALUE} and ${MAX_ABS_VALUE}.`);
      return null;
    }
    return values;
  }

  function readQueries(values) {
    const pairs = parseQueries(queriesInput);
    if (pairs.length === 0) {
      setError('Enter at least one query, e.g. "4-7,0-3,1-6,2-5".');
      return null;
    }
    if (pairs.length > MAX_QUERIES) {
      setError(`At most ${MAX_QUERIES} queries.`);
      return null;
    }
    for (const [l, r] of pairs) {
      if (l < 0 || r < 0 || l >= values.length || r >= values.length) {
        setError(
          `Each query must stay inside 0..${values.length - 1} for ${values.length} values.`,
        );
        return null;
      }
      if (l > r) {
        setError('In each query the left bound must not exceed the right bound.');
        return null;
      }
    }
    return pairs;
  }

  async function runSolve() {
    const values = readArray();
    if (!values) return;
    const pairs = readQueries(values);
    if (!pairs) return;
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/range/mos', {
        word: values.join(','),
        values: pairs.flat(),
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these queries.');
      }
      setSteps(list);
      setSolvedQueries(pairs);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedQueries(null);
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
    let cls = 'aux-box mos-cell';
    if (highlighted.includes(i)) cls += ' dist-current';
    else if (window && i >= window[0] && i <= window[1]) cls += ' dist-settled';
    return cls;
  }

  return (
    <section className="visualizer">
      <h2>Mo&apos;s Algorithm <FavoriteButton moduleKey='mos' /></h2>
      <p className="note">
        Answer many offline range queries with one sliding window:
        sort the queries so the window moves as little as possible,
        then add or remove one element at either end per move while
        a frequency map tracks the distinct count. The demo sorts
        (4,7), (0,3), (1,6), (2,5) into (0,3), (2,5), (1,6), (4,7)
        and answers them in 14 moves.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Values (comma-separated, max {MAX_VALUES}, |value| &le; {MAX_ABS_VALUE}):
          <input
            type="text"
            value={arrayInput}
            onChange={(e) => setArrayInput(e.target.value)}
            placeholder="e.g. 1,2,1,3,2,1,4,2"
          />
        </label>
        <label>
          Queries (l-r, comma-separated, max {MAX_QUERIES}):
          <input
            type="text"
            value={queriesInput}
            onChange={(e) => setQueriesInput(e.target.value)}
            placeholder="e.g. 4-7,0-3,1-6,2-5"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : "Run Mo's Algorithm"}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'mos',
            input: arrayInput,
            queries: queriesInput,
          })}
        />
        <TraceExportButton
          moduleKey='mos'
          algorithm="Mo's Algorithm"
          getParams={() => ({
            module: 'mos',
            input: arrayInput,
            queries: queriesInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="mos"
        currentInput={arrayInput}
        onLoad={setArrayInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('segmenttree', 'mos')} />

      {!hasSteps && (
        <p className="empty-note">
          No queries yet — enter values and queries, then click Run Mo&apos;s Algorithm.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Window + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {arr.length === 0 ? (
                <p className="empty-note">Array is empty.</p>
              ) : (
                <div className="aux-panel">
                  <p className="aux-title">
                    Array — window {window ? `[${window[0]}, ${window[1]}]` : '(not open yet)'}:
                  </p>
                  <div className="aux-boxes">
                    {arr.map((value, i) => (
                      <div className={cellClass(i)} key={i}>
                        <span className="aux-index">a[{i}]</span>
                        <span className="aux-value">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {step.line === 1 && sortOrder.length > 0 && queries.length > 0 && (
                <p className="kmp-phase">
                  Sorted order: {sortOrder.map((qi) => `(${queries[qi][0]}, ${queries[qi][1]})`).join(', ')}
                </p>
              )}
              {step.line === 2 && window && (
                <>
                  <p className="kmp-phase">
                    {moveDesc} — window [{window[0]}, {window[1]}], distinct {distinct}.
                  </p>
                  <p className="kmp-phase">
                    Frequency map: {freqText}
                  </p>
                </>
              )}
              {queries.length > 0 && sortOrder.length > 0 && (
                <p className="kmp-phase">
                  Queries (sorted order):{' '}
                  {sortOrder.map((qi) => {
                    const [l, r] = queries[qi];
                    if (answered[qi] !== undefined) {
                      return `(${l}, ${r}) = ${answered[qi]}`;
                    }
                    if (qi === currentTarget) {
                      return `(${l}, ${r}) (in progress)`;
                    }
                    return `(${l}, ${r})`;
                  }).join(' · ')}
                </p>
              )}
              {isFinal && totalMoves !== null && finalAnswers && queries.length > 0 && (
                <p className="kmp-phase">
                  {totalMoves} moves · answers in input order:{' '}
                  {queries.map(([l, r], qi) => `(${l}, ${r}) = ${finalAnswers[qi]}`).join(', ')}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Mo's Algorithm"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='mos' subKey='mos' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
