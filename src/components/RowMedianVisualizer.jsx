import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import BackendErrorPanel from './BackendErrorPanel.jsx';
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
import SavedInputsBar from './SavedInputsBar.jsx';
import CopyTraceButton from './CopyTraceButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';
import { parseMatrix, validateRowMedian } from '../lib/validateInput.js';

// Median in a Row-Wise Sorted Matrix visualizer (Phase 33
// — "Matrices v5"). Every row is sorted and the cell count
// is odd, so binary search on the VALUE finds the median:
// count the cells <= mid row by row (each row's upper
// bound); too few -> the median is above mid (lo = mid+1),
// else it is at most mid (hi = mid). The median is the
// (R*C/2 + 1)th smallest.
//
// Step contract (design Track B4, sim-verified): 5 steps
// for the demo — 1 build + 3 iterations + 1 final. Lines:
// build 2, iteration 3, final 0 — the pseudocode's line 1
// is the overview line. Nodes are the cells, id = r*C+c,
// value = cell value, label = "r,c"; no edges. Build data
// = [lo, hi]; iteration data = [lo, hi, mid, count]; final
// data = [median]. The grid is drawn from the nodes; the
// lo/hi/mid/count phase line reads from step.data, and the
// cells <= mid are shaded from the nodes + mid — never
// from message text.
//
// The demo: [[1,3,5],[2,6,9],[3,6,9]] -> median 5
// (sorted: 1,2,3,3,5,6,6,9,9). Iterations (lo,hi,mid,
// count): (1,9,5,5), (1,5,3,4), (4,5,4,4).

const PSEUDOCODE = [
  'row-wise median: binary search the value — count cells ≤ mid row by row',
  'build: lo = smallest first element, hi = largest last element',
  'iterate: mid = (lo+hi)/2; count ≤ mid < need → lo = mid+1, else hi = mid',
];

const DEFAULT_MATRIX = '1,3,5;2,6,9;3,6,9';

export default function RowMedianVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=1,3,5;...&autorun=1.
  // A lecture "Try it live" input takes precedence over a
  // share link's input (the DP precedent). Params that fail
  // to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialMatrix = initialInput || shareParams.input || DEFAULT_MATRIX;
  const [matrixInput, setMatrixInput] = useState(initialMatrix);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The matrix the displayed trace was solved with — the
  // grid and the phase lines read from here, so editing the
  // input after a run cannot mislabel the trace (the LRU
  // solvedOps precedent).
  const [solvedMatrix, setSolvedMatrix] = useState(null);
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
  const nodes =
    step && Array.isArray(step.nodes) ? step.nodes : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const data = step && Array.isArray(step.data) ? step.data : [];
  const matrix = solvedMatrix || [];
  const rows = matrix.length;
  const cols = rows > 0 ? matrix[0].length : 0;
  const total = rows * cols;
  const need = Math.floor(total / 2) + 1;
  const isBuild = step && step.line === 2;
  const isIter = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // [lo, hi] on the build step; [lo, hi, mid, count] on
  // iteration steps; [median] on the final step.
  const lo = data.length >= 2 ? data[0] : null;
  const hi = data.length >= 2 ? data[1] : null;
  const mid = isIter && data.length >= 4 ? data[2] : null;
  const count = isIter && data.length >= 4 ? data[3] : null;
  const median = isFinal && data.length >= 1 ? data[0] : null;
  // The threshold for shading: mid on iteration steps, the
  // median on the final step.
  const shadeAt = isIter ? mid : isFinal ? median : null;

  async function runSolve() {
    const validationError = validateRowMedian(matrixInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/rowmedian', {
        word: matrixInput.trim(),
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this matrix.');
      }
      setSteps(list);
      const parsed = parseMatrix(matrixInput);
      setSolvedMatrix(parsed.grid);
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
      setSteps([]);
      setSolvedMatrix(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  // Cells <= the current threshold (mid, or the median on
  // the final step) are shaded — their count is what the
  // binary search compares against need.
  function cellClass(id) {
    if (
      shadeAt !== null &&
      byId[id] !== undefined &&
      byId[id].value <= shadeAt
    ) {
      return 'dp-cell dp-final';
    }
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Median in a Row-Wise Sorted Matrix <FavoriteButton moduleKey='rowmedian' /></h2>
      <p className="note">
        Binary search on the value: count the cells ≤ mid
        row by row; too few and the median is above mid.
        The demo finds the median 5 in 3 iterations.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,3,5;2,6,9;3,6,9"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Median'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'rowmedian', input: matrixInput })}
        />
        <TraceExportButton
          moduleKey='rowmedian'
          algorithm='Median in a Row-Wise Sorted Matrix'
          getParams={() => ({ module: 'rowmedian', input: matrixInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="rowmedian" currentInput={matrixInput} onLoad={setMatrixInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'rowmedian')} />

      {!hasSteps && (
        <p className="empty-note">
          No median yet — enter a row-sorted matrix with an odd number of cells, then click Find Median.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Grid + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="Matrix">
                  <tbody>
                    {Array.from({ length: rows }, (_, r) => (
                      <tr key={r}>
                        {Array.from({ length: cols }, (_, c) => {
                          const id = r * cols + c;
                          return (
                            <td key={c} className={cellClass(id)}>
                              {byId[id] !== undefined
                                ? byId[id].value
                                : matrix[r][c]}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {isBuild && lo !== null && hi !== null && (
                <p className="kmp-phase">
                  Binary search on value: lo = {lo}, hi = {hi} — the median is the {need}th smallest of {total}.
                </p>
              )}
              {isIter && lo !== null && hi !== null && mid !== null && count !== null && (
                <p className="kmp-phase">
                  lo = {lo}, hi = {hi}, mid = {mid}: {count} cell{count === 1 ? '' : 's'} ≤ {mid} —
                  {count < need
                    ? ` too few (need ${need}), so lo moves to ${mid + 1}.`
                    : ` enough (need ${need}), so hi moves to ${mid}.`}
                </p>
              )}
              {isFinal && median !== null && (
                <p className="kmp-phase">
                  The median is {median}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Median in a Row-Wise Sorted Matrix"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='rowmedian' subKey='rowmedian' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
