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

// Red-Black Tree visualizer — Visualgo layout: canvas (SVG tree) +
// pseudocode side by side, status line, then the media controls at
// the bottom. Same drawing as the AVL (nodes [{id, value, x, y}],
// edges [{from, to}], highlight = node ids), but each node also
// carries `color` ("red" / "black"; null = default) and the circle
// is coloured by it. The backend inserts as in a BST (new node
// red), then fixes violations with recoloring and rotations; the
// root is always black. After an insert or a delete the keys input
// is updated to the final tree (nodes in insertion order), so
// operations can be repeated without retyping.

const PSEUDOCODE = {
  insert: [
    'insert(x)',
    '  insert x as in a BST, colour it red',
    '  while the parent is red: fix the violation',
    '    recolour, or rotate (left / right)',
    '  colour the root black',
    '  // no red node has a red child; every path has the same black height',
  ],
  search: [
    'search(target)',
    '  node = root',
    '  while node != null',
    '    if node.value == target: found',
    '    if target < node.value: go left',
    '    else: go right',
    '  return null (not found)',
  ],
  delete: [
    'delete(x)',
    '  find x; if it has two children, swap in its successor',
    '  remove the node (leaf / one child)',
    '  if a black node was removed: fix the double-black',
    '    recolour, or rotate (left / right)',
    '  colour the root black',
  ],
};

const DEFAULT_KEYS = '10,20,30,40,50';
const DEFAULT_TARGET = '30';
const MAX_VALUES = 20;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

function parseValues(text) {
  return text
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, MAX_VALUES);
}

export default function RedBlackVisualizer({ initialInput }) {
  // Share link params (Phase 11):
  // ?values=10,20,30,40,50&target=30&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  // A lecture "Try it live" input still takes precedence.
  const shareParams = parseShareParams();
  const [input, setInput] = useState(() => {
    if (initialInput) return initialInput;
    if (shareParams.values) {
      const values = parseValues(shareParams.values);
      if (values.length > 0) return values.join(',');
    }
    return DEFAULT_KEYS;
  });
  const [targetInput, setTargetInput] = useState(() => {
    if (shareParams.target && Number.isFinite(Number(shareParams.target))) {
      return shareParams.target;
    }
    return DEFAULT_TARGET;
  });
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState('insert'); // 'insert' | 'search' | 'delete'
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 inserts the tree once on load. The ref guards
  // against a second run (StrictMode double-invokes effects in
  // development). runOperation is a hoisted function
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
    const target = Number(targetInput.trim());
    if ((op === 'search' || op === 'delete') && !Number.isFinite(target)) {
      setError('Enter a numeric key to search for or delete.');
      return;
    }
    // Insert takes `values`; search takes `values` + `target`;
    // delete takes `values` + `value` (the key to delete).
    const body =
      op === 'search'
        ? { values, target }
        : op === 'delete'
          ? { values, value: target }
          : { values };
    setAction(op);
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/rbtree/${op}`, body);
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this operation.');
      }
      setSteps(list);
      playback.reset();
      // After an insert or a delete, adopt the final tree as the
      // keys input (nodes in insertion order, i.e. sorted by id)
      // so the next operation starts from the result. Search
      // leaves it unchanged.
      if (op === 'insert' || op === 'delete') {
        const last = list[list.length - 1];
        if (last && Array.isArray(last.nodes) && last.nodes.length > 0) {
          const ordered = [...last.nodes]
            .sort((a, b) => a.id - b.id)
            .map((n) => n.value);
          setInput(ordered.join(','));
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

  function nodeClass(node) {
    const isHighlighted = highlighted.includes(node.id);
    let cls = 'bst-node';
    if (isHighlighted) cls += ' highlighted';
    if (node.color === 'red') cls += ' rb-red';
    else if (node.color === 'black') cls += ' rb-black';
    return cls;
  }

  function labelClass(node) {
    // Light label on red and highlighted (amber) nodes so the value
    // stays readable; the default label colour on black nodes.
    if (highlighted.includes(node.id)) return 'bst-node-label rb-label-light';
    if (node.color === 'red') return 'bst-node-label rb-label-light';
    return 'bst-node-label';
  }

  return (
    <section className="visualizer">
      <h2>Red-Black Tree <FavoriteButton moduleKey='rbt' /></h2>
      <p className="note">
        A self-balancing BST where every node is red or black. Five
        rules keep the height O(log n): the root is black, no red
        node has a red child, and every root-to-leaf path has the
        same number of black nodes.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Keys (comma-separated, inserted in order, max {MAX_VALUES}):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 10,20,30,40,50"
          />
        </label>
        <label>
          Key (for search / delete):
          <input
            type="text"
            className="target-input"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder="30"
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
        <button
          type="button"
          onClick={() => runOperation('delete')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Delete'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'rbt',
            values: input,
            input,
            target: targetInput,
          })}
        />
        <TraceExportButton
          moduleKey='rbt'
          algorithm='Red-Black Tree'
          getParams={() => ({
            module: 'rbt',
            values: input,
            input,
            target: targetInput,
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="rbt" currentInput={input} onLoad={setInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('rbt', 'rbt')} />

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
                  aria-label="Red-black tree"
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
                  {nodes.map((node) => (
                    <g key={node.id}>
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={NODE_RADIUS}
                        className={nodeClass(node)}
                      />
                      <text
                        x={node.x}
                        y={node.y}
                        className={labelClass(node)}
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {node.value}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
            </div>
            <PseudocodePanel
              title={`Pseudocode — Red-Black ${action === 'insert' ? 'Insert' : action === 'delete' ? 'Delete' : 'Search'}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='rbt' subKey={action} currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
