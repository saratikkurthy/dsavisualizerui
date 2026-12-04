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
  validateDominatingSet,
} from '../lib/validateInput.js';

// Dominating set visualizer (Phase 34) — POST
// /api/graph/dominatingset. A dominating set is a set of
// vertices such that every vertex is either in the set or
// next to one of its members. The greedy algorithm
// repeatedly picks the vertex covering the most
// still-uncovered vertices (itself plus its neighbours),
// ties broken by the smaller id.
//
// Step contract (design Track A4, sim-verified): build
// (line 2) + one Step per pick (line 3, `data` = the
// covered set ascending after the pick, `highlight` =
// [picked]) + final (line 0, `data` = the dominating set
// ascending). `nodes` / `edges` = the full graph. The demo
// is the path 0-1-2-3-4-5-6: 5 steps, picks [1,4,5] — the
// greedy first pick 1 covers {0,1,2}, then 4 covers
// {3,4,5}, then 5 finishes with {6}.
//
// Covered vertices draw blue, picked vertices green, and
// the vertex just picked is ringed amber. The picks so far
// are read from the pick steps' highlights in the trace.
// All numbers on screen come from `data` / `highlight` /
// `nodes` / `edges`.

const PSEUDOCODE = [
  'dominating set: every vertex is picked or next to a picked vertex',
  'build: nothing covered yet',
  'pick: take the vertex covering the most still-uncovered vertices',
];

const DEFAULT_EDGES = '0-1,1-2,2-3,3-4,4-5,5-6';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function DominatingSetVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=dominatingset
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
  // autorun=1 runs the graph once on load. The ref guards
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
  const covered = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  const isPick = step && step.line === 3;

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

  // The picks so far, from the pick steps' highlights in the
  // trace up to the current step (on the final step `data`
  // itself is the dominating set).
  const picked = new Set();
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i++) {
    const s = steps[i];
    if (s && s.line === 3 && Array.isArray(s.highlight)) {
      s.highlight.forEach((id) => picked.add(id));
    }
  }

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateDominatingSet(graphEdges);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const result = await postTrace('/api/graph/dominatingset', {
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
      return covered.includes(id) ? 'graph-node visited' : 'graph-node';
    }
    if (picked.has(id)) return 'graph-node visited';
    if (covered.includes(id)) return 'graph-node forward';
    return 'graph-node';
  }

  return (
    <section className="visualizer">
      <h2>Dominating Set <FavoriteButton moduleKey='dominatingset' /></h2>
      <p className="note">
        A dominating set leaves no vertex out of reach: every
        vertex is picked or next to a picked one. The greedy
        algorithm keeps taking the vertex that covers the most
        still-uncovered vertices. Covered vertices draw blue,
        picks green. On the demo path the greedy picks [1, 4, 5].
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1, 1-2 — undirected, unweighted):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1,1-2,2-3,3-4,4-5,5-6"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Dominating Set'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'dominatingset',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='dominatingset'
          algorithm="Dominating Set"
          getParams={() => ({
            module: 'dominatingset',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="dominatingset"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'dominatingset')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Run Dominating Set.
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
                <p className="empty-note">No graph yet — click Run Dominating Set.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Graph with dominating set"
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
                    const isCurrent =
                      isPick && highlighted.includes(node.id);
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
                      </g>
                    );
                  })}
                </svg>
              )}
              <p className="kmp-phase">
                {isFinal
                  ? `Dominating set: [${covered.join(', ')}] (size ${covered.length})`
                  : `Covered: [${covered.join(', ')}] (${covered.length} of ${nodes.length})`}
              </p>
              {isPick && highlighted.length > 0 && (
                <p className="kmp-phase">Picked {highlighted[0]}</p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Dominating Set"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='dominatingset' subKey='dominatingset' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
