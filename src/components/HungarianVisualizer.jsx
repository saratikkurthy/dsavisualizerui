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

// Hungarian visualizer (Phase 25 — "Matching & Flow") —
// assignment, one worker per row, minimum total cost.
// Reduce rows, reduce columns, cover all zeros with the
// fewest lines; while the cover has fewer than n lines,
// adjust (subtract the minimum uncovered value from every
// uncovered cell, add it to every double-covered cell) and
// cover again. When n lines cover the zeros, n independent
// zeros exist — one per row and column — and that is the
// optimal assignment (Kőnig's theorem).
//
// One step per phase (line 2 row reduce, 3 col reduce, 4
// cover, 5 adjust, 6 assign) + a final step (line 0).
// `step.data` = the matrix flattened row-major (the CURRENT
// values, after reductions); `step.highlight` = the cells
// changed or covered this step, as r*n+c ids; `step.sorted`
// = [] until the assign step, then the assignment pairs
// flattened ([r, c, r, c, …]). `step.nodes` = one NodeDto per
// matrix cell (value = the cell's current value, x = column,
// y = row). The visualizer computes the assignment cost from
// the ORIGINAL matrix + `sorted`, never from the message.
//
// The demo: [[4,1,3],[2,0,5],[3,2,2]]. Row reduction
// [[3,0,2],[2,0,5],[1,0,0]]; column reduction
// [[2,0,2],[1,0,5],[0,0,0]]; minimum cover 2 lines
// (column 1 + row 2) < 3; adjust (min uncovered 1)
// [[1,0,1],[0,0,4],[0,1,0]]; assignment (0,1),(1,0),(2,2),
// cost 5 (1+2+2; brute force over 6 permutations confirms
// 5 is the minimum). A lecture "Try it live" input is the
// matrix text ("4,1,3;2,0,5;3,2,2").

const PSEUDOCODE = [
  'cost matrix, one worker per row',
  'subtract each row minimum',
  'subtract each column minimum',
  'cover all zeros with fewest lines',
  'adjust: min uncovered −1, double-covered +1',
  'assign one zero per row and column',
];

const DEFAULT_MATRIX = '4,1,3;2,0,5;3,2,2';

// "4,1,3;2,0,5;3,2,2" -> [[4,1,3],[2,0,5],[3,2,2]].
// Rows separated by ';', values by ','. Square, 2..4,
// values 0..99. Returns null when malformed.
function parseMatrix(text) {
  const rows = (text || '')
    .split(';')
    .map((r) => r.trim())
    .filter((r) => r.length > 0)
    .map((r) =>
      r.split(',').map((c) => {
        const v = Number(c.trim());
        return Number.isInteger(v) && v >= 0 && v <= 99 ? v : NaN;
      }),
    );
  if (rows.length < 2 || rows.length > 4) return null;
  const n = rows.length;
  if (rows.some((r) => r.length !== n || r.some((v) => Number.isNaN(v)))) {
    return null;
  }
  return rows;
}

export default function HungarianVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=4,1,3;...&autorun=1.
  // A lecture "Try it live" input takes precedence over a
  // share link's input (the DP precedent).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_MATRIX,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the assignment once on load. The ref guards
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
  const sorted = step && Array.isArray(step.sorted) ? step.sorted : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  // The matrix the displayed trace was solved with — the
  // grid size and the assignment cost read from here, so
  // editing the input after a run cannot mislabel the trace
  // (the LRU solvedOps precedent).
  const [solvedMatrix, setSolvedMatrix] = useState(null);

  const n = solvedMatrix ? solvedMatrix.length : 0;
  // Current cell values from the trace's nodes (§B: one
  // NodeDto per cell, value = current value, x = col, y =
  // row); falls back to the solved matrix before a trace.
  const cellValue = {};
  if (step && Array.isArray(step.nodes)) {
    step.nodes.forEach((cell) => {
      cellValue[cell.id] = cell.value;
    });
  }

  // Assignment pairs from `sorted` ([r, c, r, c, …]) — never
  // from the message text. Cost from the ORIGINAL matrix.
  const assignment = [];
  for (let i = 0; i + 1 < sorted.length; i += 2) {
    assignment.push([sorted[i], sorted[i + 1]]);
  }
  const assignedIds = new Set(assignment.map(([r, c]) => r * n + c));
  const assignmentCost = solvedMatrix
    ? assignment.reduce(
        (sum, [r, c]) => sum + (solvedMatrix[r]?.[c] ?? 0),
        0,
      )
    : 0;

  // Cover lines (line 4 step only): a row / column is covered
  // when every cell in it is highlighted — computed from the
  // highlight, never from the message text.
  const coveredRows = [];
  const coveredCols = [];
  if (step && step.line === 4 && n > 0) {
    for (let r = 0; r < n; r += 1) {
      if (Array.from({ length: n }, (_, c) => r * n + c)
        .every((id) => highlighted.includes(id))) {
        coveredRows.push(r);
      }
    }
    for (let c = 0; c < n; c += 1) {
      if (Array.from({ length: n }, (_, r) => r * n + c)
        .every((id) => highlighted.includes(id))) {
        coveredCols.push(c);
      }
    }
  }
  const coverLines = coveredRows.length + coveredCols.length;

  async function runSolve() {
    const matrix = parseMatrix(input);
    if (!matrix) {
      setError('Enter a square matrix, e.g. "4,1,3;2,0,5;3,2,2" (2–4 rows, values 0–99).');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/flow/hungarian', {
        word: input,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this matrix.');
      }
      setSteps(list);
      setSolvedMatrix(matrix);
      playback.reset();
    } catch (err) {
      setError(err.message);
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

  function cellClass(id) {
    if (assignedIds.has(id)) return 'hung-cell assigned';
    if (step && step.line === 4 && highlighted.includes(id)) return 'hung-cell covered';
    if (highlighted.includes(id)) return 'hung-cell changed';
    return 'hung-cell';
  }

  return (
    <section className="visualizer">
      <h2>Hungarian Algorithm <FavoriteButton moduleKey='hungarian' /></h2>
      <p className="note">
        Assignment: one worker per row, minimum total cost.
        Reduce the rows, reduce the columns, then cover all
        zeros with the fewest lines — while the cover has
        fewer than n lines, adjust and cover again. The demo
        assigns (0,1), (1,0), (2,2) at cost 5 (1+2+2).
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Cost matrix (rows separated by ;):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 4,1,3;2,0,5;3,2,2"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Assignment'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'hungarian',
            input,
          })}
        />
        <TraceExportButton
          moduleKey='hungarian'
          algorithm='Hungarian Algorithm'
          getParams={() => ({
            module: 'hungarian',
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="hungarian"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('graph', 'hungarian')} />

      {!hasSteps && (
        <p className="empty-note">
          No assignment yet — enter a cost matrix, then click Find Assignment.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Matrix grid + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <table className="hung-table" aria-label="Cost matrix">
                <tbody>
                  {Array.from({ length: n }, (_, r) => (
                    <tr key={r}>
                      {Array.from({ length: n }, (_, c) => {
                        const id = r * n + c;
                        return (
                          <td key={c} className={cellClass(id)}>
                            {cellValue[id] ?? solvedMatrix[r][c]}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              {step.line === 4 && (
                <p className="kmp-phase">
                  Cover: {coverLines} lines
                  {coveredCols.length > 0 && (
                    <> — column{coveredCols.length > 1 ? 's' : ''} {coveredCols.join(', ')}</>
                  )}
                  {coveredRows.length > 0 && (
                    <> — row{coveredRows.length > 1 ? 's' : ''} {coveredRows.join(', ')}</>
                  )}
                  {` < ${n} — adjust.`}
                </p>
              )}
              {assignment.length > 0 && (
                <p className="kmp-phase">
                  Assignment: {assignment.map(([r, c]) => `(${r},${c})`).join(', ')}
                  {' — cost '}
                  {assignmentCost}
                  {isFinal ? ' (optimal).' : '.'}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Hungarian"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='hungarian' subKey='hungarian' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
