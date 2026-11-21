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

// Suffix Array + LCP (Kasai) visualizer (Phase 26 — String
// Algorithms v2). The suffix array lists the suffix starts in
// alphabetical order; the Kasai walk computes the LCP array in
// linear time by reusing the previous comparison — h never
// decreases by more than 1 between successive suffixes.
//
// Step contract (design §A3 + §B NodeDto pin): 1 SA step
// (line 2) + 6 Kasai steps (line 3, one per i in 0..5) +
// final (line 0) = 8 steps. SA step: `data` = the SA,
// `sorted` = the SA. Kasai step: `highlight` = [i,
// sa[rank[i]−1]] (the two suffixes being compared; [] when
// rank[i] is 0), `data` = [lcp[rank[i]], h before this step],
// `sorted` = the LCP values computed so far in rank order.
// Final step: `data` = [longest repeated length], `sorted` =
// the full LCP array. `step.nodes` is one NodeDto per suffix,
// in suffix-start order (`id` = the suffix start, `value` =
// its rank, `label` = the suffix string). No `edges`.
//
// The demo "banana" has SA [5, 3, 1, 0, 4, 2] and LCP
// [0, 1, 3, 0, 0, 2]; the longest repeated substring is "ana"
// (length 3). Every number on screen comes from `data` /
// `sorted` / `nodes` — never from message text. The per-rank
// LCP table is derived from the trace history (each Kasai
// step's highlight[0] gives i, rank[i] comes from the node's
// value, data[0] is the LCP); the longest repeated substring
// is the max LCP's rank suffix, cut to the LCP length.

const PSEUDOCODE = [
  '# suffix array + LCP: sort the suffixes, then walk them',
  'build the suffix array (sorted suffix starts)',
  'Kasai: walk i = 0..n−1, compare suffix i with its rank neighbour',
  '  h never decreases by more than 1 — the walk is linear',
];

const DEFAULT_WORD = 'banana';
const MAX_WORD = 12;

function validWord(text) {
  return /^[a-z]{1,12}$/.test(text);
}

export default function LcpKasaiVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?word=banana&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's word. Params that fail to parse are ignored (the
  // defaults are used).
  const shareParams = parseShareParams();
  const initialWord =
    validWord(initialInput || '') ? initialInput
    : validWord(shareParams.word || '') ? shareParams.word
    : DEFAULT_WORD;
  const [wordInput, setWordInput] = useState(initialWord);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The word the displayed trace was built with — the suffix
  // strings read from here, so editing the input after a run
  // cannot mislabel the table.
  const [solvedWord, setSolvedWord] = useState('');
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
  const isFinal = step && step.line === 0;
  const nodes =
    step && Array.isArray(step.nodes) ? step.nodes : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const word = solvedWord || wordInput.trim() || DEFAULT_WORD;
  const n = word.length;

  // The suffix array, from the nodes: sort suffix starts by
  // rank (the node's value).
  const sa = [...nodes].sort((a, b) => a.value - b.value).map((nd) => nd.id);
  // The LCP table so far, from the trace history: each Kasai
  // step contributes rank[i] → lcp[rank[i]].
  const lcpByRank = {};
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i++) {
    const s = steps[i];
    if (!s || s.line !== 3) continue;
    const hl = Array.isArray(s.highlight) ? s.highlight : [];
    if (hl.length === 0) continue;
    const nodeI = byId[hl[0]];
    if (!nodeI) continue;
    const d = Array.isArray(s.data) ? s.data : [];
    if (d.length > 0) lcpByRank[nodeI.value] = d[0];
  }
  // The longest repeated substring: the max LCP's rank suffix,
  // cut to the LCP length.
  let longestRepeated = null;
  {
    let bestRank = -1;
    let bestLcp = 0;
    Object.entries(lcpByRank).forEach(([rank, lcp]) => {
      if (lcp > bestLcp) {
        bestLcp = lcp;
        bestRank = Number(rank);
      }
    });
    if (bestRank >= 0 && sa[bestRank] !== undefined) {
      longestRepeated = {
        text: word.slice(sa[bestRank], sa[bestRank] + bestLcp),
        length: bestLcp,
        rank: bestRank,
      };
    }
  }

  // The current Kasai step's comparison.
  const kasaiI = step && step.line === 3 && highlighted.length > 0 ? highlighted[0] : null;
  const kasaiJ = step && step.line === 3 && highlighted.length > 1 ? highlighted[1] : null;
  const kasaiRank = kasaiI !== null && byId[kasaiI] ? byId[kasaiI].value : null;
  const kasaiLcp = step && step.line === 3 && data.length > 0 ? data[0] : null;
  const kasaiHBefore = step && step.line === 3 && data.length > 1 ? data[1] : null;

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
      const data = await postTrace('/api/string/lcpkasai', { word: w });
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
    if (rank >= sa.length) return 'dp-cell dp-empty';
    if (kasaiRank !== null && rank === kasaiRank) return 'dp-cell dp-current';
    return 'dp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Suffix Array &amp; LCP <FavoriteButton moduleKey='lcpkasai' /></h2>
      <p className="note">
        The suffix array lists the starting index of every suffix,
        sorted alphabetically; the Kasai walk then computes the
        LCP array in linear time by reusing the previous
        comparison — h never drops by more than 1. On the demo
        &lsquo;banana&rsquo; the array is [5, 3, 1, 0, 4, 2],
        the LCP is [0, 1, 3, 0, 0, 2], and the longest repeated
        substring is &lsquo;ana&rsquo;.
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
          {loading ? 'Loading…' : 'Build & Walk'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'lcpkasai', word: wordInput, input: wordInput })}
        />
        <TraceExportButton
          moduleKey='lcpkasai'
          algorithm='Suffix Array & LCP'
          getParams={() => ({ module: 'lcpkasai', word: wordInput, input: wordInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="lcpkasai" currentInput={wordInput} onLoad={setWordInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('string', 'lcpkasai')} />

      {!hasSteps && (
        <p className="empty-note">
          No suffix array yet — enter a word, then click Build &amp; Walk.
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
                <table className="dp-table" aria-label="Suffix array and LCP">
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
                      const index = rank < sa.length ? sa[rank] : null;
                      const lcp =
                        lcpByRank[rank] !== undefined ? lcpByRank[rank] : null;
                      return (
                        <tr key={rank}>
                          <td className="dp-cell">{rank}</td>
                          <td className={rowClass(rank)}>
                            {index !== null ? index : '—'}
                          </td>
                          <td
                            className={rowClass(rank)}
                            style={index !== null ? undefined : { opacity: 0.45 }}
                          >
                            {index !== null ? word.slice(index) : '—'}
                          </td>
                          <td className="dp-cell">
                            {lcp !== null ? lcp : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {step.line === 2 && sa.length > 0 && (
                <p className="kmp-phase">
                  Suffix array: [{sa.join(', ')}].
                </p>
              )}
              {step.line === 3 && kasaiI !== null && kasaiRank !== null && (
                <p className="kmp-phase">
                  i={kasaiI} (&lsquo;{word.slice(kasaiI)}&rsquo;, rank {kasaiRank})
                  {kasaiJ !== null
                    ? ` — compare with rank ${kasaiRank - 1} suffix ${kasaiJ} ('${word.slice(kasaiJ)}'): LCP ${kasaiLcp !== null ? kasaiLcp : '?'}.`
                    : ': rank 0 — no neighbour above it, nothing to compare.'}
                  {kasaiHBefore !== null && kasaiLcp !== null && kasaiJ !== null
                    ? ` h: ${kasaiHBefore} → ${kasaiLcp}.`
                    : ''}
                </p>
              )}
              {step.line === 3 && kasaiI === null && (
                <p className="kmp-phase">
                  i={playback.stepIndex - 1} is rank 0 — no neighbour above it, nothing to compare.
                </p>
              )}
              {sorted.length > 0 && step.line === 3 && (
                <p className="kmp-phase">
                  LCP computed so far (rank order): [{sorted.join(', ')}].
                </p>
              )}
              {isFinal && data.length >= 1 && (
                <p className="kmp-phase">
                  Longest repeated substring
                  {longestRepeated
                    ? `: '${longestRepeated.text}' (length ${longestRepeated.length}, LCP ${longestRepeated.length} at rank ${longestRepeated.rank}).`
                    : ` length ${data[0]}.`}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Suffix Array & LCP"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='lcpkasai' subKey='lcpkasai' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
