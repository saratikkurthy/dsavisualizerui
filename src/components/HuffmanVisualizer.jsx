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

// Huffman Coding visualizer (Phase 19) — build the prefix-code
// tree by merging the two smallest-frequency nodes until one
// node is left. One step per merge (line 2, `highlight` = the
// new merged node's id), then the final step (line 0) with the
// codes. Step `nodes`/`edges` carry the forest/tree being built
// (NodeDto: `value` = frequency, `label` = the character for
// leaves, null for internal nodes; `x`/`y` place nodes without
// overlap — the backend chooses the layout, so the frontend
// normalises the coordinates into the SVG viewBox instead of
// trusting any one scale).
//
// The codes table is parsed from the final step's message, whose
// format is fixed in PHASE19-DESIGN.md §A3:
//   Codes: a=0, b=10, n=11. "banana" → 100110110 (9 bits vs 48).
// If parsing fails, the table is skipped and only the message
// shows (the delivery report must say so).

const PSEUDOCODE = [
  'Huffman(word)',
  '  count frequencies; one leaf per character',
  '  merge the two smallest nodes',
  '  // read codes: left = 0, right = 1',
];

const DEFAULT_WORD = 'banana';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

function validWord(text) {
  return /^[a-z]{1,12}$/.test(text);
}

// Final-step message -> { codes: [{char, code}], word, encoded,
// bits, asciiBits }, or null when the message does not match the
// fixed §A3 format.
function parseCodes(message) {
  if (!message) return null;
  const m = message.match(
    /^Codes: ([^.]+)\.\s*"([^"]+)" → ([01]+) \((\d+) bits vs (\d+)\)/,
  );
  if (!m) return null;
  const codes = m[1]
    .split(',')
    .map((part) => {
      const [ch, code] = part.trim().split('=');
      return ch && code ? { char: ch, code } : null;
    })
    .filter(Boolean);
  if (codes.length === 0) return null;
  return {
    codes,
    word: m[2],
    encoded: m[3],
    bits: Number(m[4]),
    asciiBits: Number(m[5]),
  };
}

export default function HuffmanVisualizer({ initialInput }) {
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
  // The word the displayed trace was solved with — the tree
  // labels read from here, so editing the input after a run
  // cannot mislabel the tree (the LRU solvedOps precedent).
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
  const rawNodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];

  // Normalise the backend's node coordinates into the SVG: the
  // backend chooses the layout scale, so map the observed x/y
  // range into the viewBox (a single node lands in the centre).
  const xs = rawNodes.map((n) => n.x);
  const ys = rawNodes.map((n) => n.y);
  const minX = xs.length ? Math.min(...xs) : 0;
  const maxX = xs.length ? Math.max(...xs) : 1;
  const minY = ys.length ? Math.min(...ys) : 0;
  const maxY = ys.length ? Math.max(...ys) : 1;
  const px = (x) =>
    maxX === minX
      ? SVG_WIDTH / 2
      : 50 + ((x - minX) / (maxX - minX)) * (SVG_WIDTH - 100);
  const py = (y) =>
    maxY === minY
      ? SVG_HEIGHT / 2
      : 40 + ((y - minY) / (maxY - minY)) * (SVG_HEIGHT - 80);
  const nodes = rawNodes.map((n) => ({ ...n, sx: px(n.x), sy: py(n.y) }));
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // Codes table — only the final step's message parses.
  const codesInfo = step ? parseCodes(step.message) : null;

  async function runSolve() {
    const w = wordInput.trim();
    if (!validWord(w)) {
      setError('Enter a word of 1–12 lowercase letters (a–z only).');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/string/huffman', { word: w });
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

  return (
    <section className="visualizer">
      <h2>Huffman Coding <FavoriteButton moduleKey='huffman' /></h2>
      <p className="note">
        Frequent characters get short codes, rare ones long codes —
        and no code is a prefix of another, so the encoded text
        decodes unambiguously. The tree is built by merging the two
        smallest frequencies until one node is left.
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
        <ShareButton getParams={() => ({ module: 'huffman', input: wordInput })} />
        <TraceExportButton
          moduleKey='huffman'
          algorithm='Huffman Coding'
          getParams={() => ({ module: 'huffman', input: wordInput })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="huffman"
        currentInput={wordInput}
        onLoad={setWordInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('string', 'huffman')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter a word, then click Build.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Tree + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {nodes.length === 0 ? (
                <p className="empty-note">No tree yet — click Build.</p>
              ) : (
                <svg
                  className="bst-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Huffman tree"
                >
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    return (
                      <line
                        key={`e-${i}`}
                        x1={from.sx}
                        y1={from.sy}
                        x2={to.sx}
                        y2={to.sy}
                        className="bst-edge"
                      />
                    );
                  })}
                  {nodes.map((node) => {
                    const isHighlighted = highlighted.includes(node.id);
                    // Leaves show their character; internal nodes
                    // show their merged frequency. A leaf's
                    // frequency rides underneath as small text.
                    const label =
                      node.label !== null && node.label !== undefined
                        ? node.label
                        : node.value;
                    return (
                      <g key={node.id}>
                        <circle
                          cx={node.sx}
                          cy={node.sy}
                          r={NODE_RADIUS}
                          className={
                            isHighlighted
                              ? 'bst-node highlighted'
                              : 'bst-node'
                          }
                        />
                        <text
                          x={node.sx}
                          y={node.sy}
                          className="bst-node-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {label}
                        </text>
                        {node.label !== null &&
                          node.label !== undefined && (
                            <text
                              x={node.sx}
                              y={node.sy + NODE_RADIUS + 12}
                              className="graph-edge-label"
                              textAnchor="middle"
                              dominantBaseline="central"
                            >
                              f={node.value}
                            </text>
                          )}
                      </g>
                    );
                  })}
                </svg>
              )}
              {/* Codes table (final step only — parsed from the
                  step message; the message itself stays in the
                  status line below). */}
              {codesInfo && (
                <div className="aux-panel">
                  <p className="aux-title">Codes:</p>
                  <div className="aux-boxes">
                    {codesInfo.codes.map(({ char, code }) => (
                      <div className="aux-box" key={char}>
                        <span className="aux-index">{char}</span>
                        <span className="aux-value">{code}</span>
                      </div>
                    ))}
                  </div>
                  <p className="kmp-phase">
                    &quot;{codesInfo.word}&quot; → {codesInfo.encoded} (
                    {codesInfo.bits} bits vs {codesInfo.asciiBits} ASCII)
                  </p>
                </div>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Huffman Coding"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='huffman' subKey='huffman' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
