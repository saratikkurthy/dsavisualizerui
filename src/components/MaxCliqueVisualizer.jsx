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
  validateMaxClique,
} from '../lib/validateInput.js';

// Maximum clique visualizer (Phase 33) — POST
// /api/graph/maxclique. A clique is a set of vertices all
// pairwise adjacent; Bron-Kerbosch searches for the largest
// one by keeping three sets: R (the clique being built), P
// (candidates that could still extend R) and X (vertices
// already excluded from this branch). When P and X are both
// empty, R is a maximal clique.
//
// Step contract (design Track A, sim-verified): build
// (line 2, `data` = [] (R), `aux` = [0..5] (P), `highlight`
// = [] (X)) + one Step per recursive call (line 3, `data` =
// R, `aux` = P, `highlight` = X) + final (line 0, `data` =
// the maximum clique). `nodes` / `edges` = the full graph.
// The demo is K4 on {0,1,2,3} plus pendants (3,4),(4,5):
// 22 steps, maximum clique [0,1,2,3].
//
// R nodes draw green (shaded), P candidates blue, X nodes
// dimmed grey; on the final step the maximum clique draws
// green. The best clique so far is derived from the trace:
// a call with P and X both empty reports a maximal clique
// (its R), and the best is the largest such R seen so far.
// All numbers on screen come from `data` / `aux` /
// `highlight` / `nodes` / `edges`.

const PSEUDOCODE = [
  'Bron-Kerbosch: extend R from P, never revisit X',
  'build: R = {}, P = all vertices, X = {}',
  'call: R grows by one vertex from P; P and X shrink to its neighbours',
];

const DEFAULT_EDGES = '0-1,0-2,0-3,1-2,1-3,2-3,3-4,4-5';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function MaxCliqueVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=maxclique&edges=...
  // &autorun=1. A lecture "Try it live" input takes
  // precedence over a share link's edges. Params that fail
  // to parse are ignored (the defaults are used).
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
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const rSet = step && Array.isArray(step.data) ? step.data : [];
  const pSet = step && Array.isArray(step.aux) ? step.aux : [];
  const xSet =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;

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

  // Best maximal clique reported so far: a call step with P
  // and X both empty reports R as a maximal clique; the best
  // is the largest such R up to the current step.
  const bestSoFar = (() => {
    let best = [];
    for (let i = 0; i <= playback.stepIndex && i < steps.length; i++) {
      const s = steps[i];
      if (
        s &&
        s.line === 3 &&
        Array.isArray(s.data) &&
        Array.isArray(s.aux) &&
        s.aux.length === 0 &&
        Array.isArray(s.highlight) &&
        s.highlight.length === 0 &&
        s.data.length > best.length
      ) {
        best = s.data;
      }
    }
    return best;
  })();

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateMaxClique(graphEdges);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/maxclique', {
        graphEdges,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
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
    if (rSet.includes(id)) return 'graph-node visited';
    if (xSet.includes(id)) return 'graph-node contracted';
    if (pSet.includes(id)) return 'graph-node forward';
    return 'graph-node';
  }

  // Edges inside R (the clique being built) draw green, so
  // the clique reads as a solid block.
  function edgeClass(edge) {
    if (rSet.includes(edge.from) && rSet.includes(edge.to)) {
      return 'graph-edge mst';
    }
    return 'graph-edge';
  }

  const fmt = (arr) => `[${arr.join(', ')}]`;

  return (
    <section className="visualizer">
      <h2>Maximum Clique <FavoriteButton moduleKey='maxclique' /></h2>
      <p className="note">
        A clique is a set of vertices all connected to each other.
        Bron-Kerbosch keeps R (the clique being built, green), P
        (candidates that could still join, blue) and X (vertices
        already excluded on this branch, grey). When P and X are
        both empty, R is a maximal clique. The demo is K4 with two
        pendants: 22 steps, maximum clique [0, 1, 2, 3].
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1, 0-2 — undirected, unweighted):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1,0-2,0-3,1-2,1-3,2-3,3-4,4-5"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Bron-Kerbosch'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'maxclique',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='maxclique'
          algorithm="Maximum Clique"
          getParams={() => ({
            module: 'maxclique',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="maxclique"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'maxclique')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Run Bron-Kerbosch.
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
                <p className="empty-note">No graph yet — click Run Bron-Kerbosch.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Graph with R, P and X sets"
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
                        className={edgeClass(edge)}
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
                        className="graph-node-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {node.value ?? node.id}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
              {isFinal ? (
                <p className="kmp-phase">
                  Maximum clique: {fmt(rSet)} (size {rSet.length})
                </p>
              ) : (
                <>
                  <p className="kmp-phase">
                    R = {fmt(rSet)} · P = {fmt(pSet)} · X = {fmt(xSet)}
                  </p>
                  <p className="kmp-phase">
                    Best clique so far:{' '}
                    {bestSoFar.length > 0
                      ? `${fmt(bestSoFar)} (size ${bestSoFar.length})`
                      : 'none yet'}
                  </p>
                </>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Bron-Kerbosch"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='maxclique' subKey='maxclique' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
