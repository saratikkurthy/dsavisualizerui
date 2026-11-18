import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';

// Pseudocode shown in the code panel. Each algorithm has exactly 6
// lines; the backend's step.line (1-based) highlights one of them.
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
};

const ALGORITHMS = [
  { key: 'bubble', label: 'Bubble Sort' },
  { key: 'selection', label: 'Selection Sort' },
  { key: 'insertion', label: 'Insertion Sort' },
];

const DEFAULT_INPUT = '5,2,8,1,6,3';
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

export default function SortingVisualizer() {
  const [algorithm, setAlgorithm] = useState('bubble');
  const [input, setInput] = useState(DEFAULT_INPUT);
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(400); // ms per step
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);

  const hasSteps = steps.length > 0;
  const step = hasSteps ? steps[stepIndex] : null;
  const algoLabel =
    ALGORITHMS.find((a) => a.key === algorithm)?.label ?? 'Sort';

  // Autoplay: advance one step every `speed` ms while playing.
  // Stops automatically at the last step.
  useEffect(() => {
    if (!playing || !hasSteps) return undefined;
    if (stepIndex >= steps.length - 1) {
      setPlaying(false);
      return undefined;
    }
    timerRef.current = setTimeout(() => {
      setStepIndex((i) => Math.min(i + 1, steps.length - 1));
    }, speed);
    return () => clearTimeout(timerRef.current);
  }, [playing, stepIndex, speed, steps, hasSteps]);

  // Stop any pending timer when the component unmounts.
  useEffect(() => () => clearTimeout(timerRef.current), []);

  async function handleVisualize() {
    const values = parseValues(input);
    if (values.length < 2) {
      setError('Enter at least 2 numbers, separated by commas.');
      return;
    }
    setError('');
    setLoading(true);
    setPlaying(false);
    try {
      const data = await postTrace(`/api/sort/${algorithm}`, { values });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this input.');
      }
      setSteps(list);
      setStepIndex(0);
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setStepIndex(0);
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

  function handleReset() {
    setPlaying(false);
    setStepIndex(0);
  }

  // Colour for one bar: sorted wins over swapped/highlight so a
  // finished index stays green even while neighbours are compared.
  function barColor(index) {
    if (!step) return 'steelblue';
    if (step.sorted && step.sorted.includes(index)) return 'green';
    if (step.swapped && step.swapped.includes(index)) return 'red';
    if (step.highlight && step.highlight.includes(index)) return 'orange';
    return 'steelblue';
  }

  const codeLines = PSEUDOCODE[algorithm];
  const activeLine = step && step.line >= 1 && step.line <= codeLines.length
    ? step.line
    : 0;

  return (
    <section className="visualizer">
      <h2>{algoLabel}</h2>

      {/* Algorithm picker */}
      <div className="algo-picker" role="group" aria-label="Algorithm">
        {ALGORITHMS.map((a) => (
          <button
            key={a.key}
            type="button"
            className={algorithm === a.key ? 'active' : ''}
            onClick={() => {
              setAlgorithm(a.key);
              setSteps([]);
              setStepIndex(0);
              setPlaying(false);
              setError('');
            }}
          >
            {a.label}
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
      </div>

      {error && <p className="error">{error}</p>}

      {hasSteps && (
        <>
          {/* Playback controls */}
          <div className="controls">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              disabled={stepIndex >= steps.length - 1 && !playing}
            >
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => setStepIndex((i) => Math.max(i - 1, 0))}
              disabled={stepIndex === 0}
            >
              Step Back
            </button>
            <button
              type="button"
              onClick={() =>
                setStepIndex((i) => Math.min(i + 1, steps.length - 1))
              }
              disabled={stepIndex >= steps.length - 1}
            >
              Step Forward
            </button>
            <button type="button" onClick={handleReset}>
              Reset
            </button>
            <label className="speed">
              Speed: {speed} ms
              <input
                type="range"
                min="100"
                max="1000"
                step="50"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              />
            </label>
          </div>

          {/* Bar chart */}
          <div className="bars" aria-label="Array bars">
            {step.data.map((value, index) => (
              <div className="bar-wrap" key={index}>
                <div
                  className="bar"
                  style={{
                    height: `${Math.max(value * 6, 12)}px`,
                    backgroundColor: barColor(index),
                  }}
                  title={`index ${index}: ${value}`}
                />
                <span className="bar-value">{value}</span>
              </div>
            ))}
          </div>

          {/* Step message + counter */}
          <p className="message">{step.message}</p>
          <p className="step-counter">
            Step {stepIndex + 1} of {steps.length}
          </p>

          {/* Code panel */}
          <div className="code-panel">
            <h3>Pseudocode</h3>
            <ol>
              {codeLines.map((line, i) => (
                <li
                  key={i}
                  className={activeLine === i + 1 ? 'active-line' : ''}
                >
                  <code>{line}</code>
                </li>
              ))}
            </ol>
          </div>
        </>
      )}
    </section>
  );
}
