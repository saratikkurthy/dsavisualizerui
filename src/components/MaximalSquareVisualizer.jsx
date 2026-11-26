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
import { parseMatrixSmall, validateMaximalSquare } from '../lib/validateInput.js';

// Maximal Square visualizer (Phase 31 — "Matrices v3").
// Given a binary matrix, find the largest square of 1s:
// dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1],
// dp[i-1][j-1]) when the cell is 1, else 0 — dp[i][j] is
// the side of the largest square ending at (i,j).
//
// Step contract (design Track D, sim-verified): 22 steps
// for the demo — 1 build + 20 cell steps + 1 final. Lines:
// build 2, cell 3, final 0 — the pseudocode's line 1 is
// the overview line. Nodes are the cells, id = r*C+c,
// value = the INPUT 0/1, label = "r,c"; no edges. Build
// data = [0, 0]; cell data = [i, j, dp[i][j], maxSide so
// far], highlight = [current cell], sorted = [cells of
// the current best square]; final data = [maxSide, area],
// sorted = [best square cells]. The dp value rides in
// step.data and shows in the cell's detail line — it is
// NOT put in nodes.value, which stays the input. The
// grid is drawn from the nodes; the dp and the best
// square read from step.data / step.sorted — never from
// message text.
//
// The demo (LeetCode 221): 4×5
// "1,0,1,0,0;1,0,1,1,1;1,1,1,1,1;1,0,0,1,0" — dp table
// [1,0,1,0,0] / [1,0,1,1,1] / [1,1,1,2,2] / [1,0,0,1,0];
// max side 2, area 4, best square top-left (1,2),
// bottom-right (2,3).

const PSEUDOCODE = [
  'maximal square: dp[i][j] = 1 + min of the three neighbours above, left, and diagonal',
  'build: a dp table of zeroes, same shape as the input',
  'scan row-major: cell 1 → dp = 1 + min(above, left, diagonal); cell 0 → dp = 0; track the largest dp',
];

const DEFAULT_MATRIX = '1,0,1,0,0;1,0,1,1,1;1,1,1,1,1;1,0,0,1,0';

export default function MaximalSquareVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=1,0,1,0,0;...&autorun=1.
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
  const isCell = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // [i, j, dp, maxSide] on cell steps; [maxSide, area] on
  // the final step.
  const cellI = isCell && data.length >= 4 ? data[0] : null;
  const cellJ = isCell && data.length >= 4 ? data[1] : null;
  const cellDp = isCell && data.length >= 4 ? data[2] : null;
  const maxSide = isCell && data.length >= 4 ? data[3] : null;
  const finalSide = isFinal && data.length >= 2 ? data[0] : null;
  const finalArea = isFinal && data.length >= 2 ? data[1] : null;
  const cellInput =
    cellI !== null && cellJ !== null && matrix[cellI]
      ? matrix[cellI][cellJ]
      : null;
  // The best square's corners, from sorted (the square's
  // cells, row-major ids).
  const bestTopLeft =
    sorted.length > 0 && cols > 0
      ? [
          Math.min(...sorted.map((id) => Math.floor(id / cols))),
          Math.min(...sorted.map((id) => id % cols)),
        ]
      : null;
  const bestBottomRight =
    sorted.length > 0 && cols > 0
      ? [
          Math.max(...sorted.map((id) => Math.floor(id / cols))),
          Math.max(...sorted.map((id) => id % cols)),
        ]
      : null;

  async function runSolve() {
    const validationError = validateMaximalSquare(matrixInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/maximalsquare', {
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

  // The current cell stays distinct (dp-current) even when
  // it is part of the best square — the highlight is the
  // cell being evaluated, and sorted is the best square.
  function cellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    if (sortedSet.has(id)) return 'dp-cell dp-final';
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Maximal Square <FavoriteButton moduleKey='maximalsquare' /></h2>
      <p className="note">
        Find the largest square of 1s: dp[i][j] is the side
        of the largest square ending at (i,j) — 1 plus the
        smallest of the three neighbours above, left, and
        diagonal, or 0 when the cell is 0. The demo 4×5
        matrix has max side 2, area 4, top-left (1,2).
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Binary matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,0,1,0,0;1,0,1,1,1;1,1,1,1,1;1,0,0,1,0"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Square'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'maximalsquare', input: matrixInput })}
        />
        <TraceExportButton
          moduleKey='maximalsquare'
          algorithm='Maximal Square'
          getParams={() => ({ module: 'maximalsquare', input: matrixInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="maximalsquare" currentInput={matrixInput} onLoad={setMatrixInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'maximalsquare')} />

      {!hasSteps && (
        <p className="empty-note">
          No square found yet — enter a binary matrix, then click Find Square.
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
                  Scanning a {rows}×{cols} binary matrix row by row — dp starts at 0 everywhere.
                </p>
              )}
              {isCell && cellI !== null && cellDp !== null && maxSide !== null && (
                <p className="kmp-phase">
                  Cell ({cellI},{cellJ}): input {cellInput}, dp = {cellDp} — max side so far {maxSide}.
                </p>
              )}
              {isCell && sorted.length > 0 && maxSide !== null && bestTopLeft && bestBottomRight && (
                <p className="kmp-phase">
                  Best square so far: side {maxSide}, top-left ({bestTopLeft[0]},{bestTopLeft[1]}), bottom-right ({bestBottomRight[0]},{bestBottomRight[1]}).
                </p>
              )}
              {isFinal && finalSide !== null && finalArea !== null && bestTopLeft && bestBottomRight && (
                <p className="kmp-phase">
                  Largest square: side {finalSide}, area {finalArea}, top-left ({bestTopLeft[0]},{bestTopLeft[1]}), bottom-right ({bestBottomRight[0]},{bestBottomRight[1]}).
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Maximal Square"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='maximalsquare' subKey='maximalsquare' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
