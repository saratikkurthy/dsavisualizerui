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

// Longest Common Substring visualizer (Phase 27 — String
// Matching v3). Build the suffix automaton of S1, then walk S2
// through it: follow transitions while they exist, fall back
// on suffix links on a miss. The longest match seen is the
// longest common substring.
//
// Step contract (design §A): 5 build steps (line 2, the
// extensions of S1) + 4 walk steps (line 3, one per character
// of S2) + final (line 0) = 10 steps. The SAM nodes are
// exactly the Phase 26 SAM shape (`value` = len, `label` =
// longest string; transitions `weight` = null, suffix links
// `weight` = -1). A walk step's `highlight` = [the current
// state id] and `data` = [matched length l, best length so
// far]. The final step's `data` = [4, 4] (l = 4, best = 4).
//
// The demo is S1 = "ababc", S2 = "babc": the SAM has 6 states
// and 0 clones, and the walk matches all 4 characters of S2
// (states 2 → 3 → 4 → 5, l = 1, 2, 3, 4), so the LCS is
// "babc". Every number on screen comes from `data` /
// `highlight` / `nodes` / `edges` — never from message text.
// The matched substring on a walk step is the last l
// characters of the processed prefix of S2; the best
// substring is the S2 segment ending where best was first
// achieved (derived from the trace history).

const PSEUDOCODE = [
  '# longest common substring: build the SAM of S1, walk S2',
  'extend(c): add a state for the new prefix of S1',
  'walk S2: follow transitions; on a miss, take suffix links',
  'the longest match seen is the LCS',
];

const DEFAULT_S1 = 'ababc';
const DEFAULT_S2 = 'babc';
const MAX_LEN = 12;

function validString(text) {
  return /^[a-z]{1,12}$/.test(text);
}

// "ababc,babc" -> { s1: 'ababc', s2: 'babc' }; null when there
// is no usable pair.
function parsePair(text) {
  const parts = String(text || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (parts.length < 2) return null;
  return { s1: parts[0], s2: parts[1] };
}

function toPair(s1, s2) {
  return `${s1},${s2}`;
}

// The best substring seen by the walk steps up to `upTo`:
// the first walk step where best reached its maximum, and the
// S2 segment ending there. { best, bestPos, substring }.
function bestSoFar(steps, upTo, s2) {
  let best = 0;
  let bestPos = -1;
  let pos = -1;
  for (let j = 0; j <= upTo && j < steps.length; j++) {
    const s = steps[j];
    if (s.line !== 3) continue;
    pos += 1;
    const b =
      Array.isArray(s.data) && s.data.length > 1 ? s.data[1] : 0;
    if (b > best) {
      best = b;
      bestPos = pos;
    }
  }
  const cur = steps[upTo];
  if (
    cur &&
    cur.line === 0 &&
    Array.isArray(cur.data) &&
    cur.data.length > 1
  ) {
    best = Math.max(best, cur.data[1]);
  }
  if (best === 0 || bestPos < 0) return { best, bestPos, substring: '' };
  return {
    best,
    bestPos,
    substring: s2.slice(bestPos - best + 1, bestPos + 1),
  };
}

const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 17;

export default function SamLcsVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=ababc,babc&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's input. Params that fail to parse are ignored (the
  // defaults are used).
  const shareParams = parseShareParams();
  const initial = parsePair(initialInput ?? shareParams.input) || {
    s1: DEFAULT_S1,
    s2: DEFAULT_S2,
  };
  const [s1Input, setS1Input] = useState(initial.s1);
  const [s2Input, setS2Input] = useState(initial.s2);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The strings the displayed trace was built with — the walk
  // panel reads from here, so editing the inputs after a run
  // cannot mislabel the trace.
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
  const isFinal = step && step.line === 0;
  const isBuild = step && step.line === 2;
  const isWalk = step && step.line === 3;
  const nodes =
    step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges =
    step && Array.isArray(step.edges) ? step.edges : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const s1 = solved ? solved.s1 : s1Input;
  const s2 = solved ? solved.s2 : s2Input;
  const lastState = sorted.length > 0 ? sorted[0] : null;
  const highlightSet = new Set(highlighted);

  // The walk position (0-based index into S2) of the current
  // step: the ordinal of this walk step among the walk steps.
  let walkPos = -1;
  if (step) {
    let seen = 0;
    for (let j = 0; j <= playback.stepIndex && j < steps.length; j++) {
      if (steps[j].line === 3) {
        if (j === playback.stepIndex) walkPos = seen;
        seen += 1;
      }
    }
  }
  const currentState =
    isWalk && highlighted.length > 0 ? highlighted[0] : null;
  const matchedLen = isWalk && data.length >= 1 ? data[0] : 0;
  const best = bestSoFar(steps, playback.stepIndex, s2);
  // Cells of S2 to highlight: on a walk step, the currently
  // matched suffix of the processed prefix; on the final step,
  // the best substring.
  const matchCells = new Set();
  if (isWalk && matchedLen > 0 && walkPos >= 0) {
    for (let i = walkPos - matchedLen + 1; i <= walkPos; i++) {
      matchCells.add(i);
    }
  }
  if (isFinal && best.best > 0 && best.bestPos >= 0) {
    for (let i = best.bestPos - best.best + 1; i <= best.bestPos; i++) {
      matchCells.add(i);
    }
  }
  function s2CellClass(i) {
    if (i === walkPos) return 'kmp-cell kmp-current';
    if (matchCells.has(i)) return 'kmp-cell kmp-match';
    return 'kmp-cell';
  }

  // Layout: one column per distinct len, states stacked inside
  // their column (the backend sends x = y = 0) — the Phase 26
  // SAM layout.
  const lens = [...new Set(nodes.map((n) => n.value))].sort((a, b) => a - b);
  const colOf = {};
  lens.forEach((len, i) => {
    colOf[len] = i;
  });
  const colCount = Math.max(1, lens.length);
  const colWidth =
    colCount > 1 ? (SVG_WIDTH - 120) / (colCount - 1) : 0;
  const inCol = {};
  nodes.forEach((n) => {
    (inCol[n.value] = inCol[n.value] || []).push(n.id);
  });
  function nodePos(id) {
    const nd = byId[id];
    if (!nd) return { x: SVG_WIDTH / 2, y: SVG_HEIGHT / 2 };
    const col = inCol[nd.value] || [id];
    const row = col.indexOf(id);
    const x = 60 + colOf[nd.value] * colWidth;
    const y =
      SVG_HEIGHT / 2 + (row - (col.length - 1) / 2) * 64;
    return { x, y };
  }

  // Suffix links (weight -1).
  const suffixLinks = edges.filter((e) => e.weight === -1);
  const linkOf = {};
  suffixLinks.forEach((e) => {
    linkOf[e.from] = e.to;
  });
  function contribution(id) {
    const nd = byId[id];
    if (!nd || id === 0) return 0;
    const link = linkOf[id];
    const linkLen = link !== undefined && byId[link] ? byId[link].value : 0;
    return nd.value - linkLen;
  }
  const totalContribution = nodes.reduce(
    (sum, n) => sum + contribution(n.id),
    0,
  );

  async function runSolve() {
    const a = s1Input.trim();
    const b = s2Input.trim();
    if (!validString(a) || !validString(b)) {
      setError(
        'Enter two strings of 1–12 lowercase letters each (a–z only).',
      );
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/string/samlcs', {
        word: a,
        words: [b],
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these strings.');
      }
      setSteps(list);
      setSolved({ s1: a, s2: b });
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

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  return (
    <section className="visualizer">
      <h2>Longest Common Substring <FavoriteButton moduleKey='samlcs' /></h2>
      <p className="note">
        Build the suffix automaton of S1, then walk S2 through
        it: follow transitions while they exist, fall back on
        suffix links on a miss. The longest match seen is the
        longest common substring. On the demo S1 =
        &lsquo;ababc&rsquo;, S2 = &lsquo;babc&rsquo; the walk
        matches all four characters, so the LCS is
        &lsquo;babc&rsquo;.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          S1 (1–12 lowercase letters):
          <input
            type="text"
            value={s1Input}
            onChange={(e) => setS1Input(e.target.value)}
            placeholder="e.g. ababc"
          />
        </label>
        <label>
          S2 (1–12 lowercase letters):
          <input
            type="text"
            value={s2Input}
            onChange={(e) => setS2Input(e.target.value)}
            placeholder="e.g. babc"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find LCS'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'samlcs', input: toPair(s1Input, s2Input) })}
        />
        <TraceExportButton
          moduleKey='samlcs'
          algorithm='Longest Common Substring'
          getParams={() => ({ module: 'samlcs', input: toPair(s1Input, s2Input) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="samlcs"
        currentInput={toPair(s1Input, s2Input)}
        onLoad={(saved) => {
          const parsed = parsePair(saved);
          if (parsed) {
            setS1Input(parsed.s1);
            setS2Input(parsed.s2);
          }
        }}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('string', 'samlcs')} />

      {!hasSteps && (
        <p className="empty-note">
          No substring yet — enter two strings, then click Find LCS.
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
              {nodes.length === 0 ? (
                <p className="empty-note">No states yet.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Suffix automaton of S1"
                >
                  {edges.map((e, i) => {
                    const from = nodePos(e.from);
                    const to = nodePos(e.to);
                    const isLink = e.weight === -1;
                    const toNode = byId[e.to];
                    // A transition's label is the last character
                    // of the target state's longest string.
                    const label =
                      !isLink && toNode && toNode.label
                        ? toNode.label.slice(-1)
                        : null;
                    return (
                      <g key={`e-${i}`}>
                        <line
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className={
                            isLink ? 'graph-edge failure' : 'graph-edge'
                          }
                        />
                        {label && (
                          <text
                            x={(from.x + to.x) / 2}
                            y={(from.y + to.y) / 2 - 8}
                            className="graph-edge-label"
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            {label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                  {nodes.map((n) => {
                    const p = nodePos(n.id);
                    return (
                      <g key={`n-${n.id}`}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={NODE_RADIUS}
                          className={
                            highlightSet.has(n.id)
                              ? 'graph-node highlighted'
                              : 'graph-node'
                          }
                        />
                        <text
                          x={p.x}
                          y={p.y}
                          className="graph-node-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {n.id}
                        </text>
                        <text
                          x={p.x}
                          y={p.y + NODE_RADIUS + 12}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {n.label === '' ? 'ε' : n.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
              {/* S2 strip: the character being walked is amber,
                  the currently matched characters are green. */}
              <div className="kmp-rows">
                <div className="kmp-row" aria-label="S2">
                  <span className="kmp-row-label">S2</span>
                  {s2.split('').map((ch, i) => (
                    <span className={s2CellClass(i)} key={i}>
                      <span className="kmp-index">{i}</span>
                      <span className="kmp-char">{ch}</span>
                    </span>
                  ))}
                </div>
              </div>
              {isBuild && data.length >= 1 && (
                <p className="kmp-phase">
                  States: {data[0]}
                  {lastState !== null && byId[lastState]
                    ? ` — last state ${lastState} ('${byId[lastState].label || 'ε'}').`
                    : '.'}
                  {highlighted.length >= 1 ? ` New state ${highlighted[0]}.` : ''}
                </p>
              )}
              {isWalk && currentState !== null && (
                <p className="kmp-phase">
                  Walk S2[{walkPos}] '{s2[walkPos]}': state {currentState}
                  {byId[currentState] ? ` ('${byId[currentState].label || 'ε'}')` : ''}
                  {` — matched ${matchedLen}, best ${data.length > 1 ? data[1] : best.best}.`}
                </p>
              )}
              {isFinal && (
                <p className="kmp-phase">
                  Longest common substring: '{best.substring}' (length {best.best}).
                </p>
              )}
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="Automaton states">
                  <thead>
                    <tr>
                      <th scope="col">State</th>
                      <th scope="col">Longest string</th>
                      <th scope="col">len</th>
                      <th scope="col">Suffix link</th>
                      <th scope="col">New substrings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nodes.map((n) => (
                      <tr key={n.id}>
                        <td className={highlightSet.has(n.id) ? 'dp-cell dp-current' : 'dp-cell'}>
                          {n.id}
                        </td>
                        <td className="dp-cell">{n.label === '' ? 'ε' : n.label}</td>
                        <td className="dp-cell">{n.value}</td>
                        <td className="dp-cell">
                          {n.id === 0 ? '—' : linkOf[n.id] !== undefined ? linkOf[n.id] : '—'}
                        </td>
                        <td className="dp-cell">{contribution(n.id)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {best.best > 0 && (
                <p className="kmp-phase">
                  Best so far: '{best.substring}' (length {best.best}).
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Longest Common Substring"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='samlcs' subKey='samlcs' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
