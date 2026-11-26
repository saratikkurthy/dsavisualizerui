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
import { parseMatrixSmall, validateTranspose } from '../lib/validateInput.js';

// Transpose Matrix visualizer (Phase 31 — "Matrices v3").
// Flip the matrix over its main diagonal: rows become
// columns, so an m×n matrix becomes n×m. Non-square input
// is the point — the demo is 2×3 -> 3×2.
//
// Step contract (design Track D, sim-verified): 8 steps for
// the demo — 1 build + 6 copies + 1 final. Lines: build 2,
// copy 3, final 0 — the pseudocode's line 1 is the overview
// line. Nodes are the TARGET cells (3×2, id = r*2+c),
// value 0 for not-yet-copied cells; no edges. Build data =
// [source rows, source cols]; copy data = [copied count],
// highlight = [target cell just written], sorted = [target
// cells written so far]; final data = [new rows, new cols].
// Copy order is row-major over the source: (0,0)=1,
// (0,1)=2, (0,2)=3, (1,0)=4, (1,1)=5, (1,2)=6, landing on
// target ids [0, 2, 4, 1, 3, 5]. The grid is drawn from the
// nodes; unwritten cells (value 0 and not in sorted) render
// blank — a copied 0 IS in sorted, so it renders as 0.
// The step's meaning reads from step.data — never from
// message text.
//
// The demo: "1,2,3;4,5,6" -> [[1,4],[2,5],[3,6]].

const PSEUDOCODE = [
  'transpose: flip the matrix over its main diagonal — rows become columns',
  'build: an empty (cols × rows) target grid',
  'copy each cell (r,c) to (c,r) in row-major source order',
];

const DEFAULT_MATRIX = '1,2,3;4,5,6';

export default function TransposeVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=1,2,3;4,5,6&autorun=1.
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
  const sorted =
    step && Array.isArray(step.sorted) ? step.sorted : [];
  const sortedSet = new Set(sorted);
  // Source shape; the target grid is cols × rows.
  const source = solvedMatrix || [];
  const sourceRows = source.length;
  const sourceCols = sourceRows > 0 ? source[0].length : 0;
  const rows = sourceCols;
  const cols = sourceRows;
  const isBuild = step && step.line === 2;
  const isCopy = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // [source rows, source cols] on the build step; [copied
  // count] on copy steps; [new rows, new cols] on the final.
  const copied = isCopy && data.length >= 1 ? data[0] : null;
  const finalRows = isFinal && data.length >= 2 ? data[0] : null;
  const finalCols = isFinal && data.length >= 2 ? data[1] : null;
  // The target cell just written, and the source cell it came
  // from: target (tr, tc) <- source (tc, tr).
  const writtenId = highlighted.length > 0 ? highlighted[0] : null;
  const writtenTr = writtenId !== null && cols > 0 ? Math.floor(writtenId / cols) : null;
  const writtenTc = writtenId !== null && cols > 0 ? writtenId % cols : null;
  const writtenValue =
    writtenId !== null && byId[writtenId] !== undefined
      ? byId[writtenId].value
      : null;

  async function runSolve() {
    const validationError = validateTranspose(matrixInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/transpose', {
        word: matrixInput.trim(),
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this matrix.');
      }
      setSteps(list);
      const parsed = parseMatrixSmall(matrixInput);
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

  // Unwritten cells are blank: value 0 and not in sorted. A
  // copied 0 is in sorted, so it renders as 0.
  function isWritten(id) {
    return sortedSet.has(id);
  }

  function cellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    if (sortedSet.has(id)) return 'dp-cell dp-final';
    return 'dp-cell dp-empty';
  }

  function cellText(id) {
    const nd = byId[id];
    if (nd === undefined) return '';
    if (nd.value === 0 && !isWritten(id)) return '';
    return nd.value;
  }

  // The target matrix as it reads at this step, from the
  // nodes (blank for unwritten cells).
  const shownRows = [];
  for (let r = 0; r < rows; r += 1) {
    const row = [];
    for (let c = 0; c < cols; c += 1) {
      row.push(cellText(r * cols + c));
    }
    shownRows.push(row);
  }

  return (
    <section className="visualizer">
      <h2>Transpose Matrix <FavoriteButton moduleKey='transpose' /></h2>
      <p className="note">
        Flip the matrix over its main diagonal — rows become
        columns, so a 2×3 matrix becomes 3×2. The demo
        &quot;1,2,3;4,5,6&quot; becomes [[1,4],[2,5],[3,6]] in
        6 copies, row-major over the source.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,2,3;4,5,6"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Transpose'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'transpose', input: matrixInput })}
        />
        <TraceExportButton
          moduleKey='transpose'
          algorithm='Transpose Matrix'
          getParams={() => ({ module: 'transpose', input: matrixInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="transpose" currentInput={matrixInput} onLoad={setMatrixInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'transpose')} />

      {!hasSteps && (
        <p className="empty-note">
          No transpose yet — enter a matrix, then click Transpose.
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
                <table className="dp-table" aria-label="Transposed matrix">
                  <tbody>
                    {Array.from({ length: rows }, (_, r) => (
                      <tr key={r}>
                        {Array.from({ length: cols }, (_, c) => {
                          const id = r * cols + c;
                          return (
                            <td key={c} className={cellClass(id)}>
                              {cellText(id)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {isBuild && sourceRows > 0 && (
                <p className="kmp-phase">
                  Transposing a {sourceRows}×{sourceCols} matrix — the result is {sourceCols}×{sourceRows}, starting empty.
                </p>
              )}
              {isCopy && writtenId !== null && writtenTr !== null && (
                <p className="kmp-phase">
                  Copy ({writtenTc},{writtenTr}) = {writtenValue} to ({writtenTr},{writtenTc}) — {copied} of {sourceRows * sourceCols} copied.
                </p>
              )}
              {isFinal && finalRows !== null && (
                <p className="kmp-phase">
                  Transposed {sourceRows}×{sourceCols} → {finalRows}×{finalCols}: [{shownRows.map((row) => `[${row.join(',')}]`).join(',')}].
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Transpose Matrix"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='transpose' subKey='transpose' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
