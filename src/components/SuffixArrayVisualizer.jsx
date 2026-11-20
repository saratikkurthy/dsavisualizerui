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
import SavedInputsBar from './SavedInputsBar.jsx';
import CopyTraceButton from './CopyTraceButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Suffix Array visualizer (Phase 18) — Visualgo layout: suffix
// table + pseudocode side by side, status line, then the media
// controls at the bottom.
//
// The suffix array of a word lists the starting index of every
// suffix, sorted alphabetically. One step per rank (line 2);
// `data` is the SA indices placed so far, `highlight` is the
// suffix index just placed. `aux` is null on rank steps and
// carries the full LCP array on the final step only.
//
// LCP convention (the array the backend returns, length n − 1):
// LCP[r] is the longest common prefix of the suffixes at ranks
// r and r + 1 — so the last row has no LCP value. For 'banana'
// the LCP is [1, 3, 0, 0, 2]: 'a'/'ana' share 1, 'ana'/'anana'
// share 3, 'anana'/'banana' share 0, 'banana'/'na' share 0,
// 'na'/'nana' share 2. LCP[1] = 3 is the longest shared prefix
// in the whole array.

const PSEUDOCODE = [
  'suffix array of w',
  '  list every suffix of w',
  '  sort the suffixes alphabetically',
  '  // LCP: shared prefix of neighbouring suffixes',
];

const DEFAULT_WORD = 'banana';
const MAX_WORD = 12;

function validWord(text) {
  return /^[a-z]{1,12}$/.test(text);
}

export default function SuffixArrayVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?word=banana&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's word (the DP precedent). Params that fail to parse are
  // ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialWord =
    validWord(initialInput || '') ? initialInput
    : validWord(shareParams.word || '') ? shareParams.word
    : DEFAULT_WORD;
  const [wordInput, setWordInput] = useState(initialWord);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The word the displayed trace was solved with — the suffix
  // strings read from here, so editing the input after a run
  // cannot mislabel the table (the LRU solvedOps precedent).
  const [solvedWord, setSolvedWord] = useState('');
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the word once on load. The ref guards against
  // a second run (StrictMode double-invokes effects in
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
  // The SA indices placed so far (rank order).
  const placed =
    step && Array.isArray(step.data) ? step.data : [];
  // The LCP array — only present on the final step.
  const lcp = step && Array.isArray(step.aux) ? step.aux : null;
  const word = solvedWord || wordInput.trim() || DEFAULT_WORD;
  const n = word.length;

  async function runSolve() {
    const w = wordInput.trim();
    if (!validWord(w)) {
      setError(
        'Enter a word of 1–12 lowercase letters (a–z only).',
      );
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/string/suffixarray', {
        word: w,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this word.');
      }
      setSteps(list);
      setSolvedWord(w);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedWord('');
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  function rowClass(rank) {
    if (rank >= placed.length) return 'dp-cell dp-empty';
    if (rank === placed.length - 1) return 'dp-cell dp-current';
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Suffix Array <FavoriteButton moduleKey='suffixarray' /></h2>
      <p className="note">
        The suffix array lists the starting index of every suffix,
        sorted alphabetically. LCP[r] is the longest common prefix
        of the suffixes at ranks r and r + 1.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Word (1–12 lowercase letters):
          <input
            type="text"
            value={wordInput}
            onChange={(e) => setWordInput(e.target.value)}
            placeholder="e.g. banana"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Build'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'suffixarray', word: wordInput, input: wordInput })}
        />
        <TraceExportButton
          moduleKey='suffixarray'
          algorithm='Suffix Array'
          getParams={() => ({ module: 'suffixarray', word: wordInput, input: wordInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="suffixarray" currentInput={wordInput} onLoad={setWordInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('string', 'suffixarray')} />

      {!hasSteps && (
        <p className="empty-note">
          No suffix array yet — enter a word, then click Build.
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
                <table className="dp-table" aria-label="Suffix array">
                  <thead>
                    <tr>
                      <th scope="col">Rank</th>
                      <th scope="col">SA index</th>
                      <th scope="col">Suffix</th>
                      <th scope="col">LCP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: n }, (_, rank) => {
                      const isPlaced = rank < placed.length;
                      const index = isPlaced ? placed[rank] : null;
                      return (
                        <tr key={rank}>
                          <td className="dp-cell">{rank}</td>
                          <td className={rowClass(rank)}>
                            {isPlaced ? index : '—'}
                          </td>
                          <td
                            className={rowClass(rank)}
                            style={
                              isPlaced
                                ? undefined
                                : { opacity: 0.45 }
                            }
                          >
                            {isPlaced ? word.slice(index) : '—'}
                          </td>
                          <td className="dp-cell">
                            {lcp && rank < lcp.length ? lcp[rank] : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <PseudocodePanel
              title="Pseudocode — Suffix Array"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='suffixarray' subKey='suffixarray' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
