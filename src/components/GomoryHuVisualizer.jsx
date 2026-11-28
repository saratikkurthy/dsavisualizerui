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
import SavedInputsBar from './SavedInputsBar.jsx';
import CopyTraceButton from './CopyTraceButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';
import {
  parseGraphEdges,
  validateGomoryHu,
} from '../lib/validateInput.js';

// Gomory-Hu tree visualizer (Phase 32) — POST
// /api/graph/gomoryhu. One tree that encodes the minimum
// cut between EVERY pair of vertices: the min cut of u and
// v is the smallest edge weight on their path in the tree.
// The algorithm starts with one component holding all
// vertices and repeatedly splits a component along a
// minimum s–t cut, adding a tree edge of that weight
// between the halves, until every component is a single
// vertex. n−1 cuts build the whole tree.
//
// Step contract (design Track A, sim-verified — the
// Stoer-Wagner snapshot pattern): build (line 2, one node
// labelled "0,1,2,3", no edges, `data` = [0]) + one Step
// per cut (line 3, `data` = [cut value], `highlight` = [the
// two new component ids], `sorted` = S-side original
// members) + final (line 0, `data` = [minimum tree edge
// weight], `highlight` = its endpoints, `edges` = the full
// tree). Nodes are the current components: `id` and
// `value` = smallest member, `label` = comma-joined
// members. Edges are the tree edges built so far. The demo
// (the Stoer-Wagner graph) makes 3 cuts — 5, 8, 5 — for the
// tree (0,1,5), (1,2,8), (2,3,5).
//
// Node rendering follows Stoer-Wagner: the circle shows
// the node `value` (smallest member); the `label` is shown
// under the circle when it adds information (a multi-member
// component). All numbers on screen come from `data` /
// `highlight` / `sorted` / `nodes` / `edges`.

const PSEUDOCODE = [
  'components = { all vertices }',
  'start: one component, empty tree',
  'split a component along its min s–t cut; add a tree edge',
  'repeat until every component is a single vertex',
  '// min cut(u, v) = smallest edge on the tree path',
];

const DEFAULT_EDGES = '0-1:3,0-2:2,1-2:4,1-3:2,2-3:3';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function GomoryHuVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=gomoryhu&edges=...
  // &autorun=1. A lecture "Try it live" input takes
  // precedence over a share link's edges. Params that fail to
  // parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialEdges =
    parseGraphEdges(initialInput || '').length > 0
      ? initialInput
      : parseGraphEdges(shareParams.edges || shareParams.input || '')
          .length > 0
        ? shareParams.edges || shareParams.input
        : DEFAULT_EDGES;
  const [input, setInput] = useState(initialEdges);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the graph once on load. The ref guards
  // against a second run (StrictMode double-invokes effects in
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
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const sorted = step && Array.isArray(step.sorted) ? step.sorted : [];
  const isFinal = step && step.line === 0;
  const isCut = step && step.line === 3;

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // Original vertices, from the build step's single node
  // (its label is the comma-joined member list); the
  // partition on a cut step is over these.
  const originalIds = (() => {
    if (!hasSteps || !Array.isArray(steps[0].nodes)) return [];
    const first = steps[0].nodes;
    if (first.length === 1 && typeof first[0].label === 'string') {
      return first[0].label
        .split(',')
        .map((x) => Number(x.trim()))
        .filter((x) => Number.isInteger(x))
        .sort((a, b) => a - b);
    }
    return first.map((n) => n.id).sort((a, b) => a - b);
  })();

  // Cut history: data[0] of every cut step up to this one.
  const cuts = [];
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i++) {
    const s = steps[i];
    if (s && s.line === 3 && Array.isArray(s.data) && s.data.length > 0) {
      cuts.push(s.data[0]);
    }
  }
  // The two halves of this step's split: the highlighted
  // components, as member lists read from their labels
  // (a singleton's label is its own id).
  const splitSides = isCut
    ? highlighted.map((id) => {
        const node = byId[id];
        if (!node) return String(id);
        return node.label != null ? node.label : String(node.value ?? id);
      })
    : [];

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateGomoryHu(graphEdges);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/gomoryhu', {
        graphEdges,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this graph.');
      }
      setSteps(list);
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
      setSteps([]);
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
    if (highlighted.includes(id)) return 'graph-node highlighted';
    return 'graph-node';
  }

  // On the final step the minimum tree edge (its endpoints
  // are `highlight`) draws amber.
  function edgeClass(edge) {
    if (
      isFinal &&
      highlighted.length >= 2 &&
      ((edge.from === highlighted[0] && edge.to === highlighted[1]) ||
        (edge.from === highlighted[1] && edge.to === highlighted[0]))
    ) {
      return 'graph-edge augment';
    }
    return 'graph-edge';
  }

  return (
    <section className="visualizer">
      <h2>Gomory-Hu Tree <FavoriteButton moduleKey='gomoryhu' /></h2>
      <p className="note">
        A Gomory-Hu tree packs the minimum cut between every
        pair of vertices into one tree: the min cut of u and v
        is the smallest edge on their path in the tree. It is
        built by splitting — start with all vertices in one
        component, cut it along a minimum s–t cut, and add a
        tree edge of that weight between the halves, until
        every component is a single vertex. The demo makes
        cuts of 5, 8 and 5.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1:3, 0-2:2 — undirected, weight after a colon):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1:3,0-2:2,1-2:4,1-3:2,2-3:3"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Gomory-Hu'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'gomoryhu',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='gomoryhu'
          algorithm="Gomory-Hu Tree"
          getParams={() => ({
            module: 'gomoryhu',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="gomoryhu"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'gomoryhu')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Run Gomory-Hu.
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
                <p className="empty-note">No graph yet — click Run Gomory-Hu.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Gomory-Hu components and tree edges"
                >
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    const midX = (from.x + to.x) / 2;
                    const midY = (from.y + to.y) / 2;
                    return (
                      <g key={`e-${i}`}>
                        <line
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className={edgeClass(edge)}
                        />
                        {edge.weight != null && (
                          <text
                            x={midX}
                            y={midY - 8}
                            className="graph-edge-label"
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            {edge.weight}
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
                        {node.value ?? node.id}
                      </text>
                      {node.label != null &&
                        node.label !== String(node.value ?? node.id) && (
                          <text
                            x={node.x}
                            y={node.y + NODE_RADIUS + 12}
                            className="graph-edge-label"
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            {node.label}
                          </text>
                        )}
                    </g>
                  ))}
                </svg>
              )}
              {/* Cut state: the value and partition come from
                  `data` + `sorted`; the tree from `edges`. */}
              {!isFinal && !isCut && (
                <p className="kmp-phase">
                  One component {'{'}
                  {originalIds.join(', ')}
                  {'}'} — no cuts yet
                </p>
              )}
              {isCut && step.data && step.data.length > 0 && (
                <p className="kmp-phase">
                  Cut {cuts.length}: value {step.data[0]} · {'{'}
                  {splitSides[0] ?? ''}
                  {'}'} | {'{'}
                  {splitSides[1] ?? ''}
                  {'}'}
                </p>
              )}
              {cuts.length > 0 && !isFinal && (
                <p className="kmp-phase">
                  Cuts so far: {cuts.join(', ')} · tree edges: {edges.length}
                </p>
              )}
              {isFinal && step.data && step.data.length > 0 && (
                <p className="kmp-phase">
                  Gomory-Hu tree: {edges
                    .map((e) => `${e.from}–${e.to} (${e.weight ?? '?'})`)
                    .join(', ')} · minimum edge {step.data[0]}
                  {highlighted.length >= 2
                    ? ` (${highlighted[0]}–${highlighted[1]})`
                    : ''}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Gomory-Hu"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='gomoryhu' subKey='gomoryhu' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
