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
import { parseMatrix, validateToeplitz } from '../lib/validateInput.js';

// Toeplitz Check visualizer (Phase 34 — "Matrices v6"). A
// matrix is Toeplitz when every descending diagonal is
// constant — equivalently, every cell with r >= 1 and c >= 1
// equals its upper-left neighbour (LeetCode 766).
//
// Step contract (design Track C4, sim-verified): 6 steps for
// the demo — 1 build + 4 checks + 1 final. Lines: build 2,
// check 3, final 0 — the pseudocode's line 1 is the overview
// line. Nodes are the cells, id = r*C+c, value = the cell
// value, label = "r,c"; no edges. Check data = [r, c, ok],
// highlight = [id(r,c), id(r-1,c-1)]; final data = [1] when
// Toeplitz, [0] when not. The grid is drawn from the nodes;
// the compared pair and the ok flag read from step.data /
// step.highlight — never from message text.
//
// The demo: [[1,2,3],[4,1,2],[5,4,1]] -> checks (1,1,1),
// (1,2,1), (2,1,1), (2,2,1) — all match, Toeplitz.

const PSEUDOCODE = [
  'toeplitz check: every descending diagonal must be constant',
  'build: start comparing from cell (1,1)',
  'check: cell (r,c) must equal its upper-left neighbour (r−1,c−1)',
];

const DEFAULT_MATRIX = '1,2,3;4,1,2;5,4,1';

export default function ToeplitzVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=1,2,3;...&autorun=1.
  // A lecture "Try it live" input takes precedence over a
  // share link's input (the DP precedent). Params that fail
  // to parse are ignored (the default is used).
  const shareParams = parseShareParams();
  const initialMatrix = initialInput || shareParams.input || DEFAULT_MATRIX;
  const [matrixInput, setMatrixInput] = useState(initialMatrix);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The matrix the displayed trace was solved with — the
  // grid reads from here, so editing the input after a run
  // cannot mislabel the trace (the LRU solvedOps precedent).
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
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const matrix = solvedMatrix || [];
  const rows = matrix.length;
  const cols = rows > 0 ? matrix[0].length : 0;
  const isBuild = step && step.line === 2;
  const isCheck = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // [r, c, ok] on check steps; [1] / [0] on the final step.
  const cellR = isCheck && data.length >= 3 ? data[0] : null;
  const cellC = isCheck && data.length >= 3 ? data[1] : null;
  const cellOk = isCheck && data.length >= 3 ? data[2] : null;
  const cellId =
    cellR !== null && cellC !== null && cols > 0
      ? cellR * cols + cellC
      : null;
  const neighbourId =
    cellR !== null && cellC !== null && cols > 0
      ? (cellR - 1) * cols + (cellC - 1)
      : null;
  const cellValue =
    cellId !== null && byId[cellId] !== undefined
      ? byId[cellId].value
      : null;
  const neighbourValue =
    neighbourId !== null && byId[neighbourId] !== undefined
      ? byId[neighbourId].value
      : null;
  const checkSteps = steps.filter((s) => s && s.line === 3);
  const checkCount = checkSteps.length;
  const failCount = checkSteps.filter(
    (s) => Array.isArray(s.data) && s.data[2] === 0,
  ).length;
  const isToeplitz = isFinal && data.length >= 1 && data[0] === 1;

  async function runSolve() {
    const validationError = validateToeplitz(matrixInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/toeplitz', {
        word: matrixInput.trim(),
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this check.');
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

  // The compared cell stays distinct from its diagonal
  // neighbour; both come from highlight = [cell, neighbour].
  function cellClass(id) {
    if (highlighted.length >= 2 && highlighted[0] === id) {
      return 'dp-cell dp-current';
    }
    if (highlighted.length >= 2 && highlighted[1] === id) {
      return 'dp-cell dp-final';
    }
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Toeplitz Check <FavoriteButton moduleKey='toeplitz' /></h2>
      <p className="note">
        A Toeplitz matrix has constant descending diagonals:
        every cell must equal its upper-left neighbour. The
        demo passes all 4 diagonal checks.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,2,3;4,1,2;5,4,1"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Check Toeplitz'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'toeplitz', input: matrixInput })}
        />
        <TraceExportButton
          moduleKey='toeplitz'
          algorithm='Toeplitz Check'
          getParams={() => ({ module: 'toeplitz', input: matrixInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="toeplitz" currentInput={matrixInput} onLoad={setMatrixInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'toeplitz')} />

      {!hasSteps && (
        <p className="empty-note">
          No check yet — enter a matrix, then click Check Toeplitz.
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
              {isBuild && (
                <p className="kmp-phase">
                  Every cell from (1,1) on must equal its upper-left neighbour — {checkCount} diagonal check{checkCount === 1 ? '' : 's'} to run.
                </p>
              )}
              {isCheck && cellR !== null && cellOk !== null && cellValue !== null && neighbourValue !== null && (
                <p className="kmp-phase">
                  Cell ({cellR},{cellC}) = {cellValue} vs diagonal neighbour ({cellR - 1},{cellC - 1}) = {neighbourValue} — {cellOk === 1 ? 'match.' : 'mismatch!'}
                </p>
              )}
              {isFinal && isToeplitz && (
                <p className="kmp-phase">
                  Toeplitz: all {checkCount} diagonal checks passed.
                </p>
              )}
              {isFinal && !isToeplitz && (
                <p className="kmp-phase">
                  Not Toeplitz: {failCount} of {checkCount} diagonal check{checkCount === 1 ? '' : 's'} failed.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Toeplitz Check"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='toeplitz' subKey='toeplitz' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
