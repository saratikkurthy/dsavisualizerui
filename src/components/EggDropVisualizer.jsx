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
import { validateEggDrop } from '../lib/validateInput.js';

// Egg Drop visualizer (Phase 33 — "DP v2").
// The classic egg-drop puzzle, inverted: instead of asking
// "how many moves for N floors?", the table asks "how many
// floors can m moves and k eggs test?" — dp[m][k] =
// dp[m-1][k-1] + dp[m-1][k] + 1 (the egg breaks: k-1 eggs
// and m-1 moves for the floors below; it survives: k eggs
// and m-1 moves for the floors above; plus the floor you
// dropped from). Rows are added until dp[m][K] >= N — that
// m is the answer.
//
// Step contract (design Track C1, sim-verified): 5 steps
// for the demo — 1 build + 3 rows + 1 final. Lines: build
// 2, row 3, final 0 — the pseudocode's line 1 is the
// overview line. table = the DP rows so far (row m has
// K+1 cells, dp[m][0..K]); build data = [0, 0]; row data =
// [m, dp[m][K]]; final data = [answer]. The current row
// comes from data[0] on row steps; the final step's data[0]
// is the answer itself. Nodes/edges are null. The table is
// drawn from step.table — never from message text.
//
// The demo (LeetCode 887): K = 2 eggs, N = 6 floors —
// rows [0,1,1], [0,2,3], [0,3,6]; the answer is 3 moves.

const PSEUDOCODE = [
  'egg drop: dp[m][k] = max floors testable with m moves and k eggs',
  'build: dp[0][k] = 0 — with no moves you test no floors',
  'row: dp[m][k] = dp[m-1][k-1] + dp[m-1][k] + 1; stop when dp[m][K] >= N',
];

const DEFAULT_EGGS = '2';
const DEFAULT_FLOORS = '6';

// "eggs|floors" -> { eggs, floors }; missing parts keep the
// defaults (the FloodFill triple precedent, two parts here).
// The lecture tryIt input is "2,6", so a comma separates too
// (both parts are plain numbers, so either split is safe).
function parsePair(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const parts = raw.split(/[|,]/).map((s) => s.trim());
  return {
    eggs: parts[0] || DEFAULT_EGGS,
    floors: parts[1] || DEFAULT_FLOORS,
  };
}

function toPair(eggs, floors) {
  return `${eggs}|${floors}`;
}

export default function EggDropVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=2|6&autorun=1.
  // A lecture "Try it live" input takes precedence over a
  // share link's input (the DP precedent). Params that fail
  // to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initial = parsePair(initialInput ?? shareParams.input) || {
    eggs: DEFAULT_EGGS,
    floors: DEFAULT_FLOORS,
  };
  const [eggsInput, setEggsInput] = useState(initial.eggs);
  const [floorsInput, setFloorsInput] = useState(initial.floors);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The inputs the displayed table was solved with — the
  // phase lines read from here, so editing an input after a
  // run cannot mislabel the trace (the LRU solvedOps
  // precedent).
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
  const table = step && Array.isArray(step.table) ? step.table : [];
  const data = step && Array.isArray(step.data) ? step.data : [];
  const isBuild = step && step.line === 2;
  const isRow = step && step.line === 3;
  const isFinal = step && step.line === 0;
  const currentRow = isRow && data.length >= 2 ? data[0] : null;
  const rowFloors = isRow && data.length >= 2 ? data[1] : null;
  const answer = isFinal && data.length >= 1 ? data[0] : null;
  const eggs = solved ? solved.eggs : Number(eggsInput) || 0;
  const floors = solved ? solved.floors : Number(floorsInput) || 0;

  async function runSolve() {
    const validationError = validateEggDrop(eggsInput, floorsInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/dp/eggdrop', {
        value: Number(eggsInput.trim()),
        target: Number(floorsInput.trim()),
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this problem.');
      }
      setSteps(list);
      setSolved({
        eggs: Number(eggsInput.trim()),
        floors: Number(floorsInput.trim()),
      });
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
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

  // The current row is amber; on the final step the last
  // row (the one that reaches N) is green.
  function cellClass(row) {
    if (isRow && row === currentRow) return 'dp-cell dp-current';
    if (isFinal && row === table.length - 1) return 'dp-cell dp-final';
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Egg Drop <FavoriteButton moduleKey='eggdrop' /></h2>
      <p className="note">
        How many drops to find the critical floor with K eggs
        and N floors? The table flips the question: dp[m][k]
        is the most floors m moves and k eggs can test. Add
        rows until dp[m][K] reaches N — that m is the answer.
        The demo (2 eggs, 6 floors) needs 3 moves.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Eggs K (1–5):
          <input
            type="text"
            className="target-input"
            value={eggsInput}
            onChange={(e) => setEggsInput(e.target.value)}
            placeholder="2"
          />
        </label>
        <label>
          Floors N (1–30):
          <input
            type="text"
            className="target-input"
            value={floorsInput}
            onChange={(e) => setFloorsInput(e.target.value)}
            placeholder="6"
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
        <ShareButton
          getParams={() => ({ module: 'eggdrop', input: toPair(eggsInput, floorsInput) })}
        />
        <TraceExportButton
          moduleKey='eggdrop'
          algorithm='Egg Drop'
          getParams={() => ({ module: 'eggdrop', input: toPair(eggsInput, floorsInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="eggdrop"
        currentInput={toPair(eggsInput, floorsInput)}
        onLoad={(saved) => {
          const pair = parsePair(saved);
          if (pair) {
            setEggsInput(pair.eggs);
            setFloorsInput(pair.floors);
          }
        }}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('dp', 'eggdrop')} />

      {!hasSteps && (
        <p className="empty-note">
          No table yet — enter eggs and floors, then click Solve.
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
                <table className="dp-table" aria-label="Egg drop DP table">
                  <thead>
                    <tr>
                      <th scope="col">
                        <span className="dp-corner">moves \ eggs</span>
                      </th>
                      {Array.from({ length: eggs + 1 }, (_, k) => (
                        <th scope="col" key={k}>
                          {k} egg{k === 1 ? '' : 's'}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.map((row, m) => (
                      <tr key={m}>
                        <th scope="row" className="dp-row-label">
                          m={m}
                        </th>
                        {row.map((value, k) => (
                          <td key={k} className={cellClass(m)}>
                            {value == null ? '' : value}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {isBuild && (
                <p className="kmp-phase">
                  With 0 moves you can test 0 floors — need {floors}.
                </p>
              )}
              {isRow && currentRow !== null && rowFloors !== null && (
                <p className="kmp-phase">
                  Row m={currentRow}: with {currentRow} move{currentRow === 1 ? '' : 's'} and {eggs} egg{eggs === 1 ? '' : 's'} you can test {rowFloors} floor{rowFloors === 1 ? '' : 's'}
                  {rowFloors >= floors ? ` — enough for ${floors}!` : ` — need ${floors}.`}
                </p>
              )}
              {isFinal && answer !== null && (
                <p className="kmp-phase">
                  Minimum moves for {eggs} egg{eggs === 1 ? '' : 's'} and {floors} floor{floors === 1 ? '' : 's'}: {answer}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Egg Drop"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='eggdrop' subKey='eggdrop' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
