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
import { parseMatrix, validateIslands } from '../lib/validateInput.js';

// Number of Islands visualizer (Phase 32 — "Matrices v4").
// Count the connected land masses in a binary grid: scan
// row-major, and from each unvisited land cell run a DFS
// that marks the whole island — one island per DFS start.
//
// Step contract (design Track B1, sim-verified): 9 steps
// for the demo — 1 build + 7 visits + 1 final. Lines: build
// 2, visit 3, final 0 — the pseudocode's line 1 is the
// overview line. Nodes are the cells, id = r*C+c, value =
// the input 0/1, label = "r,c"; no edges. Build data = [0];
// visit data = [island number], highlight = [cell], sorted
// = [visited cells so far]; final data = [island count],
// sorted = [all land cells]. Which island a visited cell
// belongs to is read from the visit steps themselves
// (highlight + data) — the visualizer accumulates the
// cell→island map over the steps up to the current one
// (the Matrix01 accumulation precedent) and shades each
// visited cell by its island number. The grid is drawn
// from the nodes; island numbers read from step.data —
// never from message text.
//
// The demo (LeetCode 200): 4×5
// "1,1,0,0,0;1,1,0,0,1;0,0,0,1,1;0,0,0,0,0" — 7 land cells,
// 2 islands. Visit order (cell ids): 0,1,6,5 (island 1),
// 9,14,13 (island 2).

const PSEUDOCODE = [
  'number of islands: scan the grid; each unvisited land cell starts a new island',
  'build: mark every cell unvisited; islands = 0',
  'visit: DFS from a land cell (neighbours up, right, down, left), marking its whole island',
];

const DEFAULT_MATRIX = '1,1,0,0,0;1,1,0,0,1;0,0,0,1,1;0,0,0,0,0';

// One shade per island number (island 1 = green, the
// dp-final green; the rest cycle). Visited cells get an
// inline background (the WordSearch cellStyle precedent)
// so each island reads as its own colour.
const ISLAND_COLORS = [
  '#22c55e',
  '#38bdf8',
  '#c084fc',
  '#fb923c',
  '#facc15',
  '#f472b6',
  '#2dd4bf',
  '#a3e635',
];

export default function IslandsVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=1,1,0;...&autorun=1.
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
  const sorted =
    step && Array.isArray(step.sorted) ? step.sorted : [];
  const matrix = solvedMatrix || [];
  const rows = matrix.length;
  const cols = rows > 0 ? matrix[0].length : 0;
  const isBuild = step && step.line === 2;
  const isVisit = step && step.line === 3;
  const isFinal = step && step.line === 0;
  const islandNo = isVisit && data.length >= 1 ? data[0] : null;
  const totalIslands = isFinal && data.length >= 1 ? data[0] : null;
  const currentCell = highlighted.length > 0 ? highlighted[0] : null;
  const landCells = matrix.flat().filter((v) => v === 1).length;

  // cell id -> island number, accumulated from the visit
  // steps up to the current one: each visit step carries
  // highlight = [cell] and data = [island number].
  const islandOf = {};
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
      islandOf[s.highlight[0]] = s.data[0];
    }
  }
  const visitedCount = Object.keys(islandOf).length;

  async function runSolve() {
    const validationError = validateIslands(matrixInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/islands', {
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

  // The current cell stays distinct (dp-current); visited
  // cells are shaded by island number via cellStyle; water
  // is dimmed (dp-empty).
  function cellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    const nd = byId[id];
    const value = nd !== undefined ? nd.value : matrix[Math.floor(id / cols)][id % cols];
    if (value === 0) return 'dp-cell dp-empty';
    return 'dp-cell';
  }

  function cellStyle(id) {
    if (highlightedSet.has(id)) return undefined;
    const n = islandOf[id];
    if (n === undefined) return undefined;
    const color = ISLAND_COLORS[(n - 1) % ISLAND_COLORS.length];
    return { background: color, borderColor: color, color: '#0d1117' };
  }

  // The (r, c) of a flat index, from the solved shape.
  function rc(id) {
    if (cols === 0) return [0, 0];
    return [Math.floor(id / cols), id % cols];
  }

  return (
    <section className="visualizer">
      <h2>Number of Islands <FavoriteButton moduleKey='islands' /></h2>
      <p className="note">
        Count the connected land masses: scan the grid, and
        from each unvisited land cell a DFS marks its whole
        island — one island per DFS start. The demo 4×5 grid
        has 7 land cells in 2 islands.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Binary grid (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,1,0,0,0;1,1,0,0,1;0,0,0,1,1;0,0,0,0,0"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Count Islands'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'islands', input: matrixInput })}
        />
        <TraceExportButton
          moduleKey='islands'
          algorithm='Number of Islands'
          getParams={() => ({ module: 'islands', input: matrixInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="islands" currentInput={matrixInput} onLoad={setMatrixInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'islands')} />

      {!hasSteps && (
        <p className="empty-note">
          No islands counted yet — enter a binary grid, then click Count Islands.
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
                            <td key={c} className={cellClass(id)} style={cellStyle(id)}>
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
                  Scanning a {rows}×{cols} grid — {landCells} land cells, 0 islands found so far.
                </p>
              )}
              {isVisit && currentCell !== null && islandNo !== null && (
                <p className="kmp-phase">
                  Cell ({rc(currentCell)[0]},{rc(currentCell)[1]}) — island {islandNo}; {visitedCount} of {landCells} land cells visited.
                </p>
              )}
              {isFinal && totalIslands !== null && (
                <p className="kmp-phase">
                  {totalIslands} island{totalIslands === 1 ? '' : 's'} in the {rows}×{cols} grid — {sorted.length} land cells.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Number of Islands"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='islands' subKey='islands' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
