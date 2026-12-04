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
import { parseMatrix, validateMatExp } from '../lib/validateInput.js';

// Matrix Exponentiation visualizer (Phase 34 — "Matrices
// v6"). Binary exponentiation of a 2x2 matrix: result starts
// at the identity, and for each bit of the exponent (lowest
// first) a 1 bit multiplies the result by the base; the base
// is squared every step, so M^n takes O(log n) multiplies.
//
// Step contract (design Track C1, sim-verified): 6 steps for
// the demo — 1 build + 4 bit steps + 1 final. Lines: build
// 2, bit 3, final 0 — the pseudocode's line 1 is the
// overview line. Nodes are the 4 result cells, id = r*2+c,
// value = the result cell; no edges. table = the result
// matrix (2x2); aux = the base matrix flattened
// [b00,b01,b10,b11]. Build data = [n, 0] with result = I,
// aux = M; bit data = [exponentRemaining, bit], table/aux =
// result/base AFTER the multiply (when bit = 1) and BEFORE
// the base is squared for the next bit; final data = [0, 0],
// table = the result. The grids are drawn from table/aux
// (falling back to the nodes); the phase line reads the
// exponent and bit from step.data — never message text.
//
// The demo: Fibonacci matrix [[1,1],[1,0]] to the 10th power
// -> [[89,55],[55,34]] (F(11), F(10), F(9)).

const PSEUDOCODE = [
  'matrix exponentiation: M^n by squaring — read the exponent bit by bit, lowest bit first',
  'build: result = identity, base = M',
  'bit: if the lowest bit is 1, result = result × base; then base = base × base, exponent >>= 1',
];

const DEFAULT_MATRIX = '1,1;1,0';
const DEFAULT_EXPONENT = '10';

// "matrix|exponent" -> { matrix, exponent }; a bare matrix
// keeps the default exponent. The board never contains "|",
// so the first "|" is the split (the Search2d2 precedent).
function parsePair(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const bar = raw.indexOf('|');
  if (bar < 0) return { matrix: raw, exponent: DEFAULT_EXPONENT };
  return {
    matrix: raw.slice(0, bar).trim(),
    exponent: raw.slice(bar + 1).trim() || DEFAULT_EXPONENT,
  };
}

function toPair(matrix, exponent) {
  return `${matrix}|${exponent}`;
}

// "[[89, 55], [55, 34]]" for a 2x2 grid.
function fmtGrid(grid) {
  return `[${grid.map((row) => `[${row.join(', ')}]`).join(', ')}]`;
}

export default function MatExpVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=matrix|exponent&
  // autorun=1. A lecture "Try it live" input (the bare
  // matrix) takes precedence over a share link's input (the
  // DP precedent). Params that fail to parse are ignored
  // (the defaults are used).
  const shareParams = parseShareParams();
  const initial =
    parsePair(initialInput ?? shareParams.input) || {
      matrix: DEFAULT_MATRIX,
      exponent: DEFAULT_EXPONENT,
    };
  const [matrixInput, setMatrixInput] = useState(initial.matrix);
  const [exponentInput, setExponentInput] = useState(initial.exponent);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The inputs the displayed trace was solved with — the
  // phase lines read from here, so editing an input after a
  // run cannot mislabel the trace (the LRU solvedOps
  // precedent). The grid VALUES come from each step's table
  // (or nodes) and aux; solved only carries the inputs.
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
  const table =
    step && Array.isArray(step.table) ? step.table : null;
  const aux = step && Array.isArray(step.aux) ? step.aux : [];
  const isBuild = step && step.line === 2;
  const isBit = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // [exponentRemaining, bit] on every step (bit = 0 on the
  // build and final steps).
  const expRemaining = data.length >= 2 ? data[0] : null;
  const bit = data.length >= 2 ? data[1] : null;
  const bitCount = steps.filter((s) => s && s.line === 3).length;

  // The result grid: table (2x2) when present, else the 4
  // node values by id.
  const resultGrid = [
    [0, 1].map((c) =>
      table && table[0] && table[0][c] !== undefined
        ? table[0][c]
        : byId[c] !== undefined
          ? byId[c].value
          : ''),
    [0, 1].map((c) =>
      table && table[1] && table[1][c] !== undefined
        ? table[1][c]
        : byId[2 + c] !== undefined
          ? byId[2 + c].value
          : ''),
  ];
  // The base grid from aux flattened [b00,b01,b10,b11].
  const baseGrid =
    aux.length >= 4
      ? [
          [aux[0], aux[1]],
          [aux[2], aux[3]],
        ]
      : null;

  async function runSolve() {
    const validationError = validateMatExp(matrixInput, exponentInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    const parsed = parseMatrix(matrixInput);
    const exponent = Number(String(exponentInput).trim());
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/matexp', {
        word: matrixInput.trim(),
        value: exponent,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this exponentiation.');
      }
      setSteps(list);
      setSolved({ matrix: parsed.grid, exponent });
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

  return (
    <section className="visualizer">
      <h2>Matrix Exponentiation <FavoriteButton moduleKey='matexp' /></h2>
      <p className="note">
        Raise a 2×2 matrix to a power by squaring: read the
        exponent bit by bit — a 1 bit folds the base into the
        result, and the base squares every step. The demo
        Fibonacci matrix to the 10th power gives
        [[89,55],[55,34]].
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          2×2 matrix (rows separated by &quot;;&quot;, cells by &quot;,&quot;):
          <input
            type="text"
            value={matrixInput}
            onChange={(e) => setMatrixInput(e.target.value)}
            placeholder="e.g. 1,1;1,0"
          />
        </label>
        <label>
          Exponent:
          <input
            type="text"
            className="target-input"
            value={exponentInput}
            onChange={(e) => setExponentInput(e.target.value)}
            placeholder="10"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Raise to Power'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'matexp', input: toPair(matrixInput, exponentInput) })}
        />
        <TraceExportButton
          moduleKey='matexp'
          algorithm='Matrix Exponentiation'
          getParams={() => ({ module: 'matexp', input: toPair(matrixInput, exponentInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="matexp"
        currentInput={toPair(matrixInput, exponentInput)}
        onLoad={(saved) => {
          const pair = parsePair(saved);
          if (pair) {
            setMatrixInput(pair.matrix);
            setExponentInput(pair.exponent);
          }
        }}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'matexp')} />

      {!hasSteps && (
        <p className="empty-note">
          No exponentiation yet — enter a 2×2 matrix and an exponent, then click Raise to Power.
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
              <p className="note">result</p>
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="Result matrix">
                  <tbody>
                    {resultGrid.map((row, r) => (
                      <tr key={r}>
                        {row.map((v, c) => (
                          <td
                            key={c}
                            className={isFinal ? 'dp-cell dp-final' : 'dp-cell'}
                          >
                            {v}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {isBuild && expRemaining !== null && (
                <p className="kmp-phase">
                  Result starts at the identity; base = M. Raising to the power {expRemaining}, one bit at a time.
                </p>
              )}
              {isBit && expRemaining !== null && bit !== null && (
                <p className="kmp-phase">
                  Exponent remaining {expRemaining}: lowest bit {bit} —{' '}
                  {bit === 1
                    ? 'multiply result by base, then square the base.'
                    : 'skip the multiply, just square the base.'}
                </p>
              )}
              {isFinal && solved && (
                <p className="kmp-phase">
                  Done in {bitCount} bit step{bitCount === 1 ? '' : 's'}: M^{solved.exponent} = {fmtGrid(resultGrid)}.
                </p>
              )}
              {baseGrid && (
                <>
                  <p className="note">base</p>
                  <div className="dp-table-wrap">
                    <table className="dp-table" aria-label="Base matrix">
                      <tbody>
                        {baseGrid.map((row, r) => (
                          <tr key={r}>
                            {row.map((v, c) => (
                              <td key={c} className="dp-cell">
                                {v}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Matrix Exponentiation"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='matexp' subKey='matexp' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
