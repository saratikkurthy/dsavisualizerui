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
  validateStoerWagner,
} from '../lib/validateInput.js';

// Stoer-Wagner global minimum cut visualizer (Phase 31) —
// POST /api/graph/stoerwagner. No source or sink: the
// algorithm finds the smallest cut of the whole undirected
// graph. Each phase grows a set A from the start vertex 0,
// always adding the vertex most tightly joined to A; the
// last vertex added defines the phase's cut; then the last
// two vertices are merged (edge weights summed) and the
// next phase starts. The smallest cut over all phases wins.
//
// Step contract (design Track B, sim-verified): build
// (line 2, `data` = [number of vertices]) + one Step per
// vertex added to A (line 3, `highlight` = [added vertex
// id], `data` = [weight of the added vertex to A],
// `sorted` = A so far) + one Step per phase cut (line 4,
// `data` = [phase cut weight], `sorted` = A at phase end,
// `highlight` = [last vertex]) + final (line 0, `data` =
// [minCut], `sorted` = best partition's smaller side).
// Merged vertices render as one node whose `label` is the
// comma-joined member ids (e.g. "2,3") and whose `value` is
// the smallest member id; merged edge weights are summed.
// `edges` carry weight.
//
// The phase's start vertex is NOT a step (the sim seeds
// A = {0} and only the while-loop additions are steps), so
// the demo trace is 11 steps: 1 build + (3 adds + 1 cut) +
// (2 adds + 1 cut) + (1 add + 1 cut) + 1 final. If the
// backend emits a start-vertex step per phase instead, the
// trace is 14 steps and this visualizer still renders it
// (phases are counted from the line-4 cut steps).
//
// Node rendering: the circle shows the node `value`
// (smallest member id); a merged node's `label` ("2,3")
// is shown under the circle. For unmerged nodes the label
// is null, so only the value shows — the "render value,
// never label" rule for ordinary graph nodes holds here
// too; the label is only ever the merged membership the
// design pins. All numbers on screen come from `data` /
// `highlight` / `sorted` / `nodes` / `edges`.

const PSEUDOCODE = [
  'Stoer-Wagner: A = {start}; best cut = \u221e',
  'repeat while more than one vertex remains',
  'add to A the vertex with the largest weight to A',
  'the last vertex defines a cut; merge the last two',
  '// the smallest cut over all phases is the answer',
];

const DEFAULT_EDGES = '0-1:3,0-2:2,1-2:4,1-3:2,2-3:3';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function StoerWagnerVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=stoerwagner&edges=...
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
  const isCut = step && step.line === 4;
  // An add step grows A past the seed: the phase-seed step
  // (line 3, sorted = [0], weight 0) is not an addition —
  // showing "added 0 (weight 0 to A)" would read as a bug.
  const isAdd = step && step.line === 3 && sorted.length > 1;

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // Original vertices, from the build step's nodes (the
  // partition on the final step is over these).
  const originalIds =
    hasSteps && Array.isArray(steps[0].nodes)
      ? steps[0].nodes.map((n) => n.id).sort((a, b) => a - b)
      : [];

  // Phase number: 1 + the cut steps seen BEFORE this step.
  // (The cut step itself belongs to the phase it ends, so it
  // does not count yet.) The cut history and best cut so far
  // include this step's cut.
  const { phase, cuts, bestCut } = (() => {
    let cutStepsBefore = 0;
    const seen = [];
    for (let i = 0; i <= playback.stepIndex && i < steps.length; i++) {
      const s = steps[i];
      if (s && s.line === 4 && Array.isArray(s.data) && s.data.length > 0) {
        if (i < playback.stepIndex) cutStepsBefore += 1;
        seen.push(s.data[0]);
      }
    }
    return {
      phase: cutStepsBefore + 1,
      cuts: seen,
      bestCut: seen.length > 0 ? Math.min(...seen) : null,
    };
  })();

  // A as of this step: `sorted` on add/cut steps; the phase
  // seed {0} on the build step (sorted is empty there).
  const aNow = sorted.length > 0 ? sorted : [0];
  // The final partition: sorted is the smaller side; the
  // rest is every original vertex not in it.
  const partitionRest = isFinal
    ? originalIds.filter((id) => !sorted.includes(id))
    : [];

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateStoerWagner(graphEdges);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/stoerwagner', {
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
    if (sorted.includes(id)) return 'graph-node visited';
    return 'graph-node';
  }

  return (
    <section className="visualizer">
      <h2>Stoer-Wagner Min Cut <FavoriteButton moduleKey='stoerwagner' /></h2>
      <p className="note">
        Stoer-Wagner finds the minimum cut of an undirected
        graph with no source or sink: each phase grows a set A
        from vertex 0, always adding the vertex most tightly
        joined to A, and the last vertex added defines that
        phase&apos;s cut. The last two vertices are then merged
        and the next phase starts. The demo cuts are 5, 8, 5 —
        the minimum is 5, cutting {3} from {0, 1, 2}.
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
          {loading ? 'Loading…' : 'Run Stoer-Wagner'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'stoerwagner',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='stoerwagner'
          algorithm="Stoer-Wagner Min Cut"
          getParams={() => ({
            module: 'stoerwagner',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="stoerwagner"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'stoerwagner')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Run Stoer-Wagner.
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
                <p className="empty-note">No graph yet — click Run Stoer-Wagner.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Undirected graph with merged vertices"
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
                          className="graph-edge"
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
                      {node.label != null && (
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
              {/* Phase state: A, the added vertex, the cuts. */}
              {!isFinal && (
                <p className="kmp-phase">
                  Phase {phase}: A = {'{'}
                  {aNow.join(', ')}
                  {'}'}
                  {isAdd && step.data && step.data.length > 0 && (
                    <>
                      {' '}· added {highlighted[0]} (weight {step.data[0]} to A)
                    </>
                  )}
                  {isCut && step.data && step.data.length > 0 && (
                    <>
                      {' '}· phase cut = {step.data[0]}
                    </>
                  )}
                </p>
              )}
              {cuts.length > 0 && (
                <p className="kmp-phase">
                  Phase cuts: {cuts.join(', ')}
                  {bestCut !== null ? ` · best so far: ${bestCut}` : ''}
                </p>
              )}
              {isFinal && step.data && step.data.length > 0 && (
                <p className="kmp-phase">
                  Minimum cut = {step.data[0]}: {'{'}
                  {sorted.join(', ')}
                  {'}'} | {'{'}
                  {partitionRest.join(', ')}
                  {'}'}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Stoer-Wagner"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='stoerwagner' subKey='stoerwagner' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
