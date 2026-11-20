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
import CopyTraceButton from './CopyTraceButton.jsx';
import ShareButton from './ShareButton.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import TraceExportButton from './TraceExportButton.jsx';
import SavedInputsBar from './SavedInputsBar.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// KMP string matching visualizer — Visualgo layout: canvas
// (text row + pattern row + LPS array) + pseudocode side by
// side, status line, then the media controls at the bottom.
//
// The trace has two phases in one list of steps. Phase 1 builds
// the LPS (prefix-function) array: `Step.data` is the LPS built
// so far and `highlight` is [i, len] — the pattern index being
// computed and the current longest prefix length. Phase 2
// searches: `Step.data` is the final LPS array and `highlight`
// is [i (text index), j (pattern index)]; the pattern row is
// drawn aligned under the text at offset i - j, so pattern[j]
// sits under text[i]. The final message is "Pattern found at
// index 10." or "Pattern not found."
//
// Rabin-Karp (Phase 15) has a different trace: one step per
// window with `Step.data` = [patternHash, windowHash] and
// `highlight` = [windowStart]; the pattern row is aligned under
// the text at the window start, the current window is underlined,
// and a hash row shows the two hashes side by side. A hash match
// is only a candidate — the step message says whether the
// characters matched, were a spurious hit, or the pattern was
// found. The KMP phase logic below is only used when the KMP
// tab is selected.
//
// Boyer-Moore (Phase 16) has a simpler trace: one step per
// window with `Step.data` = [s] (window start) and
// `highlight` = [textIndex, patternIndex] — the two cells
// being compared, right to left. The step message carries
// both shift proposals.
//
// Z-algorithm (Phase 16) has two phases in one list of steps.
// Phase 1 builds the Z-array on S = pattern + '#' + text:
// `Step.data` is the Z array built so far (uncomputed entries
// 0) and `highlight` is [i, z[i]]. Phase 2 records matches:
// `Step.data` is the full Z array and `highlight` is
// [textIndex]. Line 2 is a Z[i] step, line 3 a match step.

const PSEUDOCODE = {
  kmp: [
    'KMP(text, pattern)',
    '  lps = prefix function of pattern',
    '  i = 0 (text), j = 0 (pattern)',
    '  while i < n:',
    '    if text[i] == pattern[j]: i += 1; j += 1',
    '    elif j > 0: j = lps[j - 1]   // fall back, never move i back',
    '    else: i += 1',
    '  // match when j == m',
  ],
  // Rabin-Karp: the backend emits line 2 for window-hash steps
  // and line 3 for character-verification steps, so line 2 is
  // the hash-compare line and line 3 the verify line.
  rabinkarp: [
    'RabinKarp(text, pattern)',
    '  hash = rolling hash of the pattern (base 256, mod 101)',
    '  for each window: compare window hash with pattern hash',
    '  if the hashes match: verify the characters',
    '  // hash match alone is not a match — check the text',
  ],
  // Boyer-Moore: the backend emits line 2 for mismatch steps
  // (compare + shift) and line 3 for the found step, so line 2
  // is the compare/shift line and line 3 the found line.
  boyermoore: [
    'BoyerMoore(text, pattern)',
    '  compare from the right; on mismatch shift = max(bad-char, good-suffix, 1)',
    '  all characters agree — pattern found at index s',
    '  // shift by shift[0] and keep searching for more matches',
  ],
  // Z-algorithm: the backend emits line 2 for Z[i] steps and
  // line 3 for match steps, so line 2 is the build line and
  // line 3 the match line.
  zalgorithm: [
    'ZAlgorithm(text, pattern)',
    "  S = pattern + '#' + text; build Z with the [l, r] window",
    '  Z[i] == pattern length — match at text index i - m - 1',
    '  // matches are the positions with Z = pattern length',
  ],
};

const PROBLEM_LABELS = {
  kmp: 'KMP',
  rabinkarp: 'Rabin-Karp',
  boyermoore: 'Boyer-Moore',
  zalgorithm: 'Z-Algorithm',
};

// Canonical example per problem — used when the user switches
// tabs (the SortingVisualizer ALGO_DEFAULT_INPUT precedent)
// and as the lecture tryIt inputs.
const PROBLEM_DEFAULTS = {
  boyermoore: ['ABAAABCD', 'ABC'],
  zalgorithm: ['aabcaabxaaaz', 'aab'],
};

const DEFAULT_TEXT = 'ABABDABACDABABCABAB';
const DEFAULT_PATTERN = 'ABABCABAB';
const MAX_TEXT = 40;
const MAX_PATTERN = 12;

// The first step whose message looks like a search step
// ("Mismatch at i=4, j=2…" / "Match at i=…" / "…found…").
// Everything from that index on is Phase 2 (search); everything
// before it is Phase 1 (LPS building). Returns steps.length
// when no step matches — then the fallback rule in
// isSearchStep() applies per step.
function findSearchBoundary(steps) {
  for (let i = 0; i < steps.length; i += 1) {
    const msg = steps[i] && typeof steps[i].message === 'string'
      ? steps[i].message
      : '';
    if (/mismatch at i=|match at i=|pattern found|pattern not found/i.test(msg)) {
      return i;
    }
  }
  return steps.length;
}

export default function StringMatchingVisualizer({ initialInput }) {
  // Share link params (Phase 13):
  // ?words=ABABDABACDABABCABAB,ABABCABAB&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  // `words` holds text,pattern — split on the FIRST comma, so a
  // pattern containing a comma still parses (only the text is
  // taken before it; a comma in the pattern would be lost, which
  // is acceptable for a share link — the user can retype it).
  // A lecture "Try it live" input ('text,pattern') takes
  // precedence over a share link's words (the DP precedent).
  const shareParams = parseShareParams();
  const initialWords = (() => {
    if (initialInput && initialInput.indexOf(',') > 0) {
      const comma = initialInput.indexOf(',');
      return [
        initialInput.slice(0, comma),
        initialInput.slice(comma + 1),
      ];
    }
    if (!shareParams.words) return null;
    const comma = shareParams.words.indexOf(',');
    if (comma < 0) return null;
    return [
      shareParams.words.slice(0, comma),
      shareParams.words.slice(comma + 1),
    ];
  })();
  const [textInput, setTextInput] = useState(
    initialWords && initialWords[0].length > 0
      ? initialWords[0]
      : DEFAULT_TEXT,
  );
  const [patternInput, setPatternInput] = useState(
    initialWords && initialWords[1].length > 0
      ? initialWords[1]
      : DEFAULT_PATTERN,
  );
  // Problem selector (Phase 15): ?problem=kmp|rabinkarp. The
  // default is KMP; the tabs mirror DPVisualizer's problem tabs.
  // A lecture "Try it live" click carries only an input string,
  // so the BM / Z slides' canonical inputs select their tab
  // (the Phase 15 DP pattern) — anything else keeps KMP.
  const initialProblem = (() => {
    const p = shareParams.problem;
    if (p && PROBLEM_LABELS[p]) return p;
    if (initialInput === 'ABAAABCD,ABC') return 'boyermoore';
    if (initialInput === 'aabcaabxaaaz,aab') return 'zalgorithm';
    return 'kmp';
  })();
  const [problem, setProblem] = useState(initialProblem);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The text/pattern the displayed trace was solved with — used
  // for the row labels. Kept separate from the inputs so editing
  // an input after solving cannot mislabel the rows.
  const [solved, setSolved] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 searches once on load. The ref guards against a
  // second run (StrictMode double-invokes effects in development).
  // runSolve is a hoisted function declaration, so it is defined
  // by the time this effect runs.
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
  const stepIndex = playback.stepIndex;
  const lps =
    step && Array.isArray(step.data) ? step.data : [];
  const highlight =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;

  // Phase boundary for this trace (see the header comment).
  const searchBoundary = findSearchBoundary(steps);
  // This step is a search step when it is at/after the boundary,
  // or — when no boundary was found — when its first highlight
  // index is past the end of the pattern (it must be a text
  // index then, not a pattern index).
  const isSearchStep =
    hasSteps &&
    (stepIndex >= searchBoundary ||
      (searchBoundary >= steps.length &&
        highlight.length >= 1 &&
        highlight[0] >= (solved ? solved.pattern.length : patternInput.length)));

  // Pattern row alignment in the search phase: pattern[j] sits
  // under text[i], so the row starts at offset i - j. In the
  // LPS phase the pattern row starts at 0 and highlight[0] is
  // the pattern index being computed.
  const textIndex = highlight.length >= 1 ? highlight[0] : null;
  const patternIndex = highlight.length >= 2 ? highlight[1] : null;
  const patternOffset =
    isSearchStep && textIndex !== null && patternIndex !== null
      ? textIndex - patternIndex
      : 0;
  // The cell the pointers point at: in the search phase the text
  // cell i and the pattern cell j; in the LPS phase the pattern
  // cell i (and the prefix of length len is the current match).
  const lpsLen =
    !isSearchStep && highlight.length >= 2 ? highlight[1] : null;

  // Rabin-Karp view (Phase 15): highlight[0] is the window
  // start; Step.data is [patternHash, windowHash].
  const rkWindowStart =
    problem === 'rabinkarp' && highlight.length >= 1 ? highlight[0] : null;
  const rkPatternHash =
    problem === 'rabinkarp' && step && Array.isArray(step.data)
      ? step.data[0]
      : null;
  const rkWindowHash =
    problem === 'rabinkarp' && step && Array.isArray(step.data)
      ? step.data[1]
      : null;
  const rkFound =
    problem === 'rabinkarp' &&
    isFinal &&
    typeof step.message === 'string' &&
    /pattern found/i.test(step.message);

  function switchProblem(next) {
    if (next === problem) return;
    setProblem(next);
    // Boyer-Moore and Z get their canonical examples so the
    // visualizer shows the interesting case right away (the
    // SortingVisualizer ALGO_DEFAULT_INPUT precedent); KMP /
    // Rabin-Karp keep whatever input is already there.
    if (PROBLEM_DEFAULTS[next]) {
      setTextInput(PROBLEM_DEFAULTS[next][0]);
      setPatternInput(PROBLEM_DEFAULTS[next][1]);
    }
    setSteps([]);
    setError('');
    setSolved(null);
    playback.reset();
  }

  async function runSolve() {
    const text = textInput.trim();
    const pattern = patternInput.trim();
    if (text.length === 0 || pattern.length === 0) {
      setError('Enter both a text and a pattern.');
      return;
    }
    if (text.length > MAX_TEXT) {
      setError(`The text must be at most ${MAX_TEXT} characters — the rows must stay drawable.`);
      return;
    }
    if (pattern.length > MAX_PATTERN) {
      setError(`The pattern must be at most ${MAX_PATTERN} characters.`);
      return;
    }
    if (pattern.length > text.length) {
      setError('The pattern must not be longer than the text.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/string/${problem}`, {
        words: [text, pattern],
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this search.');
      }
      setSteps(list);
      setSolved({ text, pattern });
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolved(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const codeLines = PSEUDOCODE[problem];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  // The rows are drawn for the solved text/pattern when a trace
  // is showing; before that, the current inputs.
  const text = solved ? solved.text : textInput.trim() || DEFAULT_TEXT;
  const pattern = solved
    ? solved.pattern
    : patternInput.trim() || DEFAULT_PATTERN;

  function textCellClass(i) {
    if (isSearchStep && textIndex === i) {
      return isFinal ? 'kmp-cell kmp-match' : 'kmp-cell kmp-current';
    }
    return 'kmp-cell';
  }

  function patternCellClass(j) {
    // Search phase: the pattern cell under comparison (j) is
    // current; on the final step a match is green.
    if (isSearchStep && patternIndex === j) {
      return isFinal ? 'kmp-cell kmp-match' : 'kmp-cell kmp-current';
    }
    // LPS phase: the pattern cell being computed (i) is current,
    // and the prefix of length len is the current match.
    if (!isSearchStep && textIndex === j) {
      return 'kmp-cell kmp-current';
    }
    if (!isSearchStep && lpsLen !== null && j < lpsLen) {
      return 'kmp-cell kmp-prefix';
    }
    return 'kmp-cell';
  }

  function lpsCellClass(i) {
    if (!isSearchStep && textIndex === i) {
      return 'kmp-cell kmp-current';
    }
    return 'kmp-cell';
  }

  // Rabin-Karp cell helpers: the current window is underlined
  // (inline style — no RK-specific CSS exists); a found match is
  // green. The window-hash cell is amber while the hashes match
  // but the characters are still unverified, green once found.
  function rkInWindow(i) {
    return (
      rkWindowStart !== null &&
      i >= rkWindowStart &&
      i < rkWindowStart + pattern.length
    );
  }

  function rkTextCellClass(i) {
    if (!rkInWindow(i)) return 'kmp-cell';
    return rkFound ? 'kmp-cell kmp-match' : 'kmp-cell kmp-current';
  }

  function rkWindowHashCellClass() {
    if (rkFound) return 'kmp-cell kmp-match';
    if (
      rkPatternHash != null &&
      rkWindowHash != null &&
      rkPatternHash === rkWindowHash
    ) {
      return 'kmp-cell kmp-current';
    }
    return 'kmp-cell';
  }

  // Boyer-Moore view (Phase 16): Step.data = [s] (window
  // start); highlight = [textIndex, patternIndex]. The pattern
  // row is aligned at the window start; the compared cells are
  // highlighted, and a found match is green.
  //
  // The final step's data is the LAST window scanned, not a
  // match (the backend emits highlight [] there), so the green
  // windows are derived from the line-3 (found) steps at or
  // before the current step — never from the final step's data.
  const bmWindowStart =
    problem === 'boyermoore' && step && Array.isArray(step.data)
      ? step.data[0]
      : null;
  const bmTextIndex =
    problem === 'boyermoore' && highlight.length >= 1 ? highlight[0] : null;
  const bmPatternIndex =
    problem === 'boyermoore' && highlight.length >= 2 ? highlight[1] : null;
  const bmMatchedStarts =
    problem === 'boyermoore'
      ? steps
          .slice(0, stepIndex + 1)
          .filter((s) => s && s.line === 3 && Array.isArray(s.data))
          .map((s) => s.data[0])
          .filter((v) => Number.isFinite(v))
      : [];
  const bmStepFound =
    problem === 'boyermoore' && step && step.line === 3;

  function bmTextCellClass(i) {
    if (
      bmMatchedStarts.some(
        (s) => i >= s && i < s + pattern.length,
      )
    ) {
      return 'kmp-cell kmp-match';
    }
    if (bmTextIndex === i) return 'kmp-cell kmp-current';
    return 'kmp-cell';
  }

  function bmPatternCellClass(j) {
    if (bmStepFound) return 'kmp-cell kmp-match';
    if (bmPatternIndex === j) return 'kmp-cell kmp-current';
    return 'kmp-cell';
  }

  // Z-algorithm view (Phase 16): the S row is
  // pattern + '#' + text; Step.data is the Z array built so
  // far. Phase 1 steps (line 2) carry highlight = [i, z[i]]
  // (an index into S); match steps (line 3) carry
  // highlight = [textIndex], whose S index is m + 1 + t.
  const zIsMatch =
    problem === 'zalgorithm' && step && step.line === 3;
  const zCurrentS =
    problem === 'zalgorithm' && highlight.length >= 1
      ? zIsMatch
        ? pattern.length + 1 + highlight[0]
        : highlight[0]
      : null;

  function zCellClass(i) {
    if (zCurrentS === i) {
      return zIsMatch ? 'kmp-cell kmp-match' : 'kmp-cell kmp-current';
    }
    return 'kmp-cell';
  }

  return (
    <section className="visualizer">
      <h2>String Matching — {PROBLEM_LABELS[problem]} <FavoriteButton moduleKey='string' /></h2>

      {/* Problem selector — same tab pattern as DPVisualizer */}
      <div className="dp-tabs" role="tablist" aria-label="String matching algorithm">
        {Object.keys(PROBLEM_LABELS).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={problem === key}
            className={problem === key ? 'dp-tab active' : 'dp-tab'}
            onClick={() => switchProblem(key)}
          >
            {PROBLEM_LABELS[key]}
          </button>
        ))}
      </div>

      {/* Input row */}
      <div className="input-row">
        <label>
          Text (1–{MAX_TEXT} chars):
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="e.g. ABABDABACDABABCABAB"
          />
        </label>
        <label>
          Pattern (1–{MAX_PATTERN} chars):
          <input
            type="text"
            value={patternInput}
            onChange={(e) => setPatternInput(e.target.value)}
            placeholder="e.g. ABABCABAB"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Search'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'string',
            words: `${textInput},${patternInput}`,
            input: `${textInput},${patternInput}`,
            problem,
          })}
        />
        <TraceExportButton
          moduleKey='string'
          algorithm='String Matching'
          getParams={() => ({
            module: 'string',
            words: `${textInput},${patternInput}`,
            input: `${textInput},${patternInput}`,
            problem,
          })}
          steps={steps}
        />
      </div>

      {/* Saved inputs (Phase 19): one string, text,pattern — the
          same first-comma split the initialWords initializer uses. */}
      <SavedInputsBar
        moduleKey="string"
        currentInput={`${textInput},${patternInput}`}
        onLoad={(text) => {
          const comma = text.indexOf(',');
          if (comma < 0) {
            setTextInput(text);
            return;
          }
          setTextInput(text.slice(0, comma));
          setPatternInput(text.slice(comma + 1));
        }}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('string', problem)} />

      {!hasSteps && (
        <p className="empty-note">No search yet — enter a text and a pattern, then click Search.</p>
      )}

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {problem === 'rabinkarp' ? (
                <>
                  {/* Rabin-Karp rows: text with the current window
                      underlined, pattern aligned at the window
                      start, and the two hashes side by side. */}
                  <div className="kmp-rows">
                    <div className="kmp-row" aria-label="Text">
                      <span className="kmp-row-label">text</span>
                      {text.split('').map((ch, i) => (
                        <span
                          className={rkTextCellClass(i)}
                          style={
                            rkInWindow(i)
                              ? { textDecoration: 'underline', textUnderlineOffset: '3px' }
                              : undefined
                          }
                          key={i}
                        >
                          <span className="kmp-index">{i}</span>
                          <span className="kmp-char">{ch}</span>
                        </span>
                      ))}
                    </div>
                    <div className="kmp-row" aria-label="Pattern">
                      <span className="kmp-row-label">pattern</span>
                      {Array.from({ length: Math.max(0, rkWindowStart ?? 0) }).map((_, i) => (
                        <span className="kmp-cell kmp-spacer" key={`s-${i}`} aria-hidden="true" />
                      ))}
                      {pattern.split('').map((ch, j) => (
                        <span
                          className={rkFound ? 'kmp-cell kmp-match' : 'kmp-cell'}
                          key={j}
                        >
                          <span className="kmp-index">{j}</span>
                          <span className="kmp-char">{ch}</span>
                        </span>
                      ))}
                    </div>
                    <div className="kmp-row" aria-label="Rolling hash">
                      <span className="kmp-row-label">hash</span>
                      <span className="kmp-cell">
                        <span className="kmp-index">pattern</span>
                        <span className="kmp-char">{rkPatternHash ?? '—'}</span>
                      </span>
                      <span className={rkWindowHashCellClass()}>
                        <span className="kmp-index">window</span>
                        <span className="kmp-char">{rkWindowHash ?? '—'}</span>
                      </span>
                    </div>
                  </div>
                  <p className="kmp-phase">
                    Rolling hash — the window slides one character at a time; a hash match is only a candidate, so the characters are verified before a match is reported (window 6 matches the hash but not the text).
                  </p>
                </>
              ) : problem === 'boyermoore' ? (
                <>
                  {/* Boyer-Moore rows: text with the compared cell
                      highlighted, pattern aligned at the window
                      start (Step.data[0]). */}
                  <div className="kmp-rows">
                    <div className="kmp-row" aria-label="Text">
                      <span className="kmp-row-label">text</span>
                      {text.split('').map((ch, i) => (
                        <span className={bmTextCellClass(i)} key={i}>
                          <span className="kmp-index">{i}</span>
                          <span className="kmp-char">{ch}</span>
                        </span>
                      ))}
                    </div>
                    <div className="kmp-row" aria-label="Pattern">
                      <span className="kmp-row-label">pattern</span>
                      {Array.from({ length: Math.max(0, bmWindowStart ?? 0) }).map((_, i) => (
                        <span className="kmp-cell kmp-spacer" key={`s-${i}`} aria-hidden="true" />
                      ))}
                      {pattern.split('').map((ch, j) => (
                        <span className={bmPatternCellClass(j)} key={j}>
                          <span className="kmp-index">{j}</span>
                          <span className="kmp-char">{ch}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="kmp-phase">
                    Comparing from the right — on a mismatch the pattern jumps by the larger of the bad-character and good-suffix shifts, never by one (the bad-character rule can even propose a negative shift).
                  </p>
                </>
              ) : problem === 'zalgorithm' ? (
                <>
                  {/* Z-algorithm rows: the S row (pattern + '#' +
                      text) with the Z-array strip below it — the
                      strip is Step.data, the array built so far. */}
                  <div className="kmp-rows">
                    <div className="kmp-row" aria-label="S = pattern + '#' + text">
                      <span className="kmp-row-label">S</span>
                      {(pattern + '#' + text).split('').map((ch, i) => (
                        <span className={zCellClass(i)} key={i}>
                          <span className="kmp-index">{i}</span>
                          <span className="kmp-char">{ch}</span>
                        </span>
                      ))}
                    </div>
                    {lps.length > 0 && (
                      <div className="kmp-row" aria-label="Z array">
                        <span className="kmp-row-label">Z</span>
                        {lps.map((value, i) => (
                          <span className={zCellClass(i)} key={i}>
                            <span className="kmp-index">{i}</span>
                            <span className="kmp-char">{value}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="kmp-phase">
                    Building the Z-array on pattern + '#' + text — Z[i] is the longest prefix match starting at i; a match is a position with Z equal to the pattern length.
                  </p>
                </>
              ) : (
                <>
                  {/* Text row — the text index i is the current cell
                      in the search phase. */}
                  <div className="kmp-rows">
                    <div className="kmp-row" aria-label="Text">
                      <span className="kmp-row-label">text</span>
                      {text.split('').map((ch, i) => (
                        <span className={textCellClass(i)} key={i}>
                          <span className="kmp-index">{i}</span>
                          <span className="kmp-char">{ch}</span>
                        </span>
                      ))}
                    </div>
                    {/* Pattern row — aligned under the text at offset
                        i - j in the search phase (so pattern[j] sits
                        under text[i]); at offset 0 in the LPS phase.
                        Leading spacer cells keep the alignment. */}
                    <div className="kmp-row" aria-label="Pattern">
                      <span className="kmp-row-label">pattern</span>
                      {Array.from({ length: Math.max(0, patternOffset) }).map((_, i) => (
                        <span className="kmp-cell kmp-spacer" key={`s-${i}`} aria-hidden="true" />
                      ))}
                      {pattern.split('').map((ch, j) => (
                        <span className={patternCellClass(j)} key={j}>
                          <span className="kmp-index">{j}</span>
                          <span className="kmp-char">{ch}</span>
                        </span>
                      ))}
                    </div>
                    {/* LPS array — from Step.data. In the search phase
                        it is the final array; in the LPS phase it is
                        the array built so far. */}
                    {lps.length > 0 && (
                      <div className="kmp-row" aria-label="LPS array">
                        <span className="kmp-row-label">lps</span>
                        {lps.map((value, i) => (
                          <span className={lpsCellClass(i)} key={i}>
                            <span className="kmp-index">{i}</span>
                            <span className="kmp-char">{value}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="kmp-phase">
                    {isSearchStep
                      ? 'Searching — the pattern is aligned under the text; on a mismatch KMP falls back through the LPS array instead of shifting by one.'
                      : 'Building the LPS array — for each pattern position, the longest proper prefix that is also a suffix.'}
                  </p>
                </>
              )}
            </div>
            <PseudocodePanel
              title={`Pseudocode — ${PROBLEM_LABELS[problem]}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='string' subKey={problem} currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
