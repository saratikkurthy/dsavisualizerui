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
import { validateDecodeWays } from '../lib/validateInput.js';

// Decode Ways visualizer (Phase 33 — "DP v2").
// A digit string encodes letters (1=A, ..., 26=Z); count
// the decodings. dp[i] is the number of decodings of the
// prefix s[0..i). The last digit can stand alone (when it
// is not '0') — that adds dp[i-1] ways — or pair with the
// digit before it (when the pair is 10..26) — that adds
// dp[i-2] ways.
//
// Step contract (design Track C4, sim-verified): 6 steps
// for the demo — 1 build + 4 positions + 1 final. Lines:
// build 2, position 3, final 0 — the pseudocode's line 1
// is the overview line. table = a single row [dp so far];
// build data = [0, 0, 0, 1]; position data = [i, one, two,
// dp[i]] (one = ways via the single digit, two = ways via
// the pair); final data = [answer]. The current position
// and the two contributions come from data. Nodes/edges
// are null. The row is drawn from step.table — never from
// message text.
//
// The demo (LeetCode 91): s = "1226" — dp = [1,1,2,3,5];
// the answer is 5 decodings.

const PSEUDOCODE = [
  'decode ways: dp[i] = number of decodings of the prefix s[0..i)',
  'build: dp[0] = 1 — the empty prefix has one (empty) decoding',
  'position: dp[i] = (s[i-1] != 0 ? dp[i-1] : 0) + (10 <= s[i-2..i) <= 26 ? dp[i-2] : 0)',
];

const DEFAULT_STRING = '1226';

export default function DecodeWaysVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=1226&autorun=1. A
  // lecture "Try it live" input takes precedence over a
  // share link's input (the DP precedent). Params that fail
  // to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialString =
    initialInput || shareParams.input || DEFAULT_STRING;
  const [stringInput, setStringInput] = useState(initialString);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The string the displayed row was solved with — the
  // column labels and phase lines read from here, so
  // editing the input after a run cannot mislabel the
  // trace (the LRU solvedOps precedent).
  const [solvedString, setSolvedString] = useState(null);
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
  const posI = isPosition && data.length >= 4 ? data[0] : null;
  const oneWays = isPosition && data.length >= 4 ? data[1] : null;
  const twoWays = isPosition && data.length >= 4 ? data[2] : null;
  const posWays = isPosition && data.length >= 4 ? data[3] : null;
  const answer = isFinal && data.length >= 1 ? data[0] : null;
  const s = solvedString || '';

  async function runSolve() {
    const validationError = validateDecodeWays(stringInput);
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
      const res = await postTrace('/api/dp/decodeways', { word: trimmed });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this string.');
      }
      setSteps(list);
      setSolvedString(trimmed);
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
      setSteps([]);
      setSolvedString(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  // The current position is amber; on the final step the
  // answer cell (the last prefix) is green.
  function cellClass(j) {
    if (isPosition && j === posI) return 'dp-cell dp-current';
    if (isFinal && j === row.length - 1) return 'dp-cell dp-final';
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Decode Ways <FavoriteButton moduleKey='decodeways' /></h2>
      <p className="note">
        Digits encode letters (1=A … 26=Z). dp[i] counts the
        decodings of the first i digits: the last digit alone
        adds dp[i-1] ways, and the last pair (10–26) adds
        dp[i-2] ways. The demo "1226" has 5 decodings.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Digit string (1–15 digits):
          <input
            type="text"
            value={stringInput}
            onChange={(e) => setStringInput(e.target.value)}
            placeholder="e.g. 1226"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Count Decodings'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'decodeways', input: stringInput })}
        />
        <TraceExportButton
          moduleKey='decodeways'
          algorithm='Decode Ways'
          getParams={() => ({ module: 'decodeways', input: stringInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="decodeways" currentInput={stringInput} onLoad={setStringInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('dp', 'decodeways')} />

      {!hasSteps && (
        <p className="empty-note">
          No row yet — enter a digit string, then click Count Decodings.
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
                <table className="dp-table" aria-label="Decode ways DP row">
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
                          {value == null ? '' : value}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              {isBuild && (
                <p className="kmp-phase">
                  dp[0] = 1 — the empty prefix has one (empty) decoding.
                </p>
              )}
              {isPosition && posI !== null && posWays !== null && (
                <p className="kmp-phase">
                  dp[{posI}] = {posWays} — &quot;{s[posI - 1]}&quot; alone adds {oneWays} way{oneWays === 1 ? '' : 's'}
                  {posI >= 2
                    ? `, "${s.slice(posI - 2, posI)}" adds ${twoWays} way${twoWays === 1 ? '' : 's'}`
                    : ''}
                  .
                </p>
              )}
              {isFinal && answer !== null && (
                <p className="kmp-phase">
                  &quot;{s}&quot; has {answer} decoding{answer === 1 ? '' : 's'}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Decode Ways"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='decodeways' subKey='decodeways' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
