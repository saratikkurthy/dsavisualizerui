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

// Sparse Table visualizer (Phase 26 — "Range Queries v2").
// st[k][i] = the minimum over [i, i + 2^k): st[0] is the array,
// and st[k][i] = min(st[k−1][i], st[k−1][i + 2^(k−1)]). A query
// [l, r] takes k = ⌊log2(len)⌋ and answers min(st[k][l],
// st[k][r − 2^k + 1]) — two overlapping intervals that cover the
// range exactly, so the answer is O(1) after O(n log n) build.
//
// One trace per run: one build step per level k = 0..3 (line 1) +
// two query steps per query (line 2, one per interval) + final
// (line 0). A build step's `data` = st[k]; a query step's
// `highlight` = the interval's indices and `data` = [the interval
// min]; the final step's `data` = the query answers. The table is
// reconstructed here from the build steps' `data` — never from
// message text — and the intervals are recomputed from the query
// range and k.
//
// The demo: [3, 1, 4, 1, 5, 9, 2, 6] — st[0] = the array,
// st[1] = [1, 1, 1, 1, 5, 2, 2], st[2] = [1, 1, 1, 1, 2],
// st[3] = [1]. Query [2, 6] (k = 2) uses [2, 5] and [3, 6] → 1.
// Query [0, 7] (k = 3) uses [0, 7] twice — the edge case where
// the two intervals coincide.

const PSEUDOCODE = [
  'build: st[0] = the array; st[k][i] = min(st[k−1][i], st[k−1][i + 2^(k−1)])',
  'query(l, r): k = ⌊log2(len)⌋; min(st[k][l], st[k][r − 2^k + 1])',
];

const DEFAULT_ARRAY = '3,1,4,1,5,9,2,6';
const DEFAULT_QUERIES = '2-6,0-7';
const MAX_VALUES = 12;
const MAX_ABS_VALUE = 999;
const MAX_QUERIES = 4;

function parseNumbers(text) {
  return (text || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
}

// "2-6,0-7" -> [[2,6],[0,7]]. Malformed entries are dropped
// by the caller (an empty result is an error, not a silent
// default).
function parseQueries(text) {
  const pairs = [];
  (text || '').split(',').forEach((entry) => {
    const m = entry.trim().match(/^(\d+)\s*-\s*(\d+)$/);
    if (!m) return;
    pairs.push([Number(m[1]), Number(m[2])]);
  });
  return pairs;
}

export default function SparseTableVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=<array>&queries=2-6,0-7
  // &autorun=1. A lecture "Try it live" input takes precedence
  // over a share link's input (the DP precedent).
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
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;

  // The array at this step, from `nodes` (never from the message).
  const arr =
    step && Array.isArray(step.nodes)
      ? step.nodes.map((n) => n.value)
      : [];

  // The table so far: the build steps' `data`, one level per k.
  const levels = [];
  for (let j = 0; j <= stepIndex; j += 1) {
    const s = steps[j];
    if (s && s.line === 1 && Array.isArray(s.data)) {
      levels.push(s.data);
    }
  }

  const queries = solvedQueries || [];
  // Which query + interval this step is (two line-2 steps per
  // query, in input order).
  const queryPos = (() => {
    if (!step || step.line !== 2) return null;
    let seen = 0;
    for (let j = 0; j < stepIndex; j += 1) {
      if (steps[j] && steps[j].line === 2) seen += 1;
    }
    return { q: Math.floor(seen / 2), interval: seen % 2 };
  })();
  // The intervals for a query, recomputed from its range and k.
  const intervalsFor = ([l, r]) => {
    const len = r - l + 1;
    const k = Math.floor(Math.log2(len));
    const size = 1 << k;
    return {
      k,
      first: [l, l + size - 1],
      second: [r - size + 1, r],
    };
  };
  // The answer of a query = the min of its two interval mins,
  // from the trace's line-2 steps (only the intervals seen so far
  // count — an unanswered query has no answer yet).
  const answerFor = (q) => {
    const mins = [];
    let seen = 0;
    for (let j = 0; j <= stepIndex; j += 1) {
      const s = steps[j];
      if (!s || s.line !== 2) continue;
      if (Math.floor(seen / 2) === q && Array.isArray(s.data) && s.data.length > 0) {
        mins.push(s.data[0]);
      }
      seen += 1;
    }
    return mins.length === 2 ? Math.min(...mins) : null;
  };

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
      setError(`At most ${MAX_VALUES} values — the table must stay drawable.`);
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
      setError('Enter at least one query, e.g. "2-6,0-7".');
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
      const res = await postTrace('/api/range/sparsetable', {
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
    let cls = 'aux-box st-cell';
    if (highlighted.includes(i)) cls += ' dist-current';
    return cls;
  }

  return (
    <section className="visualizer">
      <h2>Sparse Table <FavoriteButton moduleKey='sparsetable' /></h2>
      <p className="note">
        Precompute the minimum of every power-of-two interval, then
        answer any range minimum with two overlapping intervals in
        O(1). The demo builds st[0]..st[3] over [3, 1, 4, 1, 5, 9,
        2, 6], queries [2, 6] (intervals [2, 5] and [3, 6] → 1) and
        [0, 7] (both intervals [0, 7] — the coinciding edge case).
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
          Queries (l-r, comma-separated, max {MAX_QUERIES}):
          <input
            type="text"
            value={queriesInput}
            onChange={(e) => setQueriesInput(e.target.value)}
            placeholder="e.g. 2-6,0-7"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Build Sparse Table'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'sparsetable',
            input: arrayInput,
            queries: queriesInput,
          })}
        />
        <TraceExportButton
          moduleKey='sparsetable'
          algorithm='Sparse Table'
          getParams={() => ({
            module: 'sparsetable',
            input: arrayInput,
            queries: queriesInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="sparsetable"
        currentInput={arrayInput}
        onLoad={setArrayInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('segmenttree', 'sparsetable')} />

      {!hasSteps && (
        <p className="empty-note">
          No table yet — enter values and queries, then click Build Sparse Table.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Array + table + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {arr.length === 0 ? (
                <p className="empty-note">Array is empty.</p>
              ) : (
                <div className="aux-panel">
                  <p className="aux-title">Array:</p>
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
              {levels.length > 0 && (
                <div className="aux-panel">
                  <p className="aux-title">Sparse table (min over [i, i + 2^k)):</p>
                  {levels.map((level, k) => (
                    <div className="st-row" key={k}>
                      <span className="st-label">st[{k}]:</span>
                      <div className="aux-boxes">
                        {level.map((value, i) => (
                          <div className="aux-box st-level-cell" key={i}>
                            <span className="aux-index">{i}</span>
                            <span className="aux-value">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {step.line === 1 && levels.length > 0 && (
                <p className="kmp-phase">
                  Level k={levels.length - 1} built: st[{levels.length - 1}] = {levels[levels.length - 1].join(', ')}.
                </p>
              )}
              {step.line === 2 && queryPos && queries[queryPos.q] && (() => {
                const [l, r] = queries[queryPos.q];
                const { k, first, second } = intervalsFor([l, r]);
                const interval = queryPos.interval === 0 ? first : second;
                const ans = answerFor(queryPos.q);
                const coincide =
                  first[0] === second[0] && first[1] === second[1];
                return (
                  <>
                    <p className="kmp-phase">
                      Query [{l}, {r}] (k={k}): interval {queryPos.interval + 1} of 2 — [{interval[0]}, {interval[1]}], min {data.length > 0 ? data[0] : '—'}
                      {ans !== null && queryPos.interval === 1 && (
                        <> → answer {ans}</>
                      )}
                    </p>
                    {coincide && (
                      <p className="kmp-phase">
                        The intervals coincide — the overlap is total (fine for min, wrong for sum).
                      </p>
                    )}
                  </>
                );
              })()}
              {isFinal && queries.length > 0 && (
                <p className="kmp-phase">
                  {queries.map(([l, r], q) => {
                    const a = data.length > q ? data[q] : answerFor(q);
                    return `RMQ [${l}, ${r}] = ${a}`;
                  }).join(' · ')}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Sparse Table"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='sparsetable' subKey='sparsetable' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
