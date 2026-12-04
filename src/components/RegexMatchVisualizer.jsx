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
import { validateRegexMatch } from '../lib/validateInput.js';

// Regex Matching visualizer (Phase 34 — "DP v3").
// Does the pattern match the whole string? In the pattern,
// '.' matches any single character and '*' repeats the
// element before it zero or more times. dp[i][j] is true
// when the prefix s[0..i) matches the prefix p[0..j). A
// letter or '.' steps diagonally from dp[i-1][j-1]; a '*'
// either erases its element (dp[i][j-2]) or uses it once
// more (dp[i-1][j], when the element matches s[i-1]).
//
// Step contract (design Track B1, sim-verified): 17 steps
// for the demo — 1 build + 15 cells + 1 final. Lines:
// build 2, cell 3, final 0 — the pseudocode's line 1 is the
// overview line. table = the full (n+1)x(m+1) 0/1 snapshot
// (row 0 is seeded at build: dp[0][0]=1 and a '*' erases
// its element); cell data = [i, j, val]; final data =
// [answer]. The current cell comes from data. Nodes/edges
// are null. The table is drawn from step.table — never
// from message text.
//
// The demo (LeetCode 10): s = "aab", p = "c*a*b" — c* and
// a* erase or repeat, so the answer is true.

const PSEUDOCODE = [
  'regex match: dp[i][j] = true when s[0..i) matches p[0..j)',
  'build: dp[0][0] = true; a * in the pattern can erase the element before it',
  'cell: * uses its element zero or more times; . matches any single character',
];

const DEFAULT_STRING = 'aab';
const DEFAULT_PATTERN = 'c*a*b';

// "string|pattern" -> { s, p }; missing parts keep the
// defaults (the WordBreak pair precedent; the string and
// the pattern never contain "|").
function parsePair(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const parts = raw.split('|').map((x) => x.trim());
  return {
    s: parts[0] || DEFAULT_STRING,
    p: parts[1] || DEFAULT_PATTERN,
  };
}

function toPair(s, p) {
  return `${s}|${p}`;
}

export default function RegexMatchVisualizer({ initialInput }) {
  // Share link params (Phase 11):
  // ?input=aab|c*a*b&autorun=1. A lecture "Try it live"
  // input takes precedence over a share link's input (the
  // DP precedent). Params that fail to parse are ignored
  // (the defaults are used).
  const shareParams = parseShareParams();
  const initial = parsePair(initialInput ?? shareParams.input) || {
    s: DEFAULT_STRING,
    p: DEFAULT_PATTERN,
  };
  const [stringInput, setStringInput] = useState(initial.s);
  const [patternInput, setPatternInput] = useState(initial.p);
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
  const cellVal = isCell && data.length >= 3 ? data[2] === 1 : false;
  const answer = isFinal && data.length >= 1 ? data[0] === 1 : false;
  const s = solved ? solved.s : '';
  const p = solved ? solved.p : '';

  async function runSolve() {
    const validationError = validateRegexMatch(stringInput, patternInput);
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
      const trimmedP = patternInput.trim();
      const res = await postTrace('/api/dp/regexmatch', {
        word: trimmedS,
        words: [trimmedP],
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this pattern.');
      }
      setSteps(list);
      setSolved({ s: trimmedS, p: trimmedP });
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
      <h2>Regex Matching <FavoriteButton moduleKey='regexmatch' /></h2>
      <p className="note">
        Does the pattern match the whole string? In the
        pattern, . matches any single character and *
        repeats the element before it zero or more times.
        dp[i][j] is true when the first i characters of the
        string match the first j of the pattern. The demo
        "aab" against "c*a*b" matches.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          String (1–8 lowercase letters):
          <input
            type="text"
            value={stringInput}
            onChange={(e) => setStringInput(e.target.value)}
            placeholder="e.g. aab"
          />
        </label>
        <label>
          Pattern (letters, . and *, 1–8 chars):
          <input
            type="text"
            value={patternInput}
            onChange={(e) => setPatternInput(e.target.value)}
            placeholder="e.g. c*a*b"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Match It'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'regexmatch', input: toPair(stringInput, patternInput) })}
        />
        <TraceExportButton
          moduleKey='regexmatch'
          algorithm='Regex Matching'
          getParams={() => ({ module: 'regexmatch', input: toPair(stringInput, patternInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="regexmatch"
        currentInput={toPair(stringInput, patternInput)}
        onLoad={(saved) => {
          const pair = parsePair(saved);
          if (pair) {
            setStringInput(pair.s);
            setPatternInput(pair.p);
          }
        }}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('dp', 'regexmatch')} />

      {!hasSteps && (
        <p className="empty-note">
          No table yet — enter a string and a pattern, then click Match It.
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
                <table className="dp-table" aria-label="Regex match DP table">
                  <thead>
                    <tr>
                      <th scope="col">
                        <span className="dp-corner">s \ p</span>
                      </th>
                      {(table[0] || []).map((_, j) => (
                        <th scope="col" key={j}>
                          {j === 0 ? '∅' : `${j}: ${p[j - 1] || ''}`}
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
                            {value == null ? '' : value === 1 ? 'T' : 'F'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {isBuild && (
                <p className="kmp-phase">
                  dp[0][0] = true — the empty string matches the empty pattern; a * can erase its element.
                </p>
              )}
              {isCell && cellI !== null && (
                <p className="kmp-phase">
                  dp[{cellI}][{cellJ}] = {cellVal ? 'true' : 'false'} — &quot;{s.slice(0, cellI)}&quot; against &quot;{p.slice(0, cellJ)}&quot;.
                </p>
              )}
              {isFinal && (
                <p className="kmp-phase">
                  &quot;{s}&quot; {answer ? 'matches' : 'does not match'} &quot;{p}&quot;.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Regex Matching"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='regexmatch' subKey='regexmatch' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
