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

// Bitap (Shift-Or) visualizer (Phase 28) — exact string
// matching with bit-parallel masks. One mask per pattern
// character (bit i = 0 where the character matches pattern
// position i, LSB = position 0); other letters get all 1s.
// S starts at all 1s; each text character shifts S left and
// ORs the character's mask. A 0 in the top bit (bit m−1) means
// a match ends at this index. One build step (line 2: data =
// [maskA, maskB, maskC]), then one char step per text character
// (line 3: data = [S] as an integer, highlight = [text index],
// sorted = [match start] on the match step, [] otherwise).
// There is no separate final step: 1 build + 5 char steps = 6.
// The 3-bit S is rendered from data[0]; the masks from the
// build step's data — never from message text.

const PSEUDOCODE = [
  '# bitap (shift-or): find the pattern with bit-parallel masks',
  'build one mask per pattern character (bit i = 0 where the character matches position i)',
  'shift S left and OR the mask of the text character; a 0 in the top bit means a match ends here',
  'a match at [i−m+1, i] is reported when the top bit clears',
];

const DEFAULT_TEXT = 'xabcy';
const DEFAULT_PATTERN = 'abc';

function validText(text) {
  return /^[a-z]{1,12}$/.test(text);
}

function validPattern(text) {
  return /^[a-z]{1,8}$/.test(text);
}

// "xabcy,abc" -> { text: 'xabcy', pattern: 'abc' }; null when
// there is no usable pair.
function parsePair(text) {
  const parts = String(text || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (parts.length < 2) return null;
  return { text: parts[0], pattern: parts[1] };
}

function toPair(text, pattern) {
  return `${text},${pattern}`;
}

export default function BitapVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=xabcy,abc&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's input (the DP precedent). Params that fail to parse
  // are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initial = parsePair(initialInput ?? shareParams.input) || {
    text: DEFAULT_TEXT,
    pattern: DEFAULT_PATTERN,
  };
  const [textInput, setTextInput] = useState(initial.text);
  const [patternInput, setPatternInput] = useState(initial.pattern);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The text/pattern the displayed trace was solved with — the
  // strip and the mask table read from here, so editing the
  // inputs after a run cannot mislabel the trace.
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
  const data = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const sorted =
    step && Array.isArray(step.sorted) ? step.sorted : [];
  const text = solved ? solved.text : textInput;
  const pattern = solved ? solved.pattern : patternInput;
  const m = pattern.length;
  const allOnes = (1 << m) - 1;
  // The masks from the build step (line 2): one per pattern
  // character, in pattern order.
  const buildStep = steps.find((s) => s.line === 2);
  const masks =
    buildStep && Array.isArray(buildStep.data)
      ? buildStep.data
      : [];
  const isCharStep = step && step.line === 3;
  const sValue = isCharStep && data.length > 0 ? data[0] : null;
  const sBits =
    sValue === null ? null : sValue.toString(2).padStart(m, '0');
  // A match ends at the current index when the top bit clears.
  const matchHere =
    isCharStep && sValue !== null && ((sValue >> (m - 1)) & 1) === 0;
  // Matches found by the steps up to and including the current
  // one: sorted = [match start] on a match step.
  const matches = steps
    .slice(0, playback.stepIndex + 1)
    .filter((s) => Array.isArray(s.sorted) && s.sorted.length > 0)
    .map((s) => ({ start: s.sorted[0], end: s.sorted[0] + m - 1 }));
  const currentIndex = highlighted.length > 0 ? highlighted[0] : -1;

  async function runSolve() {
    const t = textInput.trim();
    const p = patternInput.trim();
    if (!validText(t)) {
      setError('Text must be 1–12 lowercase letters (a–z only).');
      return;
    }
    if (!validPattern(p)) {
      setError('Pattern must be 1–8 lowercase letters (a–z only).');
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/string/bitap', {
        word: t,
        words: [p],
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this input.');
      }
      setSteps(list);
      setSolved({ text: t, pattern: p });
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

  function charClass(i) {
    const inMatch = matches.some((mt) => i >= mt.start && i <= mt.end);
    if (i === currentIndex) return 'kmp-cell kmp-current';
    if (inMatch) return 'kmp-cell kmp-match';
    return 'kmp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Bitap (Shift-Or) <FavoriteButton moduleKey='bitap' /></h2>
      <p className="note">
        Bitap finds the pattern with bit-parallel masks: one mask
        per pattern character, and a state S that shifts left and
        ORs the mask of each text character. When the top bit of S
        clears, a match ends at this index. A pattern that fits in
        one machine word is searched in O(n).
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Text (1–12 lowercase letters):
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="e.g. xabcy"
          />
        </label>
        <label>
          Pattern (1–8 lowercase letters):
          <input
            type="text"
            value={patternInput}
            onChange={(e) => setPatternInput(e.target.value)}
            placeholder="e.g. abc"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Pattern'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'bitap', input: toPair(textInput, patternInput) })}
        />
        <TraceExportButton
          moduleKey='bitap'
          algorithm='Bitap (Shift-Or)'
          getParams={() => ({ module: 'bitap', input: toPair(textInput, patternInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="bitap"
        currentInput={toPair(textInput, patternInput)}
        onLoad={(saved) => {
          const pair = parsePair(saved);
          if (pair) {
            setTextInput(pair.text);
            setPatternInput(pair.pattern);
          }
        }}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('string', 'bitap')} />

      {!hasSteps && (
        <p className="empty-note">
          No match yet — enter a text and a pattern, then click Find Pattern.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Strip + masks + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="kmp-rows">
                <div className="kmp-row" aria-label="Text">
                  <span className="kmp-row-label">text</span>
                  {text.split('').map((ch, i) => (
                    <span className={charClass(i)} key={i}>
                      <span className="kmp-index">{i}</span>
                      <span className="kmp-char">{ch}</span>
                    </span>
                  ))}
                </div>
                <div className="kmp-row" aria-label="Pattern">
                  <span className="kmp-row-label">pattern</span>
                  {pattern.split('').map((ch, i) => (
                    <span className="kmp-cell" key={i}>
                      <span className="kmp-index">{i}</span>
                      <span className="kmp-char">{ch}</span>
                    </span>
                  ))}
                </div>
              </div>
              {masks.length > 0 && (
                <div className="dp-table-wrap">
                  <table className="dp-table" aria-label="Bitap masks">
                    <thead>
                      <tr>
                        <th scope="col">Char</th>
                        <th scope="col">Mask</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pattern.split('').map((ch, i) => (
                        <tr key={i}>
                          <td className="dp-cell">{ch}</td>
                          <td className="dp-cell">
                            {masks[i] !== undefined
                              ? masks[i].toString(2).padStart(m, '0')
                              : '—'}
                          </td>
                        </tr>
                      ))}
                      <tr>
                        <td className="dp-cell">other</td>
                        <td className="dp-cell">
                          {allOnes.toString(2).padStart(m, '0')}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
              {sBits !== null && (
                <p className="kmp-phase">
                  S = <strong>{sBits}</strong>
                  {matchHere
                    ? ` — top bit is 0: match ends at index ${currentIndex}.`
                    : ' — top bit is 1: no match ends here.'}
                </p>
              )}
              {matches.length > 0 && (
                <p className="kmp-phase">
                  Match{matches.length > 1 ? 'es' : ''}:{' '}
                  {matches
                    .map((mt) => `"${pattern}" at [${mt.start},${mt.end}]`)
                    .join(', ')}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Bitap"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='bitap' subKey='bitap' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
