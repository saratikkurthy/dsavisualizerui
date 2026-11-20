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

// Manacher's Algorithm visualizer (Phase 21) — the longest
// palindromic substring in O(n). Two passes over the string:
// d1[i] is the radius of the longest odd palindrome centred at
// i, d2[i] the radius of the longest even palindrome centred
// between i-1 and i. One step per centre (line 3 for d1, line 5
// for d2): `data` = the d1 array so far (0 = not yet computed),
// `aux` = the d2 array so far, `highlight` = the centre, and
// `sorted` = [l, r] of the best palindrome found so far. The
// final step (line 0) carries both finished arrays and the
// longest span. The mirror shortcut — a centre inside the
// rightmost palindrome seen so far starts from the radius of
// its mirror — is what keeps the whole thing linear.

const PSEUDOCODE = [
  'd1[i] = radius of the longest odd palindrome centred at i',
  'for each centre i: start from the mirror of i in (l, r) when i is inside it',
  'expand while the characters match, then store d1[i] and move (l, r)',
  'd2[i] = radius of the longest even palindrome centred between i-1 and i',
  'for each centre i: start from the mirror, expand, store d2[i]',
  'longest palindrome = the max of 2*d1[i]-1 and 2*d2[i]',
];

const DEFAULT_STRING = 'forgeeksskeegfor';

export default function ManacherVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=forgeeksskeegfor
  // &autorun=1. A lecture "Try it live" input takes precedence
  // over a share link's input (the DP precedent). Params that
  // fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_STRING,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The string the displayed trace was solved with — the strip
  // and the best-palindrome line read from here, so editing the
  // input after a run cannot mislabel the trace (the LRU
  // solvedOps precedent).
  const [solvedInput, setSolvedInput] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 solves the string once on load. The ref guards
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
  const d1 = step && Array.isArray(step.data) ? step.data : [];
  const d2 = step && Array.isArray(step.aux) ? step.aux : [];
  const centre =
    step && Array.isArray(step.highlight) && step.highlight.length > 0
      ? step.highlight[0]
      : -1;
  // Best palindrome so far: [l, r] inclusive; absent before the
  // first centre is stored.
  const best =
    step && Array.isArray(step.sorted) && step.sorted.length === 2
      ? step.sorted
      : null;
  const str = solvedInput ?? input;

  async function runSolve() {
    const s = input.trim().toLowerCase();
    if (!/^[a-z]{1,20}$/.test(s)) {
      setError('Enter 1–20 lowercase letters.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/string/manacher', { word: s });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this string.');
      }
      setSteps(list);
      setSolvedInput(s);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedInput(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  function stringCellClass(i) {
    if (i === centre) return 'kmp-cell kmp-current';
    if (best && i >= best[0] && i <= best[1]) return 'kmp-cell kmp-match';
    return 'kmp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Manacher&apos;s Algorithm <FavoriteButton moduleKey='manacher' /></h2>
      <p className="note">
        The longest palindromic substring in linear time. d1[i] is
        the radius of the longest odd palindrome centred at i, d2[i]
        the radius of the longest even palindrome centred between
        i-1 and i. A centre inside the rightmost palindrome seen so
        far starts from its mirror&apos;s radius instead of from
        scratch — that shortcut is the whole trick.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          String (1–20 lowercase letters):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. forgeeksskeegfor"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Longest Palindrome'}
        </button>
        <ShareButton getParams={() => ({ module: 'manacher', input })} />
        <TraceExportButton
          moduleKey='manacher'
          algorithm="Manacher's Algorithm"
          getParams={() => ({ module: 'manacher', input })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="manacher"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('string', 'manacher')} />

      {!hasSteps && (
        <p className="empty-note">
          No palindrome yet — enter a string, then click Find Longest Palindrome.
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
              <div className="kmp-rows">
                <div className="kmp-row" aria-label="String">
                  <span className="kmp-row-label">string</span>
                  {str.split('').map((ch, i) => (
                    <span className={stringCellClass(i)} key={i}>
                      <span className="kmp-index">{i}</span>
                      <span className="kmp-char">{ch}</span>
                    </span>
                  ))}
                </div>
                <div className="kmp-row" aria-label="d1 odd radii">
                  <span className="kmp-row-label">d1 (odd)</span>
                  {d1.map((v, i) => (
                    <span className="kmp-cell" key={i}>
                      <span className="kmp-index">{i}</span>
                      <span className="kmp-char">{v ?? '–'}</span>
                    </span>
                  ))}
                </div>
                <div className="kmp-row" aria-label="d2 even radii">
                  <span className="kmp-row-label">d2 (even)</span>
                  {d2.map((v, i) => (
                    <span className="kmp-cell" key={i}>
                      <span className="kmp-index">{i}</span>
                      <span className="kmp-char">{v ?? '–'}</span>
                    </span>
                  ))}
                </div>
              </div>
              {/* Best palindrome so far (0 in an array means that
                  centre has not been computed yet). */}
              {best && (
                <p className="kmp-phase">
                  Best so far: &apos;{str.slice(best[0], best[1] + 1)}&apos;
                  {' '}({best[0]}–{best[1]}), length {best[1] - best[0] + 1}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Manacher"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='manacher' subKey='manacher' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
