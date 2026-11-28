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
import { parseMatrix, validateGameOfLife } from '../lib/validateInput.js';

// Game of Life visualizer (Phase 33 — "Matrices v5").
// One generation of Conway's Game of Life: every cell
// counts its 8 live neighbours (out of bounds = dead), a
// live cell survives with 2 or 3, a dead cell is born with
// exactly 3, and all cells update together.
//
// Step contract (design Track B1, sim-verified): 18 steps
// for the demo — 1 build + 16 cells + 1 final. Lines: build
// 2, cell 3, final 0 — the pseudocode's line 1 is the
// overview line. Nodes are the cells, id = r*C+c, value =
// the CURRENT generation during the cell steps and the NEXT
// generation on the final step (nodes.value mutates only
// on the final step), label = "r,c"; no edges. Build data
// = [live cells]; cell data = [r, c, liveNeighbors,
// nextState], highlight = [cell]; final data = [live cells
// next generation]. The grid is drawn from the nodes each
// step; the neighbour count and next state read from
// step.data, the births/deaths from the build vs final
// nodes — never from message text.
//
// The demo: 4×4 vertical blinker
// "0,1,0,0;0,1,0,0;0,1,0,0;0,0,0,0" -> horizontal blinker
// on row 1. Births (1,0),(1,2); deaths (0,1),(2,1); 3 live
// cells before and after.

const PSEUDOCODE = [
  'game of life: one generation — every cell counts its 8 neighbours, then all cells update together',
  'build: count the live cells in the current generation',
  'cell: live with 2–3 neighbours survives; dead with exactly 3 is born; otherwise dead',
];

const DEFAULT_MATRIX = '0,1,0,0;0,1,0,0;0,1,0,0;0,0,0,0';

export default function GameOfLifeVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=0,1,0,0;...&autorun=1.
  // A lecture "Try it live" input takes precedence over a
  // share link's input (the DP precedent). Params that fail
  // to parse are ignored (the defaults are used).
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
  // The grid's VALUES come from each step's nodes (the
  // current generation, then the next on the final step);
  // solved only supplies the shape.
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
  const matrix = solvedMatrix || [];
  const rows = matrix.length;
  const cols = rows > 0 ? matrix[0].length : 0;
  const isBuild = step && step.line === 2;
  const isCell = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // [r, c, liveNeighbors, nextState] on cell steps; [live
  // cells] on the build and final steps.
  const cellR = isCell && data.length >= 4 ? data[0] : null;
  const cellC = isCell && data.length >= 4 ? data[1] : null;
  const liveNbrs = isCell && data.length >= 4 ? data[2] : null;
  const nextState = isCell && data.length >= 4 ? data[3] : null;
  const liveCount =
    (isBuild || isFinal) && data.length >= 1 ? data[0] : null;
  const currentCell = highlighted.length > 0 ? highlighted[0] : null;
  const currentState =
    currentCell !== null && byId[currentCell] !== undefined
      ? byId[currentCell].value
      : null;

  // Births and deaths, derived by comparing the final
  // step's nodes (next generation) with the build step's
  // nodes (current generation).
  const buildNodes =
    steps.length > 0 && Array.isArray(steps[0].nodes) ? steps[0].nodes : [];
  const finalNodes =
    steps.length > 0 && Array.isArray(steps[steps.length - 1].nodes)
      ? steps[steps.length - 1].nodes
      : [];
  const births = [];
  const deaths = [];
  if (isFinal && cols > 0) {
    const before = {};
    buildNodes.forEach((n) => {
      before[n.id] = n.value;
    });
    finalNodes.forEach((n) => {
      const rc = `(${Math.floor(n.id / cols)},${n.id % cols})`;
      if (before[n.id] === 0 && n.value === 1) births.push(rc);
      if (before[n.id] === 1 && n.value === 0) deaths.push(rc);
    });
  }

  async function runSolve() {
    const validationError = validateGameOfLife(matrixInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/gameoflife', {
        word: matrixInput.trim(),
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this grid.');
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

  // Live cells (value 1 in the displayed generation) are
  // shaded; the cell being evaluated stays distinct.
  function cellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    if (byId[id] !== undefined && byId[id].value === 1) {
      return 'dp-cell dp-final';
    }
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Game of Life <FavoriteButton moduleKey='gameoflife' /></h2>
      <p className="note">
        One generation of Conway&apos;s Game of Life: a live
        cell with 2 or 3 live neighbours survives, a dead
        cell with exactly 3 is born, and every cell updates
        at once. The demo vertical blinker flips to a
        horizontal one.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Binary grid (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 0,1,0,0;0,1,0,0;0,1,0,0;0,0,0,0"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Next Generation'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'gameoflife', input: matrixInput })}
        />
        <TraceExportButton
          moduleKey='gameoflife'
          algorithm='Game of Life'
          getParams={() => ({ module: 'gameoflife', input: matrixInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="gameoflife" currentInput={matrixInput} onLoad={setMatrixInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'gameoflife')} />

      {!hasSteps && (
        <p className="empty-note">
          No generation yet — enter a binary grid, then click Next Generation.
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
                <table className="dp-table" aria-label="Grid">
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
              {isBuild && liveCount !== null && (
                <p className="kmp-phase">
                  Generation 0: {liveCount} live cell{liveCount === 1 ? '' : 's'} — computing the next generation cell by cell.
                </p>
              )}
              {isCell && cellR !== null && liveNbrs !== null && nextState !== null && currentState !== null && (
                <p className="kmp-phase">
                  Cell ({cellR},{cellC}): {liveNbrs} live neighbours — {currentState === 1 ? 'alive' : 'dead'} → {nextState === 1 ? 'alive' : 'dead'}
                  {currentState === 1 && nextState === 0
                    ? ' (dies).'
                    : currentState === 0 && nextState === 1
                      ? ' (born).'
                      : currentState === 1
                        ? ' (survives).'
                        : ' (stays dead).'}
                </p>
              )}
              {isFinal && liveCount !== null && (
                <p className="kmp-phase">
                  Next generation: {liveCount} live cell{liveCount === 1 ? '' : 's'}
                  {births.length > 0 ? ` — births ${births.join(', ')}` : ''}
                  {deaths.length > 0 ? `; deaths ${deaths.join(', ')}` : ''}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Game of Life"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='gameoflife' subKey='gameoflife' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
