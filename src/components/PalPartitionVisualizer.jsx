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
import { validatePalPartition } from '../lib/validateInput.js';

// Palindrome Partitioning visualizer (Phase 34 — "DP v3").
// Cut the string so every piece reads the same backwards —
// how many ways? First a palindrome matrix: pal[i][j] is
// true when s[i..j] is a palindrome (single letters, equal
// neighbours, then longer spans from the inside out). Then
// a depth-first search tries every cut: at each start it
// tries each end, and whenever the piece is a palindrome
// it recurses on the rest of the string.
//
// Step contract (design Track B3, sim-verified): 9 steps
// for the demo — 1 build + 7 cuts + 1 final. Lines: build
// 2, cut 3, final 0 — the pseudocode's line 1 is the
// overview line. table = the n x n palindrome matrix,
// computed at build and carried on every step; cut data =
// [start, end, isPal?1:0, partitionsFoundSoFar] with
// highlight = [start, end]; final data = [partitionCount].
// The current cut and the count come from data; the cut's
// substring span is shaded on the string strip (green for
// a palindrome, amber otherwise) and the matrix cell
// (start, end) is amber. Nodes/edges are null. The matrix
// is drawn from step.table — never from message text.
//
// The demo (LeetCode 131): s = "aab" — partitions [a,a,b]
// and [aa,b], so the answer is 2.

const PSEUDOCODE = [
  'palindrome partitioning: cut s so every piece reads the same backwards',
  'build: pal[i][j] = true when s[i..j] is a palindrome',
  'cut: try every end; a palindrome piece recurses on the rest of the string',
];

const DEFAULT_STRING = 'aab';

export default function PalPartitionVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=aab&autorun=1. A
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
  // The string the displayed matrix was solved with — the
  // row/column labels, the string strip, and the phase
  // lines read from here, so editing the input after a run
  // cannot mislabel the trace (the LRU solvedOps precedent).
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
  const data = step && Array.isArray(step.data) ? step.data : [];
  const isBuild = step && step.line === 2;
  const isCut = step && step.line === 3;
  const isFinal = step && step.line === 0;
  const cutStart = isCut && data.length >= 4 ? data[0] : null;
  const cutEnd = isCut && data.length >= 4 ? data[1] : null;
  const cutIsPal = isCut && data.length >= 4 ? data[2] === 1 : false;
  const foundSoFar = isCut && data.length >= 4 ? data[3] : null;
  const answer = isFinal && data.length >= 1 ? data[0] : null;
  const s = solvedString || '';

  async function runSolve() {
    const validationError = validatePalPartition(stringInput);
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
      const res = await postTrace('/api/dp/palpartition', { word: trimmed });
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

  // Cells below the diagonal (j < i) are not substrings —
  // rendered empty. The current cut's cell is amber.
  function cellClass(i, j) {
    if (j < i) return 'dp-cell dp-empty';
    if (isCut && i === cutStart && j === cutEnd) return 'dp-cell dp-current';
    return 'dp-cell';
  }

  // The string strip: characters inside the current cut's
  // span are green when the piece is a palindrome, amber
  // when it is not.
  function charClass(k) {
    if (isCut && cutStart !== null && k >= cutStart && k <= cutEnd) {
      return cutIsPal ? 'dp-cell dp-final' : 'dp-cell dp-current';
    }
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Palindrome Partitioning <FavoriteButton moduleKey='palpartition' /></h2>
      <p className="note">
        Cut the string so every piece reads the same
        backwards — how many ways? The matrix marks every
        palindrome substring, then a depth-first search tries
        each cut and recurses on the rest. The demo "aab"
        has 2 partitions: [a,a,b] and [aa,b].
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          String (1–6 lowercase letters):
          <input
            type="text"
            value={stringInput}
            onChange={(e) => setStringInput(e.target.value)}
            placeholder="e.g. aab"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Partition It'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'palpartition', input: stringInput })}
        />
        <TraceExportButton
          moduleKey='palpartition'
          algorithm='Palindrome Partitioning'
          getParams={() => ({ module: 'palpartition', input: stringInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="palpartition" currentInput={stringInput} onLoad={setStringInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('dp', 'palpartition')} />

      {!hasSteps && (
        <p className="empty-note">
          No matrix yet — enter a string, then click Partition It.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Matrix + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="pal-string-wrap">
                <table className="dp-table" aria-label="String with current cut">
                  <tbody>
                    <tr>
                      {s.split('').map((ch, k) => (
                        <td key={k} className={charClass(k)}>
                          {ch}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="Palindrome matrix">
                  <thead>
                    <tr>
                      <th scope="col">
                        <span className="dp-corner">pal[i][j]</span>
                      </th>
                      {(table[0] || []).map((_, j) => (
                        <th scope="col" key={j}>
                          {`${j}: ${s[j] || ''}`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.map((rowCells, i) => (
                      <tr key={i}>
                        <th scope="row" className="dp-row-label">
                          {`${i}: ${s[i] || ''}`}
                        </th>
                        {rowCells.map((value, j) => (
                          <td key={j} className={cellClass(i, j)}>
                            {j < i || value == null ? '' : value === 1 ? 'T' : 'F'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {isBuild && (
                <p className="kmp-phase">
                  pal[i][j] = true when s[i..j] reads the same backwards — matrix ready.
                </p>
              )}
              {isCut && cutStart !== null && foundSoFar !== null && (
                <p className="kmp-phase">
                  Cut &quot;{s.slice(cutStart, cutEnd + 1)}&quot; (s[{cutStart}..{cutEnd}]) — {cutIsPal ? 'a palindrome' : 'not a palindrome'}. Partitions found so far: {foundSoFar}.
                </p>
              )}
              {isFinal && answer !== null && (
                <p className="kmp-phase">
                  &quot;{s}&quot; has {answer} palindrome partition{answer === 1 ? '' : 's'}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Palindrome Partitioning"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='palpartition' subKey='palpartition' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
