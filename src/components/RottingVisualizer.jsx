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
import { parseMatrix, validateRotting } from '../lib/validateInput.js';

// Rotting Oranges visualizer (Phase 32 — "Matrices v4").
// How many minutes until every orange is rotten: a
// multi-source BFS seeded with every rotten orange (2) —
// each minute, rot spreads to fresh (1) neighbours
// (up, right, down, left), and a cell's minute is its BFS
// layer. A fresh orange cut off from all rot never rots.
//
// Step contract (design Track B4, sim-verified): 8 steps
// for the demo — 1 build + 6 rots + 1 final. Lines: build
// 2, rot 3, final 0 — the pseudocode's line 1 is the
// overview line. Nodes are the cells, id = r*C+c, value =
// the CURRENT cell value (1→2 as it rots — nodes.value
// MUTATES, the Set Zeroes precedent), label = "r,c"; no
// edges. Build data = [0]; rot data = [minute], highlight
// = [cell]; final data = [minutes] (4), or [-1] if a
// fresh orange can never rot. The grid is drawn from the
// nodes each step; the minute reads from step.data and
// the rot order accumulates from the rot steps'
// highlights — never from message text.
//
// The demo (LeetCode 994): 3×3 "2,1,1;1,1,0;0,1,1" —
// 4 minutes. Rot order (cell id, minute): (1,1),(3,1),
// (2,2),(4,2),(7,3),(8,4).

const PSEUDOCODE = [
  'rotting oranges: multi-source BFS — each minute, rot spreads to fresh neighbours',
  'build: queue every rotten orange (2) at minute 0',
  'rot: a fresh orange (1) next to rot turns rotten; its minute is its BFS layer',
];

const DEFAULT_MATRIX = '2,1,1;1,1,0;0,1,1';

export default function RottingVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=2,1,1;...&autorun=1.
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
  // mislabel the trace (the LRU solvedOps precedent). The
  // grid's VALUES come from each step's nodes (they mutate);
  // the solved matrix only supplies the shape.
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
  const isRot = step && step.line === 3;
  const isFinal = step && step.line === 0;
  const minute = isRot && data.length >= 1 ? data[0] : null;
  const totalMinutes = isFinal && data.length >= 1 ? data[0] : null;
  const currentCell = highlighted.length > 0 ? highlighted[0] : null;
  const freshCells = matrix.flat().filter((v) => v === 1).length;
  const rottenCells = matrix.flat().filter((v) => v === 2).length;

  // The rot order up to the current step: [cell id, minute]
  // pairs accumulated from the rot steps (highlight + data).
  const rotOrder = [];
  for (let i = 0; i <= stepIndex && i < steps.length; i += 1) {
    const s = steps[i];
    if (
      s &&
      s.line === 3 &&
      Array.isArray(s.highlight) &&
      s.highlight.length > 0 &&
      Array.isArray(s.data) &&
      s.data.length > 0
    ) {
      rotOrder.push([s.highlight[0], s.data[0]]);
    }
  }

  async function runSolve() {
    const validationError = validateRotting(matrixInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/rotting', {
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

  // The current cell stays distinct (dp-current); rotten
  // cells (value 2, from the mutating nodes) are green
  // (dp-final); empty cells are dimmed (dp-empty).
  function cellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    const nd = byId[id];
    const value =
      nd !== undefined
        ? nd.value
        : matrix[Math.floor(id / cols)][id % cols];
    if (value === 2) return 'dp-cell dp-final';
    if (value === 0) return 'dp-cell dp-empty';
    return 'dp-cell';
  }

  // The (r, c) of a flat index, from the solved shape.
  function rc(id) {
    if (cols === 0) return [0, 0];
    return [Math.floor(id / cols), id % cols];
  }

  const rotOrderText = rotOrder
    .map(([id, m]) => `(${rc(id)[0]},${rc(id)[1]})@${m}`)
    .join(', ');

  return (
    <section className="visualizer">
      <h2>Rotting Oranges <FavoriteButton moduleKey='rotting' /></h2>
      <p className="note">
        How many minutes until every orange is rotten: seed
        a BFS with all the rotten oranges, and each minute
        the rot spreads to fresh neighbours — a cell rots
        at its BFS layer. The demo grid takes 4 minutes.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Grid — 0 empty, 1 fresh, 2 rotten (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 2,1,1;1,1,0;0,1,1"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Rot Oranges'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'rotting', input: matrixInput })}
        />
        <TraceExportButton
          moduleKey='rotting'
          algorithm='Rotting Oranges'
          getParams={() => ({ module: 'rotting', input: matrixInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="rotting" currentInput={matrixInput} onLoad={setMatrixInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'rotting')} />

      {!hasSteps && (
        <p className="empty-note">
          No rot yet — enter a grid of 0 (empty), 1 (fresh) and 2 (rotten), then click Rot Oranges.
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
              {isBuild && rows > 0 && (
                <p className="kmp-phase">
                  Minute 0: {rottenCells} rotten orange{rottenCells === 1 ? '' : 's'} seeded; {freshCells} fresh to rot.
                </p>
              )}
              {isRot && currentCell !== null && minute !== null && (
                <p className="kmp-phase">
                  Minute {minute}: orange at ({rc(currentCell)[0]},{rc(currentCell)[1]}) rotted — rot order so far: {rotOrderText}.
                </p>
              )}
              {isFinal && totalMinutes !== null && totalMinutes >= 0 && (
                <p className="kmp-phase">
                  All oranges rotten in {totalMinutes} minute{totalMinutes === 1 ? '' : 's'} — rot order: {rotOrderText}.
                </p>
              )}
              {isFinal && totalMinutes !== null && totalMinutes < 0 && (
                <p className="kmp-phase">
                  −1: a fresh orange can never rot — it is cut off from the rot.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Rotting Oranges"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='rotting' subKey='rotting' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
