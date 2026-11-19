import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import useCelebration from '../hooks/useCelebration.js';
import PlayerControls from './PlayerControls.jsx';
import Confetti from './Confetti.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';
import ComplexityCard from './ComplexityCard.jsx';
import { getComplexity } from '../data/complexityData.js';
import ShareButton from './ShareButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Dynamic Programming visualizer — Visualgo layout: canvas (DP
// table / array) + pseudocode side by side, status line, then the
// media controls at the bottom. A problem selector at the top
// switches between five problems; each keeps its own inputs and
// the canvas draws what that problem's trace carries:
//
// - Knapsack: the full DP table as `table` (rows 0..n, columns
//   0..W; uncomputed cells are JSON null); `highlight` is [row, col]
//   — the cell being computed — and the final step has line 0 with
//   highlight = the final cell [n, W]. The backend caps the table
//   (capacity <= 30, at most 10 items); this component validates
//   the same limits up front so the error is shown inline instead
//   of coming back as a 400.
// - LCS: the full DP table as `table` (rows 0..m, columns 0..n;
//   uncomputed cells are JSON null); `highlight` is [row, col];
//   the final step has line 0 with highlight = [m, n] and reports
//   the LCS. Strings are capped at 12 characters (13x13 max).
// - Coin Change: the 1D DP array as `data` (dp[0..amount], JSON
//   null = unreachable); `highlight` is [the amount being
//   computed]; the final step has line 0 and reports the minimum
//   coins. The amount is capped at 50.
// - Edit Distance: the full DP table as `table` (rows 0..m,
//   columns 0..n; row 0 and column 0 are the base cases —
//   insertions/deletions — and are pre-filled; uncomputed cells
//   are JSON null); `highlight` is [row, col]; the final step
//   has line 0 with highlight = [m, n] and reports the distance
//   and the operations. Strings are capped at 12 characters.
// - LPS (longest palindromic subsequence): the DP table as
//   `table` (rows 0..n-1, columns 0..n-1; dp[i][j] = the LPS
//   length of s[i..j]; cells with i > j are JSON null; the
//   diagonal is pre-filled with 1); `highlight` is [row, col];
//   the final step has line 0 with highlight = [0, n-1] and
//   reports the length and one LPS. Strings are capped at 12
//   characters.

const PSEUDOCODE = {
  knapsack: [
    'Knapsack(weights, values, capacity)',
    '  dp[i][w] = best value with the first i items, capacity w',
    '  take it if it improves: max(skip it, values[i] + dp[i-1][w - weights[i]])',
    '  // the answer is dp[n][W]',
  ],
  lcs: [
    'LCS(s1, s2)',
    '  dp[i][j] = LCS length of s1[..i] and s2[..j]',
    '  if s1[i] == s2[j]: dp[i][j] = dp[i-1][j-1] + 1',
    '  else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])',
    '  // trace back from dp[m][n] for the LCS',
  ],
  coinchange: [
    'CoinChange(coins, amount)',
    '  dp[a] = fewest coins for amount a (∞ if impossible)',
    '  dp[a] = min over coins c of 1 + dp[a - c]',
    '  // trace back from dp[amount] for the coins used',
  ],
  editdistance: [
    'EditDistance(s1, s2)',
    '  dp[i][j] = edits to turn s1[..i] into s2[..j]',
    '  if s1[i] == s2[j]: dp[i][j] = dp[i-1][j-1]',
    '  else: dp[i][j] = 1 + min(delete, insert, substitute)',
    '  // trace back from dp[m][n] for the operations',
  ],
  lps: [
    'LPS(s)',
    '  dp[i][j] = LPS length of s[i..j]',
    '  if s[i] == s[j]: dp[i][j] = 2 + dp[i+1][j-1]',
    '  else: dp[i][j] = max(dp[i+1][j], dp[i][j-1])',
    '  // trace back from dp[0][n-1] for the subsequence',
  ],
};

const PROBLEM_LABELS = {
  knapsack: '0/1 Knapsack',
  lcs: 'Longest Common Subsequence',
  coinchange: 'Coin Change',
  editdistance: 'Edit Distance',
  lps: 'Longest Palindromic Subsequence',
};

const DEFAULT_WEIGHTS = '2,3,4,5';
const DEFAULT_VALUES = '3,4,5,6';
const DEFAULT_CAPACITY = '5';
const MAX_ITEMS = 10;
const MAX_CAPACITY = 30;
const DEFAULT_S1 = 'ABCBDAB';
const DEFAULT_S2 = 'BDCABA';
const MAX_STRING = 12;
const DEFAULT_COINS = '1,5,10,25';
const DEFAULT_AMOUNT = '30';
const MAX_AMOUNT = 50;
const DEFAULT_ED_S1 = 'kitten';
const DEFAULT_ED_S2 = 'sitting';
const DEFAULT_LPS = 'BBABCBCAB';

// "2, 3, 4" -> [2, 3, 4]. Non-numeric entries are dropped by the
// caller (an empty result is an error, not a silent default).
function parseNumbers(text) {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
}

export default function DPVisualizer({ initialInput }) {
  // Share link params (Phase 11):
  // ?problem=knapsack&weights=2,3,4,5&values=3,4,5,6&capacity=5&autorun=1
  // ?problem=lcs&words=ABCBDAB,BDCABA&autorun=1
  // ?problem=coinchange&values=1,5,10,25&target=30&autorun=1
  // ?problem=editdistance&words=kitten,sitting&autorun=1
  // ?problem=lps&words=BBABCBCAB&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  // A lecture "Try it live" input still takes precedence for the
  // knapsack weights. `values` is the shared field for both the
  // knapsack values and the coin-change coins — the `problem`
  // param says which one it is. `words` is the shared field for
  // the LCS, edit-distance and LPS strings — the `problem` param
  // says which one it is, so each problem reads `words` only
  // when it is the selected problem.
  const shareParams = parseShareParams();
  const initialProblem = (() => {
    const p = shareParams.problem;
    return p && PROBLEM_LABELS[p] ? p : 'knapsack';
  })();
  const [problem, setProblem] = useState(initialProblem);
  // Knapsack inputs.
  const [weightsInput, setWeightsInput] = useState(
    initialInput ?? (shareParams.weights || DEFAULT_WEIGHTS),
  );
  const [valuesInput, setValuesInput] = useState(
    shareParams.values || DEFAULT_VALUES,
  );
  const [capacityInput, setCapacityInput] = useState(
    shareParams.capacity || DEFAULT_CAPACITY,
  );
  // LCS inputs.
  const [s1Input, setS1Input] = useState(() => {
    if (initialProblem === 'lcs' && shareParams.words) {
      const parts = shareParams.words.split(',');
      if (parts.length >= 1 && parts[0].length > 0) return parts[0];
    }
    return DEFAULT_S1;
  });
  const [s2Input, setS2Input] = useState(() => {
    if (initialProblem === 'lcs' && shareParams.words) {
      const parts = shareParams.words.split(',');
      if (parts.length >= 2 && parts[1].length > 0) return parts[1];
    }
    return DEFAULT_S2;
  });
  // Coin-change inputs.
  const [coinsInput, setCoinsInput] = useState(
    shareParams.values || DEFAULT_COINS,
  );
  const [amountInput, setAmountInput] = useState(
    shareParams.target || DEFAULT_AMOUNT,
  );
  // Edit-distance inputs.
  const [edS1Input, setEdS1Input] = useState(() => {
    if (initialProblem === 'editdistance' && shareParams.words) {
      const parts = shareParams.words.split(',');
      if (parts.length >= 1 && parts[0].length > 0) return parts[0];
    }
    return DEFAULT_ED_S1;
  });
  const [edS2Input, setEdS2Input] = useState(() => {
    if (initialProblem === 'editdistance' && shareParams.words) {
      const parts = shareParams.words.split(',');
      if (parts.length >= 2 && parts[1].length > 0) return parts[1];
    }
    return DEFAULT_ED_S2;
  });
  // LPS input.
  const [lpsInput, setLpsInput] = useState(() => {
    if (initialProblem === 'lps' && shareParams.words) {
      const parts = shareParams.words.split(',');
      if (parts.length >= 1 && parts[0].length > 0) return parts[0];
    }
    return DEFAULT_LPS;
  });
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The inputs the displayed table/array was solved with — used for
  // the row labels. Kept separate from the inputs so editing an
  // input after solving cannot mislabel the table.
  const [solved, setSolved] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 solves the selected problem once on load. The ref
  // guards against a second run (StrictMode double-invokes
  // effects in development). runSolve is a hoisted function
  // declaration, so it is defined by the time this effect runs.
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
  const table =
    step && Array.isArray(step.table) ? step.table : [];
  const data =
    step && Array.isArray(step.data) ? step.data : [];
  const isFinal = step && step.line === 0;
  const currentCell =
    step && Array.isArray(step.highlight) && step.highlight.length === 2
      ? step.highlight
      : null;
  const currentAmount =
    step && Array.isArray(step.highlight) && step.highlight.length >= 1
      ? step.highlight[0]
      : null;

  function switchProblem(next) {
    if (next === problem) return;
    setProblem(next);
    setSteps([]);
    setError('');
    setSolved(null);
    playback.reset();
  }

  async function runSolve() {
    if (problem === 'knapsack') return runKnapsack();
    if (problem === 'lcs') return runLcs();
    if (problem === 'editdistance') return runEditDistance();
    if (problem === 'lps') return runLps();
    return runCoinChange();
  }

  async function runKnapsack() {
    const weights = parseNumbers(weightsInput);
    const values = parseNumbers(valuesInput);
    const capacity = Number(capacityInput.trim());
    if (weights.length === 0 || values.length === 0) {
      setError('Enter at least one weight and one value.');
      return;
    }
    if (weights.some((w) => !Number.isFinite(w)) || values.some((v) => !Number.isFinite(v))) {
      setError('Weights and values must be numbers.');
      return;
    }
    if (weights.length !== values.length) {
      setError(
        `Weights (${weights.length}) and values (${values.length}) must have the same count.`,
      );
      return;
    }
    if (weights.length > MAX_ITEMS) {
      setError(`At most ${MAX_ITEMS} items — the table must stay drawable.`);
      return;
    }
    if (weights.some((w) => w <= 0)) {
      setError('Weights must be greater than 0.');
      return;
    }
    if (values.some((v) => v < 0)) {
      setError('Values must be 0 or greater.');
      return;
    }
    if (!Number.isFinite(capacity) || !Number.isInteger(capacity)) {
      setError('Capacity must be a whole number.');
      return;
    }
    if (capacity < 0 || capacity > MAX_CAPACITY) {
      setError(`Capacity must be between 0 and ${MAX_CAPACITY}.`);
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/dp/knapsack', {
        weights,
        values,
        capacity,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this problem.');
      }
      setSteps(list);
      setSolved({ problem: 'knapsack', weights, values, capacity });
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

  async function runLcs() {
    const s1 = s1Input.trim();
    const s2 = s2Input.trim();
    if (s1.length === 0 || s2.length === 0) {
      setError('Enter both strings.');
      return;
    }
    if (s1.length > MAX_STRING || s2.length > MAX_STRING) {
      setError(`Each string must be at most ${MAX_STRING} characters — the table must stay drawable.`);
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/dp/lcs', {
        words: [s1, s2],
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this problem.');
      }
      setSteps(list);
      setSolved({ problem: 'lcs', s1, s2 });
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

  async function runCoinChange() {
    const coins = parseNumbers(coinsInput);
    const amount = Number(amountInput.trim());
    if (coins.length === 0) {
      setError('Enter at least one coin denomination.');
      return;
    }
    if (coins.some((c) => !Number.isFinite(c))) {
      setError('Coins must be numbers.');
      return;
    }
    if (coins.some((c) => c <= 0)) {
      setError('Coins must be greater than 0.');
      return;
    }
    if (!Number.isFinite(amount) || !Number.isInteger(amount)) {
      setError('Amount must be a whole number.');
      return;
    }
    if (amount < 0 || amount > MAX_AMOUNT) {
      setError(`Amount must be between 0 and ${MAX_AMOUNT}.`);
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/dp/coinchange', {
        values: coins,
        target: amount,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this problem.');
      }
      setSteps(list);
      setSolved({ problem: 'coinchange', coins, amount });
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

  async function runEditDistance() {
    const s1 = edS1Input.trim();
    const s2 = edS2Input.trim();
    if (s1.length === 0 || s2.length === 0) {
      setError('Enter both strings.');
      return;
    }
    if (s1.length > MAX_STRING || s2.length > MAX_STRING) {
      setError(`Each string must be at most ${MAX_STRING} characters — the table must stay drawable.`);
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/dp/editdistance', {
        words: [s1, s2],
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this problem.');
      }
      setSteps(list);
      setSolved({ problem: 'editdistance', s1, s2 });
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

  async function runLps() {
    const s = lpsInput.trim();
    if (s.length === 0) {
      setError('Enter a string.');
      return;
    }
    if (s.length > MAX_STRING) {
      setError(`The string must be at most ${MAX_STRING} characters — the table must stay drawable.`);
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/dp/lps', {
        words: [s],
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this problem.');
      }
      setSteps(list);
      setSolved({ problem: 'lps', s });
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

  const codeLines = PSEUDOCODE[problem];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  // Row 0 is "no items"; row i (i >= 1) is item i - 1 (knapsack).
  // For LCS and edit distance, row 0 is empty and row i (i >= 1)
  // is s1[i - 1]. For LPS, row i is s[i] (no empty row 0).
  function rowLabel(row) {
    if (problem === 'lcs' || problem === 'editdistance') {
      if (row === 0) return '';
      if (!solved) return `s1[${row - 1}]`;
      return solved.s1[row - 1];
    }
    if (problem === 'lps') {
      if (!solved) return `s[${row}]`;
      return solved.s[row];
    }
    if (row === 0) return '0 items';
    if (!solved) return `item ${row - 1}`;
    const w = solved.weights[row - 1];
    const v = solved.values[row - 1];
    return `item ${row - 1} (w${w}, v${v})`;
  }

  function columnLabel(col) {
    if (problem === 'lcs' || problem === 'editdistance') {
      if (col === 0) return '';
      if (!solved) return `s2[${col - 1}]`;
      return solved.s2[col - 1];
    }
    if (problem === 'lps') {
      if (!solved) return `s[${col}]`;
      return solved.s[col];
    }
    return col;
  }

  function tableCellClass(row, col, value) {
    if (value == null) return 'dp-cell dp-empty';
    if (
      currentCell &&
      currentCell[0] === row &&
      currentCell[1] === col
    ) {
      return isFinal ? 'dp-cell dp-final' : 'dp-cell dp-current';
    }
    return 'dp-cell';
  }

  function coinCellClass(amount, value) {
    if (value == null) return 'dp-cell dp-empty';
    if (currentAmount === amount) {
      return isFinal ? 'dp-cell dp-final' : 'dp-cell dp-current';
    }
    return 'dp-cell';
  }

  function emptyNote() {
    if (problem === 'knapsack') {
      return 'No table yet — enter weights, values and a capacity, then click Solve.';
    }
    if (problem === 'lcs') {
      return 'No table yet — enter two strings, then click Solve.';
    }
    if (problem === 'editdistance') {
      return 'No table yet — enter two strings, then click Solve.';
    }
    if (problem === 'lps') {
      return 'No table yet — enter a string, then click Solve.';
    }
    return 'No array yet — enter coins and an amount, then click Solve.';
  }

  return (
    <section className="visualizer">
      <h2>Dynamic Programming — {PROBLEM_LABELS[problem]}</h2>

      {/* Problem selector */}
      <div className="dp-tabs" role="tablist" aria-label="DP problem">
        {Object.keys(PROBLEM_LABELS).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={problem === key}
            className={problem === key ? 'dp-tab active' : 'dp-tab'}
            onClick={() => switchProblem(key)}
          >
            {PROBLEM_LABELS[key]}
          </button>
        ))}
      </div>

      {/* Input row — one per problem */}
      {problem === 'knapsack' && (
        <div className="input-row">
          <label>
            Weights (comma-separated, &gt; 0, max {MAX_ITEMS} items):
            <input
              type="text"
              value={weightsInput}
              onChange={(e) => setWeightsInput(e.target.value)}
              placeholder="e.g. 2,3,4,5"
            />
          </label>
          <label>
            Values (comma-separated, &ge; 0):
            <input
              type="text"
              value={valuesInput}
              onChange={(e) => setValuesInput(e.target.value)}
              placeholder="e.g. 3,4,5,6"
            />
          </label>
          <label>
            Capacity (0–{MAX_CAPACITY}):
            <input
              type="text"
              className="target-input"
              value={capacityInput}
              onChange={(e) => setCapacityInput(e.target.value)}
              placeholder="5"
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
              module: 'dp',
              problem: 'knapsack',
              weights: weightsInput,
              values: valuesInput,
              capacity: capacityInput,
            })}
          />
        </div>
      )}

      {problem === 'lcs' && (
        <div className="input-row">
          <label>
            First string (1–{MAX_STRING} chars):
            <input
              type="text"
              value={s1Input}
              onChange={(e) => setS1Input(e.target.value)}
              placeholder="e.g. ABCBDAB"
            />
          </label>
          <label>
            Second string (1–{MAX_STRING} chars):
            <input
              type="text"
              value={s2Input}
              onChange={(e) => setS2Input(e.target.value)}
              placeholder="e.g. BDCABA"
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
              module: 'dp',
              problem: 'lcs',
              words: `${s1Input},${s2Input}`,
            })}
          />
        </div>
      )}

      {problem === 'coinchange' && (
        <div className="input-row">
          <label>
            Coins (comma-separated, &gt; 0):
            <input
              type="text"
              value={coinsInput}
              onChange={(e) => setCoinsInput(e.target.value)}
              placeholder="e.g. 1,5,10,25"
            />
          </label>
          <label>
            Amount (0–{MAX_AMOUNT}):
            <input
              type="text"
              className="target-input"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="30"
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
              module: 'dp',
              problem: 'coinchange',
              values: coinsInput,
              target: amountInput,
            })}
          />
        </div>
      )}

      {problem === 'editdistance' && (
        <div className="input-row">
          <label>
            First string (1–{MAX_STRING} chars):
            <input
              type="text"
              value={edS1Input}
              onChange={(e) => setEdS1Input(e.target.value)}
              placeholder="e.g. kitten"
            />
          </label>
          <label>
            Second string (1–{MAX_STRING} chars):
            <input
              type="text"
              value={edS2Input}
              onChange={(e) => setEdS2Input(e.target.value)}
              placeholder="e.g. sitting"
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
              module: 'dp',
              problem: 'editdistance',
              words: `${edS1Input},${edS2Input}`,
            })}
          />
        </div>
      )}

      {problem === 'lps' && (
        <div className="input-row">
          <label>
            String (1–{MAX_STRING} chars):
            <input
              type="text"
              value={lpsInput}
              onChange={(e) => setLpsInput(e.target.value)}
              placeholder="e.g. BBABCBCAB"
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
              module: 'dp',
              problem: 'lps',
              words: lpsInput,
            })}
          />
        </div>
      )}

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('dp', problem)} />

      {!hasSteps && <p className="empty-note">{emptyNote()}</p>}

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {problem === 'coinchange' ? (
                data.length === 0 ? (
                  <p className="empty-note">No array yet — click Solve.</p>
                ) : (
                  <div className="dp-table-wrap">
                    <table className="dp-table" aria-label="Coin change DP array">
                      <thead>
                        <tr>
                          <th scope="col">
                            <span className="dp-corner">amount</span>
                          </th>
                          {data.map((_, amount) => (
                            <th scope="col" key={amount}>
                              {amount}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <th scope="row" className="dp-row-label">
                            min coins
                          </th>
                          {data.map((value, amount) => (
                            <td
                              key={amount}
                              className={coinCellClass(amount, value)}
                            >
                              {value == null ? '∞' : value}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )
              ) : table.length === 0 ? (
                <p className="empty-note">No table yet — click Solve.</p>
              ) : (
                <div className="dp-table-wrap">
                  <table
                    className="dp-table"
                    aria-label={
                      problem === 'lcs'
                        ? 'LCS DP table'
                        : problem === 'editdistance'
                          ? 'Edit Distance DP table'
                          : problem === 'lps'
                            ? 'LPS DP table'
                            : 'Knapsack DP table'
                    }
                  >
                    <thead>
                      <tr>
                        <th scope="col">
                          <span className="dp-corner">
                            {problem === 'lcs' || problem === 'editdistance'
                              ? 's1 \\ s2'
                              : problem === 'lps'
                                ? 's \\ s'
                                : 'item \\ cap'}
                          </span>
                        </th>
                        {table[0].map((_, col) => (
                          <th scope="col" key={col}>
                            {columnLabel(col)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {table.map((row, r) => (
                        <tr key={r}>
                          <th scope="row" className="dp-row-label">
                            {rowLabel(r)}
                          </th>
                          {row.map((value, c) => (
                            <td
                              key={c}
                              className={tableCellClass(r, c, value)}
                            >
                              {value == null ? '' : value}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <PseudocodePanel
              title={`Pseudocode — ${PROBLEM_LABELS[problem]}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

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
        </>
      )}
    </section>
  );
}
