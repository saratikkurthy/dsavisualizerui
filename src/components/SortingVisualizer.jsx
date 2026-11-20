import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import useCelebration from '../hooks/useCelebration.js';
import PlayerControls from './PlayerControls.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';
import CodePanel from './CodePanel.jsx';
import ComplexityCard from './ComplexityCard.jsx';
import { getComplexity } from '../data/complexityData.js';
import CopyTraceButton from './CopyTraceButton.jsx';
import AuxPanel from './AuxPanel.jsx';
import Confetti from './Confetti.jsx';
import ShareButton from './ShareButton.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import TraceExportButton from './TraceExportButton.jsx';
import SavedInputsBar from './SavedInputsBar.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Sorting visualizer — Visualgo layout: algorithm chips on top,
// canvas (bars) + pseudocode side by side, status line, then the
// media controls at the bottom. The backend computes the step trace;
// this component only plays it back.
//
// Compare mode (Phase 12): a toggle adds a second algorithm
// selector; the canvas area shows TWO canvases side by side (one
// per algorithm), each with its own playback controls
// (independent — not synchronised), and a summary line per
// algorithm (steps, comparisons, swaps). Both algorithms run on
// the SAME input. The bar drawing lives once in SortCanvas below
// — normal mode renders it once, Compare mode twice.

// Pseudocode shown in the panel. The backend's step.line (1-based)
// highlights one line; line 0 or out of range highlights nothing.
// Compare steps use line 2, swap/write steps line 3 (backend
// convention), so the pseudocode is written to match that mapping.
const PSEUDOCODE = {
  bubble: [
    'for i = 0 to n - 2',
    '  for j = 0 to n - 2 - i',
    '    if a[j] > a[j + 1]',
    '      swap a[j] and a[j + 1]',
    '    // largest element bubbles to the end',
    '  // repeat until no swaps',
  ],
  selection: [
    'for i = 0 to n - 2',
    '  min = i',
    '  for j = i + 1 to n - 1',
    '    if a[j] < a[min], min = j',
    '  swap a[i] and a[min]',
    '  // a[i] is now in its final place',
  ],
  insertion: [
    'for i = 1 to n - 1',
    '  key = a[i]; j = i - 1',
    '  while j >= 0 and a[j] > key',
    '    a[j + 1] = a[j]; j--',
    '  a[j + 1] = key',
    '  // a[0..i] is now sorted',
  ],
  merge: [
    'mergeSort(a, lo, hi)',
    '  if lo < hi: mid = (lo + hi) / 2',
    '  mergeSort(a, lo, mid)',
    '  mergeSort(a, mid + 1, hi)',
    '  compare the two halves',
    '  write the smaller value back',
    '  // both halves merged, in order',
  ],
  quick: [
    'quickSort(a, lo, hi)',
    '  if lo < hi: pivot = a[hi]',
    '  i = lo - 1',
    '  for j = lo to hi - 1',
    '    if a[j] <= pivot: i++; swap a[i], a[j]',
    '  swap a[i + 1] and a[hi]',
    '  // pivot is in its final place',
  ],
  // Counting: the backend emits line 2 for count steps and line 3
  // for cumulative + placement steps, so line 2 is the counting
  // line and line 3 covers cumulative counts + placement.
  counting: [
    'count = [0] * (max + 1)',
    '  count[value]++ for each element',
    '  build cumulative counts, then place from the end (stable)',
    '  // the output is now sorted',
  ],
  // Radix: the backend emits line 2 for bucket steps and line 3
  // for collect steps.
  radix: [
    'for each digit place (ones, tens, ...)',
    '  put each number in the bucket of its digit',
    '  collect buckets 0-9 back into the array',
    '  // repeat for the next digit place',
  ],
  // Heap Sort (max-heap): the backend emits line 2 for compare
  // steps (compare with the larger child) and line 3 for swap
  // steps (swap down, move the max to the end).
  heapsort: [
    'build a max-heap',
    '  compare with the larger child',
    '  swap down, then move the max to the end',
    '  // repeat until the array is sorted',
  ],
  // Shell Sort: the backend emits line 2 for compare steps and
  // line 3 for swap/shift steps, so line 2 is the compare line and
  // line 3 the swap line. (The design doc's draft pseudocode put
  // "gapped insertion sort" on line 2, which would highlight the
  // wrong line during a compare — the lines below are aligned to
  // the backend instead.)
  shell: [
    'for gap = n/2, n/4, ..., 1',
    '  compare a[j] and a[j - gap]',
    '  swap if out of order',
    '  // repeat until gap is 1',
  ],
  // Bucket Sort: the backend emits line 2 for "put value in
  // bucket" steps and line 3 for "sort this bucket" steps, so
  // line 2 is the placement line and line 3 the bucket-sort
  // line. The buckets panel comes from Step.buckets via
  // AuxPanel (same panel as radix).
  bucket: [
    'for each value: put it in the bucket of its tens digit',
    '  put value in bucket value / 10',
    '  sort each bucket (insertion sort), then collect in order',
    '  // the array is now sorted',
  ],
  // QuickSelect: the backend emits line 2 for partition steps
  // and line 3 for the finding step (the pivot lands on the
  // target index), so line 2 is the partition line and line 3
  // the found line. The final step also sets sorted =
  // [targetIndex], so the found element renders green.
  quickselect: [
    'quickSelect(a, lo, hi, k) — k is 1-based',
    '  partition [lo..hi] with the last element as pivot',
    '  if the pivot lands on index k - 1: found',
    '  else recurse into the side holding k',
    '  // same partitions as QuickSort, one side only',
  ],
};

const ALGORITHMS = [
  { key: 'bubble', chip: 'BUB', label: 'Bubble Sort' },
  { key: 'selection', chip: 'SEL', label: 'Selection Sort' },
  { key: 'insertion', chip: 'INS', label: 'Insertion Sort' },
  { key: 'merge', chip: 'MER', label: 'Merge Sort' },
  { key: 'quick', chip: 'QUI', label: 'Quick Sort' },
  { key: 'counting', chip: 'CNT', label: 'Counting Sort' },
  { key: 'radix', chip: 'RDX', label: 'Radix Sort' },
  { key: 'heapsort', chip: 'HPS', label: 'Heap Sort' },
  { key: 'shell', chip: 'SHL', label: 'Shell Sort' },
  { key: 'bucket', chip: 'BKT', label: 'Bucket Sort' },
  { key: 'quickselect', chip: 'QSL', label: 'QuickSelect' },
];

// Compare mode does not include QuickSelect (it is not a sort):
// the second run only ever picks from this list.
const COMPARE_ALGORITHMS = ALGORITHMS.filter(
  (a) => a.key !== 'quickselect',
);

const DEFAULT_INPUT = '5,2,8,1,6,3';
// Canonical examples for the two non-comparison sorts — used when
// the user switches to that algorithm (and as the Try-it input).
const ALGO_DEFAULT_INPUT = {
  counting: '4,2,2,8,3,3,1',
  radix: '170,45,75,90,802,24,2,66',
  heapsort: '4,10,3,5,1',
  shell: '5,2,8,1,6,3',
  bucket: '29,25,3,49,9,37,21,43',
  quickselect: '7,10,4,3,20,15',
};
// Frontend mirror of the backend validation rules (Phase 4 design):
// counting needs non-negative values with max <= 100; radix needs
// non-negative values with max <= 999999; bucket needs non-negative
// values with max <= 99 and at most 10 values; QuickSelect needs
// 2..10 values with |value| <= 999 (negatives allowed) and k 1..n
// (k is checked separately in handleVisualize).
const ALGO_LIMITS = {
  counting: { max: 100, message: 'Counting sort needs non-negative values with max <= 100.' },
  radix: { max: 999999, message: 'Radix sort needs non-negative values with max <= 999999.' },
  bucket: { max: 99, maxCount: 10, message: 'Bucket sort needs non-negative values with max <= 99 and at most 10 values.' },
  quickselect: { max: 999, maxCount: 10, allowNegative: true, message: 'QuickSelect needs 2–10 values with |value| <= 999.' },
};
const MAX_VALUES = 20;

// Parse "5, 2, 8" into [5, 2, 8]. Empty / non-numeric entries are
// ignored; the list is clamped to MAX_VALUES.
function parseValues(text) {
  return text
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, MAX_VALUES);
}

// Summary counts over a whole trace — the same rule as the live
// stats row in PlayerControls (line 2 = comparison, line 3 =
// swap/mutation), but over the full trace instead of up to the
// current step. Used for the per-algorithm summary line in
// Compare mode.
function countTraceStats(list) {
  let comparisons = 0;
  let swaps = 0;
  const steps = Array.isArray(list) ? list : [];
  for (const s of steps) {
    if (s && s.line === 2) comparisons++;
    else if (s && s.line === 3) swaps++;
  }
  return { steps: steps.length, comparisons, swaps };
}

// One sorting run: bars canvas + (optionally) pseudocode + status
// line + (optionally) the summary line. The playback controls live
// in the parent (they need the playback object). The bar drawing
// is written once, here — normal mode renders this once, Compare
// mode twice (once per algorithm). In Compare mode the pseudocode
// panel is omitted (two panels would not fit side by side); the
// summary line carries the comparison instead.
function SortCanvas({
  algoKey,
  step,
  steps,
  celebrating,
  stepIndex,
  showPseudocode,
  showSummary,
}) {
  const algo = ALGORITHMS.find((a) => a.key === algoKey) ?? ALGORITHMS[0];
  const codeLines = PSEUDOCODE[algoKey];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;
  const stats = showSummary ? countTraceStats(steps) : null;

  // Bar state for one index — sorted wins over swapped/highlight
  // so a finished index stays green even while neighbours are
  // compared. The state drives a CSS class (gradients + glow live
  // in App.css); the height stays an inline style so it can tween.
  function barState(index) {
    if (!step) return 'normal';
    if (step.sorted && step.sorted.includes(index)) return 'sorted';
    if (step.swapped && step.swapped.includes(index)) return 'swapped';
    if (step.highlight && step.highlight.includes(index)) return 'highlight';
    return 'normal';
  }

  return (
    <>
      <div className="viz-layout">
        <div className={celebrating ? 'canvas celebrating' : 'canvas'}>
          {celebrating && <Confetti />}
          <div
            className={celebrating ? 'bars wave' : 'bars'}
            aria-label="Array bars"
          >
            {step.data.map((value, index) => {
              const state = barState(index);
              return (
                <div className="bar-wrap" key={index}>
                  <div
                    className={`bar bar--${state}`}
                    style={{
                      height: `${Math.max(value * 6, 12)}px`,
                      // Stagger the celebration wave left to right.
                      animationDelay: celebrating
                        ? `${index * 55}ms`
                        : undefined,
                    }}
                    title={`index ${index}: ${value}`}
                  >
                    {/* Pop overlay for a swapped bar. It carries
                        the step index in its key so the pop
                        replays on every step, while the bar
                        itself keeps a stable key — that is what
                        lets its height tween instead of snapping
                        (remounting the bar would destroy the
                        transition). The overlay covers the bar
                        exactly and pops over it. */}
                    {state === 'swapped' && (
                      <span
                        key={`${stepIndex}-${index}`}
                        className="bar-pop"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <span className="bar-value">{value ?? '·'}</span>
                </div>
              );
            })}
          </div>
          {/* Counting (aux) and radix (buckets) extra panels —
              drawn only when the current step carries them. */}
          <AuxPanel step={step} />
        </div>
        {showPseudocode && (
          <PseudocodePanel
            title={`Pseudocode — ${algo.label}`}
            lines={codeLines}
            activeLine={activeLine}
          />
        )}
      </div>

      <CodePanel moduleKey='sorting' subKey={algoKey} currentLine={steps[stepIndex]?.line ?? 0} />

      {/* Status line */}
      <p className="message">{step.message}</p>

      {/* Summary line (Compare mode only): totals over the whole
          trace, counted the same way as the live stats row. */}
      {showSummary && stats && (
        <p className="compare-summary">
          Steps: <strong>{stats.steps}</strong> · Comparisons:{' '}
          <strong>{stats.comparisons}</strong> · Swaps:{' '}
          <strong>{stats.swaps}</strong>
        </p>
      )}
    </>
  );
}

export default function SortingVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?algo=bubble&values=5,2,8&autorun=1.
  // Phase 12 adds ?compare=selection. Params that fail to parse
  // are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialAlgorithm = (() => {
    const algo = shareParams.algo;
    if (ALGORITHMS.some((a) => a.key === algo)) return algo;
    // A lecture "Try it live" click carries only an input
    // string, so the QuickSelect slide's canonical input
    // selects the QuickSelect chip (the Phase 15 DP pattern).
    if (initialInput === '7,10,4,3,20,15') return 'quickselect';
    return 'bubble';
  })();
  const [algorithm, setAlgorithm] = useState(initialAlgorithm);
  const [compareOn, setCompareOn] = useState(() => {
    const c = shareParams.compare;
    return (
      !!c &&
      COMPARE_ALGORITHMS.some((a) => a.key === c) &&
      c !== initialAlgorithm &&
      initialAlgorithm !== 'quickselect'
    );
  });
  const [compareAlgorithm, setCompareAlgorithm] = useState(() => {
    const c = shareParams.compare;
    if (
      c &&
      COMPARE_ALGORITHMS.some((a) => a.key === c) &&
      c !== initialAlgorithm
    ) {
      return c;
    }
    return initialAlgorithm === 'bubble' ? 'selection' : 'bubble';
  });
  const [input, setInput] = useState(
    initialInput ?? (shareParams.values || DEFAULT_INPUT),
  );
  // QuickSelect k (1-based): the input next to the Run button.
  // A share link may carry it (?k=3); otherwise the default 3.
  const [kInput, setKInput] = useState(
    initialAlgorithm === 'quickselect' && /^\d+$/.test(shareParams.k || '')
      ? shareParams.k
      : '3',
  );
  const [steps, setSteps] = useState([]);
  const [compareSteps, setCompareSteps] = useState([]);
  const [error, setError] = useState('');
  const [compareError, setCompareError] = useState('');
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // The second run has its own playback — independent, not
  // synchronised — and no keyboard shortcuts, so Space/arrows do
  // not drive both runs at once (the first run keeps them).
  const comparePlayback = usePlayback(compareSteps, { keyboard: false });
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);
  const compareCelebrating = useCelebration(
    compareSteps,
    comparePlayback.stepIndex,
  );

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the visualizer once on load. The ref guards
  // against a second run (StrictMode double-invokes effects in
  // development). handleVisualize is a hoisted function
  // declaration, so it is defined by the time this effect runs.
  // In Compare mode it fetches both algorithms.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoRan.current && shareParams.autorun === '1') {
      autoRan.current = true;
      handleVisualize();
    }
    // Mount-only: the share params never change during the
    // component's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const hasCompareSteps = compareSteps.length > 0;
  const compareStep = comparePlayback.currentStep;
  const algo =
    ALGORITHMS.find((a) => a.key === algorithm) ?? ALGORITHMS[0];
  const compareAlgo =
    ALGORITHMS.find((a) => a.key === compareAlgorithm) ?? ALGORITHMS[1];

  async function fetchTrace(algoKey, values, k) {
    const data = await postTrace(
      `/api/sort/${algoKey}`,
      algoKey === 'quickselect' ? { values, value: k } : { values },
    );
    const list = Array.isArray(data.steps) ? data.steps : [];
    if (list.length === 0) {
      throw new Error('The backend returned no steps for this input.');
    }
    return list;
  }

  // Frontend mirror of the backend validation rules (Phase 4):
  // returns an error string for the algorithm, or '' when the
  // values are fine for it.
  function checkLimits(algoKey, values) {
    const limits = ALGO_LIMITS[algoKey];
    if (!limits) return '';
    const hasNegative = values.some((v) => v < 0);
    const maxAbs = Math.max(...values.map((v) => Math.abs(v)));
    if ((!limits.allowNegative && hasNegative) || maxAbs > limits.max) {
      return limits.message;
    }
    if (limits.maxCount && values.length > limits.maxCount) {
      return limits.message;
    }
    return '';
  }

  async function handleVisualize() {
    const values = parseValues(input);
    if (values.length < 2) {
      setError('Enter at least 2 numbers, separated by commas.');
      return;
    }
    // Mirror the backend's counting/radix rules here so a bad input
    // is rejected inline without calling the API — for both runs
    // when comparing.
    const primaryProblem = checkLimits(algorithm, values);
    if (primaryProblem) {
      setError(primaryProblem);
      return;
    }
    // QuickSelect k is 1-based and must land inside the array.
    let k = null;
    if (algorithm === 'quickselect') {
      k = Number(kInput.trim());
      if (!Number.isInteger(k) || k < 1 || k > values.length) {
        setError(`k must be a whole number between 1 and ${values.length}.`);
        return;
      }
    }
    if (compareOn) {
      const compareProblem = checkLimits(compareAlgorithm, values);
      if (compareProblem) {
        setError(compareProblem);
        return;
      }
    }
    setError('');
    setCompareError('');
    setLoading(true);
    playback.pause();
    comparePlayback.pause();
    try {
      const list = await fetchTrace(algorithm, values, k);
      setSteps(list);
      playback.reset();
      if (compareOn) {
        try {
          const list2 = await fetchTrace(compareAlgorithm, values);
          setCompareSteps(list2);
          comparePlayback.reset();
        } catch (err) {
          setCompareError(err.message);
          setCompareSteps([]);
          comparePlayback.reset();
        }
      } else {
        setCompareSteps([]);
      }
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setCompareSteps([]);
      playback.reset();
      comparePlayback.reset();
    } finally {
      setLoading(false);
    }
  }

  function handleRandom() {
    const values = Array.from({ length: 8 }, () =>
      Math.floor(Math.random() * 50) + 1,
    );
    setInput(values.join(','));
    setError('');
  }

  function handleAlgorithmChange(key) {
    setAlgorithm(key);
    // Counting/Radix get their canonical example input so the
    // visualizer shows the interesting case right away; other
    // algorithms keep whatever input is already there.
    if (ALGO_DEFAULT_INPUT[key]) {
      setInput(ALGO_DEFAULT_INPUT[key]);
    }
    // QuickSelect is not a sort, so it cannot be compared —
    // switching to it turns Compare mode off.
    if (key === 'quickselect' && compareOn) {
      setCompareOn(false);
      setCompareSteps([]);
      comparePlayback.reset();
    }
    // The second run cannot compare an algorithm with itself —
    // move it to the first different one.
    if (compareOn && compareAlgorithm === key) {
      const other = COMPARE_ALGORITHMS.find((a) => a.key !== key);
      if (other) setCompareAlgorithm(other.key);
    }
    setSteps([]);
    setCompareSteps([]);
    setError('');
    setCompareError('');
    playback.reset();
    comparePlayback.reset();
  }

  function handleCompareToggle(on) {
    setCompareOn(on);
    setCompareSteps([]);
    setCompareError('');
    comparePlayback.reset();
    if (on && compareAlgorithm === algorithm) {
      const other = COMPARE_ALGORITHMS.find((a) => a.key !== algorithm);
      if (other) setCompareAlgorithm(other.key);
    }
  }

  return (
    <section className="visualizer">
      <h2>{compareOn ? 'Compare — Sorting' : algo.label} <FavoriteButton moduleKey='sorting' /></h2>

      {/* Algorithm chips (Visualgo-style abbreviations) */}
      <div className="algo-picker" role="group" aria-label="Algorithm">
        {ALGORITHMS.map((a) => (
          <button
            key={a.key}
            type="button"
            className={`chip${algorithm === a.key ? ' active' : ''}`}
            title={a.label}
            onClick={() => handleAlgorithmChange(a.key)}
          >
            {a.chip}
          </button>
        ))}
      </div>

      {/* Input row */}
      <div className="input-row">
        <label>
          Numbers (comma-separated, max {MAX_VALUES}):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 5,2,8,1,6,3"
          />
        </label>
        {algorithm === 'quickselect' && (
          <label>
            k (1-based):
            <input
              type="text"
              className="target-input"
              value={kInput}
              onChange={(e) => setKInput(e.target.value)}
              placeholder="3"
              aria-label="k, the rank to find (1-based)"
            />
          </label>
        )}
        <button type="button" onClick={handleRandom}>
          Random
        </button>
        <button
          type="button"
          className="primary"
          onClick={handleVisualize}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Visualize'}
        </button>
        {algorithm !== 'quickselect' && (
          <label className="compare-toggle">
            <input
              type="checkbox"
              checked={compareOn}
              onChange={(e) => handleCompareToggle(e.target.checked)}
            />
            Compare
          </label>
        )}
        {compareOn && (
          <label>
            Compare with:
            <select
              value={compareAlgorithm}
              onChange={(e) => {
                setCompareAlgorithm(e.target.value);
                setCompareSteps([]);
                comparePlayback.reset();
              }}
              aria-label="Second algorithm to compare with"
            >
              {COMPARE_ALGORITHMS.filter((a) => a.key !== algorithm).map((a) => (
                <option key={a.key} value={a.key}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <ShareButton
          getParams={() => ({
            module: 'sorting',
            algo: algorithm,
            values: input,
            input,
            ...(algorithm === 'quickselect' ? { k: kInput } : {}),
            ...(compareOn ? { compare: compareAlgorithm } : {}),
          })}
        />
        <TraceExportButton
          moduleKey='sorting'
          algorithm='Sorting'
          getParams={() => ({
            module: 'sorting',
            algo: algorithm,
            values: input,
            input,
            ...(algorithm === 'quickselect' ? { k: kInput } : {}),
            ...(compareOn ? { compare: compareAlgorithm } : {}),
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="sorting" currentInput={input} onLoad={setInput} />

      {error && <p className="error">{error}</p>}

      {!compareOn && (<ComplexityCard entry={getComplexity('sorting', algorithm)} />)}
      {compareError && <p className="error">{compareError}</p>}

      {!compareOn && hasSteps && step && (
        <>
          <SortCanvas
            algoKey={algorithm}
            step={step}
            steps={steps}
            celebrating={celebrating}
            stepIndex={playback.stepIndex}
            showPseudocode
            showSummary={false}
          />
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

      {compareOn && (
        <div className="compare-layout">
          <div className="sort-run">
            <h3>{algo.label}</h3>
            <ComplexityCard entry={getComplexity('sorting', algorithm)} />
            {hasSteps && step ? (
              <>
                <SortCanvas
                  algoKey={algorithm}
                  step={step}
                  steps={steps}
                  celebrating={celebrating}
                  stepIndex={playback.stepIndex}
                  showPseudocode={false}
                  showSummary
                />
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
            ) : (
              <p className="empty-note">
                No trace yet — click Visualize to run both algorithms.
              </p>
            )}
          </div>
          <div className="sort-run">
            <h3>{compareAlgo.label}</h3>
            <ComplexityCard entry={getComplexity('sorting', compareAlgorithm)} />
            {hasCompareSteps && compareStep ? (
              <>
                <SortCanvas
                  algoKey={compareAlgorithm}
                  step={compareStep}
                  steps={compareSteps}
                  celebrating={compareCelebrating}
                  stepIndex={comparePlayback.stepIndex}
                  showPseudocode={false}
                  showSummary
                />
                <PlayerControls
                  isPlaying={comparePlayback.isPlaying}
                  onTogglePlay={comparePlayback.togglePlay}
                  onStepForward={comparePlayback.stepForward}
                  onStepBack={comparePlayback.stepBack}
                  onReset={comparePlayback.reset}
                  speed={comparePlayback.speed}
                  onSpeedChange={comparePlayback.setSpeed}
                  stepIndex={comparePlayback.stepIndex}
                  totalSteps={compareSteps.length}
                  steps={compareSteps}
                  onGoTo={comparePlayback.goTo}
                  disabled={!hasCompareSteps}
                />
                <CopyTraceButton steps={compareSteps} />
              </>
            ) : (
              <p className="empty-note">
                No trace yet — click Visualize to run both algorithms.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
