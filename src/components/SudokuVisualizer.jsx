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
import CopyTraceButton from './CopyTraceButton.jsx';
import SavedInputsBar from './SavedInputsBar.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Sudoku Solver visualizer (Phase 20) — backtracking with MRV
// (most-constrained-variable): pick the empty cell with the
// fewest candidates, try digits 1..9 in order, erase and
// backtrack when stuck. One step per placement try (line 2,
// `highlight` = the tried cell) + one step per backtrack
// (line 4) + one final step (line 0). `data` = the flattened
// 81-cell grid, row-major, 0 = empty. Givens draw bold; digits
// the solver placed draw plain; the tried cell is highlighted.
//
// Input is an 81-character string — digits with 0 or '.' for
// empty, row-major (whitespace is ignored). The default is the
// Norvig "easy" puzzle with one extra blank at (1,5), which is
// what makes a backtrack visible in the demo (the plain puzzle
// solves with 0 backtracks under MRV).

const PSEUDOCODE = [
  'pick empty cell with fewest candidates (MRV)',
  'try digits 1..9 that fit row, column, box',
  'place digit; recurse',
  'if stuck, erase and backtrack',
  'return solved grid',
];

const DEFAULT_PUZZLE =
  '530070000' +
  '600190000' +
  '098000060' +
  '800060003' +
  '400803001' +
  '700020006' +
  '060000280' +
  '000419005' +
  '000080079';

// An 81-character string of digits / '.' (row-major) -> a 9×9
// array of ints, or null when the text is not a puzzle.
function parsePuzzle(text) {
  const compact = String(text || '').replace(/\s+/g, '');
  if (compact.length !== 81 || !/^[0-9.]{81}$/.test(compact)) {
    return null;
  }
  const grid = [];
  for (let r = 0; r < 9; r++) {
    const row = [];
    for (let c = 0; c < 9; c++) {
      const ch = compact[r * 9 + c];
      row.push(ch === '.' ? 0 : Number(ch));
    }
    grid.push(row);
  }
  return grid;
}

export default function SudokuVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=<81 chars>&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's input (the DP precedent). Params that fail to parse
  // are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_PUZZLE,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The puzzle the displayed trace was solved with — the bold
  // givens read from here, so editing the input after a run
  // cannot mislabel the grid (the LRU solvedOps precedent).
  const [solvedInput, setSolvedInput] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 solves the puzzle once on load. The ref guards
  // against a second run (StrictMode double-invokes effects in
  // development). runSolve is a hoisted function declaration, so
  // it is defined by the time this effect runs.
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
  const grid = step && Array.isArray(step.data) ? step.data : [];
  const triedCell =
    step && Array.isArray(step.highlight) && step.highlight.length > 0
      ? step.highlight[0]
      : -1;
  // Givens: the non-zero cells of the puzzle the trace was
  // solved with (fall back to the live input when nothing ran).
  const givenCompact = (solvedInput ?? input).replace(/\s+/g, '');

  async function runSolve() {
    const parsed = parsePuzzle(input);
    if (!parsed) {
      setError(
        'Enter an 81-character puzzle — digits with 0 or . for empty, row-major.',
      );
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/backtracking/sudoku', {
        grid: parsed,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this puzzle.');
      }
      setSteps(list);
      setSolvedInput(input);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedInput(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  function cellClass(idx) {
    const classes = ['sudoku-cell'];
    const r = Math.floor(idx / 9);
    const c = idx % 9;
    if (c === 2 || c === 5) classes.push('sudoku-box-right');
    if (r === 2 || r === 5) classes.push('sudoku-box-bottom');
    if (givenCompact[idx] && givenCompact[idx] !== '0' && givenCompact[idx] !== '.') {
      classes.push('sudoku-given');
    }
    if (idx === triedCell) classes.push('sudoku-tried');
    return classes.join(' ');
  }

  return (
    <section className="visualizer">
      <h2>Sudoku Solver <FavoriteButton moduleKey='sudoku' /></h2>
      <p className="note">
        Backtracking with MRV: always try the empty cell with the
        fewest candidates first. A digit that fits is placed and
        the search recurses; a dead end erases the digit and tries
        the next one. Bold digits are the givens; plain digits are
        the solver&apos;s placements.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Puzzle (81 chars, 0 or . for empty, row-major):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 530070000600190000098000060…"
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
        <ShareButton getParams={() => ({ module: 'sudoku', input })} />
        <TraceExportButton
          moduleKey='sudoku'
          algorithm='Sudoku Solver'
          getParams={() => ({ module: 'sudoku', input })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="sudoku"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('backtracking', 'sudoku')} />

      {!hasSteps && (
        <p className="empty-note">
          No solution yet — enter a puzzle, then click Solve.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {grid.length === 0 ? (
                <p className="empty-note">No grid yet — click Solve.</p>
              ) : (
                <div className="sudoku-grid" role="img" aria-label="Sudoku grid">
                  {grid.map((value, idx) => (
                    <div className={cellClass(idx)} key={idx}>
                      {value === 0 || value === null ? '' : value}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Sudoku (MRV backtracking)"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='sudoku' subKey='sudoku' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
