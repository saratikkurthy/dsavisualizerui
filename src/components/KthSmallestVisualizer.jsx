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
import { parseMatrix, validateKthSmallest } from '../lib/validateInput.js';

// Kth Smallest in a Sorted Matrix visualizer (Phase 33 —
// "Matrices v5"). Rows and columns are sorted, so binary
// search on the VALUE works: count the cells <= mid with a
// staircase count from the bottom-left; too few -> the kth
// smallest is above mid (lo = mid+1), else it is at most
// mid (hi = mid).
//
// Step contract (design Track B3, sim-verified): 6 steps
// for the demo — 1 build + 4 iterations + 1 final. Lines:
// build 2, iteration 3, final 0 — the pseudocode's line 1
// is the overview line. Nodes are the cells, id = r*C+c,
// value = cell value, label = "r,c"; no edges. Build data
// = [lo, hi]; iteration data = [lo, hi, mid, count]; final
// data = [answer]. The grid is drawn from the nodes; the
// lo/hi/mid/count phase line reads from step.data, and the
// cells <= mid are shaded from the nodes + mid — never
// from message text.
//
// The demo (LeetCode 378): [[1,5,9],[10,11,13],[12,13,15]],
// k = 8 -> 13. Iterations (lo,hi,mid,count): (1,15,8,2),
// (9,15,12,6), (13,15,14,8), (13,14,13,8).

const PSEUDOCODE = [
  'kth smallest: binary search the value — count cells ≤ mid with a staircase count',
  'build: lo = top-left cell, hi = bottom-right cell',
  'iterate: mid = (lo+hi)/2; count ≤ mid < k → lo = mid+1, else hi = mid',
];

const DEFAULT_MATRIX = '1,5,9;10,11,13;12,13,15';
const DEFAULT_K = '8';

// "matrix|k" -> { matrix, k }; a bare matrix keeps the
// default k. The board never contains "|", so the first
// "|" is the split (the Search2d precedent).
function parsePair(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const bar = raw.indexOf('|');
  if (bar < 0) return { matrix: raw, k: DEFAULT_K };
  return {
    matrix: raw.slice(0, bar).trim(),
    k: raw.slice(bar + 1).trim() || DEFAULT_K,
  };
}

function toPair(matrix, k) {
  return `${matrix}|${k}`;
}

export default function KthSmallestVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=matrix|k&autorun=1.
  // A lecture "Try it live" input takes precedence over a
  // share link's input (the DP precedent). Params that fail
  // to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initial =
    parsePair(initialInput ?? shareParams.input) || {
      matrix: DEFAULT_MATRIX,
      k: DEFAULT_K,
    };
  const [matrixInput, setMatrixInput] = useState(initial.matrix);
  const [kInput, setKInput] = useState(initial.k);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The inputs the displayed trace was solved with — the
  // grid and the phase lines read from here, so editing an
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
  const matrix = solved ? solved.matrix : [];
  const rows = matrix.length;
  const cols = rows > 0 ? matrix[0].length : 0;
  const isBuild = step && step.line === 2;
  const isIter = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // [lo, hi] on the build step; [lo, hi, mid, count] on
  // iteration steps; [answer] on the final step.
  const lo = data.length >= 2 ? data[0] : null;
  const hi = data.length >= 2 ? data[1] : null;
  const mid = isIter && data.length >= 4 ? data[2] : null;
  const count = isIter && data.length >= 4 ? data[3] : null;
  const answer = isFinal && data.length >= 1 ? data[0] : null;
  // The threshold for shading: mid on iteration steps, the
  // answer on the final step.
  const shadeAt = isIter ? mid : isFinal ? answer : null;

  async function runSolve() {
    const validationError = validateKthSmallest(matrixInput, kInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    const parsed = parseMatrix(matrixInput);
    const k = Number(String(kInput).trim());
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/kthsmallest', {
        word: matrixInput.trim(),
        target: k,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this search.');
      }
      setSteps(list);
      setSolved({ matrix: parsed.grid, k });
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

  // Cells <= the current threshold (mid, or the answer on
  // the final step) are shaded — their count is what the
  // binary search compares against k.
  function cellClass(id) {
    if (
      shadeAt !== null &&
      byId[id] !== undefined &&
      byId[id].value <= shadeAt
    ) {
      return 'dp-cell dp-final';
    }
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Kth Smallest in a Sorted Matrix <FavoriteButton moduleKey='kthsmallest' /></h2>
      <p className="note">
        Binary search on the value: count the cells ≤ mid
        with a staircase count; too few and the kth smallest
        is above mid. The demo finds the 8th smallest, 13,
        in 4 iterations.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,5,9;10,11,13;12,13,15"
          />
        </label>
        <label>
          k:
          <input
            type="text"
            className="target-input"
            value={kInput}
            onChange={(e) => setKInput(e.target.value)}
            placeholder="8"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Kth'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'kthsmallest', input: toPair(matrixInput, kInput) })}
        />
        <TraceExportButton
          moduleKey='kthsmallest'
          algorithm='Kth Smallest in a Sorted Matrix'
          getParams={() => ({ module: 'kthsmallest', input: toPair(matrixInput, kInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="kthsmallest"
        currentInput={toPair(matrixInput, kInput)}
        onLoad={(saved) => {
          const pair = parsePair(saved);
          if (pair) {
            setMatrixInput(pair.matrix);
            setKInput(pair.k);
          }
        }}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'kthsmallest')} />

      {!hasSteps && (
        <p className="empty-note">
          No search yet — enter a sorted matrix and k, then click Find Kth.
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
              {isBuild && lo !== null && hi !== null && (
                <p className="kmp-phase">
                  Binary search on value: lo = {lo}, hi = {hi} — looking for the {solved.k}th smallest.
                </p>
              )}
              {isIter && lo !== null && hi !== null && mid !== null && count !== null && (
                <p className="kmp-phase">
                  lo = {lo}, hi = {hi}, mid = {mid}: {count} cell{count === 1 ? '' : 's'} ≤ {mid} —
                  {count < solved.k
                    ? ` too few (need ${solved.k}), so lo moves to ${mid + 1}.`
                    : ` enough (need ${solved.k}), so hi moves to ${mid}.`}
                </p>
              )}
              {isFinal && answer !== null && (
                <p className="kmp-phase">
                  The {solved.k}th smallest element is {answer}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Kth Smallest in a Sorted Matrix"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='kthsmallest' subKey='kthsmallest' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
