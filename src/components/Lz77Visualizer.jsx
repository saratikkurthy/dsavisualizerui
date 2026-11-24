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

// LZ77 visualizer (Phase 28) — the sliding-window compressor
// behind DEFLATE/gzip. One token step per token (line 2):
// `data` = [offset, length, nextCharCode] where nextCharCode is
// the character's code (97 = 'a') or 0 for END, `highlight` =
// the matched source range plus the literal char position, in
// index order. The final step (line 0) carries data = [token
// count]. The token table is accumulated from each step's data
// (never from message text), and the decoded prefix is rebuilt
// by replaying the tokens.

const PSEUDOCODE = [
  '# LZ77: replace repeats with (offset, length, next char) tokens',
  'emit a token at each position: (0, 0, c) for a new character, (offset, length, next) for a match',
  'the longest match wins; ties go to the smallest offset; overlap is allowed',
];

const DEFAULT_WORD = 'abracadabra';
const MAX_WORD = 12;

function validWord(text) {
  return /^[a-z]{1,12}$/.test(text);
}

// Replay tokens [offset, length, nextCharCode] into the decoded
// string. A token copies `length` characters from `offset` back
// in what has been decoded so far, then appends the next char
// (code 0 = END, nothing appended).
function decode(tokens) {
  let out = '';
  for (const [off, len, next] of tokens) {
    for (let k = 0; k < len; k++) {
      out += out[out.length - off];
    }
    if (next) out += String.fromCharCode(next);
  }
  return out;
}

export default function Lz77Visualizer({ initialInput }) {
  // Share link params (Phase 11): ?word=abracadabra&autorun=1.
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
  // The word the displayed trace was solved with — the strip
  // reads from here, so editing the input after a run cannot
  // mislabel the trace (the LRU solvedOps precedent).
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
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const highlightedSet = new Set(highlighted);
  const word = solvedWord || wordInput.trim() || DEFAULT_WORD;
  // Tokens emitted by the steps up to and including the current
  // one — the table and the decoded prefix are built from these.
  const tokens = steps
    .slice(0, playback.stepIndex + 1)
    .filter((s) => s.line === 2 && Array.isArray(s.data) && s.data.length === 3)
    .map((s) => s.data);
  const decoded = decode(tokens);
  const tokenCount =
    step && step.line === 0 && Array.isArray(step.data)
      ? step.data[0]
      : null;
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
      const data = await postTrace('/api/string/lz77', {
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

  function charClass(i) {
    if (highlightedSet.has(i)) return 'kmp-cell kmp-current';
    if (i < decoded.length) return 'kmp-cell kmp-match';
    return 'kmp-cell';
  }

  return (
    <section className="visualizer">
      <h2>LZ77 Compression <FavoriteButton moduleKey='lz77' /></h2>
      <p className="note">
        LZ77 replaces each repeat with a token (offset, length,
        next character): how far back to look, how many characters
        to copy, and the literal that follows. New characters get
        (0, 0, c); the last token may end with END instead of a
        literal. DEFLATE — the core of gzip and zip — is LZ77 plus
        Huffman coding.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Word (1–12 lowercase letters):
          <input
            type="text"
            value={wordInput}
            onChange={(e) => setWordInput(e.target.value)}
            placeholder="e.g. abracadabra"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Compress'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'lz77', word: wordInput, input: wordInput })}
        />
        <TraceExportButton
          moduleKey='lz77'
          algorithm='LZ77 Compression'
          getParams={() => ({ module: 'lz77', word: wordInput, input: wordInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="lz77" currentInput={wordInput} onLoad={setWordInput} />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('string', 'lz77')} />

      {!hasSteps && (
        <p className="empty-note">
          No tokens yet — enter a word, then click Compress.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Strip + token table + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="kmp-rows">
                <div className="kmp-row" aria-label="Input">
                  <span className="kmp-row-label">input</span>
                  {word.split('').map((ch, i) => (
                    <span className={charClass(i)} key={i}>
                      <span className="kmp-index">{i}</span>
                      <span className="kmp-char">{ch}</span>
                    </span>
                  ))}
                </div>
              </div>
              {tokens.length > 0 && (
                <div className="dp-table-wrap">
                  <table className="dp-table" aria-label="LZ77 tokens">
                    <thead>
                      <tr>
                        <th scope="col">#</th>
                        <th scope="col">Offset</th>
                        <th scope="col">Length</th>
                        <th scope="col">Next char</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tokens.map(([off, len, next], k) => (
                        <tr key={k}>
                          <td className="dp-cell">{k + 1}</td>
                          <td className="dp-cell">{off}</td>
                          <td className="dp-cell">{len}</td>
                          <td className="dp-cell">
                            {next ? String.fromCharCode(next) : 'END'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {decoded.length > 0 && (
                <p className="kmp-phase">
                  Decoded so far: <strong>{decoded}</strong>
                  {isFinal && tokenCount !== null && (
                    <> — {tokenCount} tokens, matches the input.</>
                  )}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — LZ77"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='lz77' subKey='lz77' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
