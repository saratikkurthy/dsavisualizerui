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
import CopyTraceButton from './CopyTraceButton.jsx';
import SavedInputsBar from './SavedInputsBar.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// 2D Fenwick Tree (2D BIT) visualizer (Phase 28 — "Range Queries
// v4"). A 2D BIT answers rectangle sums and point updates in
// O(log² n): the BIT cell (i, j) (1-indexed) holds the sum of a
// sub-rectangle, a point update walks i += i&-i, j += j&-j, and a
// prefix sum walks i -= i&-i, j -= j&-j. A rectangle sum is four
// prefix sums by inclusion-exclusion.
//
// Step contract (design §A, verified against the real
// Bit2dService): 5 steps — 1 build + 1 query + 1 update + 1
// query + 1 final. The order is build -> query 1 -> update ->
// query 2 -> final: query 1's pinned answer (54) is the
// PRE-update sum (it would be 59 after the update), so it must
// precede the update step. Lines: build 2, query 3, update 4,
// final 0 — the pseudocode's line 1 is the overview line.
// Nodes are the BIT cells, id = (i-1)*cols + (j-1), value =
// BIT[i][j], label = "(i,j)"; edges are null. Build data =
// [total sum]; update data = [delta]; query data = [answer];
// final data = [last answer]. Query highlight = the BIT cells
// the prefix-sum walk reads for the four inclusion-exclusion
// terms, in walk order. All numbers on screen come from `data`
// / `highlight` / `nodes` — never from message text.
//
// The demo: the 4x4 matrix 1..16, query rect (0,0)-(2,2) = 54,
// update +5 at (1,1), query rect (1,1)-(3,3) = 104.

const PSEUDOCODE = [
  '2D BIT: BIT[i][j] (1-indexed) stores the sum of a rectangle of the matrix',
  'build: add every matrix cell into the BIT (i += i&-i, j += j&-j)',
  'rect(x1,y1,x2,y2) = sum(x2,y2) − sum(x1−1,y2) − sum(x2,y1−1) + sum(x1−1,y1−1); sum walks i −= i&-i, j −= j&-j',
  'add(x, y, delta): walk i = x+1, j = y+1 upward (i += i&-i, j += j&-j), adding delta to BIT[i][j]',
];

const DEFAULT_MATRIX = '1,2,3,4;5,6,7,8;9,10,11,12;13,14,15,16';
const DEFAULT_UPDATE = '1,1,5';
const DEFAULT_Q1 = '0,0,2,2';
const DEFAULT_Q2 = '1,1,3,3';
const MAX_DIM = 6;
const MIN_DIM = 2;
const MAX_ABS_CELL = 999;
const MAX_ABS_DELTA = 99;

// "1,2;3,4" -> [[1, 2], [3, 4]]; null when malformed.
function parseMatrix(text) {
  const rows = (text || '')
    .split(';')
    .map((r) => r.trim())
    .filter((r) => r.length > 0);
  if (rows.length === 0) return null;
  const out = [];
  for (const row of rows) {
    const cells = row.split(',').map((s) => Number(s.trim()));
    if (cells.some((v) => !Number.isInteger(v))) return null;
    out.push(cells);
  }
  return out;
}

// "1,2,3" -> [1, 2, 3]; null when malformed.
function parseTriple(text) {
  const parts = (text || '').split(',');
  if (parts.length !== 3) return null;
  const nums = parts.map((s) => Number(s.trim()));
  if (nums.some((v) => !Number.isInteger(v))) return null;
  return nums;
}

// "0,0,2,2" -> [0, 0, 2, 2]; null when malformed.
function parseRect(text) {
  const parts = (text || '').split(',');
  if (parts.length !== 4) return null;
  const nums = parts.map((s) => Number(s.trim()));
  if (nums.some((v) => !Number.isInteger(v))) return null;
  return nums;
}

export default function Bit2dVisualizer({ initialInput }) {
  // Share link params: ?input=<matrix>&values=1,1,5,0,0,2,2,1,1,3,3&autorun=1
  // (values = update triple, query 1 rect, query 2 rect, in the
  // backend wire order). A lecture "Try it live" input takes
  // precedence over a share link's input.
  const shareParams = parseShareParams();
  const shareValues = (() => {
    const nums = (shareParams.values || '')
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((v) => Number.isInteger(v));
    return nums.length === 11 ? nums : null;
  })();
  const [matrixInput, setMatrixInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_MATRIX,
  );
  const [updateInput, setUpdateInput] = useState(
    shareValues ? shareValues.slice(0, 3).join(',') : DEFAULT_UPDATE,
  );
  const [q1Input, setQ1Input] = useState(
    shareValues ? shareValues.slice(3, 7).join(',') : DEFAULT_Q1,
  );
  const [q2Input, setQ2Input] = useState(
    shareValues ? shareValues.slice(7, 11).join(',') : DEFAULT_Q2,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The inputs the displayed trace was run with — kept separate
  // from the inputs so editing an input after solving cannot
  // mislabel the trace.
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
  const data = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  const rows = solved ? solved.matrix.length : 0;
  const cols = solved && solved.matrix[0] ? solved.matrix[0].length : 0;

  // The BIT cell id for 1-indexed (i, j).
  function cellId(i, j) {
    return (i - 1) * cols + (j - 1);
  }

  // Prefix sum sum(x, y) (0-indexed, inclusive) read straight
  // off this step's BIT nodes — the same walk the backend uses.
  function prefixSum(x, y) {
    if (x < 0 || y < 0 || cols === 0) return 0;
    let s = 0;
    for (let i = x + 1; i > 0; i -= i & -i) {
      for (let j = y + 1; j > 0; j -= j & -j) {
        const nd = byId[cellId(i, j)];
        if (nd) s += nd.value;
      }
    }
    return s;
  }

  // Which query this query step is (0 = first, 1 = second):
  // count the line-3 steps before this one.
  const queryOrdinal = (() => {
    if (!step || step.line !== 3) return -1;
    return steps.slice(0, stepIndex).filter((s) => s.line === 3).length;
  })();

  // The query this step answers, from the solved inputs.
  const thisQuery =
    queryOrdinal === 0 ? solved?.q1 : queryOrdinal === 1 ? solved?.q2 : null;

  // The four inclusion-exclusion terms for this query, each
  // read off the BIT nodes — [sum(x2,y2), sum(x1-1,y2),
  // sum(x2,y1-1), sum(x1-1,y1-1)].
  const queryTerms = (() => {
    if (!thisQuery) return null;
    const [x1, y1, x2, y2] = thisQuery;
    return [
      prefixSum(x2, y2),
      prefixSum(x1 - 1, y2),
      prefixSum(x2, y1 - 1),
      prefixSum(x1 - 1, y1 - 1),
    ];
  })();

  // The answers of the two queries, from the line-3 steps'
  // data — used by the final panel (the final step's own data
  // only carries the last answer).
  const queryAnswers = steps
    .filter((s) => s.line === 3 && Array.isArray(s.data) && s.data.length > 0)
    .map((s) => s.data[0]);

  // The source matrix with the update applied once playback has
  // reached (or passed) the update step — derived from the
  // solved inputs and the step list, never from message text.
  const shownMatrix = (() => {
    if (!solved) return [];
    const m = solved.matrix.map((row) => [...row]);
    const updateIndex = steps.findIndex((s) => s.line === 4);
    if (updateIndex >= 0 && stepIndex >= updateIndex) {
      const [ux, uy, delta] = solved.update;
      if (m[ux] && uy < m[ux].length) m[ux][uy] += delta;
    }
    return m;
  })();

  async function runSolve() {
    const matrix = parseMatrix(matrixInput);
    if (!matrix) {
      setError(
        'Enter a matrix like "1,2,3,4;5,6,7,8" (rows separated by ";", cells by ",").',
      );
      return;
    }
    if (matrix.length < MIN_DIM || matrix.length > MAX_DIM) {
      setError(`The matrix needs ${MIN_DIM}..${MAX_DIM} rows.`);
      return;
    }
    if (matrix.some((row) => row.length < MIN_DIM || row.length > MAX_DIM)) {
      setError(`Each row needs ${MIN_DIM}..${MAX_DIM} cells.`);
      return;
    }
    if (matrix.some((row) => row.length !== matrix[0].length)) {
      setError('Every row must have the same number of cells.');
      return;
    }
    if (
      matrix.some((row) =>
        row.some((v) => Math.abs(v) > MAX_ABS_CELL),
      )
    ) {
      setError(`Cells must be between -${MAX_ABS_CELL} and ${MAX_ABS_CELL}.`);
      return;
    }
    const update = parseTriple(updateInput);
    if (!update) {
      setError('The update must look like "1,1,5" (x,y,delta).');
      return;
    }
    const [ux, uy, delta] = update;
    if (
      ux < 0 || ux >= matrix.length ||
      uy < 0 || uy >= matrix[0].length
    ) {
      setError(
        `The update cell must stay inside 0..${matrix.length - 1}, 0..${matrix[0].length - 1} for this matrix.`,
      );
      return;
    }
    if (delta < -MAX_ABS_DELTA || delta > MAX_ABS_DELTA) {
      setError(`The delta must be a whole number between -${MAX_ABS_DELTA} and ${MAX_ABS_DELTA}.`);
      return;
    }
    const q1 = parseRect(q1Input);
    const q2 = parseRect(q2Input);
    if (!q1 || !q2) {
      setError('Each query must look like "0,0,2,2" (x1,y1,x2,y2).');
      return;
    }
    for (const [x1, y1, x2, y2, what] of [
      [q1[0], q1[1], q1[2], q1[3], 'first query'],
      [q2[0], q2[1], q2[2], q2[3], 'second query'],
    ]) {
      if (
        x1 < 0 || x2 < 0 || y1 < 0 || y2 < 0 ||
        x1 >= matrix.length || x2 >= matrix.length ||
        y1 >= matrix[0].length || y2 >= matrix[0].length
      ) {
        setError(
          `The ${what} rectangle must stay inside 0..${matrix.length - 1}, 0..${matrix[0].length - 1} for this matrix.`,
        );
        return;
      }
      if (x1 > x2 || y1 > y2) {
        setError(
          `The ${what} rectangle's top-left corner must not be below or right of its bottom-right corner.`,
        );
        return;
      }
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/range/bit2d', {
        word: matrixInput,
        values: [...update, ...q1, ...q2],
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this query.');
      }
      setSteps(list);
      setSolved({ matrix, update, q1, q2 });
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

  function bitCellClass(id) {
    let cls = 'aux-box bit2d-cell';
    if (highlighted.includes(id)) cls += ' dist-current';
    return cls;
  }

  return (
    <section className="visualizer">
      <h2>2D Fenwick Tree <FavoriteButton moduleKey='bit2d' /></h2>
      <p className="note">
        A 2D BIT answers rectangle sums and point updates in
        O(log² n): each BIT cell (i, j) holds a sub-rectangle sum,
        an update walks i += i&amp;-i, j += j&amp;-j, and a
        rectangle sum is four prefix sums by inclusion-exclusion.
        The demo queries (0,0)-(2,2) (54), adds +5 at (1,1), and
        queries (1,1)-(3,3) (104) on the 4x4 matrix 1..16.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix (rows separated by &quot;;&quot;, {MIN_DIM}..{MAX_DIM}x{MIN_DIM}..{MAX_DIM}):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,2,3,4;5,6,7,8;9,10,11,12;13,14,15,16"
          />
        </label>
        <label>
          Update (x,y,delta):
          <input
            type="text"
            className="target-input"
            value={updateInput}
            onChange={(e) => setUpdateInput(e.target.value)}
            placeholder="1,1,5"
          />
        </label>
        <label>
          Query 1 (x1,y1,x2,y2):
          <input
            type="text"
            className="target-input"
            value={q1Input}
            onChange={(e) => setQ1Input(e.target.value)}
            placeholder="0,0,2,2"
          />
        </label>
        <label>
          Query 2 (x1,y1,x2,y2):
          <input
            type="text"
            className="target-input"
            value={q2Input}
            onChange={(e) => setQ2Input(e.target.value)}
            placeholder="1,1,3,3"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run 2D BIT'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'bit2d',
            input: matrixInput,
            values: `${updateInput},${q1Input},${q2Input}`,
          })}
        />
        <TraceExportButton
          moduleKey='bit2d'
          algorithm='2D Fenwick Tree'
          getParams={() => ({
            module: 'bit2d',
            input: matrixInput,
            values: `${updateInput},${q1Input},${q2Input}`,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="bit2d"
        currentInput={matrixInput}
        onLoad={setMatrixInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('segmenttree', 'bit2d')} />

      {!hasSteps && (
        <p className="empty-note">
          No BIT yet — enter a matrix, an update and two queries, then click Run 2D BIT.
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
              {nodes.length === 0 ? (
                <p className="empty-note">BIT is empty.</p>
              ) : (
                <>
                  <div className="aux-panel">
                    <p className="aux-title">
                      Source matrix
                      {solved && stepIndex >= steps.findIndex((s) => s.line === 4) && steps.findIndex((s) => s.line === 4) >= 0
                        ? ` — update +${solved.update[2]} at (${solved.update[0]},${solved.update[1]}) applied`
                        : ''}
                      :
                    </p>
                    {shownMatrix.map((row, r) => (
                      <div className="aux-boxes" key={`a-${r}`}>
                        {row.map((value, c) => (
                          <div
                            className={
                              solved &&
                              r === solved.update[0] &&
                              c === solved.update[1] &&
                              stepIndex >= steps.findIndex((s) => s.line === 4) &&
                              steps.findIndex((s) => s.line === 4) >= 0
                                ? 'aux-box bit2d-cell dist-current'
                                : 'aux-box bit2d-cell'
                            }
                            key={`a-${r}-${c}`}
                          >
                            <span className="aux-index">{r},{c}</span>
                            <span className="aux-value">{value}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="aux-panel">
                    <p className="aux-title">2D BIT (1-indexed cells):</p>
                    {Array.from({ length: rows }, (_, r) => (
                      <div className="aux-boxes" key={`b-${r}`}>
                        {Array.from({ length: cols }, (_, c) => {
                          const id = r * cols + c;
                          const nd = byId[id];
                          return (
                            <div className={bitCellClass(id)} key={`b-${id}`}>
                              <span className="aux-index">({r + 1},{c + 1})</span>
                              <span className="aux-value">
                                {nd ? nd.value : '·'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </>
              )}
              {step.line === 2 && data.length > 0 && (
                <p className="kmp-phase">
                  Built the {rows}x{cols} 2D BIT — total sum {data[0]} (BIT[{rows}][{cols}]).
                </p>
              )}
              {step.line === 4 && solved && data.length > 0 && (
                <p className="kmp-phase">
                  Update +{data[0]} at ({solved.update[0]},{solved.update[1]}): the BIT cells{' '}
                  {highlighted.map((id) => (byId[id] ? byId[id].label : id)).join(', ')}{' '}
                  grow by {data[0]}.
                </p>
              )}
              {step.line === 3 && thisQuery && queryTerms && data.length > 0 && (
                <p className="kmp-phase">
                  Query {queryOrdinal + 1} rectangle ({thisQuery[0]},{thisQuery[1]})-({thisQuery[2]},{thisQuery[3]}) = {data[0]}:
                  sum({thisQuery[2]},{thisQuery[3]}) = {queryTerms[0]} − sum({thisQuery[0] - 1},{thisQuery[3]}) = {queryTerms[1]} − sum({thisQuery[2]},{thisQuery[1] - 1}) = {queryTerms[2]} + sum({thisQuery[0] - 1},{thisQuery[1] - 1}) = {queryTerms[3]}.
                </p>
              )}
              {isFinal && queryAnswers.length >= 2 && solved && (
                <p className="kmp-phase">
                  Query ({solved.q1[0]},{solved.q1[1]})-({solved.q1[2]},{solved.q1[3]}) = {queryAnswers[0]}, update +{solved.update[2]} at ({solved.update[0]},{solved.update[1]}), query ({solved.q2[0]},{solved.q2[1]})-({solved.q2[2]},{solved.q2[3]}) = {queryAnswers[1]}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — 2D Fenwick Tree"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='bit2d' subKey='bit2d' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
