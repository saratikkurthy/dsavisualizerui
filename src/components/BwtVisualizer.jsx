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

// Burrows–Wheeler Transform visualizer (Phase 28) — the last
// column of the sorted rotations of w$ is the BWT, and the
// sentinel '$' sorts before 'a', so the rotation starting at
// the sentinel leads. One build step (line 2: all 7 rotations
// listed in original order, `sorted` = []), then one placement
// step per rotation (line 3: `sorted` grows by one id in sorted
// order, `data` = [rows placed so far]), then the final step
// (line 0: data = [7]). The table renders the placed rotations
// in `sorted` order (unplaced ones dimmed, in original order)
// and reads the BWT from the last character of each placed
// row's label — never from message text.

const PSEUDOCODE = [
  '# BWT: sort the rotations of w$, read the last column',
  "list every rotation of w$ — the sentinel $ sorts before 'a'",
  'place the rotations in sorted order, one per step',
  'BWT = the last character of each sorted rotation',
];

const DEFAULT_WORD = 'banana';
const MAX_WORD = 12;

function validWord(text) {
  return /^[a-z]{1,12}$/.test(text);
}

export default function BwtVisualizer({ initialInput }) {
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
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The word the displayed trace was solved with — the rotation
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
  const nodes =
    step && Array.isArray(step.nodes) ? step.nodes : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  // Rotation ids placed so far, in sorted order.
  const placed =
    step && Array.isArray(step.sorted) ? step.sorted : [];
  const placedSet = new Set(placed);
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const justPlaced = highlighted.length > 0 ? highlighted[0] : -1;
  const word = solvedWord || wordInput.trim() || DEFAULT_WORD;
  const n = word.length + 1; // + sentinel
  // BWT read from the last character of each placed row's label.
  const bwtSoFar = placed
    .map((id) => (byId[id] ? byId[id].label.slice(-1) : ''))
    .join('');
  const isFinal = step && step.line === 0;

  async function runSolve() {
    const w = wordInput.trim();
    if (!validWord(w)) {
      setError(
        'Enter a word of 1–12 lowercase letters (a–z only).',
      );
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/string/bwt', {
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
      setBackendError(err.message);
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

  // Table rows: placed rotations in sorted order, then the
  // unplaced ones in original (start-index) order, dimmed.
  const rowOrder = [
    ...placed,
    ...nodes.map((nd) => nd.id).filter((id) => !placedSet.has(id)),
  ];

  function rowClass(id) {
    if (id === justPlaced) return 'dp-cell dp-current';
    if (placedSet.has(id)) return 'dp-cell';
    return 'dp-cell dp-empty';
  }

  return (
    <section className="visualizer">
      <h2>Burrows–Wheeler Transform <FavoriteButton moduleKey='bwt' /></h2>
      <p className="note">
        The BWT sorts every rotation of the word (with a sentinel
        $ appended, which sorts before &apos;a&apos;) and reads the
        last column. Equal contexts group together, which is why
        the BWT compresses so well — bzip2 is BWT plus
        move-to-front plus Huffman.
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
          {loading ? 'Loading…' : 'Build BWT'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'bwt', word: wordInput, input: wordInput })}
        />
        <TraceExportButton
          moduleKey='bwt'
          algorithm='Burrows–Wheeler Transform'
          getParams={() => ({ module: 'bwt', word: wordInput, input: wordInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="bwt" currentInput={wordInput} onLoad={setWordInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('string', 'bwt')} />

      {!hasSteps && (
        <p className="empty-note">
          No transform yet — enter a word, then click Build BWT.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Rotations table + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="BWT rotations">
                  <thead>
                    <tr>
                      <th scope="col">Rank</th>
                      <th scope="col">Start</th>
                      <th scope="col">Rotation</th>
                      <th scope="col">Last char</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rowOrder.map((id, rank) => {
                      const nd = byId[id];
                      if (!nd) return null;
                      const isPlaced = placedSet.has(id);
                      return (
                        <tr key={id}>
                          <td className="dp-cell">
                            {isPlaced ? rank : '—'}
                          </td>
                          <td className={rowClass(id)}>{id}</td>
                          <td
                            className={rowClass(id)}
                            style={
                              isPlaced
                                ? undefined
                                : { opacity: 0.45 }
                            }
                          >
                            {nd.label}
                          </td>
                          <td className={rowClass(id)}>
                            {isPlaced ? nd.label.slice(-1) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {placed.length > 0 && (
                <p className="kmp-phase">
                  {isFinal ? 'BWT: ' : 'BWT so far: '}
                  <strong>{bwtSoFar}</strong>
                  {' '}({placed.length} of {n} rotations placed)
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — BWT"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='bwt' subKey='bwt' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
