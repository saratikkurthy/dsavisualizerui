import { useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import useCelebration from '../hooks/useCelebration.js';
import PlayerControls from './PlayerControls.jsx';
import Confetti from './Confetti.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';

// 0/1 Knapsack (dynamic programming) visualizer — Visualgo layout:
// canvas (DP table) + pseudocode side by side, status line, then
// the media controls at the bottom. Each step carries the full DP
// table as `table` (rows 0..n, columns 0..W; uncomputed cells are
// JSON null); `highlight` is [row, col] — the cell being computed —
// and the final step has line 0 with highlight = the final cell
// [n, W]. The backend caps the table (capacity <= 30, at most 10
// items); this component validates the same limits up front so the
// error is shown inline instead of coming back as a 400.

const PSEUDOCODE = [
  'Knapsack(weights, values, capacity)',
  '  dp[i][w] = best value with the first i items, capacity w',
  '  take it if it improves: max(skip it, values[i] + dp[i-1][w - weights[i]])',
  '  // the answer is dp[n][W]',
];

const DEFAULT_WEIGHTS = '2,3,4,5';
const DEFAULT_VALUES = '3,4,5,6';
const DEFAULT_CAPACITY = '5';
const MAX_ITEMS = 10;
const MAX_CAPACITY = 30;

// "2, 3, 4" -> [2, 3, 4]. Non-numeric entries are dropped by the
// caller (an empty result is an error, not a silent default).
function parseNumbers(text) {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
}

export default function DPVisualizer({ initialInput }) {
  const [weightsInput, setWeightsInput] = useState(
    initialInput ?? DEFAULT_WEIGHTS,
  );
  const [valuesInput, setValuesInput] = useState(DEFAULT_VALUES);
  const [capacityInput, setCapacityInput] = useState(DEFAULT_CAPACITY);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The weights/values/capacity the displayed table was solved
  // with — used for the row labels. Kept separate from the inputs
  // so editing an input after solving cannot mislabel the table.
  const [solved, setSolved] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const table =
    step && Array.isArray(step.table) ? step.table : [];
  const isFinal = step && step.line === 0;
  const currentCell =
    step && Array.isArray(step.highlight) && step.highlight.length === 2
      ? step.highlight
      : null;

  async function runSolve() {
    const weights = parseNumbers(weightsInput);
    const values = parseNumbers(valuesInput);
    const capacity = Number(capacityInput.trim());
    if (weights.length === 0 || values.length === 0) {
      setError('Enter at least one weight and one value.');
      return;
    }
    if (weights.some((w) => !Number.isFinite(w)) || values.some((v) => !Number.isFinite(v))) {
      setError('Weights and values must be numbers.');
      return;
    }
    if (weights.length !== values.length) {
      setError(
        `Weights (${weights.length}) and values (${values.length}) must have the same count.`,
      );
      return;
    }
    if (weights.length > MAX_ITEMS) {
      setError(`At most ${MAX_ITEMS} items — the table must stay drawable.`);
      return;
    }
    if (weights.some((w) => w <= 0)) {
      setError('Weights must be greater than 0.');
      return;
    }
    if (values.some((v) => v < 0)) {
      setError('Values must be 0 or greater.');
      return;
    }
    if (!Number.isFinite(capacity) || !Number.isInteger(capacity)) {
      setError('Capacity must be a whole number.');
      return;
    }
    if (capacity < 0 || capacity > MAX_CAPACITY) {
      setError(`Capacity must be between 0 and ${MAX_CAPACITY}.`);
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/dp/knapsack', {
        weights,
        values,
        capacity,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this problem.');
      }
      setSteps(list);
      setSolved({ weights, values, capacity });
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

  const codeLines = PSEUDOCODE;
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  // Row 0 is "no items"; row i (i >= 1) is item i - 1.
  function rowLabel(row) {
    if (row === 0) return '0 items';
    if (!solved) return `item ${row - 1}`;
    const w = solved.weights[row - 1];
    const v = solved.values[row - 1];
    return `item ${row - 1} (w${w}, v${v})`;
  }

  function cellClass(row, col, value) {
    if (value == null) return 'dp-cell dp-empty';
    if (
      currentCell &&
      currentCell[0] === row &&
      currentCell[1] === col
    ) {
      return isFinal ? 'dp-cell dp-final' : 'dp-cell dp-current';
    }
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Dynamic Programming — 0/1 Knapsack</h2>

      {/* Input row */}
      <div className="input-row">
        <label>
          Weights (comma-separated, &gt; 0, max {MAX_ITEMS} items):
          <input
            type="text"
            value={weightsInput}
            onChange={(e) => setWeightsInput(e.target.value)}
            placeholder="e.g. 2,3,4,5"
          />
        </label>
        <label>
          Values (comma-separated, &ge; 0):
          <input
            type="text"
            value={valuesInput}
            onChange={(e) => setValuesInput(e.target.value)}
            placeholder="e.g. 3,4,5,6"
          />
        </label>
        <label>
          Capacity (0–{MAX_CAPACITY}):
          <input
            type="text"
            className="target-input"
            value={capacityInput}
            onChange={(e) => setCapacityInput(e.target.value)}
            placeholder="5"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Solve'}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {!hasSteps && (
        <p className="empty-note">
          No table yet — enter weights, values and a capacity, then click Solve.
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
              {table.length === 0 ? (
                <p className="empty-note">No table yet — click Solve.</p>
              ) : (
                <div className="dp-table-wrap">
                  <table className="dp-table" aria-label="Knapsack DP table">
                    <thead>
                      <tr>
                        <th scope="col">
                          <span className="dp-corner">item \ cap</span>
                        </th>
                        {table[0].map((_, col) => (
                          <th scope="col" key={col}>
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {table.map((row, r) => (
                        <tr key={r}>
                          <th scope="row" className="dp-row-label">
                            {rowLabel(r)}
                          </th>
                          {row.map((value, c) => (
                            <td key={c} className={cellClass(r, c, value)}>
                              {value == null ? '' : value}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Knapsack"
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
