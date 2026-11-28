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
import { parseNumberList, validateBurstBalloons } from '../lib/validateInput.js';

// Burst Balloons visualizer (Phase 33 — "DP v2").
// Burst every balloon for coins: popping balloon k pays
// a[left] * a[k] * a[right] (its current neighbours). The
// trick is to think in reverse — pick the balloon that
// bursts LAST in each interval. With the array padded by
// 1s at both ends, dp[i][j] is the most coins from bursting
// every balloon strictly between i and j: try each k in
// (i, j) as the last to burst, paying a[i]*a[k]*a[j] plus
// the two smaller intervals dp[i][k] and dp[k][j]. Intervals
// grow by length, so both subproblems are already solved.
//
// Step contract (design Track C2, sim-verified): 12 steps
// for the demo — 1 build + 10 cells + 1 final. Lines:
// build 2, cell 3, final 0 — the pseudocode's line 1 is the
// overview line. table = the full dp snapshot over the
// padded array (6x6 for the demo); build data = []; cell
// data = [i, j, k, value] (k = the chosen last balloon,
// value = dp[i][j]); final data = [answer]. The current
// cell and the chosen last balloon come from data; the two
// subproblem cells (i, k) and (k, j) are shaded green.
// Nodes/edges are null. The table is drawn from
// step.table — never from message text.
//
// The demo (LeetCode 312): [3,1,5,8], padded [1,3,1,5,8,1]
// — the answer is 167 coins.

const PSEUDOCODE = [
  'burst balloons: dp[i][j] = max coins from bursting every balloon strictly between i and j',
  'build: pad with 1s — a = [1, ...balloons, 1]; every interval starts at 0',
  'cell: dp[i][j] = max over k of a[i]*a[k]*a[j] + dp[i][k] + dp[k][j] (k bursts last)',
];

const DEFAULT_VALUES = '3,1,5,8';

export default function BurstBalloonsVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=3,1,5,8&autorun=1.
  // A lecture "Try it live" input takes precedence over a
  // share link's input (the DP precedent). Params that fail
  // to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialValues =
    initialInput || shareParams.input || DEFAULT_VALUES;
  const [valuesInput, setValuesInput] = useState(initialValues);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The values the displayed table was solved with — the
  // padded-array labels read from here, so editing the
  // input after a run cannot mislabel the trace (the LRU
  // solvedOps precedent).
  const [solvedValues, setSolvedValues] = useState(null);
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
  const table = step && Array.isArray(step.table) ? step.table : [];
  const data = step && Array.isArray(step.data) ? step.data : [];
  const isBuild = step && step.line === 2;
  const isCell = step && step.line === 3;
  const isFinal = step && step.line === 0;
  const cellI = isCell && data.length >= 4 ? data[0] : null;
  const cellJ = isCell && data.length >= 4 ? data[1] : null;
  const cellK = isCell && data.length >= 4 ? data[2] : null;
  const cellValue = isCell && data.length >= 4 ? data[3] : null;
  const answer = isFinal && data.length >= 1 ? data[0] : null;
  const padded = solvedValues ? [1, ...solvedValues, 1] : [];
  const n = padded.length;

  async function runSolve() {
    const validationError = validateBurstBalloons(valuesInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const values = parseNumberList(valuesInput);
      const res = await postTrace('/api/dp/burstballoons', { values });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these balloons.');
      }
      setSteps(list);
      setSolvedValues(values);
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
      setSteps([]);
      setSolvedValues(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  // Cells on/below the diagonal are not intervals (i >= j)
  // — rendered empty. The current cell is amber; the two
  // subproblem cells the choice reads, (i, k) and (k, j),
  // are green. On the final step the whole-array cell
  // (0, n-1) is green.
  function cellClass(i, j) {
    if (i >= j) return 'dp-cell dp-empty';
    if (isCell && i === cellI && j === cellJ) return 'dp-cell dp-current';
    if (isCell && ((i === cellI && j === cellK) || (i === cellK && j === cellJ))) {
      return 'dp-cell dp-final';
    }
    if (isFinal && i === 0 && j === n - 1) return 'dp-cell dp-final';
    return 'dp-cell';
  }

  function cellText(i, j, value) {
    if (i >= j) return '';
    return value == null ? '' : value;
  }

  return (
    <section className="visualizer">
      <h2>Burst Balloons <FavoriteButton moduleKey='burstballoons' /></h2>
      <p className="note">
        Bursting balloon k pays left × k × right (its current
        neighbours). Think backwards: dp[i][j] is the most
        coins from bursting everything strictly between i and
        j, choosing which balloon bursts last. The demo
        [3, 1, 5, 8] earns 167 coins.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Balloons (comma-separated, 2–6 values, 1–99):
          <input
            type="text"
            value={valuesInput}
            onChange={(e) => setValuesInput(e.target.value)}
            placeholder="e.g. 3,1,5,8"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Burst Them'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'burstballoons', input: valuesInput })}
        />
        <TraceExportButton
          moduleKey='burstballoons'
          algorithm='Burst Balloons'
          getParams={() => ({ module: 'burstballoons', input: valuesInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="burstballoons" currentInput={valuesInput} onLoad={setValuesInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('dp', 'burstballoons')} />

      {!hasSteps && (
        <p className="empty-note">
          No table yet — enter balloon values, then click Burst Them.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Table + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="Burst balloons DP table">
                  <thead>
                    <tr>
                      <th scope="col">
                        <span className="dp-corner">i \ j</span>
                      </th>
                      {padded.map((v, j) => (
                        <th scope="col" key={j}>
                          {j}: {v}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.map((row, i) => (
                      <tr key={i}>
                        <th scope="row" className="dp-row-label">
                          {i}: {padded[i]}
                        </th>
                        {row.map((value, j) => (
                          <td key={j} className={cellClass(i, j)}>
                            {cellText(i, j, value)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {isBuild && n > 0 && (
                <p className="kmp-phase">
                  Padded array [{padded.join(', ')}] — every interval starts at 0 coins.
                </p>
              )}
              {isCell && cellI !== null && cellValue !== null && (
                <p className="kmp-phase">
                  dp[{cellI}][{cellJ}] = {cellValue} — balloon {cellK} (value {padded[cellK]}) bursts last in ({cellI}, {cellJ}).
                </p>
              )}
              {isFinal && answer !== null && solvedValues && (
                <p className="kmp-phase">
                  Maximum coins from bursting [{solvedValues.join(', ')}]: {answer}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Burst Balloons"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='burstballoons' subKey='burstballoons' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
