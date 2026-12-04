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
import { validateSpiralGen } from '../lib/validateInput.js';

// Spiral Generation visualizer (Phase 34 — "Matrices v6").
// Fill an n x n grid with 1..n^2 in spiral order: walk right
// along the top row, down the right column, left along the
// bottom, up the left column, then spiral into the inner
// ring (LeetCode 59).
//
// Step contract (design Track C2, sim-verified): 18 steps
// for the demo — 1 build + 16 placements + 1 final. Lines:
// build 2, place 3, final 0 — the pseudocode's line 1 is the
// overview line. Nodes are the cells, id = r*n+c, value =
// the placed number (0 = not yet placed), label = "r,c"; no
// edges. Place data = [r, c, value], highlight = [cell]. The
// grid is drawn from the nodes each step (0 renders blank);
// the current cell and its value read from step.data /
// step.highlight — never from message text.
//
// The demo (n = 4): [[1,2,3,4],[12,13,14,5],[11,16,15,6],
// [10,9,8,7]] — first cell (0,0,1), last (2,1,16).

const PSEUDOCODE = [
  'spiral generation: fill an n×n grid with 1..n² in spiral order',
  'build: empty grid, start at the top-left corner heading right',
  'place: write the next number, then turn when the next cell is blocked',
];

const DEFAULT_N = '4';

export default function SpiralGenVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=4&autorun=1. A
  // lecture "Try it live" input (the size) takes precedence
  // over a share link's input (the DP precedent). Params
  // that fail to parse are ignored (the default is used).
  const shareParams = parseShareParams();
  const initialN = initialInput || shareParams.input || DEFAULT_N;
  const [nInput, setNInput] = useState(initialN);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The size the displayed trace was solved with — the grid
  // shape reads from here, so editing the input after a run
  // cannot mislabel the trace (the LRU solvedOps precedent).
  // The cell VALUES come from each step's nodes.
  const [solvedN, setSolvedN] = useState(null);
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
  const n = solvedN || 0;
  const isBuild = step && step.line === 2;
  const isPlace = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // [r, c, value] on place steps.
  const cellR = isPlace && data.length >= 3 ? data[0] : null;
  const cellC = isPlace && data.length >= 3 ? data[1] : null;
  const cellValue = isPlace && data.length >= 3 ? data[2] : null;
  const placedCount = nodes.filter((nd) => nd.value > 0).length;
  // The last placement (for the final phase line): the last
  // step with line 3.
  const lastPlace = [...steps].reverse().find((s) => s && s.line === 3);
  const lastData =
    lastPlace && Array.isArray(lastPlace.data) ? lastPlace.data : [];

  async function runSolve() {
    const validationError = validateSpiralGen(nInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    const size = Number(String(nInput).trim());
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/spiralgen', {
        value: size,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this spiral.');
      }
      setSteps(list);
      setSolvedN(size);
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
      setSteps([]);
      setSolvedN(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  // The cell just placed stays distinct; cells already
  // filled are shaded; empty cells (value 0) render blank.
  function cellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    if (byId[id] !== undefined && byId[id].value > 0) {
      return 'dp-cell dp-final';
    }
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Spiral Generation <FavoriteButton moduleKey='spiralgen' /></h2>
      <p className="note">
        Fill an n×n grid with 1..n² in spiral order: right
        along the top, down the right side, left along the
        bottom, up the left side, then into the inner ring.
        The demo 4×4 ends at (2,1) with 16.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Size n:
          <input
            type="text"
            className="target-input"
            value={nInput}
            onChange={(e) => setNInput(e.target.value)}
            placeholder="4"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Generate Spiral'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'spiralgen', input: nInput })}
        />
        <TraceExportButton
          moduleKey='spiralgen'
          algorithm='Spiral Generation'
          getParams={() => ({ module: 'spiralgen', input: nInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="spiralgen" currentInput={nInput} onLoad={setNInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'spiralgen')} />

      {!hasSteps && (
        <p className="empty-note">
          No spiral yet — enter a size n, then click Generate Spiral.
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
                <table className="dp-table" aria-label="Spiral grid">
                  <tbody>
                    {Array.from({ length: n }, (_, r) => (
                      <tr key={r}>
                        {Array.from({ length: n }, (_, c) => {
                          const id = r * n + c;
                          const v =
                            byId[id] !== undefined ? byId[id].value : 0;
                          return (
                            <td key={c} className={cellClass(id)}>
                              {v > 0 ? v : ''}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {isBuild && (
                <p className="kmp-phase">
                  Empty {n}×{n} grid — fill it in spiral order: right, down, left, up.
                </p>
              )}
              {isPlace && cellR !== null && cellValue !== null && (
                <p className="kmp-phase">
                  Place {cellValue} at ({cellR},{cellC}) — {placedCount} of {n * n} cells filled.
                </p>
              )}
              {isFinal && lastData.length >= 3 && (
                <p className="kmp-phase">
                  Done — the {n}×{n} spiral ends at ({lastData[0]},{lastData[1]}) with {lastData[2]}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Spiral Generation"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='spiralgen' subKey='spiralgen' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
