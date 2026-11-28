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
import { parseMatrix, validateFloodFill } from '../lib/validateInput.js';

// Flood Fill visualizer (Phase 32 — "Matrices v4").
// Repaint the connected region around a start cell with a
// new colour: BFS from the start over cells equal to the
// start cell's original colour (neighbours up, right,
// down, left), repainting each cell as it is reached.
//
// Step contract (design Track B2, sim-verified): 12 steps
// for the demo — 1 build + 10 fills + 1 final. Lines: build
// 2, fill 3, final 0 — the pseudocode's line 1 is the
// overview line. Nodes are the cells, id = r*C+c, value =
// the CURRENT cell value (the grid after this fill —
// nodes.value MUTATES, the Set Zeroes precedent), label =
// "r,c"; no edges. Build data = [0] (original grid); fill
// data = [cells filled so far], highlight = [cell]; final
// data = [cells filled] (filled grid). If the start cell
// already has the new colour there are no fills: build +
// final only. The grid is drawn from the nodes each step;
// the filled-so-far set accumulates from the fill steps'
// highlights, and the counts read from step.data — never
// from message text.
//
// The demo (LeetCode 733): 3×4
// "1,1,1,1;1,1,0,1;1,0,1,1", start (1,1), new colour 2 —
// the ten 1s are all connected, so the result is all 2s
// except the 0s. Fill order (cell ids): 5,1,4,2,0,8,3,7,
// 11,10.

const PSEUDOCODE = [
  'flood fill: repaint the connected region around the start cell with the new colour',
  'build: note the start cell colour; queue the start cell',
  'fill: repaint the cell, queue its same-colour neighbours (up, right, down, left)',
];

const DEFAULT_MATRIX = '1,1,1,1;1,1,0,1;1,0,1,1';
const DEFAULT_START = '1,1';
const DEFAULT_COLOR = '2';

// "matrix|start|color" -> { matrix, start, color }; missing
// parts keep the defaults. The matrix never contains "|",
// so the splits are safe (the Search2d precedent).
function parseTriple(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const parts = raw.split('|').map((s) => s.trim());
  return {
    matrix: parts[0] || DEFAULT_MATRIX,
    start: parts[1] || DEFAULT_START,
    color: parts[2] || DEFAULT_COLOR,
  };
}

function toTriple(matrix, start, color) {
  return `${matrix}|${start}|${color}`;
}

export default function FloodFillVisualizer({ initialInput }) {
  // Share link params (Phase 11):
  // ?input=matrix|start|color&autorun=1. A lecture "Try it
  // live" input takes precedence over a share link's input
  // (the DP precedent). Params that fail to parse are
  // ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initial =
    parseTriple(initialInput ?? shareParams.input) || {
      matrix: DEFAULT_MATRIX,
      start: DEFAULT_START,
      color: DEFAULT_COLOR,
    };
  const [matrixInput, setMatrixInput] = useState(initial.matrix);
  const [startInput, setStartInput] = useState(initial.start);
  const [colorInput, setColorInput] = useState(initial.color);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The inputs the displayed trace was solved with — the grid
  // and the phase lines read from here, so editing an input
  // after a run cannot mislabel the trace (the LRU solvedOps
  // precedent). The grid's VALUES come from each step's
  // nodes (they mutate); solved only supplies the shape and
  // the start/colour facts.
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
  const matrix = solved ? solved.matrix : [];
  const rows = matrix.length;
  const cols = rows > 0 ? matrix[0].length : 0;
  const isBuild = step && step.line === 2;
  const isFill = step && step.line === 3;
  const isFinal = step && step.line === 0;
  const filledSoFar = (isFill || isFinal) && data.length >= 1 ? data[0] : null;
  const currentCell = highlighted.length > 0 ? highlighted[0] : null;
  // The total filled count, from the final step when the
  // trace has one (it always does) — used for "x of y".
  const lastStep = steps.length > 0 ? steps[steps.length - 1] : null;
  const totalFilled =
    lastStep && lastStep.line === 0 && Array.isArray(lastStep.data) && lastStep.data.length >= 1
      ? lastStep.data[0]
      : null;

  // Cells filled up to the current step, accumulated from
  // the fill steps' highlights.
  const filledSet = new Set();
  for (let i = 0; i <= stepIndex && i < steps.length; i += 1) {
    const s = steps[i];
    if (s && s.line === 3 && Array.isArray(s.highlight)) {
      s.highlight.forEach((id) => filledSet.add(id));
    }
  }

  async function runSolve() {
    const validationError = validateFloodFill(matrixInput, startInput, colorInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    const parsed = parseMatrix(matrixInput);
    const [sr, sc] = startInput
      .trim()
      .split(',')
      .map((s) => Number(s.trim()));
    const color = Number(String(colorInput).trim());
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/floodfill', {
        word: matrixInput.trim(),
        startCell: [sr, sc],
        value: color,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this fill.');
      }
      setSteps(list);
      setSolved({
        matrix: parsed.grid,
        start: [sr, sc],
        startColor: parsed.grid[sr][sc],
        color,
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

  function cellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    if (filledSet.has(id)) return 'dp-cell dp-final';
    return 'dp-cell';
  }

  // The (r, c) of a flat index, from the solved shape.
  function rc(id) {
    if (cols === 0) return [0, 0];
    return [Math.floor(id / cols), id % cols];
  }

  return (
    <section className="visualizer">
      <h2>Flood Fill <FavoriteButton moduleKey='floodfill' /></h2>
      <p className="note">
        Repaint the connected region around the start cell:
        BFS spreads from the start over cells of the same
        colour, repainting each one. The demo starts at
        (1,1) with colour 2 and repaints all ten 1s.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Grid (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,1,1,1;1,1,0,1;1,0,1,1"
          />
        </label>
        <label>
          Start cell (row,col):
          <input
            type="text"
            className="target-input"
            value={startInput}
            onChange={(e) => setStartInput(e.target.value)}
            placeholder="1,1"
          />
        </label>
        <label>
          New colour:
          <input
            type="text"
            className="target-input"
            value={colorInput}
            onChange={(e) => setColorInput(e.target.value)}
            placeholder="2"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Flood Fill'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'floodfill', input: toTriple(matrixInput, startInput, colorInput) })}
        />
        <TraceExportButton
          moduleKey='floodfill'
          algorithm='Flood Fill'
          getParams={() => ({ module: 'floodfill', input: toTriple(matrixInput, startInput, colorInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="floodfill"
        currentInput={toTriple(matrixInput, startInput, colorInput)}
        onLoad={(saved) => {
          const triple = parseTriple(saved);
          if (triple) {
            setMatrixInput(triple.matrix);
            setStartInput(triple.start);
            setColorInput(triple.color);
          }
        }}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'floodfill')} />

      {!hasSteps && (
        <p className="empty-note">
          No fill yet — enter a grid, a start cell and a colour, then click Flood Fill.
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
              {isBuild && solved && (
                <p className="kmp-phase">
                  Flood fill from ({solved.start[0]},{solved.start[1]}) with colour {solved.color} — the start cell is colour {solved.startColor}.
                </p>
              )}
              {isFill && currentCell !== null && filledSoFar !== null && (
                <p className="kmp-phase">
                  Filled ({rc(currentCell)[0]},{rc(currentCell)[1]}) with {solved.color} — {filledSoFar}{totalFilled !== null ? ` of ${totalFilled}` : ''} cells filled.
                </p>
              )}
              {isFinal && filledSoFar !== null && (
                <p className="kmp-phase">
                  Flood fill complete — {filledSoFar} cell{filledSoFar === 1 ? '' : 's'} repainted to {solved.color}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Flood Fill"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='floodfill' subKey='floodfill' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
