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
import { validateSetZeroes } from '../lib/validateInput.js';

// Set Matrix Zeroes visualizer (Phase 29 — "Matrices v2").
// Given a matrix, set the whole row and column of every zero
// cell to zero — in O(1) extra space, using the first row and
// first column as the markers.
//
// Step contract (design §A, sim-verified): 5 steps for the
// demo — 1 build + 1 mark + 2 zero + 1 final. Lines: build 2,
// mark 2, zero 3, final 0 — the pseudocode's line 1 is the
// overview line. Nodes are the cells, id = r*C+c, value = the
// CURRENT cell value (after this step), label = "r,c"; no
// edges. Build data = [0] (zeroes found so far); mark data =
// [r, c] (the zero), highlight = [zero cell + the two marker
// cells]; zero-row data = [0, row], highlight = the row;
// zero-col data = [1, col], highlight = the column; final
// data = [zeroes found]. The markers are WRITES: the mark
// step changes the node values, it does not just highlight
// them. The grid is drawn from the nodes; the step's meaning
// reads from step.data — never from message text.
//
// The demo: 3×3, zero at (1,1) -> [[1,0,1],[0,0,0],[1,0,1]].
// Value progression (flat): build [1,1,1, 1,0,1, 1,1,1] ->
// mark [1,0,1, 0,0,1, 1,1,1] -> zero row 1 [1,0,1, 0,0,0,
// 1,1,1] -> zero col 1 [1,0,1, 0,0,0, 1,0,1].

const PSEUDOCODE = [
  'set matrix zeroes: use the first row and column as markers — O(1) extra space',
  'mark: scan for zeroes; record each zero row in the first column and each zero column in the first row',
  'zero: walk the rows, then the columns, writing 0 wherever a marker says so',
];

const DEFAULT_MATRIX = '1,1,1;1,0,1;1,1,1';

export default function SetZeroesVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=1,1,1;1,0,1;1,1,1&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's input (the DP precedent). Params that fail to parse
  // are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialMatrix = initialInput || shareParams.input || DEFAULT_MATRIX;
  const [matrixInput, setMatrixInput] = useState(initialMatrix);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The matrix the displayed trace was solved with — the grid
  // reads from here, so editing the input after a run cannot
  // mislabel the trace (the LRU solvedOps precedent).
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
  const stepIndex = playback.stepIndex;
  const nodes =
    step && Array.isArray(step.nodes) ? step.nodes : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const data = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const highlightedSet = new Set(highlighted);
  const matrix = solvedMatrix || [];
  const rows = matrix.length;
  const cols = rows > 0 ? matrix[0].length : 0;
  const isBuild = step && step.line === 2 && data.length === 1;
  const isMark = step && step.line === 2 && data.length === 2;
  const isZero = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // The mark step's zero (data = [r, c]) and the zero step's
  // [type, index] (type 0 = row, 1 = column).
  const markCell = isMark && data.length === 2 ? data : null;
  const zeroType = isZero && data.length === 2 ? data[0] : null;
  const zeroIndex = isZero && data.length === 2 ? data[1] : null;
  // Zeroes found so far: the build step carries [0], the
  // final step [Z]; the mark steps carry [r, c] instead.
  const zeroesFound =
    (isBuild || isFinal) && data.length === 1 ? data[0] : null;

  async function runSolve() {
    const validationError = validateSetZeroes(matrixInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/setzeroes', {
        word: matrixInput.trim(),
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this matrix.');
      }
      setSteps(list);
      // The displayed grid reads the CURRENT node values from
      // the step; the solved matrix only supplies the shape.
      const shape = matrixInput
        .trim()
        .split(';')
        .map((row) => row.split(',').map((cell) => Number(cell.trim())));
      setSolvedMatrix(shape);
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

  function cellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    const nd = byId[id];
    if (nd && nd.value === 0) return 'dp-cell dp-final';
    return 'dp-cell';
  }

  // The matrix as it reads at this step, from the nodes.
  const shownValues = [];
  for (let id = 0; id < rows * cols; id += 1) {
    shownValues.push(byId[id] !== undefined ? byId[id].value : null);
  }

  return (
    <section className="visualizer">
      <h2>Set Matrix Zeroes <FavoriteButton moduleKey='setzeroes' /></h2>
      <p className="note">
        Set the whole row and column of every zero cell to zero —
        without extra storage: the first row records which
        columns hold a zero, the first column records which rows
        do. The demo zero at (1,1) gives
        [[1,0,1],[0,0,0],[1,0,1]].
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,1,1;1,0,1;1,1,1"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Set Zeroes'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'setzeroes', input: matrixInput })}
        />
        <TraceExportButton
          moduleKey='setzeroes'
          algorithm='Set Matrix Zeroes'
          getParams={() => ({ module: 'setzeroes', input: matrixInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="setzeroes" currentInput={matrixInput} onLoad={setMatrixInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'setzeroes')} />

      {!hasSteps && (
        <p className="empty-note">
          No zeroes set yet — enter a matrix, then click Set Zeroes.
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
                  Scanning the {rows}×{cols} matrix for zeroes — {zeroesFound === 0 ? 'none found yet.' : `${zeroesFound} found.`}
                </p>
              )}
              {isMark && markCell && (
                <p className="kmp-phase">
                  Zero at ({markCell[0]},{markCell[1]}): markers written at (0,{markCell[1]}) and ({markCell[0]},0) — the matrix now reads [{shownValues.join(', ')}].
                </p>
              )}
              {isZero && zeroType === 0 && (
                <p className="kmp-phase">
                  Zeroing row {zeroIndex}: every cell in row {zeroIndex} becomes 0 — the matrix now reads [{shownValues.join(', ')}].
                </p>
              )}
              {isZero && zeroType === 1 && (
                <p className="kmp-phase">
                  Zeroing column {zeroIndex}: every cell in column {zeroIndex} becomes 0 — the matrix now reads [{shownValues.join(', ')}].
                </p>
              )}
              {isFinal && zeroesFound !== null && (
                <p className="kmp-phase">
                  Done — {zeroesFound} zero{zeroesFound === 1 ? '' : 's'} found, matrix [{shownValues.join(', ')}].
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Set Matrix Zeroes"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='setzeroes' subKey='setzeroes' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
