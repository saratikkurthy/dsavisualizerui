import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import useCelebration from '../hooks/useCelebration.js';
import PlayerControls from './PlayerControls.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';
import AuxPanel from './AuxPanel.jsx';
import Confetti from './Confetti.jsx';
import ShareButton from './ShareButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Sorting visualizer — Visualgo layout: algorithm chips on top,
// canvas (bars) + pseudocode side by side, status line, then the
// media controls at the bottom. The backend computes the step trace;
// this component only plays it back.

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
];

const DEFAULT_INPUT = '5,2,8,1,6,3';
// Canonical examples for the two non-comparison sorts — used when
// the user switches to that algorithm (and as the Try-it input).
const ALGO_DEFAULT_INPUT = {
  counting: '4,2,2,8,3,3,1',
  radix: '170,45,75,90,802,24,2,66',
  heapsort: '4,10,3,5,1',
  shell: '5,2,8,1,6,3',
};
// Frontend mirror of the backend validation rules (Phase 4 design):
// counting needs non-negative values with max <= 100; radix needs
// non-negative values with max <= 999999.
const ALGO_LIMITS = {
  counting: { max: 100, message: 'Counting sort needs non-negative values with max <= 100.' },
  radix: { max: 999999, message: 'Radix sort needs non-negative values with max <= 999999.' },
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

export default function SortingVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?algo=bubble&values=5,2,8&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [algorithm, setAlgorithm] = useState(() => {
    const algo = shareParams.algo;
    return ALGORITHMS.some((a) => a.key === algo) ? algo : 'bubble';
  });
  const [input, setInput] = useState(
    initialInput ?? (shareParams.values || DEFAULT_INPUT),
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the visualizer once on load. The ref guards
  // against a second run (StrictMode double-invokes effects in
  // development). handleVisualize is a hoisted function
  // declaration, so it is defined by the time this effect runs.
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
  const algo =
    ALGORITHMS.find((a) => a.key === algorithm) ?? ALGORITHMS[0];

  async function handleVisualize() {
    const values = parseValues(input);
    if (values.length < 2) {
      setError('Enter at least 2 numbers, separated by commas.');
      return;
    }
    // Mirror the backend's counting/radix rules here so a bad input
    // is rejected inline without calling the API.
    const limits = ALGO_LIMITS[algorithm];
    if (limits) {
      const hasNegative = values.some((v) => v < 0);
      const max = Math.max(...values);
      if (hasNegative || max > limits.max) {
        setError(limits.message);
        return;
      }
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/sort/${algorithm}`, { values });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this input.');
      }
      setSteps(list);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      playback.reset();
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
    setSteps([]);
    setError('');
    playback.reset();
  }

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

  const codeLines = PSEUDOCODE[algorithm];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  return (
    <section className="visualizer">
      <h2>{algo.label}</h2>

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
        <ShareButton
          getParams={() => ({
            module: 'sorting',
            algo: algorithm,
            values: input,
          })}
        />
      </div>

      {error && <p className="error">{error}</p>}

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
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
                            key={`${playback.stepIndex}-${index}`}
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
            <PseudocodePanel
              title={`Pseudocode — ${algo.label}`}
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
        </>
      )}
    </section>
  );
}
