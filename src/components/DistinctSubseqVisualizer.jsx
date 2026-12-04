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
import { validateDistinctSubseq } from '../lib/validateInput.js';

// Distinct Subsequences visualizer (Phase 34 — "DP v3").
// In how many ways does the target appear inside the
// string as a subsequence (same order, gaps allowed)?
// dp[i][j] is the number of ways to form the prefix t[0..j)
// from the prefix s[0..i). Skipping s[i-1] keeps dp[i-1][j]
// ways; when s[i-1] equals t[j-1], taking it adds
// dp[i-1][j-1] more.
//
// Step contract (design Track B4, sim-verified): 23 steps
// for the demo — 1 build + 21 cells + 1 final. Lines:
// build 2, cell 3, final 0 — the pseudocode's line 1 is the
// overview line. table = the full (n+1)x(m+1) count
// snapshot (column 0 is seeded at build: dp[i][0]=1); cell
// data = [i, j, val]; final data = [answer]. The current
// cell comes from data. Nodes/edges are null. The table is
// drawn from step.table — never from message text.
//
// The demo (LeetCode 115): s = "babgbag", t = "bag" — the
// target appears 5 times as a subsequence.

const PSEUDOCODE = [
  'distinct subsequences: dp[i][j] = ways to form t[0..j) from s[0..i)',
  'build: dp[i][0] = 1 — the empty target is formed exactly one way',
  'cell: dp[i][j] = dp[i-1][j] + (s[i-1] == t[j-1] ? dp[i-1][j-1] : 0)',
];

const DEFAULT_STRING = 'babgbag';
const DEFAULT_TARGET = 'bag';

// "string|target" -> { s, t }; missing parts keep the
// defaults (the WordBreak pair precedent; the string and
// the target never contain "|").
function parsePair(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const parts = raw.split('|').map((x) => x.trim());
  return {
    s: parts[0] || DEFAULT_STRING,
    t: parts[1] || DEFAULT_TARGET,
  };
}

function toPair(s, t) {
  return `${s}|${t}`;
}

export default function DistinctSubseqVisualizer({ initialInput }) {
  // Share link params (Phase 11):
  // ?input=babgbag|bag&autorun=1. A lecture "Try it live"
  // input takes precedence over a share link's input (the
  // DP precedent). Params that fail to parse are ignored
  // (the defaults are used).
  const shareParams = parseShareParams();
  const initial = parsePair(initialInput ?? shareParams.input) || {
    s: DEFAULT_STRING,
    t: DEFAULT_TARGET,
  };
  const [stringInput, setStringInput] = useState(initial.s);
  const [targetInput, setTargetInput] = useState(initial.t);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The inputs the displayed table was solved with — the
  // row/column labels and phase lines read from here, so
  // editing an input after a run cannot mislabel the trace
  // (the LRU solvedOps precedent).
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
  const table = step && Array.isArray(step.table) ? step.table : [];
  const data = step && Array.isArray(step.data) ? step.data : [];
  const isBuild = step && step.line === 2;
  const isCell = step && step.line === 3;
  const isFinal = step && step.line === 0;
  const cellI = isCell && data.length >= 3 ? data[0] : null;
  const cellJ = isCell && data.length >= 3 ? data[1] : null;
  const cellVal = isCell && data.length >= 3 ? data[2] : null;
  const answer = isFinal && data.length >= 1 ? data[0] : null;
  const s = solved ? solved.s : '';
  const t = solved ? solved.t : '';

  async function runSolve() {
    const validationError = validateDistinctSubseq(stringInput, targetInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const trimmedS = stringInput.trim();
      const trimmedT = targetInput.trim();
      const res = await postTrace('/api/dp/distinctsubseq', {
        word: trimmedS,
        words: [trimmedT],
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this target.');
      }
      setSteps(list);
      setSolved({ s: trimmedS, t: trimmedT });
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

  // The current cell is amber; on the final step the
  // bottom-right answer cell is green.
  function cellClass(i, j) {
    if (isCell && i === cellI && j === cellJ) return 'dp-cell dp-current';
    if (
      isFinal &&
      table.length > 0 &&
      i === table.length - 1 &&
      j === table[i].length - 1
    ) {
      return 'dp-cell dp-final';
    }
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Distinct Subsequences <FavoriteButton moduleKey='distinctsubseq' /></h2>
      <p className="note">
        In how many ways does the target appear inside the
        string as a subsequence (same order, gaps allowed)?
        dp[i][j] counts the ways to form the first j
        characters of the target from the first i of the
        string. The demo "babgbag" contains "bag" 5 times.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          String (1–8 lowercase letters):
          <input
            type="text"
            value={stringInput}
            onChange={(e) => setStringInput(e.target.value)}
            placeholder="e.g. babgbag"
          />
        </label>
        <label>
          Target (1–6 lowercase letters):
          <input
            type="text"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder="e.g. bag"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Count Ways'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'distinctsubseq', input: toPair(stringInput, targetInput) })}
        />
        <TraceExportButton
          moduleKey='distinctsubseq'
          algorithm='Distinct Subsequences'
          getParams={() => ({ module: 'distinctsubseq', input: toPair(stringInput, targetInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="distinctsubseq"
        currentInput={toPair(stringInput, targetInput)}
        onLoad={(saved) => {
          const pair = parsePair(saved);
          if (pair) {
            setStringInput(pair.s);
            setTargetInput(pair.t);
          }
        }}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('dp', 'distinctsubseq')} />

      {!hasSteps && (
        <p className="empty-note">
          No table yet — enter a string and a target, then click Count Ways.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Table + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="Distinct subsequences DP table">
                  <thead>
                    <tr>
                      <th scope="col">
                        <span className="dp-corner">s \ t</span>
                      </th>
                      {(table[0] || []).map((_, j) => (
                        <th scope="col" key={j}>
                          {j === 0 ? '∅' : `${j}: ${t[j - 1] || ''}`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.map((rowCells, i) => (
                      <tr key={i}>
                        <th scope="row" className="dp-row-label">
                          {i === 0 ? '∅' : `${i}: ${s[i - 1] || ''}`}
                        </th>
                        {rowCells.map((value, j) => (
                          <td key={j} className={cellClass(i, j)}>
                            {value == null ? '' : value}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {isBuild && (
                <p className="kmp-phase">
                  dp[i][0] = 1 — the empty target is formed exactly one way (pick nothing).
                </p>
              )}
              {isCell && cellI !== null && cellVal !== null && (
                <p className="kmp-phase">
                  dp[{cellI}][{cellJ}] = {cellVal} — &quot;{s.slice(0, cellI)}&quot; forms &quot;{t.slice(0, cellJ)}&quot; {cellVal} way{cellVal === 1 ? '' : 's'}.
                </p>
              )}
              {isFinal && answer !== null && (
                <p className="kmp-phase">
                  &quot;{s}&quot; contains &quot;{t}&quot; as a subsequence {answer} time{answer === 1 ? '' : 's'}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Distinct Subsequences"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='distinctsubseq' subKey='distinctsubseq' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
