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

// Implicit Treap visualizer (Phase 28 — "Range Queries v4").
// An implicit treap is a BST keyed by position (not value): the
// inorder sequence IS the array, and the heap order is by a
// priority pinned per value (smaller = higher), so the shape is
// deterministic. Split by size and merge give O(log n) range
// reverse via a lazy REV flag on a subtree root.
//
// Step contract (design §A, verified against the real
// ImplicitTreapService): 15 steps — 8 build (one per append) +
// split@3 + split@1 + split@5 + reverse + 2 merges + 1 final.
// Lines: build 2, split 3, reverse 4, merge 5, final 0 — the
// pseudocode's line 1 is the overview line. Nodes: id = the
// VALUE (unique), value = priority, label = the value as a
// string, or value + " (REV)" when the lazy flag is set — the
// label suffix is the ONLY place the flag appears. Edges:
// parent->child, weight null, SORTED by (from, to); nodes by
// id ascending; x/y = 0. Build steps: nodes = the tree so far,
// highlight = [new node id], data = [size]. Split steps: nodes
// = BOTH resulting trees, highlight = [the last value of the
// left tree's inorder — the split point: 3, then 1, then 5],
// data = [leftSize, rightSize]. Reverse step: nodes = A + B + C
// (all three trees, B's flag set), highlight = [B's root id,
// 4], data = [l, r]. Merge steps: nodes = the merged tree,
// highlight = [the root id of the tree just merged in] (6 for
// merge(B, C), 4 for merge(A, BC)), data = [size]. Final:
// data = [8]. All numbers on screen come from `data` /
// `highlight` / `nodes` / `edges` — never from message text.
//
// Layout: node positions are computed here from the edges (the
// Phase 25 PST precedent), never from backend x/y — and NOT
// from edge order either. The backend sorts edges by (from,
// to), which destroys left/right: after a push, node 4's left
// child is 5 but the sorted edges list 4->2 first, so a
// two-child node cannot be laid out from its edge order, and
// id comparison fails for the same reason (a left child can
// hold a larger value than its parent). The displayed order
// instead comes from a FOLD over the step history (lines +
// data + the solved inputs), mirroring the backend's exact
// decomposition: a build step is the first data[0] input
// values; a split slices the segment whose size is
// data[0]+data[1] (restoring the silent merge after the
// previous split first, if no segment matches); the reverse
// step reverses the segment spanning [l, r]; a merge joins
// the adjacent pair whose node set is the step's node set.
// Each tree on screen is then laid out in its segment's
// order, with depth from the edges. The REV badge comes from
// the label suffix, as before.
//
// The demo: [1..8] with priorities {1:5, 2:2, 3:8, 4:1, 5:6, 6:3,
// 7:7, 8:4} (root 4). split@3 -> [1,2,3] | [4..8]. Reverse
// [2,5] -> final [1,5,4,3,2,6,7,8].

const PSEUDOCODE = [
  'implicit treap: inorder is the array (keyed by position); heap order is by priority (smaller = higher)',
  'build: append values in order with merge — the smaller priority (pinned per value) becomes the parent',
  'split(t, k): push the lazy flag, then recurse left if size(left) >= k, else right',
  'reverse(l, r): split out [l, r] and toggle its root REV flag — the children swap when pushed',
  'merge(a, b): the smaller priority wins the root — push, recurse, update sizes',
];

const DEFAULT_ARRAY = '1,2,3,4,5,6,7,8';
const DEFAULT_SPLIT = '3';
const DEFAULT_REVERSE = '2,5';
const MAX_VALUES = 16;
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

// "2,5" -> [2, 5]; null when malformed.
function parsePair(text) {
  const parts = (text || '').split(',');
  if (parts.length !== 2) return null;
  const nums = parts.map((s) => Number(s.trim()));
  if (nums.some((v) => !Number.isInteger(v))) return null;
  return nums;
}

// A node carries the lazy REV flag iff its label ends with
// " (REV)" — the design's only flag carrier.
function isRev(nd) {
  return typeof nd.label === 'string' && nd.label.endsWith(' (REV)');
}

// The displayed sequence, folded over steps[0..upto] (see the
// header comment): a list of segments, one per tree in the
// forest, each an array of node ids in displayed order. Returns
// null when the fold cannot be run (no solved inputs) or the
// step history stops matching the backend's decomposition —
// the caller then falls back to id order.
function foldSegments(steps, solved, upto) {
  if (!solved || !Array.isArray(solved.values)) return null;
  let segments = [];
  for (let i = 0; i <= upto; i++) {
    const s = steps[i];
    if (!s) return null;
    const data = Array.isArray(s.data) ? s.data : [];
    const line = s.line;
    if (line === 2) {
      // Build: the tree so far is the first data[0] input
      // values, in input order (no flags exist during build).
      const n = data[0] || 0;
      segments = [solved.values.slice(0, n)];
    } else if (line === 3) {
      // Split: slice the segment whose size is data[0]+data[1].
      const total = (data[0] || 0) + (data[1] || 0);
      let idx = segments.findIndex((seg) => seg.length === total);
      if (idx === -1 && segments.length > 0) {
        // The backend silently re-merged the two trees after
        // the previous split (no step): restore the single
        // sequence and retry.
        segments = [segments.flat()];
        idx = segments.findIndex((seg) => seg.length === total);
      }
      if (idx === -1) return null;
      const seg = segments[idx];
      segments = [
        ...segments.slice(0, idx),
        seg.slice(0, data[0]),
        seg.slice(data[0]),
        ...segments.slice(idx + 1),
      ];
    } else if (line === 4) {
      // Reverse: the segment spanning [l, r] (1-indexed) in the
      // concatenated sequence reverses in place.
      const start = (data[0] || 1) - 1;
      const end = data[1] || 0;
      let offset = 0;
      let found = false;
      for (let j = 0; j < segments.length; j++) {
        const seg = segments[j];
        if (offset === start && offset + seg.length === end) {
          segments = segments.map((s2, k) =>
            k === j ? [...s2].reverse() : s2,
          );
          found = true;
          break;
        }
        offset += seg.length;
      }
      if (!found) return null;
    } else if (line === 5) {
      // Merge: join the adjacent pair whose node set is the
      // step's node set.
      const nodeIds = new Set((s.nodes || []).map((n) => n.id));
      let merged = false;
      for (let j = 0; j + 1 < segments.length; j++) {
        const union = new Set([...segments[j], ...segments[j + 1]]);
        if (
          union.size === nodeIds.size &&
          [...union].every((id) => nodeIds.has(id))
        ) {
          segments = [
            ...segments.slice(0, j),
            [...segments[j], ...segments[j + 1]],
            ...segments.slice(j + 2),
          ];
          merged = true;
          break;
        }
      }
      if (!merged) return null;
    }
    // line 0 (final) and anything else: no change.
  }
  return segments;
}

// Layout for ONE tree (one root) in a given displayed order:
// positions from the order (x) and the edges (depth).
// Returns { byId, children, depth, xOf, width, height, order }.
function layoutFromOrder(rootId, order, byId, children) {
  const depth = {};
  const queue = [[rootId, 0]];
  while (queue.length > 0) {
    const [u, d] = queue.shift();
    if (depth[u] !== undefined) continue;
    depth[u] = d;
    (children[u] || []).forEach((c) => queue.push([c, d + 1]));
  }
  // Keep only this tree's ids in the order (a fold segment is
  // exactly one tree's node set, but never trust it blindly).
  const inTree = new Set();
  const stack = [rootId];
  while (stack.length > 0) {
    const u = stack.pop();
    if (inTree.has(u)) continue;
    inTree.add(u);
    (children[u] || []).forEach((c) => stack.push(c));
  }
  const orderInTree = order.filter((id) => inTree.has(id));
  const xOf = {};
  orderInTree.forEach((id, i) => {
    xOf[id] = 40 + i * X_STEP;
  });
  const maxDepth = Math.max(0, ...Object.values(depth));
  return {
    byId,
    children,
    depth,
    xOf,
    order: orderInTree,
    width: Math.max(300, 80 + orderInTree.length * X_STEP),
    height: 76 + maxDepth * Y_STEP,
  };
}

export default function ImplicitTreapVisualizer({ initialInput }) {
  // Share link params: ?input=<array>&values=3,1,5&autorun=1
  // (values = splitPos, l-1, r, in the backend wire order). A
  // lecture "Try it live" input takes precedence over a share
  // link's input.
  const shareParams = parseShareParams();
  const shareValues = (() => {
    const nums = parseNumbers(shareParams.values || '');
    return nums.length === 3 ? nums : null;
  })();
  const [arrayInput, setArrayInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_ARRAY,
  );
  const [splitInput, setSplitInput] = useState(
    shareValues ? String(shareValues[0]) : DEFAULT_SPLIT,
  );
  const [reverseInput, setReverseInput] = useState(
    shareValues
      ? `${shareValues[1] + 1},${shareValues[2]}`
      : DEFAULT_REVERSE,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The inputs the displayed trace was run with — kept separate
  // from the inputs so editing an input after solving cannot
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
  const stepIndex = playback.stepIndex;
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
  // The roots of this step (one tree, or two on split steps) —
  // the left tree is the one holding the earlier positions, i.e.
  // the smaller subtree-minimum id.
  const roots = nodes
    .filter((n) => !hasParent.has(n.id))
    .map((n) => n.id)
    .sort((a, b) => subtreeMin(a) - subtreeMin(b));
  function subtreeMin(root) {
    let m = root;
    const stack = [root];
    while (stack.length > 0) {
      const u = stack.pop();
      m = Math.min(m, u);
      (children[u] || []).forEach((c) => stack.push(c));
    }
    return m;
  }
  // The displayed order of each tree, from the step-history
  // fold (see the header comment) — never from edge order or
  // id comparison. A tree whose segment the fold cannot find
  // falls back to its ids sorted.
  const segments = foldSegments(steps, solved, stepIndex);
  const layouts = roots.map((r) => {
    const seg = segments ? segments.find((s) => s.includes(r)) : undefined;
    let order = seg;
    if (!order || order.length === 0) {
      order = [];
      const stack = [r];
      while (stack.length > 0) {
        const u = stack.pop();
        order.push(u);
        (children[u] || []).forEach((c) => stack.push(c));
      }
      order.sort((a, b) => a - b);
    }
    return layoutFromOrder(r, order, byId, children);
  });

  // Which split this split step is (0, 1, 2): count the line-3
  // steps before this one. The demo positions are the split
  // position, then l-1, then r.
  const splitOrdinal = (() => {
    if (!step || step.line !== 3) return -1;
    return steps.slice(0, stepIndex).filter((s) => s.line === 3).length;
  })();
  const splitPositions = solved
    ? [solved.split, solved.l - 1, solved.r]
    : [];
  const thisSplitPos =
    splitOrdinal >= 0 ? splitPositions[splitOrdinal] : undefined;

  // Which merge this merge step is (0 = inner, 1 = outer).
  const mergeOrdinal = (() => {
    if (!step || step.line !== 5) return -1;
    return steps.slice(0, stepIndex).filter((s) => s.line === 5).length;
  })();

  // The displayed array for this step: the displayed inorder of
  // each tree on screen (one entry per tree; two on split steps).
  const displayedArrays = layouts.map((lay) => lay.order);

  async function runSolve() {
    const values = parseNumbers(arrayInput);
    if (values.length === 0) {
      setError('Enter at least one value, e.g. "1,2,3,4,5,6,7,8".');
      return;
    }
    if (values.some((v) => !Number.isInteger(v))) {
      setError('Values must be whole numbers.');
      return;
    }
    if (values.length > MAX_VALUES) {
      setError(`At most ${MAX_VALUES} values — the tree must stay drawable.`);
      return;
    }
    if (values.some((v) => Math.abs(v) > MAX_ABS_VALUE)) {
      setError(`Values must be between -${MAX_ABS_VALUE} and ${MAX_ABS_VALUE}.`);
      return;
    }
    if (new Set(values).size !== values.length) {
      setError('Values must be distinct — each value is a node id in the treap.');
      return;
    }
    const splitPos = Number(splitInput.trim());
    if (!Number.isInteger(splitPos)) {
      setError('The split position must be a whole number.');
      return;
    }
    if (splitPos < 0 || splitPos > values.length) {
      setError(`The split position must stay inside 0..${values.length} for ${values.length} values.`);
      return;
    }
    const rev = parsePair(reverseInput);
    if (!rev) {
      setError('The reverse range must look like "2,5" (l,r, 1-indexed).');
      return;
    }
    const [l, r] = rev;
    if (l < 1 || r < 1 || l > values.length || r > values.length) {
      setError(`The reverse range must stay inside 1..${values.length} for ${values.length} values.`);
      return;
    }
    if (l > r) {
      setError('The reverse range\'s left bound must not be greater than its right bound.');
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/range/implicittreap', {
        word: values.join(','),
        values: [splitPos, l - 1, r],
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this query.');
      }
      setSteps(list);
      setSolved({ values, split: splitPos, l, r });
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

  function renderTree(lay, keyPrefix) {
    return (
      <svg
        className="graph-svg"
        width={lay.width}
        height={lay.height}
        viewBox={`0 0 ${lay.width} ${lay.height}`}
        role="img"
        aria-label="Implicit treap"
        key={keyPrefix}
      >
        {edges.map((e, i) => {
          const from = lay.byId[e.from];
          const to = lay.byId[e.to];
          if (!from || !to) return null;
          if (lay.xOf[e.from] === undefined || lay.xOf[e.to] === undefined) return null;
          return (
            <line
              key={`${keyPrefix}-e-${i}`}
              x1={lay.xOf[e.from]}
              y1={36 + (lay.depth[e.from] ?? 0) * Y_STEP}
              x2={lay.xOf[e.to]}
              y2={36 + (lay.depth[e.to] ?? 0) * Y_STEP}
              stroke="#cbd5e1"
              strokeWidth={1.5}
            />
          );
        })}
        {lay.order.map((id) => {
          const nd = lay.byId[id];
          const x = lay.xOf[id];
          const y = 36 + (lay.depth[id] ?? 0) * Y_STEP;
          const isCurrent = highlighted.includes(id);
          const rev = isRev(nd);
          const isRoot = roots.includes(id);
          return (
            <g key={`${keyPrefix}-n-${id}`}>
              <circle
                className="graph-node"
                cx={x}
                cy={y}
                r={NODE_RADIUS}
                fill={isCurrent ? '#2563eb' : rev ? '#b45309' : isRoot ? '#1d4ed8' : '#64748b'}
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
                {nd.id}
              </text>
              <text
                x={x}
                y={y + NODE_RADIUS + 12}
                textAnchor="middle"
                dominantBaseline="central"
                style={{ fill: 'var(--text)', fontSize: 11 }}
              >
                p{nd.value}
              </text>
              {rev && (
                <text
                  x={x}
                  y={y + NODE_RADIUS + 26}
                  textAnchor="middle"
                  dominantBaseline="central"
                  style={{ fill: '#b45309', fontSize: 11, fontWeight: 700 }}
                >
                  REV
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  return (
    <section className="visualizer">
      <h2>Implicit Treap <FavoriteButton moduleKey='implicittreap' /></h2>
      <p className="note">
        An implicit treap is a BST keyed by position: the inorder
        sequence IS the array, and the heap order is by a priority
        pinned per value (smaller = higher). Split by size and
        merge give an O(log n) range reverse — a lazy REV flag on
        a subtree root, whose children swap when pushed. The demo
        splits [1..8] at 3, then reverses [2, 5] to
        [1, 5, 4, 3, 2, 6, 7, 8].
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Values (comma-separated, distinct, max {MAX_VALUES}):
          <input
            type="text"
            value={arrayInput}
            onChange={(e) => setArrayInput(e.target.value)}
            placeholder="e.g. 1,2,3,4,5,6,7,8"
          />
        </label>
        <label>
          Split position:
          <input
            type="text"
            className="target-input"
            value={splitInput}
            onChange={(e) => setSplitInput(e.target.value)}
            placeholder="3"
          />
        </label>
        <label>
          Reverse range (l,r, 1-indexed):
          <input
            type="text"
            className="target-input"
            value={reverseInput}
            onChange={(e) => setReverseInput(e.target.value)}
            placeholder="2,5"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Implicit Treap'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'implicittreap',
            input: arrayInput,
            values: `${splitInput},${(() => {
              const rev = parsePair(reverseInput);
              return rev ? `${rev[0] - 1},${rev[1]}` : '';
            })()}`,
          })}
        />
        <TraceExportButton
          moduleKey='implicittreap'
          algorithm='Implicit Treap'
          getParams={() => ({
            module: 'implicittreap',
            input: arrayInput,
            values: `${splitInput},${(() => {
              const rev = parsePair(reverseInput);
              return rev ? `${rev[0] - 1},${rev[1]}` : '';
            })()}`,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="implicittreap"
        currentInput={arrayInput}
        onLoad={setArrayInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('segmenttree', 'implicittreap')} />

      {!hasSteps && (
        <p className="empty-note">
          No treap yet — enter values, a split position and a reverse range, then click Run Implicit Treap.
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
                <p className="empty-note">Treap is empty.</p>
              ) : (
                <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                  {layouts.map((lay, i) => (
                    <div key={`tree-${i}`}>
                      {layouts.length > 1 && (
                        <p className="aux-title">
                          {layouts.length === 3
                            ? ['Left', 'Middle', 'Right'][i]
                            : i === 0
                              ? 'Left'
                              : 'Right'}{' '}
                          tree ({lay.order.length}{' '}
                          {lay.order.length === 1 ? 'node' : 'nodes'})
                        </p>
                      )}
                      {renderTree(lay, `t${i}`)}
                    </div>
                  ))}
                </div>
              )}
              {displayedArrays.length > 0 && (
                <p className="kmp-phase">
                  {displayedArrays.length === 1
                    ? `Array now: [${displayedArrays[0].join(', ')}]`
                    : displayedArrays.length === 3
                      ? `Left: [${displayedArrays[0].join(', ')}] | Middle: [${displayedArrays[1].join(', ')}] | Right: [${displayedArrays[2].join(', ')}]`
                      : `Left: [${displayedArrays[0].join(', ')}] | Right: [${displayedArrays[1].join(', ')}]`}
                </p>
              )}
              {step.line === 2 && data.length > 0 && highlighted.length > 0 && (
                <p className="kmp-phase">
                  Append {highlighted[0]} (priority {byId[highlighted[0]] ? byId[highlighted[0]].value : '?'})
                  {roots.length > 0 ? ` — root is ${roots[0]}` : ''}: size {data[0]}.
                </p>
              )}
              {step.line === 3 && data.length >= 2 && thisSplitPos !== undefined && (
                <p className="kmp-phase">
                  Split at {thisSplitPos}: left [{displayedArrays[0] ? displayedArrays[0].join(', ') : ''}] ({data[0]} {data[0] === 1 ? 'node' : 'nodes'}) | right [{displayedArrays[1] ? displayedArrays[1].join(', ') : ''}] ({data[1]} {data[1] === 1 ? 'node' : 'nodes'}).
                </p>
              )}
              {step.line === 4 && data.length >= 2 && (
                <p className="kmp-phase">
                  Reverse range [{data[0]}, {data[1]}]: lazy REV flag set on node {highlighted[0]} — its children swap when pushed.
                </p>
              )}
              {step.line === 5 && data.length > 0 && highlighted.length > 0 && (
                <p className="kmp-phase">
                  Merge{mergeOrdinal === 0 ? ' (inner)' : ' (outer)'}: tree rooted at {highlighted[0]} merged in — size {data[0]}.
                </p>
              )}
              {isFinal && displayedArrays.length === 1 && (
                <p className="kmp-phase">
                  Final array: [{displayedArrays[0].join(', ')}].
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Implicit Treap"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='implicittreap' subKey='implicittreap' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
