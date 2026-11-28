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
  validateBlossom,
} from '../lib/validateInput.js';

// Edmonds' blossom maximum matching visualizer (Phase 33) —
// POST /api/graph/blossom. A matching pairs up vertices so no
// vertex is used twice; Edmonds' algorithm grows alternating
// trees from free vertices and, when an odd cycle (a
// "blossom") blocks the search, contracts it into a single
// supernode and keeps going.
//
// Step contract (design Track A, sim-verified): build
// (line 2, `data` = [] — matched edge indices) + one Step
// per augmentation (line 3, `data` = matched edge indices
// after the augmentation, `highlight` = [root]) + one Step
// per blossom contraction (line 4, `data` unchanged,
// `highlight` = blossom members) + final (line 0, `data` =
// final matched edge indices). `nodes` / `edges` = the full
// graph (GraphService circular layout, unweighted, input
// order). The demo is a triangle 0-1-2 with a tail 0-3-4-5:
// 6 steps, final matching edges [1,3,5] (size 3).
//
// Matched edges (indices in `data`) draw green; on a
// contraction step the blossom members are highlighted and
// the edges inside the blossom draw amber. The matching
// size is `data.length`. All numbers on screen come from
// `data` / `highlight` / `nodes` / `edges`.

const PSEUDOCODE = [
  'maximum matching: grow alternating trees from free vertices',
  'build: no edges matched yet',
  'augment: flip matched/unmatched along the tree path to a free vertex',
  'contract: an odd cycle (blossom) becomes one supernode',
  'repeat until no augmenting path exists',
];

const DEFAULT_EDGES = '0-1,1-2,2-0,0-3,3-4,4-5';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function BlossomVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=blossom&edges=...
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
  const matched = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  const isContract = step && step.line === 4;
  const isAugment = step && step.line === 3;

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

  // The matched edges as "u–v" strings, from `data` (edge
  // indices into `edges`) — never from message text.
  const matchedText = matched
    .map((i) => edges[i])
    .filter(Boolean)
    .map((e) => `${e.from}–${e.to}`)
    .join(', ');

  async function runSolve() {
    const graphEdges = parseGraphEdges(input);
    const validationError = validateBlossom(graphEdges);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/blossom', {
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
    if (highlighted.includes(id)) return 'graph-node highlighted';
    return 'graph-node';
  }

  // Matched edges draw green. On a contraction step, edges
  // with both ends inside the blossom draw amber (unless
  // already matched — green wins, it is part of the matching
  // either way).
  function edgeClass(edge, i) {
    if (matched.includes(i)) return 'graph-edge mst';
    if (
      isContract &&
      highlighted.includes(edge.from) &&
      highlighted.includes(edge.to)
    ) {
      return 'graph-edge augment';
    }
    return 'graph-edge';
  }

  return (
    <section className="visualizer">
      <h2>Edmonds&apos; Blossom Matching <FavoriteButton moduleKey='blossom' /></h2>
      <p className="note">
        A matching pairs up vertices so no vertex is used twice.
        Edmonds&apos; blossom algorithm grows alternating trees from
        free vertices; when an odd cycle — a blossom — blocks the
        search, it contracts the cycle into one supernode and
        continues. Matched edges draw green. The demo is a triangle
        with a tail: 6 steps, matching of size 3.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1, 1-2 — undirected, unweighted):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1,1-2,2-0,0-3,3-4,4-5"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run Blossom'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'blossom',
            edges: input,
            input,
          })}
        />
        <TraceExportButton
          moduleKey='blossom'
          algorithm="Edmonds' Blossom Matching"
          getParams={() => ({
            module: 'blossom',
            edges: input,
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="blossom"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'blossom')} />

      {!hasSteps && (
        <p className="empty-note">
          No graph yet — enter edges, then click Run Blossom.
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
                <p className="empty-note">No graph yet — click Run Blossom.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Graph with matched edges"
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
                        className={edgeClass(edge, i)}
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
              <p className="kmp-phase">
                {isFinal
                  ? `Maximum matching: size ${matched.length} (${matchedText})`
                  : `Matching size: ${matched.length}${
                      matched.length > 0 ? ` (${matchedText})` : ''
                    }`}
              </p>
              {isContract && (
                <p className="kmp-phase">
                  Blossom {'{'}
                  {highlighted.join(', ')}
                  {'}'} contracted into one supernode
                </p>
              )}
              {isAugment && highlighted.length > 0 && (
                <p className="kmp-phase">
                  Augmented from free vertex {highlighted[0]}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Blossom"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='blossom' subKey='blossom' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
