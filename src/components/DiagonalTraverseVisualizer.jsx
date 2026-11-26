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
import { parseMatrixSmall, validateDiagonalTraverse } from '../lib/validateInput.js';

// Diagonal Traverse visualizer (Phase 31 — "Matrices v3").
// Walk the matrix in diagonals (LeetCode 498): start at
// (0,0) going up-right, bounce off the edges, flip
// direction at each edge, and keep going down-left —
// every cell visited exactly once.
//
// Step contract (design Track D, sim-verified): 11 steps
// for the demo — 1 build + 9 visits + 1 final. Lines:
// build 2, visit 3, final 0 — the pseudocode's line 1 is
// the overview line. Nodes are the cells, id = r*C+c,
// value = cell value, label = "r,c"; no edges. Build data
// = [0, 0]; visit data = [k, value] (k = the visit index),
// highlight = [current cell], sorted = [visited cell ids
// in order]; final data = [m*n]. The grid is drawn from
// the nodes; the visit order reads from step.sorted and
// the value from step.data — never from message text.
//
// The demo: 3×3 "1,2,3;4,5,6;7,8,9" -> the order
// [1, 2, 4, 7, 5, 3, 6, 8, 9].

const PSEUDOCODE = [
  'diagonal traverse: walk the matrix in diagonals, alternating up-right and down-left',
  'build: start at (0,0) going up-right',
  'visit the next cell: bounce off the edges, flip direction at each edge',
];

const DEFAULT_MATRIX = '1,2,3;4,5,6;7,8,9';

export default function DiagonalTraverseVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=1,2,3;4,5,6;7,8,9&autorun=1.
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
  const matrix = solvedMatrix || [];
  const rows = matrix.length;
  const cols = rows > 0 ? matrix[0].length : 0;
  const isBuild = step && step.line === 2;
  const isVisit = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // [k, value] on visit steps; [m*n] on the final step.
  const visitK = isVisit && data.length >= 2 ? data[0] : null;
  const visitValue = isVisit && data.length >= 2 ? data[1] : null;
  const total = isFinal && data.length >= 1 ? data[0] : null;
  const currentId = highlighted.length > 0 ? highlighted[0] : null;
  const currentRc =
    currentId !== null && cols > 0
      ? [Math.floor(currentId / cols), currentId % cols]
      : null;
  // The traversal order so far, as values, from sorted.
  const orderValues = sorted.map((id) =>
    byId[id] !== undefined ? byId[id].value : matrix[Math.floor(id / cols)]?.[id % cols],
  );

  async function runSolve() {
    const validationError = validateDiagonalTraverse(matrixInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/diagonaltraverse', {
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

  // The current cell stays distinct (dp-current) even though
  // it is already in sorted — in a traversal the highlight
  // is the position, and sorted is everything visited so far.
  function cellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    if (sortedSet.has(id)) return 'dp-cell dp-final';
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Diagonal Traverse <FavoriteButton moduleKey='diagonaltraverse' /></h2>
      <p className="note">
        Walk the matrix in diagonals: start at (0,0) going
        up-right, bounce off the edges and flip direction
        each time — every cell visited exactly once. The demo
        3×3 traverses as [1, 2, 4, 7, 5, 3, 6, 8, 9].
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,2,3;4,5,6;7,8,9"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Traverse'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'diagonaltraverse', input: matrixInput })}
        />
        <TraceExportButton
          moduleKey='diagonaltraverse'
          algorithm='Diagonal Traverse'
          getParams={() => ({ module: 'diagonaltraverse', input: matrixInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="diagonaltraverse" currentInput={matrixInput} onLoad={setMatrixInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'diagonaltraverse')} />

      {!hasSteps && (
        <p className="empty-note">
          No traversal yet — enter a matrix, then click Traverse.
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
              {isBuild && rows > 0 && (
                <p className="kmp-phase">
                  Traversing a {rows}×{cols} matrix diagonally — {rows * cols} cells, starting at (0,0) going up-right.
                </p>
              )}
              {isVisit && visitK !== null && visitValue !== null && currentRc && (
                <p className="kmp-phase">
                  Visit {visitK}: ({currentRc[0]},{currentRc[1]}) = {visitValue} — order so far: [{orderValues.join(', ')}].
                </p>
              )}
              {isFinal && total !== null && (
                <p className="kmp-phase">
                  Traversal complete: [{orderValues.join(', ')}] — {total} cells.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Diagonal Traverse"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='diagonaltraverse' subKey='diagonaltraverse' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
