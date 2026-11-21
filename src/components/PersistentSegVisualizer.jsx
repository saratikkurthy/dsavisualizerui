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

// Persistent Segment Tree visualizer (Phase 25 — Advanced
// Trees) — every update creates a new version of the tree by
// copying only the nodes on the path to the changed leaf; all
// other nodes are shared with the old version, so old versions
// stay queryable and unchanged.
//
// Step contract (design §A3 + §B NodeDto pin): 1 build step
// (line 1) + 2 update steps (line 2) + 3 query steps (line 3,
// one per version) + final (line 0) = 7 steps. Build step:
// `data` = [node count], `sorted` = the v0 node ids. Update
// step: `data` = [total nodes so far], `highlight` = [updated
// array index], `sorted` = the new version's node ids. Query
// step: `data` = [sum for that version], `sorted` = that
// version's node ids. Final step: `data` = [total nodes].
// `step.nodes` is one NodeDto per segment-tree node created so
// far, in creation order (`value` = the segment sum, `label` =
// the segment range "[l,r]"); `step.edges` = all parent->child
// edges created so far. The current version's tree is the
// `sorted` node ids.
//
// The version buttons jump the playback to the step that
// created each version; the versions table (node counts and
// query sums) is computed from the trace's steps, never from
// message text. Every other number on screen comes from
// `data` / `sorted` / `nodes` / `edges` too.
//
// A lecture "Try it live" input is the array text; the demo
// defaults need nothing else.

const PSEUDOCODE = [
  '# persistent segment tree: every update keeps the old version',
  'build: 2n−1 nodes; each node stores its interval sum',
  'update: copy only the nodes on the path to the changed leaf',
  'query(version, l, r): walk that version\'s root — old versions never change',
];

const DEFAULT_ARRAY = '3,1,4,1,5';
const DEFAULT_UPDATES = '2,9;0,7';
const DEFAULT_LEFT = '1';
const DEFAULT_RIGHT = '3';
const MAX_VALUES = 8;
const MAX_ABS_VALUE = 99;
const MAX_UPDATES = 2;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 300;
const NODE_RADIUS = 17;

// "3, 1, 4" -> [3, 1, 4]. Non-numeric entries are dropped by
// the caller (an empty result is an error, not a silent default).
function parseNumbers(text) {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => Number(s));
}

// "2,9;0,7" -> [[2,9],[0,7]]; malformed entries are dropped.
function parseUpdates(text) {
  const out = [];
  (text || '').split(';').forEach((entry) => {
    const parts = entry.trim().split(',');
    if (parts.length !== 2) return;
    const idx = Number(parts[0].trim());
    const val = Number(parts[1].trim());
    if (Number.isInteger(idx) && Number.isFinite(val)) out.push([idx, val]);
  });
  return out;
}

// "[l,r]" -> [l, r]; null when the label is not a range.
function parseRange(label) {
  const m = /^\[(\d+),(\d+)\]$/.exec(label || '');
  return m ? [Number(m[1]), Number(m[2])] : null;
}

export default function PersistentSegVisualizer({ initialInput }) {
  const shareParams = parseShareParams();
  const [arrayInput, setArrayInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_ARRAY,
  );
  const [updatesInput, setUpdatesInput] = useState(
    shareParams.values ?? DEFAULT_UPDATES,
  );
  const [leftInput, setLeftInput] = useState(
    /^-?\d+$/.test(shareParams.index || '') ? shareParams.index : DEFAULT_LEFT,
  );
  const [rightInput, setRightInput] = useState(
    /^-?\d+$/.test(shareParams.target || '') ? shareParams.target : DEFAULT_RIGHT,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The inputs the displayed trace was built with — the
  // versions table and the layout read from here, so editing
  // the inputs after a run cannot mislabel the trace.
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
  const nodes =
    step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges =
    step && Array.isArray(step.edges) ? step.edges : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // The current version's tree: the `sorted` node ids, with
  // parent->child edges from the trace restricted to them.
  const versionSet = new Set(sorted);
  const versionEdges = edges.filter(
    (e) => versionSet.has(e.from) && versionSet.has(e.to),
  );
  const hasParent = new Set(versionEdges.map((e) => e.to));
  const versionRoot = sorted.find((id) => !hasParent.has(id));
  // Depth of each version node from the root, via the edges.
  const depthOf = {};
  if (versionRoot !== undefined) {
    const children = {};
    versionEdges.forEach((e) => {
      (children[e.from] = children[e.from] || []).push(e.to);
    });
    const queue = [[versionRoot, 0]];
    while (queue.length > 0) {
      const [u, d] = queue.shift();
      if (depthOf[u] !== undefined) continue;
      depthOf[u] = d;
      (children[u] || []).forEach((c) => queue.push([c, d + 1]));
    }
  }
  const n = solved ? solved.values.length : parseNumbers(arrayInput).length;
  const maxDepth = Math.max(0, ...Object.values(depthOf));
  function nodePos(id) {
    const nd = byId[id];
    const range = nd ? parseRange(nd.label) : null;
    const mid = range ? (range[0] + range[1]) / 2 : 0;
    const x =
      n > 0 ? 50 + ((mid + 0.5) / n) * (SVG_WIDTH - 100) : SVG_WIDTH / 2;
    const y =
      46 + (maxDepth > 0 ? ((depthOf[id] ?? 0) / maxDepth) * (SVG_HEIGHT - 110) : 0);
    return { x, y };
  }

  // Versions, derived from the trace: the build step (line 1)
  // creates v0, each update step (line 2) creates the next
  // version, each query step (line 3) answers one version in
  // order. A version's node count is its creating step's
  // data[0]; its total is its root node's value; its query sum
  // is its query step's data[0].
  const versions = [];
  let queryOrdinal = 0;
  steps.forEach((s, i) => {
    if (s.line === 1 || s.line === 2) {
      // The root is the version node with no parent among this
      // version's edges — sorted is in id order, not root-first,
      // so sorted[0] is a leaf, not the root.
      const stepSorted = Array.isArray(s.sorted) ? s.sorted : [];
      const stepSet = new Set(stepSorted);
      const stepHasParent = new Set(
        (s.edges || [])
          .filter((e) => stepSet.has(e.from) && stepSet.has(e.to))
          .map((e) => e.to),
      );
      const rootId = stepSorted.find((id) => !stepHasParent.has(id));
      const rootNode = rootId !== undefined ? (s.nodes || []).find((nd) => nd.id === rootId) : null;
      versions.push({
        name: `v${versions.length}`,
        stepIndex: i,
        nodes: Array.isArray(s.data) && s.data.length > 0 ? s.data[0] : null,
        total: rootNode ? rootNode.value : null,
        query: null,
        queryStepIndex: null,
      });
    } else if (s.line === 3) {
      if (versions[queryOrdinal]) {
        versions[queryOrdinal].query =
          Array.isArray(s.data) && s.data.length > 0 ? s.data[0] : null;
        versions[queryOrdinal].queryStepIndex = i;
      }
      queryOrdinal += 1;
    }
  });
  // Only the versions created so far are summarised; the
  // version buttons still list every version (jumping to one
  // is the point of version switching).
  const createdVersions = versions.filter(
    (v) => v.stepIndex <= playback.stepIndex,
  );
  // The version the current step belongs to: build/update
  // steps create one, query steps answer one (in order), the
  // final step shows the latest.
  let currentVersion = -1;
  {
    let q = 0;
    for (let i = 0; i <= playback.stepIndex && i < steps.length; i++) {
      const s = steps[i];
      if (s.line === 1 || s.line === 2) currentVersion += 1;
      else if (s.line === 3) q += 1;
    }
    if (steps[playback.stepIndex] && steps[playback.stepIndex].line === 3) {
      currentVersion = q - 1;
    }
    if (isFinal) currentVersion = versions.length - 1;
  }
  const currentTotal =
    versionRoot !== undefined && byId[versionRoot] !== undefined
      ? byId[versionRoot].value
      : null;

  async function runSolve() {
    const values = parseNumbers(arrayInput);
    if (values.length === 0) {
      setError('Enter at least one value.');
      return;
    }
    if (values.some((v) => !Number.isFinite(v))) {
      setError('Values must be numbers.');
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
    const updates = parseUpdates(updatesInput);
    if (updatesInput.trim().length > 0 && updates.length === 0) {
      setError('Updates must look like "2,9;0,7" (index,value pairs).');
      return;
    }
    if (updates.length > MAX_UPDATES) {
      setError(`At most ${MAX_UPDATES} updates.`);
      return;
    }
    for (const [idx, val] of updates) {
      if (idx < 0 || idx >= values.length) {
        setError(`Update index ${idx} must stay inside 0..${values.length - 1}.`);
        return;
      }
      if (Math.abs(val) > MAX_ABS_VALUE) {
        setError(`Update values must be between -${MAX_ABS_VALUE} and ${MAX_ABS_VALUE}.`);
        return;
      }
    }
    const left = Number(leftInput.trim());
    const right = Number(rightInput.trim());
    if (!Number.isInteger(left) || !Number.isInteger(right)) {
      setError('The query bounds must be whole numbers.');
      return;
    }
    if (left < 0 || right < 0 || left >= values.length || right >= values.length) {
      setError(
        `The query range must stay inside 0..${values.length - 1} for ${values.length} values.`,
      );
      return;
    }
    if (left > right) {
      setError('The left bound must not be greater than the right bound.');
      return;
    }
    // values = [updateIdx, updateVal, ... , queryL, queryR]
    const bodyValues = [];
    updates.forEach(([idx, val]) => bodyValues.push(idx, val));
    bodyValues.push(left, right);
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/tree/persistentseg', {
        word: arrayInput,
        values: bodyValues,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this array.');
      }
      setSteps(list);
      setSolved({ values, updates, left, right });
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

  // The updated leaf's new value on an update step: the leaf
  // node [idx,idx] of the new version.
  const updatedValue =
    step && step.line === 2 && highlighted.length > 0
      ? (() => {
          const idx = highlighted[0];
          const leaf = nodes.find(
            (nd) => nd.label === `[${idx},${idx}]` && versionSet.has(nd.id),
          );
          return leaf ? leaf.value : null;
        })()
      : null;

  return (
    <section className="visualizer">
      <h2>Persistent Segment Tree <FavoriteButton moduleKey='persistentseg' /></h2>
      <p className="note">
        Every update copies only the nodes on the path to the
        changed leaf, so old versions stay queryable. On the
        demo [3,1,4,1,5] builds 9 nodes (v0, total 14); updating
        index 2 to 9 adds 3 nodes (v1, total 19); updating index
        0 to 7 adds 4 nodes (v2, total 23); the query [1,3] is
        6 on v0 and 11 on v1 and v2.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Array (comma-separated, max {MAX_VALUES}):
          <input
            type="text"
            value={arrayInput}
            onChange={(e) => setArrayInput(e.target.value)}
            placeholder="e.g. 3,1,4,1,5"
          />
        </label>
        <label>
          Updates (index,value;…):
          <input
            type="text"
            value={updatesInput}
            onChange={(e) => setUpdatesInput(e.target.value)}
            placeholder="e.g. 2,9;0,7"
          />
        </label>
        <label>
          Query left:
          <input
            type="text"
            className="target-input"
            value={leftInput}
            onChange={(e) => setLeftInput(e.target.value)}
            placeholder="1"
          />
        </label>
        <label>
          Query right:
          <input
            type="text"
            className="target-input"
            value={rightInput}
            onChange={(e) => setRightInput(e.target.value)}
            placeholder="3"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Build & Query'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'persistentseg',
            input: arrayInput,
            values: updatesInput,
            index: leftInput,
            target: rightInput,
          })}
        />
        <TraceExportButton
          moduleKey='persistentseg'
          algorithm='Persistent Segment Tree'
          getParams={() => ({
            module: 'persistentseg',
            input: arrayInput,
            values: updatesInput,
            index: leftInput,
            target: rightInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="persistentseg"
        currentInput={arrayInput}
        onLoad={setArrayInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('segmenttree', 'persistentseg')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter an array, then click Build &amp; Query.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Version switcher */}
          <div className="dp-tabs" role="tablist" aria-label="Version">
            {versions.map((v, i) => (
              <button
                key={v.name}
                type="button"
                role="tab"
                aria-selected={currentVersion === i}
                className={currentVersion === i ? 'dp-tab active' : 'dp-tab'}
                onClick={() => playback.goTo(v.stepIndex)}
              >
                {v.name}
              </button>
            ))}
          </div>

          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {sorted.length === 0 ? (
                <p className="empty-note">Version tree is empty.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Persistent segment tree for the current version"
                >
                  {versionEdges.map((e, i) => {
                    const from = nodePos(e.from);
                    const to = nodePos(e.to);
                    return (
                      <line
                        key={`e-${i}`}
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke="#cbd5e1"
                        strokeWidth={1.5}
                      />
                    );
                  })}
                  {sorted.map((id) => {
                    const p = nodePos(id);
                    const nd = byId[id];
                    if (!nd) return null;
                    return (
                      <g key={`n-${id}`}>
                        <circle
                          className="graph-node"
                          cx={p.x}
                          cy={p.y}
                          r={NODE_RADIUS}
                          fill={id === versionRoot ? '#2563eb' : '#64748b'}
                          stroke="#ffffff"
                          strokeWidth={1.5}
                        />
                        <text
                          x={p.x}
                          y={p.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          style={{ fill: '#ffffff', fontSize: 12, fontWeight: 700 }}
                        >
                          {nd.value}
                        </text>
                        <text
                          x={p.x}
                          y={p.y + NODE_RADIUS + 12}
                          textAnchor="middle"
                          dominantBaseline="central"
                          style={{ fill: 'var(--text)', fontSize: 11 }}
                        >
                          {nd.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
              {currentVersion >= 0 && (
                <p className="kmp-phase">
                  Showing version v{currentVersion}
                  {currentTotal !== null ? ` — total ${currentTotal}` : ''}
                  {sorted.length > 0 ? ` — ${sorted.length} nodes in this version.` : '.'}
                </p>
              )}
              {step.line === 1 && data.length >= 1 && (
                <p className="kmp-phase">
                  Version v0 built: {data[0]} nodes
                  {currentTotal !== null ? `, total ${currentTotal}.` : '.'}
                </p>
              )}
              {step.line === 2 && highlighted.length > 0 && data.length >= 1 && (
                <p className="kmp-phase">
                  Update: position {highlighted[0]}
                  {updatedValue !== null ? ` → ${updatedValue}` : ''} — {data[0]} nodes total so far.
                </p>
              )}
              {step.line === 3 && data.length >= 1 && solved && (
                <p className="kmp-phase">
                  Query [{solved.left},{solved.right}] on v{currentVersion}: {data[0]}.
                </p>
              )}
              {isFinal && data.length >= 1 && (
                <p className="kmp-phase">
                  {data[0]} nodes total across {versions.length} versions
                  {versions.every((v) => v.query !== null)
                    ? `. Query [${solved ? solved.left : ''},${solved ? solved.right : ''}]: ${versions.map((v) => `${v.name} = ${v.query}`).join(', ')}.`
                    : '.'}
                </p>
              )}
              {createdVersions.length > 0 && (
                <p className="kmp-phase">
                  Versions: {createdVersions.map((v) => `${v.name} (${v.nodes !== null ? `${v.nodes} nodes` : '?'}, total ${v.total !== null ? v.total : '?'}${v.query !== null && v.queryStepIndex !== null && v.queryStepIndex <= playback.stepIndex ? `, query = ${v.query}` : ''})`).join('; ')}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Persistent Segment Tree"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='persistentseg' subKey='persistentseg' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
