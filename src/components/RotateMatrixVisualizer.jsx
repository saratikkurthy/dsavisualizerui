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

// Rotate Matrix visualizer (Phase 28) — rotate a square
// matrix 90° clockwise, one 4-cycle at a time, layer by layer.
// One cycle step per cycle (line 2): `highlight` = the 4 cell
// ids of the cycle IN ROTATION ORDER, `data` = [cycle index
// 0..3]; the nodes carry the CURRENT cell value after the step
// (id = r*4+c for the 4×4 demo, label = "r,c"). The final step
// (line 0) carries data = [cycles done]. The visualizer draws
// the grid from the nodes and shows the cycle as an arrow chain
// highlight[0] → highlight[1] → highlight[2] → highlight[3]
// → highlight[0], with the values now sitting in those cells.

const PSEUDOCODE = [
  '# rotate a square matrix 90° clockwise, one layer at a time',
  'rotate each 4-cycle of a layer: top → right → bottom → left → top',
  'outer layers first, then inner; a 4×4 matrix has 4 cycles',
];

const DEFAULT_MATRIX = '1,2,3,4;5,6,7,8;9,10,11,12;13,14,15,16';

// "a,b,c;d,e,f" -> { rows, cols, values } or { error }.
function parseMatrix(text) {
  const raw = String(text || '').trim();
  if (!raw) return { error: 'Enter a matrix like "1,2;3,4".' };
  const rows = raw.split(';').map((row) => row.trim());
  if (rows.length < 2 || rows.length > 6) {
    return { error: 'The matrix needs 2–6 rows (separated by ";").' };
  }
  const values = [];
  for (const row of rows) {
    const cells = row.split(',').map((cell) => cell.trim());
    if (cells.length < 2 || cells.length > 6) {
      return { error: 'Each row needs 2–6 numbers (separated by ",").' };
    }
    const nums = cells.map((cell) => Number(cell));
    if (nums.some((v) => !Number.isInteger(v) || v < -999 || v > 999)) {
      return { error: 'Cells must be whole numbers from -999 to 999.' };
    }
    values.push(nums);
  }
  const cols = values[0].length;
  if (values.some((row) => row.length !== cols)) {
    return { error: 'Every row must have the same number of cells.' };
  }
  if (rows.length !== cols) {
    return { error: 'Rotate needs a square matrix (rows = columns).' };
  }
  return { rows: rows.length, cols, values };
}

export default function RotateMatrixVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=1,2,3,4;...&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's input (the DP precedent). Params that fail to parse
  // are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialMatrix =
    initialInput || shareParams.input || DEFAULT_MATRIX;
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
  const nodes =
    step && Array.isArray(step.nodes) ? step.nodes : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const highlightedSet = new Set(highlighted);
  const data = step && Array.isArray(step.data) ? step.data : [];
  const matrix = solvedMatrix || parseMatrix(matrixInput).values || [];
  const rows = matrix.length;
  const cols = rows > 0 ? matrix[0].length : 0;
  const isCycle = step && step.line === 2;
  const isFinal = step && step.line === 0;
  const cycleIndex = isCycle && data.length > 0 ? data[0] : null;
  // The cycle as an arrow chain of coordinates and of the values
  // now sitting in those cells (rotation order).
  const cycleLabels = highlighted.map((id) =>
    byId[id] ? `(${byId[id].label})` : String(id),
  );
  const cycleValues = highlighted.map((id) =>
    byId[id] ? byId[id].value : '?',
  );

  async function runSolve() {
    const parsed = parseMatrix(matrixInput);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/matrix/rotatematrix', {
        word: matrixInput.trim(),
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this matrix.');
      }
      setSteps(list);
      setSolvedMatrix(parsed.values);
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
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Rotate Matrix <FavoriteButton moduleKey='rotatematrix' /></h2>
      <p className="note">
        Rotate a square matrix 90° clockwise in place: each layer
        turns in 4-cycles — top goes to the right, right to the
        bottom, bottom to the left, left to the top. Every cell
        moves exactly once, so it is O(n²) time and O(1) extra
        space.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,2,3,4;5,6,7,8;9,10,11,12;13,14,15,16"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Rotate'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'rotatematrix', input: matrixInput })}
        />
        <TraceExportButton
          moduleKey='rotatematrix'
          algorithm='Rotate Matrix'
          getParams={() => ({ module: 'rotatematrix', input: matrixInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="rotatematrix" currentInput={matrixInput} onLoad={setMatrixInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'rotatematrix')} />

      {!hasSteps && (
        <p className="empty-note">
          No rotation yet — enter a square matrix, then click Rotate.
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
              {isCycle && highlighted.length === 4 && (
                <p className="kmp-phase">
                  Cycle {(cycleIndex ?? 0) + 1}:{' '}
                  {cycleLabels.join(' → ')} → {cycleLabels[0]}
                  <br />
                  Values move: {cycleValues.join(' → ')} → {cycleValues[0]}
                </p>
              )}
              {isFinal && (
                <p className="kmp-phase">
                  Rotation complete — the matrix is turned 90° clockwise.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Rotate Matrix"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='rotatematrix' subKey='rotatematrix' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
