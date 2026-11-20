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

// Trie (prefix tree) visualizer — Visualgo layout: canvas (SVG tree)
// + pseudocode side by side, status line, then the media controls at
// the bottom. Each step carries the full tree as `nodes`
// [{id, label, x, y}] and `edges` [{from, to}] (node ids, 0-based in
// creation order); the step's `highlight` holds node ids and `sorted`
// holds word-end nodes (green = a complete word ends here). Node
// text is `node.label` when present (the character; the root's label
// is "" so it renders as an empty circle), else `node.value`.
// The backend lowercases words; this component validates letters
// only and lowercases before sending. Delete (Phase 15) walks
// down, unmarks the word end, then prunes bottom-up: a node is
// removed only when it has no children AND is not end-of-word.

const PSEUDOCODE = {
  // The backend emits line 2 for the per-character step (follow or
  // create the child), so line 2 is the character step.
  insert: [
    'insert(word)',
    '  for each character c: follow the child, or create it',
    '  mark the last node as a word end',
    '  // the word is now in the trie',
  ],
  search: [
    'search(target)',
    '  for each character c: follow the child',
    '  if a child is missing: not found',
    '  if the last node is a word end: found',
  ],
  // Delete: the backend emits line 2 for the walk-down steps and
  // line 3 for the unmark / prune steps, so line 2 is the walk
  // and line 3 is the unmark + prune.
  delete: [
    'delete(word)',
    '  walk down one node per character; missing child → not found',
    '  unmark the word end, then prune empty leaves on the way back',
    '  // the word is gone; longer words sharing the prefix stay',
  ],
};

const DEFAULT_WORDS = 'cat,car,cap';
const DEFAULT_WORD = 'dog';
const DEFAULT_DELETE_WORD = 'car';
const MAX_WORDS = 20;
const SVG_MIN_WIDTH = 560;
const SVG_MIN_HEIGHT = 320;
const NODE_RADIUS = 18;

// "cat, car, cap" -> ["cat", "car", "cap"]. Entries must be
// letters only; anything else is rejected by the caller.
function parseWords(text) {
  return text
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 0)
    .slice(0, MAX_WORDS);
}

function isLettersOnly(s) {
  return /^[a-z]+$/.test(s);
}

export default function TrieVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?words=cat,car,cap&word=dog&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? (shareParams.words || DEFAULT_WORDS),
  );
  const [valueInput, setValueInput] = useState(
    /^[a-zA-Z]+$/.test(shareParams.word || '')
      ? shareParams.word
      : DEFAULT_WORD,
  );
  // Delete has its own word input (default 'car', which is in the
  // default word list) — separate from the insert/search target.
  const [deleteInput, setDeleteInput] = useState(DEFAULT_DELETE_WORD);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState('insert'); // 'insert' | 'search' | 'delete'
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the default operation once on load. The ref
  // guards against a second run (StrictMode double-invokes effects
  // in development). runOperation is a hoisted function
  // declaration, so it is defined by the time this effect runs.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoRan.current && shareParams.autorun === '1') {
      autoRan.current = true;
      runOperation('insert');
    }
    // Mount-only: the share params never change during the
    // component's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];
  const wordEnds = step && Array.isArray(step.sorted) ? step.sorted : [];

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // The trie can grow deeper / wider than the fixed 560x320 box
  // (long words, many branches), so size the SVG from the nodes
  // instead of clipping them.
  const maxX = nodes.reduce((m, n) => Math.max(m, n.x || 0), 0);
  const maxY = nodes.reduce((m, n) => Math.max(m, n.y || 0), 0);
  const svgWidth = Math.max(SVG_MIN_WIDTH, maxX + 40);
  const svgHeight = Math.max(SVG_MIN_HEIGHT, maxY + 40);

  async function runOperation(op) {
    const words = parseWords(input);
    if (words.length === 0) {
      setError('Enter at least one word to build the trie.');
      return;
    }
    const badWord = words.find((w) => !isLettersOnly(w));
    if (badWord) {
      setError(`Words must contain letters only — "${badWord}" is not a word.`);
      return;
    }
    const word =
      op === 'delete'
        ? deleteInput.trim().toLowerCase()
        : valueInput.trim().toLowerCase();
    if (!isLettersOnly(word)) {
      setError('Enter a word with letters only.');
      return;
    }
    // BOTH Trie endpoints read the `word` field — search sends
    // {words, word} too (TraceRequest.target is an Integer, so a
    // string `target` would make Jackson reject the request).
    const body = { words, word };
    setAction(op);
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/trie/${op}`, body);
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this operation.');
      }
      setSteps(list);
      playback.reset();
      // After a successful insert, adopt the word into the words
      // input (like the BST adopts the final tree) so the next
      // insert builds on it without retyping. Search leaves it
      // unchanged, and an already-present word is not duplicated.
      if (op === 'insert') {
        const last = list[list.length - 1];
        if (
          last &&
          typeof last.message === 'string' &&
          last.message.startsWith('Inserted') &&
          !words.includes(word)
        ) {
          setInput([...words, word].join(','));
        }
      }
      // After a successful delete, drop the word from the words
      // input — the input is the trie's source of truth for the
      // next call, so leaving it there would resurrect the word
      // on the next insert/search (the backend rebuilds the trie
      // from `words` on every call). A failed delete ("Word 'dog'
      // not found.") leaves the input unchanged.
      if (op === 'delete') {
        const last = list[list.length - 1];
        if (
          last &&
          typeof last.message === 'string' &&
          last.message.startsWith('Deleted') &&
          words.includes(word)
        ) {
          setInput(words.filter((w) => w !== word).join(','));
        }
      }
    } catch (err) {
      setError(err.message);
      setSteps([]);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const codeLines = PSEUDOCODE[action];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  // A node that ends a word is green; the highlighted node is
  // amber. Word-end wins when a node is both (the final step of a
  // found / inserted word) — green is the meaningful state there.
  function nodeClass(id) {
    if (wordEnds.includes(id)) return 'trie-node word-end';
    if (highlighted.includes(id)) return 'trie-node highlighted';
    return 'trie-node';
  }

  return (
    <section className="visualizer">
      <h2>Trie (Prefix Tree) <FavoriteButton moduleKey='trie' /></h2>

      {/* Input row */}
      <div className="input-row">
        <label>
          Words (comma-separated, letters only, max {MAX_WORDS}):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. cat,car,cap"
          />
        </label>
        <label>
          Word / target:
          <input
            type="text"
            className="target-input"
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
            placeholder="dog"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={() => runOperation('insert')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Insert'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('search')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Search'}
        </button>
        <label>
          Delete word:
          <input
            type="text"
            className="target-input"
            value={deleteInput}
            onChange={(e) => setDeleteInput(e.target.value)}
            placeholder="car"
          />
        </label>
        <button
          type="button"
          onClick={() => runOperation('delete')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Delete'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'trie',
            words: input,
            input,
            word: valueInput,
          })}
        />
        <TraceExportButton
          moduleKey='trie'
          algorithm='Trie'
          getParams={() => ({
            module: 'trie',
            words: input,
            input,
            word: valueInput,
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="trie" currentInput={input} onLoad={setInput} />

      {error && <p className="error">{error}</p>}

      {/* The card follows the current action: insert/search show
          the Trie entry, delete shows the delete entry. */}
      <ComplexityCard
        entry={getComplexity('trie', action === 'delete' ? 'delete' : 'trie')}
      />

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {nodes.length === 0 ? (
                <p className="empty-note">Trie is empty.</p>
              ) : (
                <svg
                  className="trie-svg"
                  width={svgWidth}
                  height={svgHeight}
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  role="img"
                  aria-label="Trie"
                >
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    return (
                      <line
                        key={`e-${i}`}
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        className="trie-edge"
                      />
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
                        className="trie-node-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {node.label != null ? node.label : node.value}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
            </div>
            <PseudocodePanel
              title={`Pseudocode — Trie ${action === 'insert' ? 'Insert' : action === 'search' ? 'Search' : 'Delete'}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='trie' subKey={action} currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
