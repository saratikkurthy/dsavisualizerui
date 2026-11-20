import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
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

// N-Queens backtracking visualizer — Visualgo layout: canvas
// (chessboard) + pseudocode side by side, status line, then the
// media controls at the bottom.
//
// The backend tries rows in order and columns ascending.
// `Step.table` is the board snapshot (1 = queen, 0 = empty);
// `highlight` is [row, col] of the placement just attempted
// (amber). The trace runs until the FIRST solution; the service
// also counts ALL solutions and the final message reports it:
// "Solution 1 of 2 for n = 4." The total is parsed out of that
// message and shown under the board. For n = 2 or 3 there is a
// single step, "No solution exists for n = 2.", with no board.

const PSEUDOCODE = [
  'solve(n)',
  '  place queens row by row, columns in order',
  '  a square is safe if no queen shares its',
  '    column or diagonal',
  '  if safe: place the queen, move to the next row',
  '  if stuck: remove the last queen and try the next column',
  '  // the first full board is one solution',
];

const DEFAULT_N = '4';
const MIN_N = 1;
const MAX_N = 8;

// "Solution 1 of 2 for n = 4." -> 2. Returns null when the
// message carries no total (e.g. the "No solution exists" step).
function parseTotalSolutions(message) {
  if (typeof message !== 'string') return null;
  const m = message.match(/of (\d+) for n =/);
  return m ? Number(m[1]) : null;
}

export default function BacktrackingVisualizer({ initialInput }) {
  // Share link params (Phase 13): ?value=4&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  // A lecture "Try it live" input still takes precedence for n.
  const shareParams = parseShareParams();
  const initialN = (() => {
    const n = Number(shareParams.value);
    return Number.isInteger(n) && n >= MIN_N && n <= MAX_N
      ? String(n)
      : DEFAULT_N;
  })();
  const [nInput, setNInput] = useState(() => {
    if (initialInput) {
      const n = Number(String(initialInput).trim());
      if (Number.isInteger(n) && n >= MIN_N && n <= MAX_N) {
        return String(n);
      }
    }
    return initialN;
  });
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The n the displayed board was solved with — used for the
  // board size. Kept separate from the input so editing the
  // input after solving cannot resize the board mid-trace.
  const [solved, setSolved] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 solves once on load. The ref guards against a
  // second run (StrictMode double-invokes effects in development).
  // runSolve is a hoisted function declaration, so it is defined
  // by the time this effect runs.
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
  const board =
    step && Array.isArray(step.table) ? step.table : [];
  const highlightCell =
    step && Array.isArray(step.highlight) && step.highlight.length === 2
      ? step.highlight
      : null;
  const isFinal = step && step.line === 0;
  // The total-solutions count comes from the final step's
  // message ("Solution 1 of 2 for n = 4."); while playing, the
  // last step's message is used so the count appears as soon as
  // the solution is found.
  const lastStep = steps.length > 0 ? steps[steps.length - 1] : null;
  const totalSolutions = lastStep
    ? parseTotalSolutions(lastStep.message)
    : null;
  const n = solved ? solved.n : Number(nInput.trim());
  const boardSize =
    Number.isInteger(n) && n >= MIN_N && n <= MAX_N ? n : 4;

  async function runSolve() {
    const value = Number(nInput.trim());
    if (!Number.isInteger(value)) {
      setError('Enter a whole number of queens.');
      return;
    }
    if (value < MIN_N || value > MAX_N) {
      setError(`n must be between ${MIN_N} and ${MAX_N} — bigger boards take too long to count.`);
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/backtracking/nqueens', {
        value,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this board.');
      }
      setSteps(list);
      setSolved({ n: value });
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolved(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const codeLines = PSEUDOCODE;
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  // Queens placed on the current board (for the "queens placed"
  // count under the board).
  let queensPlaced = 0;
  board.forEach((row) => {
    if (Array.isArray(row)) {
      row.forEach((cell) => {
        if (cell === 1) queensPlaced += 1;
      });
    }
  });

  function cellClass(row, col, value) {
    const dark = (row + col) % 2 === 1;
    let cls = `nq-cell${dark ? ' nq-dark' : ''}`;
    if (value === 1) cls += ' nq-queen';
    if (
      highlightCell &&
      highlightCell[0] === row &&
      highlightCell[1] === col
    ) {
      cls += isFinal ? ' nq-highlight nq-final' : ' nq-highlight';
    }
    return cls;
  }

  return (
    <section className="visualizer">
      <h2>Backtracking — N-Queens <FavoriteButton moduleKey='backtracking' /></h2>

      {/* Input row */}
      <div className="input-row">
        <label>
          Board size n ({MIN_N}–{MAX_N} — queens and rows):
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
          {loading ? 'Loading…' : 'Solve'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'backtracking',
            value: nInput,
            input: nInput,
          })}
        />
        <TraceExportButton
          moduleKey='backtracking'
          algorithm='Backtracking — N-Queens'
          getParams={() => ({
            module: 'backtracking',
            value: nInput,
            input: nInput,
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="backtracking" currentInput={nInput} onLoad={setNInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('backtracking', 'nqueens')} />

      {!hasSteps && (
        <p className="empty-note">No board yet — enter a board size, then click Solve.</p>
      )}

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {board.length === 0 ? (
                <p className="empty-note">
                  No board to show — for n = 2 and n = 3 no solution exists.
                </p>
              ) : (
                <div
                  className="nq-board"
                  style={{
                    gridTemplateColumns: `repeat(${boardSize}, 44px)`,
                  }}
                  role="img"
                  aria-label={`N-Queens board, ${boardSize} by ${boardSize}`}
                >
                  {board.map((row, r) =>
                    row.map((value, c) => (
                      <div className={cellClass(r, c, value)} key={`${r}-${c}`}>
                        {value === 1 ? '♛' : ''}
                      </div>
                    )),
                  )}
                </div>
              )}
              {/* Solution count, parsed from the final message
                  ("Solution 1 of 2 for n = 4."). Shown once the
                  trace has a final step; n = 2 and n = 3 have no
                  total because there is no solution at all. */}
              {totalSolutions !== null && (
                <p className="nq-total">
                  {totalSolutions} solution{totalSolutions === 1 ? '' : 's'} for n = {boardSize} in total — the trace shows the first one.
                  {' '}Queens placed now: {queensPlaced} / {boardSize}.
                </p>
              )}
              {totalSolutions === null && board.length > 0 && (
                <p className="nq-total">
                  Queens placed now: {queensPlaced} / {boardSize}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — N-Queens"
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='backtracking' subKey='backtracking' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
