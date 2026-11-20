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

// AVL Tree visualizer — Visualgo layout: canvas (SVG tree) +
// pseudocode side by side, status line, then the media controls at
// the bottom. Same drawing as the BST (nodes [{id, value, x, y}],
// edges [{from, to}], highlight = node ids), but the backend
// rebalances the tree on insert (LL, RR, LR, RL rotations) and the
// steps include one Step per rotation. After an insert the keys
// input is updated to the final tree (nodes in insertion order), so
// inserts can be repeated without retyping.

const PSEUDOCODE = {
  insert: [
    'insert(x)',
    '  insert x as in a BST',
    '  update heights on the way back',
    '  if |balance| > 1: rotate',
    '    LL: right rotation',
    '    RR: left rotation',
    '    LR / RL: double rotation',
    '  // tree is balanced again',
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
  // Delete: the backend emits line 2 for compare steps (walking
  // down to the node) and line 3 for the removal + rotation steps.
  delete: [
    'delete(x)',
    '  compare x with the node — go left / right',
    '  remove the node, update heights, rotate if needed',
    '  // tree is balanced again',
  ],
};

const DEFAULT_KEYS = '10,20,30';
const DEFAULT_VALUE = '15';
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

export default function AvlVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?values=10,20,30&target=15&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? (shareParams.values || DEFAULT_KEYS),
  );
  const [valueInput, setValueInput] = useState(
    /^-?\d+(\.\d+)?$/.test(shareParams.target || '')
      ? shareParams.target
      : DEFAULT_VALUE,
  );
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
    const value = Number(valueInput.trim());
    if (!Number.isFinite(value)) {
      setError('Enter a numeric value / target.');
      return;
    }
    // Insert and delete take `value`; search takes `target`.
    const body =
      op === 'search' ? { values, target: value } : { values, value };
    setAction(op);
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/avl/${op}`, body);
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this operation.');
      }
      setSteps(list);
      playback.reset();
      // After an insert, adopt the final tree as the keys input
      // (nodes in insertion order, i.e. sorted by id) so the next
      // insert starts from the result. Search and delete leave it
      // unchanged: after a delete the remaining nodes' insertion
      // order would not reproduce the post-delete shape (successor
      // replacement + rotations restructure the tree), so adopting
      // it would silently show a different tree.
      if (op === 'insert') {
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

  return (
    <section className="visualizer">
      <h2>AVL Tree <FavoriteButton moduleKey='avl' /></h2>
      <p className="note">
        A self-balancing BST — after every insert the tree rebalances
        itself with rotations, so the height stays O(log n).
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Keys (comma-separated, inserted in order, max {MAX_VALUES}):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 10,20,30"
          />
        </label>
        <label>
          Value / target:
          <input
            type="text"
            className="target-input"
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
            placeholder="15"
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
            module: 'avl',
            values: input,
            input,
            target: valueInput,
          })}
        />
        <TraceExportButton
          moduleKey='avl'
          algorithm='AVL Tree'
          getParams={() => ({
            module: 'avl',
            values: input,
            input,
            target: valueInput,
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="avl" currentInput={input} onLoad={setInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('avl', 'avl')} />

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
                  aria-label="AVL tree"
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
                    return (
                      <g key={node.id}>
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={NODE_RADIUS}
                          className={
                            isHighlighted ? 'bst-node highlighted' : 'bst-node'
                          }
                        />
                        <text
                          x={node.x}
                          y={node.y}
                          className="bst-node-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {node.value}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>
            <PseudocodePanel
              title={`Pseudocode — AVL ${action === 'insert' ? 'Insert' : action === 'delete' ? 'Delete' : 'Search'}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='avl' subKey={action} currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
