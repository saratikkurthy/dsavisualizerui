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
import { parseMatrix, validateSearch2d } from '../lib/validateInput.js';

// Search a 2D Matrix visualizer (Phase 29 — "Matrices v2").
// The matrix is sorted end to end (each row ascending, each
// row starting after the previous row ends), so the whole
// matrix is one flat sorted list and binary search applies:
// mid maps to (mid / C, mid % C).
//
// Step contract (design §A, sim-verified): 6 steps — 1 build +
// 4 probes + 1 final. Lines: build 2, probe 3, final 0 — the
// pseudocode's line 1 is the overview line. Nodes are the
// cells, id = r*C+c, value = cell value, label = "r,c"; no
// edges. Build data = [lo, hi]; probe data = [lo, hi, mid,
// value] — pinned (0,11,5,11), (0,4,2,5), (0,1,0,1),
// (1,1,1,3); sorted = [found cell id] ONLY on the found
// probe. Final data repeats the found probe. The grid is
// drawn from the nodes; lo/hi/mid and the probe value read
// from step.data — never from message text.
//
// The demo: 3×4 matrix 1..60, target 3 found at (0,1) in 4
// probes.

const PSEUDOCODE = [
  'search a 2D matrix: treat the sorted rows as one flat sorted list and binary search it',
  'build: lo = 0, hi = m*n − 1 (the flattened range)',
  'probe mid = (lo+hi)/2 at (mid/C, mid%C): equal → found; less → lo = mid+1; greater → hi = mid−1',
];

const DEFAULT_MATRIX = '1,3,5,7;10,11,16,20;23,30,34,60';
const DEFAULT_TARGET = '3';

// "matrix|target" -> { matrix, target }; a bare matrix keeps
// the default target. The board never contains "|", so the
// first "|" is the split (the MatrixMult precedent).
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

export default function Search2dVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=matrix|target&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's input (the DP precedent). Params that fail to parse
  // are ignored (the defaults are used).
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
  // The inputs the displayed trace was solved with — the grid
  // and the probe panel read from here, so editing an input
  // after a run cannot mislabel the trace (the LRU solvedOps
  // precedent).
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
  const sortedSet = new Set(sorted);
  const matrix = solved ? solved.matrix : [];
  const rows = matrix.length;
  const cols = rows > 0 ? matrix[0].length : 0;
  const isProbe = step && step.line === 3;
  const isFinal = step && step.line === 0;
  const isBuild = step && step.line === 2;
  // [lo, hi, mid, value] on probe/final steps, [lo, hi] on the
  // build step — the search range this step covers.
  const lo = data.length >= 2 ? data[0] : null;
  const hi = data.length >= 2 ? data[1] : null;
  const mid = data.length >= 3 ? data[2] : null;
  const probeValue = data.length >= 4 ? data[3] : null;

  async function runSolve() {
    const validationError = validateSearch2d(matrixInput, targetInput);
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
      const res = await postTrace('/api/matrix/search2d', {
        word: matrixInput.trim(),
        values: [target],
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
    if (sortedSet.has(id)) return 'dp-cell dp-final';
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    // Cells outside the current [lo, hi] range are already
    // ruled out by the search.
    if (lo !== null && hi !== null && (id < lo || id > hi)) {
      return 'dp-cell dp-empty';
    }
    return 'dp-cell';
  }

  // The (r, c) of a flat index, from the solved shape.
  function rc(id) {
    if (cols === 0) return [0, 0];
    return [Math.floor(id / cols), id % cols];
  }

  return (
    <section className="visualizer">
      <h2>Search a 2D Matrix <FavoriteButton moduleKey='search2d' /></h2>
      <p className="note">
        The matrix is sorted end to end, so flattening it row by
        row gives one sorted list — binary search applies, with
        mid mapping to (mid/C, mid%C). The demo searches for 3 in
        the 3×4 matrix and finds it at (0,1) in 4 probes.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,3,5,7;10,11,16,20;23,30,34,60"
          />
        </label>
        <label>
          Target:
          <input
            type="text"
            className="target-input"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder="3"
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
          getParams={() => ({ module: 'search2d', input: toPair(matrixInput, targetInput) })}
        />
        <TraceExportButton
          moduleKey='search2d'
          algorithm='Search a 2D Matrix'
          getParams={() => ({ module: 'search2d', input: toPair(matrixInput, targetInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="search2d"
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

      <ComplexityCard entry={getComplexity('matrix', 'search2d')} />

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
              {isBuild && lo !== null && hi !== null && (
                <p className="kmp-phase">
                  Searching for {solved.target} — flattened range lo = {lo}, hi = {hi} ({hi - lo + 1} cells).
                </p>
              )}
              {isProbe && mid !== null && probeValue !== null && (
                <p className="kmp-phase">
                  Probe mid = {mid} at ({rc(mid)[0]},{rc(mid)[1]}) = {probeValue}:
                  {probeValue === solved.target
                    ? ` found ${solved.target} at (${rc(mid)[0]},${rc(mid)[1]}).`
                    : probeValue < solved.target
                      ? ` ${probeValue} < ${solved.target}, so lo moves to ${mid + 1}.`
                      : ` ${probeValue} > ${solved.target}, so hi moves to ${mid - 1}.`}
                </p>
              )}
              {isFinal && sorted.length > 0 && (
                <p className="kmp-phase">
                  Found {solved.target} at ({rc(sorted[0])[0]},{rc(sorted[0])[1]}) — flat index {sorted[0]} — in {steps.length - 2} probes.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Search a 2D Matrix"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='search2d' subKey='search2d' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
