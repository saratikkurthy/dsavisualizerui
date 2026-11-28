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
import { validateWordBreak } from '../lib/validateInput.js';

// Word Break visualizer (Phase 33 — "DP v2").
// Can the string be cut into dictionary words? dp[i] is
// true when the prefix s[0..i) segments. Position i looks
// back for a split point j: if dp[j] is true and the piece
// s[j..i) is a dictionary word, the prefix segments too.
// The scan takes the FIRST split that works.
//
// Step contract (design Track C3, sim-verified): 12 steps
// for the demo — 1 build + 10 positions + 1 final. Lines:
// build 2, position 3, final 0 — the pseudocode's line 1
// is the overview line. table = a single row [dp as 0/1 so
// far, length i+1]; build data = [0, 1, -1]; position data
// = [i, dp[i]?1:0, hitFrom] (hitFrom = -1 when no split
// works); final data = [1] or [0]. The current position
// and the hit split come from data; on a hit the matched
// word's span (cells hitFrom..i-1) is shaded green. Cells
// render T/F from the 0/1 values. Nodes/edges are null.
// The row is drawn from step.table — never from message
// text.
//
// The demo (LeetCode 139): s = "catsanddog", dictionary
// [cat, cats, and, sand, dog] — dp = [T,F,F,T,T,F,F,T,F,F,T]
// (cat+sand+dog, or cats+and+dog).

const PSEUDOCODE = [
  'word break: dp[i] = true when the prefix s[0..i) can be segmented',
  'build: dp[0] = true — the empty prefix always segments',
  'position: dp[i] = true when dp[j] and s[j..i) is a dictionary word (first split wins)',
];

const DEFAULT_STRING = 'catsanddog';
const DEFAULT_DICT = 'cat,cats,and,sand,dog';

// "string|word1,word2,..." -> { s, dict }; missing parts
// keep the defaults (the FloodFill triple precedent, two
// parts here; the string never contains "|").
function parsePair(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const parts = raw.split('|').map((x) => x.trim());
  return {
    s: parts[0] || DEFAULT_STRING,
    dict: parts[1] || DEFAULT_DICT,
  };
}

function toPair(s, dict) {
  return `${s}|${dict}`;
}

function parseDict(text) {
  return String(text || '')
    .split(',')
    .map((w) => w.trim())
    .filter((w) => w.length > 0);
}

export default function WordBreakVisualizer({ initialInput }) {
  // Share link params (Phase 11):
  // ?input=catsanddog|cat,cats,and,sand,dog&autorun=1. A
  // lecture "Try it live" input takes precedence over a
  // share link's input (the DP precedent). Params that fail
  // to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initial = parsePair(initialInput ?? shareParams.input) || {
    s: DEFAULT_STRING,
    dict: DEFAULT_DICT,
  };
  const [stringInput, setStringInput] = useState(initial.s);
  const [dictInput, setDictInput] = useState(initial.dict);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The inputs the displayed row was solved with — the
  // column labels and phase lines read from here, so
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
  const row = table.length > 0 && Array.isArray(table[0]) ? table[0] : [];
  const data = step && Array.isArray(step.data) ? step.data : [];
  const isBuild = step && step.line === 2;
  const isPosition = step && step.line === 3;
  const isFinal = step && step.line === 0;
  const posI = isPosition && data.length >= 3 ? data[0] : null;
  const posOk = isPosition && data.length >= 3 ? data[1] === 1 : false;
  const hitFrom = isPosition && data.length >= 3 ? data[2] : -1;
  const finalOk = isFinal && data.length >= 1 ? data[0] === 1 : false;
  const s = solved ? solved.s : '';

  async function runSolve() {
    const validationError = validateWordBreak(stringInput, dictInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const trimmed = stringInput.trim();
      const dict = parseDict(dictInput);
      const res = await postTrace('/api/dp/wordbreak', {
        word: trimmed,
        words: dict,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this string.');
      }
      setSteps(list);
      setSolved({ s: trimmed, dict });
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

  // The current position is amber; on a hit the matched
  // word's span (cells hitFrom..i-1 — the prefix positions
  // the word covers, starting at the true split point) is
  // green. On the final step a true answer cell is green.
  function cellClass(j) {
    if (isPosition && j === posI) return 'dp-cell dp-current';
    if (isPosition && posOk && hitFrom >= 0 && j >= hitFrom && j < posI) {
      return 'dp-cell dp-final';
    }
    if (isFinal && finalOk && j === row.length - 1) return 'dp-cell dp-final';
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Word Break <FavoriteButton moduleKey='wordbreak' /></h2>
      <p className="note">
        Can the string be cut into dictionary words? dp[i] is
        true when the prefix up to i segments: look back for
        a split j where dp[j] is true and s[j..i) is a word.
        The demo "catsanddog" segments as cat+sand+dog.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          String (1–15 lowercase letters):
          <input
            type="text"
            value={stringInput}
            onChange={(e) => setStringInput(e.target.value)}
            placeholder="e.g. catsanddog"
          />
        </label>
        <label>
          Dictionary (comma-separated, 1–10 words):
          <input
            type="text"
            value={dictInput}
            onChange={(e) => setDictInput(e.target.value)}
            placeholder="e.g. cat,cats,and,sand,dog"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Segment It'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'wordbreak', input: toPair(stringInput, dictInput) })}
        />
        <TraceExportButton
          moduleKey='wordbreak'
          algorithm='Word Break'
          getParams={() => ({ module: 'wordbreak', input: toPair(stringInput, dictInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="wordbreak"
        currentInput={toPair(stringInput, dictInput)}
        onLoad={(saved) => {
          const pair = parsePair(saved);
          if (pair) {
            setStringInput(pair.s);
            setDictInput(pair.dict);
          }
        }}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('dp', 'wordbreak')} />

      {!hasSteps && (
        <p className="empty-note">
          No row yet — enter a string and a dictionary, then click Segment It.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Row + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="Word break DP row">
                  <thead>
                    <tr>
                      <th scope="col">
                        <span className="dp-corner">prefix</span>
                      </th>
                      {row.map((_, j) => (
                        <th scope="col" key={j}>
                          {j === 0 ? '0' : `${j}: ${s[j - 1] || ''}`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row" className="dp-row-label">
                        dp[i]
                      </th>
                      {row.map((value, j) => (
                        <td key={j} className={cellClass(j)}>
                          {value == null ? '' : value === 1 ? 'T' : 'F'}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              {isBuild && (
                <p className="kmp-phase">
                  dp[0] = true — the empty prefix always segments.
                </p>
              )}
              {isPosition && posI !== null && posOk && hitFrom >= 0 && (
                <p className="kmp-phase">
                  dp[{posI}] = true — split at {hitFrom}: &quot;{s.slice(hitFrom, posI)}&quot; is in the dictionary.
                </p>
              )}
              {isPosition && posI !== null && !posOk && (
                <p className="kmp-phase">
                  dp[{posI}] = false — no dictionary word ends at position {posI}.
                </p>
              )}
              {isFinal && (
                <p className="kmp-phase">
                  &quot;{s}&quot; {finalOk ? 'can' : 'cannot'} be segmented — dp[{s.length}] = {finalOk ? 'true' : 'false'}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Word Break"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='wordbreak' subKey='wordbreak' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
