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

// Aho-Corasick visualizer (Phase 21) — multi-pattern string
// matching in one pass over the text. The backend builds a trie
// of the patterns (one step per node created, line 1), computes
// failure links with BFS (one step per link, line 2 — failure
// links are edges with weight 2 and draw dashed red), then scans
// the text (one step per character, line 5/6/7). A scan step's
// `data` is the char codes of the text, `highlight` is the text
// index, `aux` is the current state node, and `sorted` holds the
// pattern indices matched ending at that index. The final step
// (line 0) lists all matches. Matches are parsed back out of
// the step messages (the SCC precedent), so scrubbing backwards
// rewinds them.
//
// The lecture "Try it live" input — and the share link's input —
// is one comma-separated string: text first, then the patterns
// ('ushers,he,she,his,hers'), the StringMatchingVisualizer
// convention of text,pattern split on the first comma, extended
// to several patterns.

const PSEUDOCODE = [
  'build a trie of all patterns; mark terminal nodes',
  'compute failure links with BFS from the root',
  'state = root',
  'for each character c in the text:',
  '  while state has no edge c and state != root: state = fail[state]',
  '  state = child(state, c) if it exists, else root',
  '  report every pattern ending at state (follow output links)',
  'return all matches',
];

const DEFAULT_TEXT = 'ushers';
const DEFAULT_PATTERNS = ['he', 'she', 'his', 'hers'];
const DEFAULT_COMBINED = 'ushers,he,she,his,hers';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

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

// Matches named by the steps seen so far (up to the current
// step, so scrubbing backwards un-reports later matches):
// "match 'she' (1–3), 'he' (2–3)" on scan steps, and the final
// step's "3 matches: 'she' (1–3), 'he' (2–3), 'hers' (2–5)."
// Returns [{ pattern, start, end }] in first-seen order.
function parseMatches(steps, upTo) {
  const found = [];
  const seen = new Set();
  for (let i = 0; i <= upTo && i < steps.length; i++) {
    const msg = steps[i].message || '';
    for (const m of msg.matchAll(/'([^']+)' \((\d+)[–-](\d+)\)/g)) {
      const key = `${m[1]}@${m[2]}-${m[3]}`;
      if (seen.has(key)) continue;
      seen.add(key);
      found.push({
        pattern: m[1],
        start: Number(m[2]),
        end: Number(m[3]),
      });
    }
  }
  return found;
}

// Circle layout fallback, used only when a step carries no node
// positions (the backend normally supplies them, like the other
// graph endpoints) — the MaxFlow precedent.
function circleLayout(ids) {
  const cx = SVG_WIDTH / 2;
  const cy = SVG_HEIGHT / 2;
  const r = 120;
  return ids.map((id, i) => ({
    id,
    value: id,
    x: Math.round(cx + r * Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / ids.length)),
    y: Math.round(cy + r * Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / ids.length)),
  }));
}

export default function AhoCorasickVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=ushers,he,she,his,hers
  // &autorun=1. A lecture "Try it live" input takes precedence
  // over a share link's input (the DP precedent). Params that
  // fail to parse are ignored (the defaults are used).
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
  // inputs after a run cannot mislabel the trace (the LRU
  // solvedOps precedent).
  const [solved, setSolved] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the demo once on load. The ref guards against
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
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];
  const text = solved ? solved.text : textInput;
  const patterns = solved ? solved.patterns : parseCombined(toCombined(textInput, patternsInput.split(',')))?.patterns || [];

  // Nodes: the backend's positions when present; a circle
  // layout over the node ids seen in the edges otherwise.
  const nodes = step && Array.isArray(step.nodes) && step.nodes.length > 0
    ? step.nodes
    : (() => {
        const ids = [];
        edges.forEach((e) => {
          if (!ids.includes(e.from)) ids.push(e.from);
          if (!ids.includes(e.to)) ids.push(e.to);
        });
        return circleLayout(ids.sort((a, b) => a - b));
      })();

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // The automaton state: on scan steps (lines 5–7) and the final
  // step (line 0) it is step.aux[0]; on build steps (lines 1–2)
  // the highlight holds a node id instead. `highlight` on a scan
  // step is the TEXT index, not a node — never confuse the two.
  const line = step ? step.line : 0;
  const stateNode =
    line === 0 || line >= 5
      ? step && Array.isArray(step.aux) && step.aux.length > 0
        ? step.aux[0]
        : null
      : null;
  const highlightedNodes =
    line === 1 || line === 2
      ? highlighted
      : stateNode !== null && stateNode !== undefined
        ? [stateNode]
        : [];
  // The text index being read on a scan step (line 5–7 only).
  const currentIndex =
    line >= 5 && line <= 7 && highlighted.length > 0
      ? highlighted[0]
      : -1;
  const matches = parseMatches(steps, playback.stepIndex);
  const matchedCells = new Set();
  matches.forEach((m) => {
    for (let i = m.start; i <= m.end; i++) matchedCells.add(i);
  });

  async function runSolve() {
    const text = textInput.trim().toLowerCase();
    const patterns = patternsInput
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (!/^[a-z]{1,30}$/.test(text)) {
      setError('Text must be 1–30 lowercase letters.');
      return;
    }
    if (patterns.length < 1 || patterns.length > 5) {
      setError('Enter 1–5 patterns, comma-separated.');
      return;
    }
    if (patterns.some((p) => !/^[a-z]{1,10}$/.test(p))) {
      setError('Each pattern must be 1–10 lowercase letters.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/string/ahocorasick', {
        word: text,
        words: patterns,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this text.');
      }
      setSteps(list);
      setSolved({ text, patterns });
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

  function nodeClass(id) {
    if (highlightedNodes.includes(id)) return 'graph-node highlighted';
    return 'graph-node';
  }

  function textCellClass(i) {
    if (i === currentIndex) return 'kmp-cell kmp-current';
    if (matchedCells.has(i)) return 'kmp-cell kmp-match';
    return 'kmp-cell';
  }

  return (
    <section className="visualizer">
      <h2>Aho-Corasick <FavoriteButton moduleKey='ahocorasick' /></h2>
      <p className="note">
        Many patterns, one pass: build a trie of the patterns,
        link each node to the longest suffix that is also a trie
        prefix (the failure link, dashed red), then scan the text
        once — a mismatch just follows failure links instead of
        restarting. Every match is reported as it is found.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Text (1–30 lowercase letters):
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="e.g. ushers"
          />
        </label>
        <label>
          Patterns (comma-separated, max 5):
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
            module: 'ahocorasick',
            input: toCombined(textInput, patternsInput.split(',')),
            words: toCombined(textInput, patternsInput.split(',')),
          })}
        />
        <TraceExportButton
          moduleKey='ahocorasick'
          algorithm='Aho-Corasick'
          getParams={() => ({
            module: 'ahocorasick',
            input: toCombined(textInput, patternsInput.split(',')),
            words: toCombined(textInput, patternsInput.split(',')),
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="ahocorasick"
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

      <ComplexityCard entry={getComplexity('string', 'ahocorasick')} />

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
                <p className="empty-note">No trie yet — click Find Matches.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Aho-Corasick trie"
                >
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    const midX = (from.x + to.x) / 2;
                    const midY = (from.y + to.y) / 2;
                    const isFailure = edge.weight === 2;
                    return (
                      <g key={`e-${i}`}>
                        <line
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className={
                            isFailure
                              ? 'graph-edge failure'
                              : 'graph-edge'
                          }
                        />
                        {!isFailure && to.label != null && to.label !== '' && (
                          <text
                            x={midX}
                            y={midY - 8}
                            className="graph-edge-label"
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            {to.label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                  {nodes.map((node) => (
                    <g key={node.id}>
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={NODE_RADIUS}
                        className={nodeClass(node.id)}
                      />
                      <text
                        x={node.x}
                        y={node.y}
                        className="graph-node-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {node.label != null && node.label !== ''
                          ? node.label
                          : node.id}
                      </text>
                      {node.label != null && node.label !== '' && (
                        <text
                          x={node.x}
                          y={node.y + NODE_RADIUS + 12}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {node.id}
                        </text>
                      )}
                    </g>
                  ))}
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
              {stateNode !== null && stateNode !== undefined && (
                <p className="kmp-phase">
                  Current state: node {stateNode}
                  {patterns.length > 0 &&
                    ` — patterns: ${patterns.join(', ')}`}
                </p>
              )}
              {matches.length > 0 && (
                <p className="kmp-phase">
                  Matches so far:{' '}
                  {matches
                    .map((m) => `'${m.pattern}' (${m.start}–${m.end})`)
                    .join(', ')}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Aho-Corasick"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='ahocorasick' subKey='ahocorasick' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
