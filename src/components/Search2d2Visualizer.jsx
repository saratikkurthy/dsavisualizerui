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
import { parseMatrix, validateSearch2d2 } from '../lib/validateInput.js';

// Search a 2D Matrix II visualizer (Phase 33 —
// "Matrices v5"). Every row and every column is sorted
// ascending, so a staircase walk from the top-right corner
// finds the target: cell > target -> move left (the whole
// column below is bigger), cell < target -> move down (the
// whole row to the left is smaller).
//
// Step contract (design Track B2, sim-verified): 6 steps
// for the demo — 1 build + 4 checks + 1 final. Lines: build
// 2, check 3, final 0 — the pseudocode's line 1 is the
// overview line. Nodes are the cells, id = r*C+c, value =
// cell value, label = "r,c"; no edges. Build data = [0, 3]
// (start cell); check data = [r, c, value], highlight =
// [cell]; final data = [2, 2] when found, [-1, -1] when
// absent. The grid is drawn from the nodes; the current
// cell, the eliminated region (rows above / columns right
// of the staircase position), and the found cell read from
// step.data / step.highlight — never from message text.
//
// The demo (LeetCode 240): 4×4
// [[1,4,7,11],[2,5,8,12],[3,6,9,16],[10,13,14,17]],
// target 9 -> staircase (0,3)=11 -> (0,2)=7 -> (1,2)=8 ->
// (2,2)=9 found.

const PSEUDOCODE = [
  'search a 2D matrix II: rows and columns sorted — walk a staircase from the top-right corner',
  'build: start at the top-right corner (0, C−1)',
  'check: cell > target → move left; cell < target → move down; equal → found',
];

const DEFAULT_MATRIX = '1,4,7,11;2,5,8,12;3,6,9,16;10,13,14,17';
const DEFAULT_TARGET = '9';

// "matrix|target" -> { matrix, target }; a bare matrix keeps
// the default target. The board never contains "|", so the
// first "|" is the split (the Search2d precedent).
function parsePair(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const bar = raw.indexOf('|');
  if (bar < 0) return { matrix: raw, target: DEFAULT_TARGET };
  return {
    matrix: raw.slice(0, bar).trim(),
    target: raw.slice(bar + 1).trim() || DEFAULT_TARGET,
  };
}

function toPair(matrix, target) {
  return `${matrix}|${target}`;
}

export default function Search2d2Visualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=matrix|target&autorun=1.
  // A lecture "Try it live" input takes precedence over a
  // share link's input (the DP precedent). Params that fail
  // to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initial =
    parsePair(initialInput ?? shareParams.input) || {
      matrix: DEFAULT_MATRIX,
      target: DEFAULT_TARGET,
    };
  const [matrixInput, setMatrixInput] = useState(initial.matrix);
  const [targetInput, setTargetInput] = useState(initial.target);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The inputs the displayed trace was solved with — the
  // grid and the check panel read from here, so editing an
  // input after a run cannot mislabel the trace (the LRU
  // solvedOps precedent).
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
  const sorted =
    step && Array.isArray(step.sorted) ? step.sorted : [];
  const matrix = solved ? solved.matrix : [];
  const rows = matrix.length;
  const cols = rows > 0 ? matrix[0].length : 0;
  const isBuild = step && step.line === 2;
  const isCheck = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // [r, c] on the build and final steps; [r, c, value] on
  // check steps.
  const posR = data.length >= 2 ? data[0] : null;
  const posC = data.length >= 2 ? data[1] : null;
  const cellValue = isCheck && data.length >= 3 ? data[2] : null;
  const startValue =
    isBuild && posR !== null && posC !== null && matrix[posR]
      ? matrix[posR][posC]
      : null;
  const found = isFinal && posR !== null && posR >= 0;
  const foundId =
    found && cols > 0
      ? posR * cols + posC
      : sorted.length > 0
        ? sorted[0]
        : null;
  const checkCount = steps.filter((s) => s && s.line === 3).length;

  async function runSolve() {
    const validationError = validateSearch2d2(matrixInput, targetInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    const parsed = parseMatrix(matrixInput);
    const target = Number(String(targetInput).trim());
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/search2d2', {
        word: matrixInput.trim(),
        target,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this search.');
      }
      setSteps(list);
      setSolved({ matrix: parsed.grid, target });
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
    if (isFinal && foundId === id) return 'dp-cell dp-final';
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    // The staircase region still in play is rows >= r and
    // cols <= c; everything above or to the right of the
    // current position has been eliminated.
    if (posR !== null && posC !== null && cols > 0) {
      const r = Math.floor(id / cols);
      const c = id % cols;
      if (r < posR || c > posC) return 'dp-cell dp-empty';
    }
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Search a 2D Matrix II <FavoriteButton moduleKey='search2d2' /></h2>
      <p className="note">
        Rows and columns are both sorted, so start at the
        top-right corner: too big → move left, too small →
        move down. The demo finds 9 at (2,2) in 4 checks.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,4,7,11;2,5,8,12;3,6,9,16;10,13,14,17"
          />
        </label>
        <label>
          Target:
          <input
            type="text"
            className="target-input"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder="9"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Search Matrix'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'search2d2', input: toPair(matrixInput, targetInput) })}
        />
        <TraceExportButton
          moduleKey='search2d2'
          algorithm='Search a 2D Matrix II'
          getParams={() => ({ module: 'search2d2', input: toPair(matrixInput, targetInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="search2d2"
        currentInput={toPair(matrixInput, targetInput)}
        onLoad={(saved) => {
          const pair = parsePair(saved);
          if (pair) {
            setMatrixInput(pair.matrix);
            setTargetInput(pair.target);
          }
        }}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'search2d2')} />

      {!hasSteps && (
        <p className="empty-note">
          No search yet — enter a sorted matrix and a target, then click Search Matrix.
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
              {isBuild && posR !== null && posC !== null && startValue !== null && (
                <p className="kmp-phase">
                  Staircase from the top-right corner ({posR},{posC}) = {startValue} — searching for {solved.target}.
                </p>
              )}
              {isCheck && posR !== null && posC !== null && cellValue !== null && (
                <p className="kmp-phase">
                  Check ({posR},{posC}) = {cellValue}:
                  {cellValue === solved.target
                    ? ` found ${solved.target} at (${posR},${posC}).`
                    : cellValue > solved.target
                      ? ` ${cellValue} > ${solved.target}, so move left.`
                      : ` ${cellValue} < ${solved.target}, so move down.`}
                </p>
              )}
              {isFinal && found && (
                <p className="kmp-phase">
                  Found {solved.target} at ({posR},{posC}) in {checkCount} check{checkCount === 1 ? '' : 's'}.
                </p>
              )}
              {isFinal && !found && (
                <p className="kmp-phase">
                  {solved.target} is not in the matrix — the staircase walked off the edge after {checkCount} check{checkCount === 1 ? '' : 's'}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Search a 2D Matrix II"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='search2d2' subKey='search2d2' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
