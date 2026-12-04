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
  validateMis,
} from '../lib/validateInput.js';

// Maximum independent set visualizer (Phase 34) — POST
// /api/graph/mis. An independent set is a set of vertices
// with no edge between any two of them. On a tree the
// largest one falls out of a post-order DP: for each node,
// include = 1 + the sum of the children's exclude values
// (taking the node forbids its children), exclude = the sum
// of the children's best (max of include/exclude). A second
// walk then picks a node whenever its parent was not picked
// and include >= exclude.
//
// Step contract (design Track A3, sim-verified): build
// (line 2) + one Step per node in post-order (line 3,
// `data` = [v, includeVal, excludeVal], `highlight` = [v])
// + final (line 0, `data` = the chosen set ascending).
// `nodes` / `edges` = the tree. The demo (edges
// 0-1,0-2,1-3,1-4,2-5): 8 steps, post-order
// [3,4,1,5,2,0], chosen [0,3,4,5] (size 4).
//
// The include/exclude values shown under a node are read
// from that node's own step in the trace (accumulated up
// to the current step); the node being processed is ringed
// amber, processed nodes draw blue, and the final chosen
// set draws green. All numbers on screen come from `data`
// / `highlight` / `nodes` / `edges`.

const PSEUDOCODE = [
  'max independent set on a tree: DP over include/exclude per node',
  'build: root the tree at 0, order nodes children-first (post-order)',
  'node: include = 1 + Σ exclude[children]; exclude = Σ max(include, exclude)[children]',
];

const DEFAULT_EDGES = '0-1,0-2,1-3,1-4,2-5';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function MisVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=mis
  // &edges=...&autorun=1. A lecture "Try it live" input
  // takes precedence over a share link's edges. Params that
  // fail to parse are ignored (the defaults are used).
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
  // autorun=1 runs the tree once on load. The ref guards
  // against a second run (StrictMode double-invokes effects
  // in development). runSolve is a hoisted function
  // declaration, so it is defined by the time this effect
  // runs.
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
  const data = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  const isNode = step && step.line === 3;

  // Nodes: the backend's positions when present; a circle
  // layout over the node ids seen in the edges otherwise.
  const nodes =
    step && Array.isArray(step.nodes) && step.nodes.length > 0
      ? step.nodes
      : (() => {
          const ids = [];
          edges.forEach((e) => {
            if (!ids.includes(e.from)) ids.push(e.from);
            if (!ids.includes(e.to)) ids.push(e.to);
          });
          const sortedIds = ids.sort((a, b) => a - b);
          const cx = SVG_WIDTH / 2;
          const cy = SVG_HEIGHT / 2;
          return sortedIds.map((id, i) => ({
            id,
            value: id,
            x: Math.round(
              cx +
                120 *
                  Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / sortedIds.length),
            ),
            y: Math.round(
              cy +
                120 *
                  Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / sortedIds.length),
            ),
          }));
        })();

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // Include/exclude per node, accumulated from the trace:
  // each node step (line 3) carries data = [v, inc, exc], so
  // by the current step every processed node has its values.
  const values = {};
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i++) {
    const s = steps[i];
    if (s && s.line === 3 && Array.isArray(s.data) && s.data.length >= 3) {
      values[s.data[0]] = { inc: s.data[1], exc: s.data[2] };
    }
  }

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateMis(graphEdges);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const result = await postTrace('/api/graph/mis', {
        graphEdges,
      });
      const list = Array.isArray(result.steps) ? result.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these edges.');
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
    if (isFinal) {
      return data.includes(id) ? 'graph-node visited' : 'graph-node';
    }
    if (values[id]) return 'graph-node forward';
    return 'graph-node';
  }

  return (
    <section className="visualizer">
      <h2>Max Independent Set <FavoriteButton moduleKey='mis' /></h2>
      <p className="note">
        An independent set has no edge between any two of its
        vertices. On a tree, a post-order DP scores every node
        twice — include (1 + children&apos;s exclude) and
        exclude (children&apos;s best) — then a walk picks the
        winners. The demo tree&apos;s maximum independent set is
        [0, 3, 4, 5] (size 4).
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges of a tree (e.g. 0-1, 0-2 — undirected, unweighted):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1,0-2,1-3,1-4,2-5"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Independent Set'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'mis',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='mis'
          algorithm="Max Independent Set"
          getParams={() => ({
            module: 'mis',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="mis"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'mis')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter edges, then click Run Independent Set.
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
                <p className="empty-note">No tree yet — click Run Independent Set.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Tree with include/exclude DP values"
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
                        className="graph-edge"
                      />
                    );
                  })}
                  {nodes.map((node) => {
                    const v = values[node.id];
                    const isCurrent =
                      isNode && highlighted.includes(node.id);
                    return (
                      <g key={node.id}>
                        {isCurrent && (
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={NODE_RADIUS + 5}
                            fill="none"
                            stroke="#f59e0b"
                            strokeWidth={3}
                          />
                        )}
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
                        {v && (
                          <text
                            x={node.x}
                            y={node.y + NODE_RADIUS + 12}
                            className="graph-edge-label"
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            {`i${v.inc}/e${v.exc}`}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              )}
              <p className="kmp-phase">
                {isFinal
                  ? `Maximum independent set: [${data.join(', ')}] (size ${data.length})`
                  : isNode && data.length >= 3
                    ? `Node ${data[0]}: include ${data[1]} · exclude ${data[2]}`
                    : 'Post-order DP: children before parents — include vs exclude per node'}
              </p>
              {isNode && data.length >= 3 && (
                <p className="kmp-phase">
                  {data[1] >= data[2]
                    ? `Node ${data[0]}: include wins (${data[1]} ≥ ${data[2]})`
                    : `Node ${data[0]}: exclude wins (${data[2]} > ${data[1]})`}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Max Independent Set"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='mis' subKey='mis' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
