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

// Matrix Multiplication visualizer (Phase 28) — C[i][j] is
// the dot product of row i of A and column j of B. Three
// grids with disjoint id spaces: A ids 0..5 (r*3+c), B ids
// 10..15 (r*2+c), C ids 20..23 (r*2+c). C cells are 0 until
// computed, then the result. One cell step per C cell (line 2,
// row-major): `highlight` = [the 3 A cells of row i, the 3 B
// cells of column j, the C cell] (7 ids); `data` =
// [C[i][j], A[i][0]*B[0][j], A[i][1]*B[1][j],
// A[i][2]*B[2][j]]. The final step (line 0) carries data = C
// row-major. The three products and their sum are shown from
// data; the factors are read from the step's nodes.

const PSEUDOCODE = [
  '# matrix multiplication: C[i][j] = the dot product of row i of A and column j of B',
  'compute one cell per step: multiply the pairs and add them',
  'C has A rows × B columns; each cell needs one product per shared dimension',
];

const DEFAULT_A = '1,2,3;4,5,6';
const DEFAULT_B = '1,2;3,4;5,6';

// "a,b,c;d,e,f" -> { rows, cols, values } or { error }.
function parseMatrix(text) {
  const raw = String(text || '').trim();
  if (!raw) return { error: 'Enter a matrix like "1,2;3,4".' };
  const rows = raw.split(';').map((row) => row.trim());
  if (rows.length < 2 || rows.length > 4) {
    return { error: 'The matrix needs 2–4 rows (separated by ";").' };
  }
  const values = [];
  for (const row of rows) {
    const cells = row.split(',').map((cell) => cell.trim());
    if (cells.length < 2 || cells.length > 4) {
      return { error: 'Each row needs 2–4 numbers (separated by ",").' };
    }
    const nums = cells.map((cell) => Number(cell));
    if (nums.some((v) => !Number.isInteger(v) || v < -999 || v > 999)) {
      return { error: 'Cells must be whole numbers from -999 to 999.' };
    }
    values.push(nums);
  }
  const cols = values[0].length;
  if (values.some((row) => row.length !== cols)) {
    return { error: 'Every row must have the same number of cells.' };
  }
  return { rows: rows.length, cols, values };
}

// "A|B" -> { a, b } (matrix strings); null when unusable.
function parsePair(text) {
  const parts = String(text || '').split('|');
  if (parts.length < 2) return null;
  return { a: parts[0].trim(), b: parts[1].trim() };
}

function toPair(a, b) {
  return `${a}|${b}`;
}

export default function MatrixMultVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=A|B&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's input (the DP precedent). Params that fail to parse
  // are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initial = parsePair(initialInput ?? shareParams.input) || {
    a: DEFAULT_A,
    b: DEFAULT_B,
  };
  const [aInput, setAInput] = useState(initial.a);
  const [bInput, setBInput] = useState(initial.b);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The matrices the displayed trace was solved with — the
  // grids read from here, so editing the inputs after a run
  // cannot mislabel the trace (the LRU solvedOps precedent).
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
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const highlightedSet = new Set(highlighted);
  const data = step && Array.isArray(step.data) ? step.data : [];
  const a = solved ? solved.a : parseMatrix(aInput).values || [];
  const b = solved ? solved.b : parseMatrix(bInput).values || [];
  const rowsA = a.length;
  const colsA = rowsA > 0 ? a[0].length : 0;
  const colsB = b.length > 0 ? b[0].length : 0;
  const isCell = step && step.line === 2;
  const isFinal = step && step.line === 0;
  // The C cell of this step (id >= 20) gives (i, j).
  const cId = highlighted.find((id) => id >= 20);
  const ci = cId !== undefined ? Math.floor((cId - 20) / colsB) : -1;
  const cj = cId !== undefined ? (cId - 20) % colsB : -1;
  // C cells computed by the steps up to and including this one.
  const computedC = new Set();
  steps.slice(0, playback.stepIndex + 1).forEach((s) => {
    if (s.line === 2 && Array.isArray(s.highlight)) {
      s.highlight.forEach((id) => {
        if (id >= 20) computedC.add(id);
      });
    }
  });

  async function runSolve() {
    const pa = parseMatrix(aInput);
    if (pa.error) {
      setError(`Matrix A: ${pa.error}`);
      return;
    }
    const pb = parseMatrix(bInput);
    if (pb.error) {
      setError(`Matrix B: ${pb.error}`);
      return;
    }
    if (pa.cols !== pb.rows) {
      setError(
        `A has ${pa.cols} columns but B has ${pb.rows} rows — ` +
        'A columns must equal B rows.',
      );
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/matrix/matrixmult', {
        word: aInput.trim(),
        words: [bInput.trim()],
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these matrices.');
      }
      setSteps(list);
      setSolved({ a: pa.values, b: pb.values });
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

  function aCellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    return 'dp-cell';
  }

  function bCellClass(id) {
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    return 'dp-cell';
  }

  function cCellClass(id) {
    if (id === cId) return 'dp-cell dp-current';
    if (computedC.has(id)) return 'dp-cell dp-final';
    return 'dp-cell dp-empty';
  }

  // The products line for the current cell step: the factors
  // from the nodes, the products and the sum from data.
  let productLine = null;
  if (isCell && ci >= 0 && cj >= 0 && data.length === colsA + 1) {
    const terms = [];
    for (let k = 0; k < colsA; k++) {
      const av = byId[ci * colsA + k]
        ? byId[ci * colsA + k].value
        : a[ci][k];
      const bv = byId[10 + k * colsB + cj]
        ? byId[10 + k * colsB + cj].value
        : b[k][cj];
      terms.push(`${av}×${bv}`);
    }
    productLine = `C[${ci}][${cj}] = ${terms.join(' + ')} = ${data
      .slice(1)
      .join(' + ')} = ${data[0]}`;
  }

  return (
    <section className="visualizer">
      <h2>Matrix Multiplication <FavoriteButton moduleKey='matrixmult' /></h2>
      <p className="note">
        C[i][j] is the dot product of row i of A and column j of
        B: multiply the pairs and add them. A must have as many
        columns as B has rows, and C is A rows by B columns.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Matrix A (rows &quot;;&quot;, cells &quot;,&quot;):
          <input
            type="text"
            value={aInput}
            onChange={(e) => setAInput(e.target.value)}
            placeholder="e.g. 1,2,3;4,5,6"
          />
        </label>
        <label>
          Matrix B (rows &quot;;&quot;, cells &quot;,&quot;):
          <input
            type="text"
            value={bInput}
            onChange={(e) => setBInput(e.target.value)}
            placeholder="e.g. 1,2;3,4;5,6"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Multiply'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'matrixmult', input: toPair(aInput, bInput) })}
        />
        <TraceExportButton
          moduleKey='matrixmult'
          algorithm='Matrix Multiplication'
          getParams={() => ({ module: 'matrixmult', input: toPair(aInput, bInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="matrixmult"
        currentInput={toPair(aInput, bInput)}
        onLoad={(saved) => {
          const pair = parsePair(saved);
          if (pair) {
            setAInput(pair.a);
            setBInput(pair.b);
          }
        }}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'matrixmult')} />

      {!hasSteps && (
        <p className="empty-note">
          No product yet — enter matrices A and B, then click Multiply.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Grids + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <p className="kmp-row-label">A ({rowsA}×{colsA})</p>
                  <div className="dp-table-wrap">
                    <table className="dp-table" aria-label="Matrix A">
                      <tbody>
                        {Array.from({ length: rowsA }, (_, r) => (
                          <tr key={r}>
                            {Array.from({ length: colsA }, (_, c) => {
                              const id = r * colsA + c;
                              return (
                                <td key={c} className={aCellClass(id)}>
                                  {byId[id] !== undefined
                                    ? byId[id].value
                                    : a[r][c]}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div>
                  <p className="kmp-row-label">B ({b.length}×{colsB})</p>
                  <div className="dp-table-wrap">
                    <table className="dp-table" aria-label="Matrix B">
                      <tbody>
                        {Array.from({ length: b.length }, (_, r) => (
                          <tr key={r}>
                            {Array.from({ length: colsB }, (_, c) => {
                              const id = 10 + r * colsB + c;
                              return (
                                <td key={c} className={bCellClass(id)}>
                                  {byId[id] !== undefined
                                    ? byId[id].value
                                    : b[r][c]}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div>
                  <p className="kmp-row-label">C ({rowsA}×{colsB})</p>
                  <div className="dp-table-wrap">
                    <table className="dp-table" aria-label="Matrix C">
                      <tbody>
                        {Array.from({ length: rowsA }, (_, r) => (
                          <tr key={r}>
                            {Array.from({ length: colsB }, (_, c) => {
                              const id = 20 + r * colsB + c;
                              return (
                                <td key={c} className={cCellClass(id)}>
                                  {byId[id] !== undefined
                                    ? byId[id].value
                                    : 0}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              {productLine && (
                <p className="kmp-phase">{productLine}</p>
              )}
              {isFinal && (
                <p className="kmp-phase">
                  Multiplication complete — C is {rowsA}×{colsB}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Matrix Multiplication"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='matrixmult' subKey='matrixmult' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
