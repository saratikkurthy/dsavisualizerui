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
import { parseMatrix, validateMatrix01 } from '../lib/validateInput.js';

// 01 Matrix visualizer (Phase 32 — "Matrices v4").
// For every cell, the distance to the nearest 0: a
// multi-source BFS seeded with every 0 cell at distance 0
// reaches each 1 cell at 1 + the distance of the cell that
// first reaches it — the first reach is the shortest path,
// so each cell settles exactly once.
//
// Step contract (design Track B3, sim-verified): 6 steps
// for the demo — 1 build + 4 settles + 1 final. Lines:
// build 2, settle 3, final 0 — the pseudocode's line 1 is
// the overview line. Nodes are the cells, id = r*C+c,
// value = the INPUT 0/1 (never mutates), label = "r,c";
// no edges. Build data = [0] (the seeded zeros); settle
// data = [r, c, dist], highlight = [cell], sorted =
// [settled cells so far]; final data = the flat distance
// matrix. The distances ride in step.data (the Maximal
// Square precedent): the visualizer accumulates them from
// the settle steps up to the current one and shows each
// settled cell's distance in the cell; on the final step
// the flat data matrix is read directly. The grid is
// drawn from the nodes; distances read from step.data —
// never from message text.
//
// The demo (LeetCode 542): 3×3 "0,0,0;0,1,0;1,1,1" —
// distances [[0,0,0],[0,1,0],[1,2,1]]. Settle order
// (cell id, dist): (4,1),(6,1),(8,1),(7,2).

const PSEUDOCODE = [
  '01 matrix: multi-source BFS from every 0 — each 1 gets the distance to its nearest 0',
  'build: queue every 0 cell at distance 0',
  'settle: the first BFS reach fixes a cell distance (neighbours up, right, down, left)',
];

const DEFAULT_MATRIX = '0,0,0;0,1,0;1,1,1';

export default function Matrix01Visualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=0,0,0;...&autorun=1.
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
  const isBuild = step && step.line === 2;
  const isSettle = step && step.line === 3;
  const isFinal = step && step.line === 0;
  const settleR = isSettle && data.length >= 3 ? data[0] : null;
  const settleC = isSettle && data.length >= 3 ? data[1] : null;
  const settleDist = isSettle && data.length >= 3 ? data[2] : null;
  const zeroCells = matrix.flat().filter((v) => v === 0).length;
  const oneCells = matrix.flat().filter((v) => v === 1).length;

  // cell id -> distance, accumulated from the settle steps
  // up to the current one (data = [r, c, dist]). The 0
  // cells are distance 0 from the start; the final step's
  // flat data matrix replaces the accumulation.
  const distOf = {};
  for (let i = 0; i <= stepIndex && i < steps.length; i += 1) {
    const s = steps[i];
    if (
      s &&
      s.line === 3 &&
      Array.isArray(s.data) &&
      s.data.length >= 3 &&
      cols > 0
    ) {
      distOf[s.data[0] * cols + s.data[1]] = s.data[2];
    }
  }
  if (isFinal && data.length === rows * cols && rows > 0) {
    data.forEach((d, id) => {
      distOf[id] = d;
    });
  }
  const settledOnes = Object.keys(distOf).filter(
    (id) => matrix[Math.floor(id / cols)][id % cols] === 1,
  ).length;
  const finalDistRows =
    isFinal && data.length === rows * cols && rows > 0
      ? Array.from({ length: rows }, (_, r) =>
          data.slice(r * cols, (r + 1) * cols),
        )
      : null;
  const maxDist = finalDistRows ? Math.max(...data) : null;

  async function runSolve() {
    const validationError = validateMatrix01(matrixInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/matrix01', {
        word: matrixInput.trim(),
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this matrix.');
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

  // A cell is settled once its distance is known: the 0
  // cells from the build, the 1 cells as their settle
  // steps land. Settled cells show their distance.
  function cellDist(id) {
    if (distOf[id] !== undefined) return distOf[id];
    const nd = byId[id];
    const value =
      nd !== undefined
        ? nd.value
        : matrix[Math.floor(id / cols)][id % cols];
    return value === 0 ? 0 : null;
  }

  function cellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    if (cellDist(id) !== null) return 'dp-cell dp-final';
    return 'dp-cell';
  }

  function cellText(id) {
    const d = cellDist(id);
    if (d !== null) return d;
    return byId[id] !== undefined
      ? byId[id].value
      : matrix[Math.floor(id / cols)][id % cols];
  }

  return (
    <section className="visualizer">
      <h2>01 Matrix <FavoriteButton moduleKey='matrix01' /></h2>
      <p className="note">
        The distance from every cell to its nearest 0: seed
        a BFS with all the 0 cells at once, and each 1 cell
        settles at the distance of the cell that first
        reaches it, plus one. The demo distances are
        [[0,0,0],[0,1,0],[1,2,1]].
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Binary matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 0,0,0;0,1,0;1,1,1"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Compute Distances'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'matrix01', input: matrixInput })}
        />
        <TraceExportButton
          moduleKey='matrix01'
          algorithm='01 Matrix'
          getParams={() => ({ module: 'matrix01', input: matrixInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="matrix01" currentInput={matrixInput} onLoad={setMatrixInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'matrix01')} />

      {!hasSteps && (
        <p className="empty-note">
          No distances yet — enter a binary matrix with at least one 0, then click Compute Distances.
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
                              {cellText(id)}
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
                  Seeding BFS with {zeroCells} zero cell{zeroCells === 1 ? '' : 's'} at distance 0 — {oneCells} cell{oneCells === 1 ? '' : 's'} to settle.
                </p>
              )}
              {isSettle && settleR !== null && settleDist !== null && (
                <p className="kmp-phase">
                  Settled ({settleR},{settleC}) at distance {settleDist} — {settledOnes} of {oneCells} ones settled.
                </p>
              )}
              {isFinal && finalDistRows && maxDist !== null && (
                <p className="kmp-phase">
                  Distances: [{finalDistRows.map((row) => `[${row.join(',')}]`).join(',')}] — every 1 is within {maxDist} of a 0.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — 01 Matrix"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='matrix01' subKey='matrix01' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
