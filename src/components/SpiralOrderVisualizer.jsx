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

// Spiral Order visualizer (Phase 28) — read a matrix in
// spiral order by walking its boundaries: top, right, bottom,
// left, then shrink the edges and repeat. One boundary step per
// boundary (line 2): `highlight` = the boundary cells IN VISIT
// ORDER, `data` = [values collected so far] (growing). The
// final step (line 0) carries the full list. The grid is drawn
// from the nodes (id = r*C+c, label = "r,c"); cells visited by
// earlier boundaries read from the accumulated highlights, and
// the collected-values list reads from step.data — never from
// message text. The boundary name (top/right/bottom/left)
// follows the step order: boundaries cycle top, right, bottom,
// left.

const PSEUDOCODE = [
  '# spiral order: walk the boundaries — top, right, bottom, left — then shrink',
  'walk one boundary per step, collecting the cells in visit order',
  'after each boundary, move its edge inward; stop when the edges cross',
];

const DEFAULT_MATRIX = '1,2,3,4;5,6,7,8;9,10,11,12';

const BOUNDARY_NAMES = ['top', 'right', 'bottom', 'left'];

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
  return { rows: rows.length, cols, values };
}

export default function SpiralOrderVisualizer({ initialInput }) {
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
  const collected =
    step && Array.isArray(step.data) ? step.data : [];
  const matrix = solvedMatrix || parseMatrix(matrixInput).values || [];
  const rows = matrix.length;
  const cols = rows > 0 ? matrix[0].length : 0;
  const isBoundary = step && step.line === 2;
  const isFinal = step && step.line === 0;
  // Cells visited by the boundaries up to and including this
  // step (boundaries never overlap, so the union is exact).
  const visitedSet = new Set();
  steps.slice(0, playback.stepIndex + 1).forEach((s) => {
    if (s.line === 2 && Array.isArray(s.highlight)) {
      s.highlight.forEach((id) => visitedSet.add(id));
    }
  });
  // Which boundary this step is (1-based among boundary steps):
  // boundaries cycle top, right, bottom, left.
  const boundaryOrdinal = steps
    .slice(0, playback.stepIndex + 1)
    .filter((s) => s.line === 2).length;
  const boundaryName = isBoundary
    ? BOUNDARY_NAMES[(boundaryOrdinal - 1) % 4]
    : null;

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
      const data = await postTrace('/api/matrix/spiralorder', {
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
    if (visitedSet.has(id)) return 'dp-cell dp-final';
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Spiral Order <FavoriteButton moduleKey='spiralorder' /></h2>
      <p className="note">
        Read a matrix in spiral order: walk the top row, the right
        column, the bottom row (right to left), then the left
        column (bottom to top) — then move each edge inward and
        repeat until the edges cross. Every cell is visited once:
        O(m·n) time, O(1) extra space.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,2,3,4;5,6,7,8;9,10,11,12"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Walk Spiral'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'spiralorder', input: matrixInput })}
        />
        <TraceExportButton
          moduleKey='spiralorder'
          algorithm='Spiral Order'
          getParams={() => ({ module: 'spiralorder', input: matrixInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="spiralorder" currentInput={matrixInput} onLoad={setMatrixInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'spiralorder')} />

      {!hasSteps && (
        <p className="empty-note">
          No spiral yet — enter a matrix, then click Walk Spiral.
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
              {isBoundary && boundaryName && (
                <p className="kmp-phase">
                  Boundary {boundaryOrdinal} ({boundaryName}):{' '}
                  {highlighted
                    .map((id) => (byId[id] ? byId[id].value : '?'))
                    .join(', ')}
                </p>
              )}
              {collected.length > 0 && (
                <p className="kmp-phase">
                  Collected: <strong>[{collected.join(', ')}]</strong>
                  {isFinal ? ' — spiral complete.' : ''}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Spiral Order"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='spiralorder' subKey='spiralorder' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
