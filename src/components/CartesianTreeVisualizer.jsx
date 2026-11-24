import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import BackendErrorPanel from './BackendErrorPanel.jsx';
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

// Cartesian Tree visualizer (Phase 28 — "Range Queries v4").
// The Cartesian tree of an array (min-heap version) has the
// array as its inorder traversal and the heap property on
// values: the root is the minimum, its left subtree is the
// Cartesian tree of the elements before it, its right subtree
// the tree of the elements after it. It is built in O(n) with a
// monotone stack: pop while the stack top is larger than the new
// element, attach the new element as the right child of the new
// stack top (or the new root), and make the last popped node its
// left child.
//
// Step contract (design §A, verified against the real
// CartesianTreeService): 9 steps — 8 insertions + 1 final.
// Lines: insert 2, final 0 — the pseudocode's line 1 is the
// overview line. Nodes: id = array index, value = a[i], label
// = "a[i]" (e.g. "3"). Edges: parent->child, weight null.
// Insertion steps: nodes = the tree so far (inserted nodes
// only), highlight = [the new node id], data = [stack size
// after this insertion] — the stack IS the right-spine path of
// the tree, so the visualizer shows the spine and checks its
// length against data[0]. Final step: nodes = the full tree,
// data = [1] (root index). All numbers on screen come from
// `data` / `highlight` / `nodes` / `edges` — never from
// message text.
//
// Layout: node positions are computed here from the edges (the
// Phase 25 PST precedent), never from backend x/y. Inorder is
// ascending id (id = index), so the left child is the smaller-id
// child and the right child the larger-id one.
//
// The demo: [3, 1, 4, 1, 5, 9, 2, 6] — root is index 1 (value
// 1); parents {0:1, 2:3, 3:1, 4:6, 5:4, 6:3, 7:6}.

const PSEUDOCODE = [
  'Cartesian tree: inorder is the array; every parent is smaller than its children (min-heap)',
  'insert a[i]: pop while the stack top is larger than a[i]; the last popped node becomes a[i]\u2019s left child; a[i] becomes the right child of the new stack top (or the new root); push a[i]',
];

const DEFAULT_ARRAY = '3,1,4,1,5,9,2,6';
const MIN_VALUES = 2;
const MAX_VALUES = 12;
const MAX_ABS_VALUE = 999;
const NODE_RADIUS = 17;
const X_STEP = 64;
const Y_STEP = 56;

function parseNumbers(text) {
  return (text || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
}

// Layout for the (single) tree: positions from the edges.
// Returns { byId, children, depth, xOf, width, height, order }
// where `order` is the inorder (ascending id).
function layoutTree(rootId, byId, children) {
  const depth = {};
  const queue = [[rootId, 0]];
  while (queue.length > 0) {
    const [u, d] = queue.shift();
    if (depth[u] !== undefined) continue;
    depth[u] = d;
    (children[u] || []).forEach((c) => queue.push([c, d + 1]));
  }
  const order = [];
  function visit(u) {
    // Inorder is ascending id, so the smaller-id child is the
    // left child and the larger-id child the right one — a
    // single child is left or right by its id vs the parent's,
    // never by position in the children list.
    const kids = children[u] || [];
    const left = kids.find((c) => c < u);
    const right = kids.find((c) => c > u);
    if (left !== undefined) visit(left);
    order.push(u);
    if (right !== undefined) visit(right);
  }
  visit(rootId);
  const xOf = {};
  order.forEach((id, i) => {
    xOf[id] = 40 + i * X_STEP;
  });
  const maxDepth = Math.max(0, ...Object.values(depth));
  return {
    byId,
    children,
    depth,
    xOf,
    order,
    width: Math.max(300, 80 + order.length * X_STEP),
    height: 76 + maxDepth * Y_STEP,
  };
}

export default function CartesianTreeVisualizer({ initialInput }) {
  // Share link params: ?input=<array>&autorun=1. A lecture "Try
  // it live" input takes precedence over a share link's input.
  const shareParams = parseShareParams();
  const [arrayInput, setArrayInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_ARRAY,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The array the displayed trace was run with — kept separate
  // from the input so editing the input after solving cannot
  // mislabel the trace.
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
  const isFinal = step && step.line === 0;
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const children = {};
  const hasParent = new Set();
  edges.forEach((e) => {
    (children[e.from] = children[e.from] || []).push(e.to);
    hasParent.add(e.to);
  });
  const rootId = nodes.find((n) => !hasParent.has(n.id))?.id;
  const layout =
    rootId !== undefined ? layoutTree(rootId, byId, children) : null;

  // The stack is the right-spine path: root, then the right
  // child, then its right child, ... — the monotone-stack
  // invariant the design pins (data[0] is its length).
  const rightSpine = (() => {
    if (!layout || rootId === undefined) return [];
    const spine = [];
    let u = rootId;
    while (u !== undefined) {
      spine.push(u);
      const kids = children[u] || [];
      u = kids.find((c) => c > u);
    }
    return spine;
  })();
  const spineValues = rightSpine.map((id) => byId[id]?.value);

  // The new node's left child, if any, is the last node popped
  // off the stack by this insertion.
  const newNodeLeft = (() => {
    if (highlighted.length === 0) return undefined;
    const kids = children[highlighted[0]] || [];
    return kids.find((c) => c < highlighted[0]);
  })();

  async function runSolve() {
    const values = parseNumbers(arrayInput);
    if (values.length === 0) {
      setError('Enter at least one value, e.g. "3,1,4,1,5,9,2,6".');
      return;
    }
    if (values.some((v) => !Number.isInteger(v))) {
      setError('Values must be whole numbers.');
      return;
    }
    if (values.length < MIN_VALUES || values.length > MAX_VALUES) {
      setError(`Enter ${MIN_VALUES}..${MAX_VALUES} values — the tree must stay drawable.`);
      return;
    }
    if (values.some((v) => Math.abs(v) > MAX_ABS_VALUE)) {
      setError(`Values must be between -${MAX_ABS_VALUE} and ${MAX_ABS_VALUE}.`);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/range/cartesiantree', {
        word: values.join(','),
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this query.');
      }
      setSteps(list);
      setSolved({ values });
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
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
      <h2>Cartesian Tree <FavoriteButton moduleKey='cartesiantree' /></h2>
      <p className="note">
        The Cartesian tree (min-heap version) has the array as its
        inorder traversal and the heap property on values: the
        root is the minimum, and the tree is built in O(n) with a
        monotone stack — pop while the stack top is larger, attach
        the new element as the right child of the new top, and
        make the last popped node its left child. The demo builds
        the tree for [3, 1, 4, 1, 5, 9, 2, 6] (root: index 1,
        value 1).
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Values (comma-separated, {MIN_VALUES}..{MAX_VALUES}):
          <input
            type="text"
            value={arrayInput}
            onChange={(e) => setArrayInput(e.target.value)}
            placeholder="e.g. 3,1,4,1,5,9,2,6"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Build Cartesian Tree'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'cartesiantree',
            input: arrayInput,
          })}
        />
        <TraceExportButton
          moduleKey='cartesiantree'
          algorithm='Cartesian Tree'
          getParams={() => ({
            module: 'cartesiantree',
            input: arrayInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="cartesiantree"
        currentInput={arrayInput}
        onLoad={setArrayInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('segmenttree', 'cartesiantree')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter values, then click Build Cartesian Tree.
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
              {nodes.length === 0 || !layout ? (
                <p className="empty-note">Tree is empty.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={layout.width}
                  height={layout.height}
                  viewBox={`0 0 ${layout.width} ${layout.height}`}
                  role="img"
                  aria-label="Cartesian tree"
                >
                  {edges.map((e, i) => {
                    const from = layout.byId[e.from];
                    const to = layout.byId[e.to];
                    if (!from || !to) return null;
                    const onSpine =
                      rightSpine.includes(e.from) && rightSpine.includes(e.to);
                    return (
                      <line
                        key={`e-${i}`}
                        x1={layout.xOf[e.from]}
                        y1={36 + (layout.depth[e.from] ?? 0) * Y_STEP}
                        x2={layout.xOf[e.to]}
                        y2={36 + (layout.depth[e.to] ?? 0) * Y_STEP}
                        stroke={onSpine ? '#2563eb' : '#cbd5e1'}
                        strokeWidth={onSpine ? 2.5 : 1.5}
                      />
                    );
                  })}
                  {layout.order.map((id) => {
                    const nd = layout.byId[id];
                    const x = layout.xOf[id];
                    const y = 36 + (layout.depth[id] ?? 0) * Y_STEP;
                    const isCurrent = highlighted.includes(id);
                    const isRoot = id === rootId;
                    const onSpine = rightSpine.includes(id);
                    return (
                      <g key={`n-${id}`}>
                        <circle
                          className="graph-node"
                          cx={x}
                          cy={y}
                          r={NODE_RADIUS}
                          fill={isCurrent ? '#2563eb' : isRoot ? '#1d4ed8' : onSpine ? '#3b82f6' : '#64748b'}
                          stroke="#ffffff"
                          strokeWidth={isCurrent ? 3 : 1.5}
                        />
                        <text
                          x={x}
                          y={y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          style={{ fill: '#ffffff', fontSize: 12, fontWeight: 700 }}
                        >
                          {nd.value}
                        </text>
                        <text
                          x={x}
                          y={y + NODE_RADIUS + 12}
                          textAnchor="middle"
                          dominantBaseline="central"
                          style={{ fill: 'var(--text)', fontSize: 11 }}
                        >
                          a[{nd.id}]
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
              {solved && (
                <p className="kmp-phase">
                  Array: [{solved.values.join(', ')}] — inserted so far: {nodes.length} of {solved.values.length}.
                </p>
              )}
              {rightSpine.length > 0 && (
                <p className="kmp-phase">
                  Stack (right spine): [{spineValues.join(', ')}]
                  {data.length > 0 && step.line === 2 ? ` — size ${data[0]}` : ''}.
                </p>
              )}
              {step.line === 2 && highlighted.length > 0 && byId[highlighted[0]] && (
                <p className="kmp-phase">
                  Insert a[{highlighted[0]}] = {byId[highlighted[0]].value}
                  {newNodeLeft !== undefined
                    ? ` — takes a[${newNodeLeft}] = ${byId[newNodeLeft].value} as its left child (popped from the stack)`
                    : ' — no pop (the stack top is smaller)'}
                  ; stack size is now {data[0]}.
                </p>
              )}
              {isFinal && data.length > 0 && byId[data[0]] && (
                <p className="kmp-phase">
                  Cartesian tree done: root is index {data[0]} (value {byId[data[0]].value}); inorder is the array.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Cartesian Tree"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='cartesiantree' subKey='cartesiantree' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
