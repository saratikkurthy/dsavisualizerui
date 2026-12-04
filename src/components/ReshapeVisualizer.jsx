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
import { parseMatrix, validateReshape } from '../lib/validateInput.js';

// Reshape Matrix visualizer (Phase 34 — "Matrices v6").
// Flatten a matrix row by row, then refill a new shape row
// by row — the element order never changes, only the row
// breaks move (LeetCode 566).
//
// Step contract (design Track C3, sim-verified): 8 steps for
// the demo — 1 build + 6 moves + 1 final. Lines: build 2,
// move 3, final 0 — the pseudocode's line 1 is the overview
// line. Nodes are the NEW grid's cells, id = r*newCols+c,
// value = the moved element (0 = still empty), label =
// "r,c"; no edges. Move data = [flatIdx, newR, newC, value],
// highlight = [cell]. The grid is drawn from the nodes each
// step (0 renders blank); the current cell, its flat index
// and its value read from step.data / step.highlight —
// never from message text.
//
// The demo: [[1,2],[3,4],[5,6]] (3x2) reshaped to 2x3 ->
// [[1,2,3],[4,5,6]].

const PSEUDOCODE = [
  'reshape: flatten the matrix row by row, then refill the new shape row by row',
  'build: new grid starts empty',
  'move: take the next flattened element into the next new cell',
];

const DEFAULT_MATRIX = '1,2;3,4;5,6';
const DEFAULT_ROWS = '2';
const DEFAULT_COLS = '3';

// "matrix|newRows|newCols" -> { matrix, newRows, newCols };
// a bare matrix keeps the default shape. The board never
// contains "|", so the "|"s are the splits (the Search2d2
// precedent, extended to two extra fields).
function parseTriple(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const parts = raw.split('|').map((s) => s.trim());
  return {
    matrix: parts[0],
    newRows: parts[1] || DEFAULT_ROWS,
    newCols: parts[2] || DEFAULT_COLS,
  };
}

function toTriple(matrix, newRows, newCols) {
  return `${matrix}|${newRows}|${newCols}`;
}

// "[[1, 2, 3], [4, 5, 6]]" for a grid.
function fmtGrid(grid) {
  return `[${grid.map((row) => `[${row.join(', ')}]`).join(', ')}]`;
}

export default function ReshapeVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=matrix|rows|cols&
  // autorun=1. A lecture "Try it live" input (the bare
  // matrix) takes precedence over a share link's input (the
  // DP precedent). Params that fail to parse are ignored
  // (the defaults are used).
  const shareParams = parseShareParams();
  const initial =
    parseTriple(initialInput ?? shareParams.input) || {
      matrix: DEFAULT_MATRIX,
      newRows: DEFAULT_ROWS,
      newCols: DEFAULT_COLS,
    };
  const [matrixInput, setMatrixInput] = useState(initial.matrix);
  const [rowsInput, setRowsInput] = useState(initial.newRows);
  const [colsInput, setColsInput] = useState(initial.newCols);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The inputs the displayed trace was solved with — the
  // grid shape and the phase lines read from here, so
  // editing an input after a run cannot mislabel the trace
  // (the LRU solvedOps precedent). The cell VALUES come
  // from each step's nodes.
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
  const newRows = solved ? solved.newRows : 0;
  const newCols = solved ? solved.newCols : 0;
  const isBuild = step && step.line === 2;
  const isMove = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // [flatIdx, newR, newC, value] on move steps.
  const flatIdx = isMove && data.length >= 4 ? data[0] : null;
  const cellR = isMove && data.length >= 4 ? data[1] : null;
  const cellC = isMove && data.length >= 4 ? data[2] : null;
  const cellValue = isMove && data.length >= 4 ? data[3] : null;
  // The new grid as it stands on this step (for the final
  // phase line).
  const outGrid = Array.from({ length: newRows }, (_, r) =>
    Array.from({ length: newCols }, (_, c) => {
      const id = r * newCols + c;
      return byId[id] !== undefined ? byId[id].value : 0;
    }),
  );

  async function runSolve() {
    const validationError = validateReshape(matrixInput, rowsInput, colsInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    const parsed = parseMatrix(matrixInput);
    const newRowsValue = Number(String(rowsInput).trim());
    const newColsValue = Number(String(colsInput).trim());
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/reshape', {
        word: matrixInput.trim(),
        value: newRowsValue,
        target: newColsValue,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this reshape.');
      }
      setSteps(list);
      setSolved({
        matrix: parsed.grid,
        newRows: newRowsValue,
        newCols: newColsValue,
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

  // The cell just filled stays distinct; cells already
  // filled are shaded; empty cells (value 0) render blank.
  function cellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    if (byId[id] !== undefined && byId[id].value !== 0) {
      return 'dp-cell dp-final';
    }
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Reshape Matrix <FavoriteButton moduleKey='reshape' /></h2>
      <p className="note">
        Flatten the matrix row by row, then refill the new
        shape row by row — the order never changes, only the
        row breaks move. The demo 3×2 becomes a 2×3.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,2;3,4;5,6"
          />
        </label>
        <label>
          New rows:
          <input
            type="text"
            className="target-input"
            value={rowsInput}
            onChange={(e) => setRowsInput(e.target.value)}
            placeholder="2"
          />
        </label>
        <label>
          New columns:
          <input
            type="text"
            className="target-input"
            value={colsInput}
            onChange={(e) => setColsInput(e.target.value)}
            placeholder="3"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Reshape'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'reshape', input: toTriple(matrixInput, rowsInput, colsInput) })}
        />
        <TraceExportButton
          moduleKey='reshape'
          algorithm='Reshape Matrix'
          getParams={() => ({ module: 'reshape', input: toTriple(matrixInput, rowsInput, colsInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="reshape"
        currentInput={toTriple(matrixInput, rowsInput, colsInput)}
        onLoad={(saved) => {
          const triple = parseTriple(saved);
          if (triple) {
            setMatrixInput(triple.matrix);
            setRowsInput(triple.newRows);
            setColsInput(triple.newCols);
          }
        }}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'reshape')} />

      {!hasSteps && (
        <p className="empty-note">
          No reshape yet — enter a matrix and a new shape, then click Reshape.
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
                <table className="dp-table" aria-label="Reshaped matrix">
                  <tbody>
                    {Array.from({ length: newRows }, (_, r) => (
                      <tr key={r}>
                        {Array.from({ length: newCols }, (_, c) => {
                          const id = r * newCols + c;
                          const v =
                            byId[id] !== undefined ? byId[id].value : 0;
                          return (
                            <td key={c} className={cellClass(id)}>
                              {v !== 0 ? v : ''}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {isBuild && solved && (
                <p className="kmp-phase">
                  Flatten the {solved.matrix.length}×{solved.matrix[0].length} matrix row by row, then refill a {newRows}×{newCols} grid.
                </p>
              )}
              {isMove && flatIdx !== null && cellValue !== null && (
                <p className="kmp-phase">
                  Element #{flatIdx + 1} (flat index {flatIdx}) = {cellValue} → new cell ({cellR},{cellC}).
                </p>
              )}
              {isFinal && (
                <p className="kmp-phase">
                  Reshaped to {newRows}×{newCols}: {fmtGrid(outGrid)}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Reshape Matrix"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='reshape' subKey='reshape' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
