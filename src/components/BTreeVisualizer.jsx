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

// B-Tree visualizer (Phase 17 insert, Phase 18 search & delete)
// — Visualgo layout: canvas (SVG tree) + pseudocode side by side,
// status line, then the media controls at the bottom. Minimum
// degree t = 2: at most 3 keys per node, at least 1 (except the
// root).
//
// Each step carries the full tree as `nodes` [{id, keys, x, y}]
// and `edges` [{from, to}] (the BST convention — x = in-order
// rank, y = depth, in pixels). A node is drawn as a box holding
// its keys ("[10, 20]"); `node.value` is the fallback when `keys`
// is absent (the Trie `label` / RBT `color` precedent — other
// modules leave `keys` null). One step per key inserted; a split
// is its own step before the insert-completes step.
//
// Tabs (Phase 18, the HashTableVisualizer tab pattern): Insert
// is unchanged. Search walks down one node per step and the found
// step (line 3) renders green. Delete walks through the CLRS
// phases — leaf, predecessor, borrow, merge — one step per phase.
// A lecture "Try it live" input for search/delete is
// comma-separated values with the LAST item the target/value
// ('10,20,5,6,12,30,7,17,17' → search 17;
// '10,20,5,6,12,30,7,17,6' → delete 6); the tab is routed by
// exact match on those two strings (the StringMatchingVisualizer
// precedent — the insert tryIt is the 8-item version, so the
// three never collide).

const PSEUDOCODE = {
  insert: [
    'insert(k)',
    '  if the leaf is full: split it around the median',
    '  insert k into the leaf (keys stay sorted)',
    '  // a full root splits and grows a new root',
  ],
  search: [
    'search(target)',
    '  binary search inside the node',
    '  return the position — found',
    '  // or reach a leaf — not found',
  ],
  delete: [
    'delete(k)',
    '  leaf: remove k',
    '  internal: replace with predecessor',
    '  // borrow or merge when a child is short',
  ],
};

const MODE_LABELS = { insert: 'Insert', search: 'Search', delete: 'Delete' };
const SEARCH_TRYIT = '10,20,5,6,12,30,7,17,17';
const DELETE_TRYIT = '10,20,5,6,12,30,7,17,6';

const DEFAULT_KEYS = '10,20,5,6,12,30,7,17';
const DEFAULT_TARGET = '17';
const DEFAULT_VALUE = '6';
const MAX_VALUES = 12;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_HEIGHT = 30;

function parseValues(text) {
  return text
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, MAX_VALUES);
}

// A search/delete tryIt splits on the LAST comma — everything
// before it builds the tree, the last item is the target/value.
function splitTryIt(input) {
  const parts = input
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (parts.length < 2) return null;
  return {
    values: parts.slice(0, -1).join(','),
    last: parts[parts.length - 1],
  };
}

function nodeLabel(node) {
  if (Array.isArray(node.keys)) return `[${node.keys.join(', ')}]`;
  return String(node.value);
}

export default function BTreeVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?mode=search&values=10,20,5,6
  // &target=17&autorun=1. Params that fail to parse are ignored
  // (the defaults are used). A lecture "Try it live" input still
  // takes precedence: the search/delete tryIt strings route to
  // their tab (the StringMatchingVisualizer exact-match pattern).
  const shareParams = parseShareParams();
  const initialMode = (() => {
    if (shareParams.mode && MODE_LABELS[shareParams.mode]) {
      return shareParams.mode;
    }
    if (initialInput === SEARCH_TRYIT) return 'search';
    if (initialInput === DELETE_TRYIT) return 'delete';
    return 'insert';
  })();
  const [mode, setMode] = useState(initialMode);
  const initialSplit =
    initialMode !== 'insert' && initialInput
      ? splitTryIt(initialInput)
      : null;
  const [input, setInput] = useState(
    initialSplit
      ? initialSplit.values
      : initialInput ?? (shareParams.values || DEFAULT_KEYS),
  );
  const [targetInput, setTargetInput] = useState(
    initialSplit && initialMode === 'search'
      ? initialSplit.last
      : shareParams.target || DEFAULT_TARGET,
  );
  const [valueInput, setValueInput] = useState(
    initialSplit && initialMode === 'delete'
      ? initialSplit.last
      : shareParams.value || DEFAULT_VALUE,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the tab's operation once on load. The ref
  // guards against a second run (StrictMode double-invokes effects
  // in development). runOperation is a hoisted function
  // declaration, so it is defined by the time this effect runs.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoRan.current && shareParams.autorun === '1') {
      autoRan.current = true;
      runOperation(initialMode);
    }
    // Mount-only: the share params never change during the
    // component's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function switchMode(next) {
    if (next === mode) return;
    setMode(next);
    setSteps([]);
    setError('');
    playback.reset();
  }

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];
  // The search found step (line 3) renders green; every other
  // highlighted node is amber (the .bst-node.highlighted class).
  const isFoundStep = mode === 'search' && step && step.line === 3;

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  async function runOperation(op) {
    const values = parseValues(input);
    if (values.length === 0) {
      setError('Enter at least one key to build the tree.');
      return;
    }
    let body = { values };
    if (op === 'search') {
      const target = Number(targetInput.trim());
      if (!Number.isFinite(target)) {
        setError('Enter a numeric target to search for.');
        return;
      }
      body = { values, target };
    } else if (op === 'delete') {
      const value = Number(valueInput.trim());
      if (!Number.isFinite(value)) {
        setError('Enter a numeric key to delete.');
        return;
      }
      body = { values, value };
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/btree/${op}`, body);
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this operation.');
      }
      setSteps(list);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const codeLines = PSEUDOCODE[mode];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  const shareParamsForMode =
    mode === 'search'
      ? {
          module: 'btree',
          mode,
          values: input,
          target: targetInput,
          input: `${input},${targetInput}`,
        }
      : mode === 'delete'
        ? {
            module: 'btree',
            mode,
            values: input,
            value: valueInput,
            input: `${input},${valueInput}`,
          }
        : { module: 'btree', mode, values: input, input };

  return (
    <section className="visualizer">
      <h2>B-Tree <FavoriteButton moduleKey='btree' /></h2>

      {/* Mode selector — same tab pattern as HashTableVisualizer */}
      <div className="dp-tabs" role="tablist" aria-label="B-tree mode">
        {Object.keys(MODE_LABELS).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            className={mode === key ? 'dp-tab active' : 'dp-tab'}
            onClick={() => switchMode(key)}
          >
            {MODE_LABELS[key]}
          </button>
        ))}
      </div>

      <p className="note">
        Minimum degree t = 2 — at most 3 keys per node, at least 1
        (except the root). A full node splits around its median.
        {mode === 'search' &&
          ' Search walks down one node per step; the node holding the key turns green.'}
        {mode === 'delete' &&
          ' Delete removes a leaf key directly, replaces an internal key with its predecessor, and borrows or merges when a child would run short.'}
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Keys (comma-separated, max {MAX_VALUES}):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 10,20,5,6,12,30,7,17"
          />
        </label>
        {mode === 'search' && (
          <label>
            Target:
            <input
              type="text"
              className="target-input"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              placeholder="17"
            />
          </label>
        )}
        {mode === 'delete' && (
          <label>
            Key to delete:
            <input
              type="text"
              className="target-input"
              value={valueInput}
              onChange={(e) => setValueInput(e.target.value)}
              placeholder="6"
            />
          </label>
        )}
        <button
          type="button"
          className="primary"
          onClick={() => runOperation(mode)}
          disabled={loading}
        >
          {loading ? 'Loading…' : MODE_LABELS[mode]}
        </button>
        <ShareButton getParams={() => shareParamsForMode} />
        <TraceExportButton
          moduleKey='btree'
          algorithm='B-Tree'
          getParams={() => shareParamsForMode}
          steps={steps}
        />
      </div>

      {/* Saved inputs (Phase 19): insert saves just the values;
          search/delete save values,target (or values,value) — the
          tryIt format splitTryIt reads, split on the last comma. */}
      <SavedInputsBar
        moduleKey="btree"
        currentInput={
          mode === 'search'
            ? `${input},${targetInput}`
            : mode === 'delete'
              ? `${input},${valueInput}`
              : input
        }
        onLoad={(text) => {
          if (mode === 'insert') {
            setInput(text);
            return;
          }
          const split = splitTryIt(text);
          if (!split) {
            setInput(text);
            return;
          }
          setInput(split.values);
          if (mode === 'search') setTargetInput(split.last);
          else setValueInput(split.last);
        }}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard
        entry={getComplexity(
          'btree',
          mode === 'insert' ? 'btree' : mode,
        )}
      />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter keys, then click {MODE_LABELS[mode]}.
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
                <p className="empty-note">Tree is empty.</p>
              ) : (
                <svg
                  className="bst-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="B-tree"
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
                        className="bst-edge"
                      />
                    );
                  })}
                  {nodes.map((node) => {
                    const isHighlighted = highlighted.includes(node.id);
                    const label = nodeLabel(node);
                    // Width follows the label so "[10, 20]" fits;
                    // the box is centred on the node's (x, y).
                    const width = Math.max(56, label.length * 9 + 18);
                    // Found step (search, line 3): green fill via
                    // inline style (the Phase 17 Bloom precedent —
                    // App.css has no green bst-node class). Inline
                    // style wins over the amber .highlighted fill.
                    const isFound = isFoundStep && isHighlighted;
                    return (
                      <g key={node.id}>
                        <rect
                          x={node.x - width / 2}
                          y={node.y - NODE_HEIGHT / 2}
                          width={width}
                          height={NODE_HEIGHT}
                          rx={6}
                          className={
                            isHighlighted ? 'bst-node highlighted' : 'bst-node'
                          }
                          style={
                            isFound
                              ? {
                                  fill: 'rgba(34, 197, 94, 0.25)',
                                  stroke: '#22c55e',
                                }
                              : undefined
                          }
                        />
                        <text
                          x={node.x}
                          y={node.y}
                          className="bst-node-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                          style={
                            isFound ? { fill: '#14532d' } : undefined
                          }
                        >
                          {label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>
            <PseudocodePanel
              title={`Pseudocode — B-Tree ${MODE_LABELS[mode]}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='btree' subKey={mode} currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
