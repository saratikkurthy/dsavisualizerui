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

// Aho-Corasick v2 (Phase 27 — String Matching v3). The v1
// automaton (Phase 21) reports only the pattern of the state
// it lands in; v2 also reports every pattern that is a suffix
// of that state's string, via the OUTPUT LINK: the nearest
// failure ancestor that ends a pattern. In the demo there is
// exactly one output link (5 -> 2), and it is what reports
// "he" at index 3 — without it, the scan would miss "he"
// entirely.
//
// Step contract (design §A): 2 build steps (line 2: the trie,
// then the failure + output links) + 6 scan steps (line 3, one
// per text character) + final (line 0) = 9 steps. A scan step's
// `highlight` = [the current state id] and `data` = [matches
// found so far]. `step.nodes` is one NodeDto per trie node
// (`value` = depth, `label` = the string from the root);
// `step.edges` = trie transitions (`weight` = null, drawn
// solid), failure links (`weight` = -1, drawn dashed red) and
// output links (`weight` = -2, drawn dotted blue — a NEW edge
// style). A transition's label is the last character of the
// target node's label (the SAM incoming-label theorem).
//
// The demo is the classic "ushers" against he, she, his, hers:
// 10 trie nodes; failure links 4->1, 5->2, 7->3, 9->3 (all
// others ->0); 3 matches — "she" (1–3), "he" (2–3), "hers"
// (2–5). Every number on screen comes from `data` /
// `highlight` / `nodes` / `edges` — never from message text.
// WHICH matches were found is derived structurally too: at a
// scan step, the matches are the output chain of the current
// state (the state itself, if its label is a pattern, then its
// output links) — the position is the scan step's ordinal, so
// scrubbing backwards un-reports later matches.

const PSEUDOCODE = [
  '# aho-corasick v2: one trie for all patterns, scan once',
  'build the trie; failure links point to the longest proper suffix',
  'scan the text: follow transitions, fall back on failure links',
  'at each state, report its pattern and its output-link patterns',
];

const DEFAULT_TEXT = 'ushers';
const DEFAULT_PATTERNS = ['he', 'she', 'his', 'hers'];
const DEFAULT_COMBINED = 'ushers,he,she,his,hers';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 17;

// "ushers,he,she,his,hers" -> { text: 'ushers', patterns:
// ['he','she','his','hers'] }; null when there is no text.
function parseCombined(text) {
  const parts = String(text || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (parts.length === 0) return null;
  return { text: parts[0], patterns: parts.slice(1) };
}

function toCombined(text, patterns) {
  return [text, ...patterns].join(',');
}

function validText(text) {
  return /^[a-z]{1,12}$/.test(text);
}

function validPatterns(patterns) {
  return (
    patterns.length >= 1 &&
    patterns.length <= 8 &&
    patterns.every((p) => /^[a-z]{1,8}$/.test(p))
  );
}

// Matches found by the scan steps up to `upTo` (inclusive),
// derived from the trace itself: at scan step j the current
// state is steps[j].highlight[0] and its position is j's
// ordinal among the scan steps; the matches ending there are
// the state's output chain (the state itself when its label
// is a pattern, then its weight=-2 output links). Returns
// [{ pattern, start, end }] in first-seen order.
function matchesUpTo(steps, upTo, patternSet) {
  const found = [];
  const seen = new Set();
  let pos = -1;
  for (let j = 0; j <= upTo && j < steps.length; j++) {
    const s = steps[j];
    if (s.line !== 3) continue;
    pos += 1;
    const state =
      Array.isArray(s.highlight) && s.highlight.length > 0
        ? s.highlight[0]
        : null;
    if (state === null) continue;
    const byId = {};
    (Array.isArray(s.nodes) ? s.nodes : []).forEach((n) => {
      byId[n.id] = n;
    });
    const outLink = {};
    (Array.isArray(s.edges) ? s.edges : []).forEach((e) => {
      if (e.weight === -2) outLink[e.from] = e.to;
    });
    let v = state;
    while (v !== null && v !== undefined) {
      const nd = byId[v];
      if (nd && nd.label && patternSet.has(nd.label)) {
        const key = `${nd.label}@${pos - nd.label.length + 1}-${pos}`;
        if (!seen.has(key)) {
          seen.add(key);
          found.push({
            pattern: nd.label,
            start: pos - nd.label.length + 1,
            end: pos,
          });
        }
      }
      v = outLink[v] !== undefined ? outLink[v] : null;
    }
  }
  return found;
}

export default function AhoCorasick2Visualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=ushers,he,she,his,hers
  // &autorun=1. A lecture "Try it live" input takes precedence
  // over a share link's input. Params that fail to parse are
  // ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initial = parseCombined(
    initialInput ?? shareParams.input ?? shareParams.words,
  ) || { text: DEFAULT_TEXT, patterns: DEFAULT_PATTERNS };
  const [textInput, setTextInput] = useState(initial.text);
  const [patternsInput, setPatternsInput] = useState(
    initial.patterns.join(','),
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The text/patterns the displayed trace was solved with — the
  // strip and the state line read from here, so editing the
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
  const nodes =
    step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges =
    step && Array.isArray(step.edges) ? step.edges : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const text = solved ? solved.text : textInput;
  const patterns = solved
    ? solved.patterns
    : parseCombined(toCombined(textInput, patternsInput.split(',')))?.patterns || [];
  const patternSet = new Set(patterns);
  const isFinal = step && step.line === 0;
  const isScan = step && step.line === 3;
  const isBuild = step && step.line === 2;

  // The scan position (0-based index into the text) of the
  // current step: the ordinal of this scan step among the scan
  // steps seen so far. -1 on build/final steps.
  let scanPos = -1;
  if (step) {
    let seen = 0;
    for (let j = 0; j <= playback.stepIndex && j < steps.length; j++) {
      if (steps[j].line === 3) {
        if (j === playback.stepIndex) scanPos = seen;
        seen += 1;
      }
    }
  }
  const currentState =
    isScan && highlighted.length > 0 ? highlighted[0] : null;
  const matches = matchesUpTo(steps, playback.stepIndex, patternSet);
  const matchedCells = new Set();
  matches.forEach((m) => {
    for (let i = m.start; i <= m.end; i++) matchedCells.add(i);
  });

  // Layout: one column per depth, nodes stacked inside their
  // column (the backend sends x = y = 0).
  const depths = [...new Set(nodes.map((n) => n.value))].sort((a, b) => a - b);
  const colOf = {};
  depths.forEach((d, i) => {
    colOf[d] = i;
  });
  const colCount = Math.max(1, depths.length);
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

  // Failure links (weight -1) and output links (weight -2).
  const failOf = {};
  const outOf = {};
  edges.forEach((e) => {
    if (e.weight === -1) failOf[e.from] = e.to;
    if (e.weight === -2) outOf[e.from] = e.to;
  });
  // Non-root failure links, for the build panel (the root links
  // are the default — every node without an edge here links to
  // the root).
  const failList = Object.entries(failOf)
    .filter(([, to]) => to !== 0)
    .map(([from, to]) => `${from} → ${to}`)
    .sort();
  const outList = Object.entries(outOf).map(
    ([from, to]) => `${from} → ${to}`,
  );
  const hasLinks = edges.some((e) => e.weight === -1 || e.weight === -2);

  function textCellClass(i) {
    if (i === scanPos) return 'kmp-cell kmp-current';
    if (matchedCells.has(i)) return 'kmp-cell kmp-match';
    return 'kmp-cell';
  }

  async function runSolve() {
    const t = textInput.trim();
    const pats = patternsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!validText(t)) {
      setError('Text must be 1–12 lowercase letters (a–z only).');
      return;
    }
    if (!validPatterns(pats)) {
      setError(
        'Enter 1–8 patterns of 1–8 lowercase letters each, comma-separated.',
      );
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/string/ahocorasick2', {
        word: t,
        words: pats,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this text.');
      }
      setSteps(list);
      setSolved({ text: t, patterns: pats });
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
      <h2>Aho-Corasick v2 <FavoriteButton moduleKey='ahocorasick2' /></h2>
      <p className="note">
        Many patterns, one pass — and every match reported. The
        trie holds the patterns, failure links (dashed red) fall
        back to the longest suffix that is also a prefix, and the
        output link (dotted blue) jumps from a state to the
        nearest failure ancestor that ends a pattern. On the demo
        &lsquo;ushers&rsquo; the only output link is 5 → 2: state 5
        ends &lsquo;she&rsquo; and also reports &lsquo;he&rsquo;.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Text (1–12 lowercase letters):
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="e.g. ushers"
          />
        </label>
        <label>
          Patterns (comma-separated, 1–8):
          <input
            type="text"
            value={patternsInput}
            onChange={(e) => setPatternsInput(e.target.value)}
            placeholder="e.g. he,she,his,hers"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Matches'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'ahocorasick2',
            input: toCombined(textInput, patternsInput.split(',')),
            words: toCombined(textInput, patternsInput.split(',')),
          })}
        />
        <TraceExportButton
          moduleKey='ahocorasick2'
          algorithm='Aho-Corasick v2'
          getParams={() => ({
            module: 'ahocorasick2',
            input: toCombined(textInput, patternsInput.split(',')),
            words: toCombined(textInput, patternsInput.split(',')),
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="ahocorasick2"
        currentInput={toCombined(textInput, patternsInput.split(','))}
        onLoad={(saved) => {
          const parsed = parseCombined(saved);
          if (parsed) {
            setTextInput(parsed.text);
            setPatternsInput(parsed.patterns.join(','));
          }
        }}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('string', 'ahocorasick2')} />

      {!hasSteps && (
        <p className="empty-note">
          No matches yet — enter a text and patterns, then click Find Matches.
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
                <p className="empty-note">No trie yet.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Aho-Corasick trie"
                >
                  {edges.map((e, i) => {
                    const from = nodePos(e.from);
                    const to = nodePos(e.to);
                    const isFail = e.weight === -1;
                    const isOut = e.weight === -2;
                    const toNode = byId[e.to];
                    // A transition's label is the last character
                    // of the target node's string.
                    const label =
                      !isFail && !isOut && toNode && toNode.label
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
                            isFail
                              ? 'graph-edge failure'
                              : isOut
                                ? 'graph-edge output'
                                : 'graph-edge'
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
                    const isTerminal = patternSet.has(n.label);
                    const isCurrent = currentState === n.id;
                    return (
                      <g key={`n-${n.id}`}>
                        {isTerminal && (
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={NODE_RADIUS + 4}
                            fill="none"
                            stroke="var(--accent-deep)"
                            strokeWidth="1.5"
                          />
                        )}
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={NODE_RADIUS}
                          className={
                            isCurrent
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
              {/* Text strip: the character being read is amber,
                  characters covered by a match so far are green. */}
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
              </div>
              {isBuild && !hasLinks && (
                <p className="kmp-phase">
                  Trie built: {nodes.length} nodes for {patterns.length} patterns.
                </p>
              )}
              {isBuild && hasLinks && (
                <p className="kmp-phase">
                  Failure links: {failList.length > 0 ? failList.join(', ') : 'none'} — all
                  others point to the root. Output link: {outList.length > 0 ? outList.join(', ') : 'none'}.
                </p>
              )}
              {isScan && currentState !== null && (
                <p className="kmp-phase">
                  Current state: node {currentState}
                  {byId[currentState] ? ` ('${byId[currentState].label || 'ε'}')` : ''}
                  {scanPos >= 0 && text[scanPos] ? ` — reading '${text[scanPos]}' at index ${scanPos}.` : '.'}
                  {data.length >= 1 ? ` Matches so far: ${data[0]}.` : ''}
                  {matches.length > 0
                    ? ` ${matches.map((m) => `'${m.pattern}' (${m.start}–${m.end})`).join(', ')}.`
                    : ''}
                </p>
              )}
              {isFinal && (
                <p className="kmp-phase">
                  Scan complete: {data.length >= 1 ? data[0] : matches.length} matches
                  {matches.length > 0
                    ? ` — ${matches.map((m) => `'${m.pattern}' (${m.start}–${m.end})`).join(', ')}.`
                    : '.'}
                </p>
              )}
              {matches.length > 0 && (
                <div className="dp-table-wrap">
                  <table className="dp-table" aria-label="Matches found">
                    <thead>
                      <tr>
                        <th scope="col">Pattern</th>
                        <th scope="col">Start</th>
                        <th scope="col">End</th>
                      </tr>
                    </thead>
                    <tbody>
                      {matches.map((m, i) => (
                        <tr key={i}>
                          <td className="dp-cell">{m.pattern}</td>
                          <td className="dp-cell">{m.start}</td>
                          <td className="dp-cell">{m.end}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="Trie nodes">
                  <thead>
                    <tr>
                      <th scope="col">Node</th>
                      <th scope="col">String</th>
                      <th scope="col">Depth</th>
                      <th scope="col">Failure link</th>
                      <th scope="col">Output link</th>
                      <th scope="col">Pattern end</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nodes.map((n) => (
                      <tr key={n.id}>
                        <td className={currentState === n.id ? 'dp-cell dp-current' : 'dp-cell'}>
                          {n.id}
                        </td>
                        <td className="dp-cell">{n.label === '' ? 'ε' : n.label}</td>
                        <td className="dp-cell">{n.value}</td>
                        <td className="dp-cell">
                          {n.id === 0 ? '—' : failOf[n.id] !== undefined ? failOf[n.id] : 0}
                        </td>
                        <td className="dp-cell">
                          {outOf[n.id] !== undefined ? outOf[n.id] : '—'}
                        </td>
                        <td className="dp-cell">{patternSet.has(n.label) ? 'yes' : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <PseudocodePanel
              title="Pseudocode — Aho-Corasick v2"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='ahocorasick2' subKey='ahocorasick2' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
