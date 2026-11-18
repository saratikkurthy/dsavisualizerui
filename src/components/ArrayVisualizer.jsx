import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';

// Array search visualizer (Linear / Binary). Simpler sibling of
// SortingVisualizer: same Step JSON contract, same playback pattern,
// but the array is drawn as boxes and only the probed index is
// highlighted (orange; green when the target is found).

const DEFAULT_VALUES = '1,2,5,8,11,14';
const DEFAULT_TARGET = '8';
const MAX_VALUES = 20;

function parseValues(text) {
  return text
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, MAX_VALUES);
}

export default function ArrayVisualizer() {
  const [mode, setMode] = useState('linear'); // 'linear' | 'binary'
  const [input, setInput] = useState(DEFAULT_VALUES);
  const [targetInput, setTargetInput] = useState(DEFAULT_TARGET);
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(400); // ms per step
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);

  const hasSteps = steps.length > 0;
  const step = hasSteps ? steps[stepIndex] : null;

  // Autoplay: same pattern as SortingVisualizer.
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

  useEffect(() => () => clearTimeout(timerRef.current), []);

  async function handleRun() {
    const values = parseValues(input);
    const target = Number(targetInput.trim());
    if (values.length === 0) {
      setError('Enter at least one number, separated by commas.');
      return;
    }
    if (!Number.isFinite(target)) {
      setError('Enter a numeric target to search for.');
      return;
    }
    // Binary search needs a sorted array: sort a copy and tell the
    // user, so the values they typed are not silently reordered.
    const toSend =
      mode === 'binary' ? [...values].sort((a, b) => a - b) : values;
    if (mode === 'binary') {
      setInput(toSend.join(','));
    }
    setError('');
    setLoading(true);
    setPlaying(false);
    try {
      const data = await postTrace(`/api/search/${mode}`, {
        values: toSend,
        target,
      });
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

  function handleReset() {
    setPlaying(false);
    setStepIndex(0);
  }

  // Box colour: the found index (in `sorted`, per the Step contract)
  // is green; the currently probed index is orange.
  function boxClass(index) {
    if (!step) return 'box';
    if (step.sorted && step.sorted.includes(index)) return 'box found';
    if (step.highlight && step.highlight.includes(index)) {
      return 'box probed';
    }
    return 'box';
  }

  return (
    <section className="visualizer">
      <h2>Array Search</h2>

      {/* Search mode picker */}
      <div className="algo-picker" role="group" aria-label="Search algorithm">
        <button
          type="button"
          className={mode === 'linear' ? 'active' : ''}
          onClick={() => {
            setMode('linear');
            setSteps([]);
            setStepIndex(0);
            setPlaying(false);
            setError('');
          }}
        >
          Linear Search
        </button>
        <button
          type="button"
          className={mode === 'binary' ? 'active' : ''}
          onClick={() => {
            setMode('binary');
            setSteps([]);
            setStepIndex(0);
            setPlaying(false);
            setError('');
          }}
        >
          Binary Search
        </button>
      </div>

      {mode === 'binary' && (
        <p className="note">
          Binary search needs a sorted array — the values are sorted
          automatically before the search runs.
        </p>
      )}

      {/* Input row */}
      <div className="input-row">
        <label>
          Values (comma-separated, max {MAX_VALUES}):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 1,2,5,8,11,14"
          />
        </label>
        <label>
          Target:
          <input
            type="text"
            className="target-input"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder="8"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={handleRun}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run'}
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

          {/* Array as boxes */}
          <div className="boxes" aria-label="Array boxes">
            {step.data.map((value, index) => (
              <div className={boxClass(index)} key={index} title={`index ${index}`}>
                <span className="box-value">{value}</span>
                <span className="box-index">{index}</span>
              </div>
            ))}
          </div>

          {/* Step message + counter */}
          <p className="message">{step.message}</p>
          <p className="step-counter">
            Step {stepIndex + 1} of {steps.length}
          </p>
        </>
      )}
    </section>
  );
}
