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

// Hopcroft-Karp visualizer (Phase 25 — "Matching & Flow") —
// maximum bipartite matching. Left L1..L3 (ids 0,1,2), right
// R1..R3 (ids 3,4,5). BFS from the free left vertices builds
// distance layers; DFS then augments along the shortest
// paths — a whole phase finds ALL shortest augmenting paths
// at once, which is why this is O(E√V) instead of O(V·E).
//
// One step per BFS (line 2) and per DFS augmentation (line 3),
// plus a final BFS that finds nothing (line 2) and a final
// step (line 0). `step.data` = [matching size so far];
// `step.sorted` = the matching pairs flattened ([u, v, …]);
// `step.nodes` value = the matched partner id or -1;
// `step.highlight` = the free left vertices (BFS) or the
// augmenting path nodes in path order (DFS). `step.edges` =
// the 5 bipartite edges throughout.
//
// The demo: edges 0-3, 0-4, 1-4, 1-5, 2-3. Phase 1 finds 2
// augmenting paths (0→4 and 1→5); phase 2 finds 1 (2→3);
// the final BFS finds nothing. Matching {0:4, 1:5, 2:3},
// size 3. A lecture "Try it live" input is the edges text.

const PSEUDOCODE = [
  'pairU = {}, pairV = {}  # every vertex free',
  'BFS from free left vertices: layer by distance',
  'DFS: follow layers to augment shortest paths',
];

const DEFAULT_EDGES = '0-3,0-4,1-4,1-5,2-3';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 20;
const LEFT_X = 110;
const RIGHT_X = 450;
const TOP_Y = 70;
const ROW_GAP = 90;

// "0-3,0-4,1-4" -> [[0,3],[0,4],[1,4]]; left ids 0..2,
// right ids 3..5 (the demo's bipartite split). Malformed
// entries are ignored; the backend validates the same way.
function parseEdges(text) {
  const pairs = [];
  (text || '').split(',').forEach((entry) => {
    const m = entry.trim().match(/^(\d+)\s*-\s*(\d+)$/);
    if (!m) return;
    const u = Number(m[1]);
    const v = Number(m[2]);
    if (u < 0 || u > 2 || v < 3 || v > 5) return;
    pairs.push([u, v]);
  });
  return pairs;
}

export default function HopcroftKarpVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=0-3,0-4,...&autorun=1.
  // A lecture "Try it live" input takes precedence over a
  // share link's input (the DP precedent).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_EDGES,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the matching once on load. The ref guards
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
  const data = step && Array.isArray(step.data) ? step.data : [];
  const sorted = step && Array.isArray(step.sorted) ? step.sorted : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  const matchingSize = data.length > 0 ? data[0] : 0;

  // Matching pairs from `sorted` ([u, v, u, v, …]) — never
  // from the message text.
  const pairs = [];
  for (let i = 0; i + 1 < sorted.length; i += 2) {
    pairs.push([sorted[i], sorted[i + 1]]);
  }
  const matchedEdge = (u, v) =>
    pairs.some(([a, b]) => a === u && b === v);

  // Node labels / partners from the trace's nodes.
  const nodeLabel = {};
  const nodePartner = {};
  if (step && Array.isArray(step.nodes)) {
    step.nodes.forEach((n) => {
      nodeLabel[n.id] = n.label || `N${n.id}`;
      nodePartner[n.id] = n.value;
    });
  }
  const pairText = ([u, v]) =>
    `${nodeLabel[u] || `L${u + 1}`}–${nodeLabel[v] || `R${v - 2}`}`;

  // Which phase this step belongs to, from the trace history
  // (never from message text): a BFS step's phase is 1 + the
  // BFS steps before it; a DFS step's phase is the BFS steps
  // before it. The final step reports the phases that found
  // augmenting paths (a BFS followed by a DFS).
  let phase = null;
  let isFinalBfs = false;
  if (step) {
    const idx = playback.stepIndex;
    const bfsBefore = steps
      .slice(0, idx)
      .filter((s) => s.line === 2).length;
    if (step.line === 2) {
      phase = bfsBefore + 1;
      isFinalBfs = !steps
        .slice(idx + 1)
        .some((s) => s.line === 3);
    } else if (step.line === 3) {
      phase = bfsBefore;
    } else if (isFinal) {
      phase = steps.filter((s, i) => s.line === 2 && steps
        .slice(i + 1)
        .some((t) => t.line === 3)).length;
    }
  }

  // Bipartite layout: left column ids 0..2, right column 3..5.
  const layout = {};
  [0, 1, 2].forEach((id, i) => {
    layout[id] = { x: LEFT_X, y: TOP_Y + i * ROW_GAP };
  });
  [3, 4, 5].forEach((id, i) => {
    layout[id] = { x: RIGHT_X, y: TOP_Y + i * ROW_GAP };
  });
  const edges = step && Array.isArray(step.edges) ? step.edges : [];

  async function runSolve() {
    const graphEdges = parseEdges(input);
    if (graphEdges.length === 0) {
      setError('Enter at least one edge, e.g. "0-3,0-4,1-4,1-5,2-3".');
      return;
    }
    if (graphEdges.length > 9) {
      setError('At most 9 edges (left ids 0–2, right ids 3–5).');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/flow/hopcroftkarp', {
        graphEdges,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these edges.');
      }
      setSteps(list);
      playback.reset();
    } catch (err) {
      setError(err.message);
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
    if (nodePartner[id] !== undefined && nodePartner[id] >= 0) return 'graph-node forward';
    return 'graph-node';
  }

  function edgeClass(e) {
    if (matchedEdge(e.from, e.to)) return 'graph-edge augment';
    return 'graph-edge';
  }

  return (
    <section className="visualizer">
      <h2>Hopcroft-Karp <FavoriteButton moduleKey='hopcroftkarp' /></h2>
      <p className="note">
        Maximum bipartite matching: BFS layers the free left
        vertices by distance, then DFS augments along the
        shortest paths — a whole phase finds every shortest
        augmenting path at once. The demo matches L1–R2,
        L2–R3 and L3–R1 (size 3) in 2 phases; the final BFS
        finds no free left vertex reaching a free right one.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (left 0–2 to right 3–5):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-3,0-4,1-4,1-5,2-3"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Max Matching'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'hopcroftkarp',
            input,
          })}
        />
        <TraceExportButton
          moduleKey='hopcroftkarp'
          algorithm='Hopcroft-Karp'
          getParams={() => ({
            module: 'hopcroftkarp',
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="hopcroftkarp"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('graph', 'hopcroftkarp')} />

      {!hasSteps && (
        <p className="empty-note">
          No matching yet — enter edges, then click Find Max Matching.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Bipartite columns + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <svg
                className="graph-svg"
                width={SVG_WIDTH}
                height={SVG_HEIGHT}
                viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                role="img"
                aria-label="Bipartite graph with matching"
              >
                {edges.map((e, i) => {
                  const from = layout[e.from];
                  const to = layout[e.to];
                  if (!from || !to) return null;
                  return (
                    <line
                      key={`e-${i}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      className={edgeClass(e)}
                    />
                  );
                })}
                {Object.entries(layout).map(([idStr, pos]) => {
                  const id = Number(idStr);
                  const partner = nodePartner[id];
                  return (
                    <g key={id}>
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={NODE_RADIUS}
                        className={nodeClass(id)}
                      />
                      <text
                        x={pos.x}
                        y={pos.y}
                        className="graph-node-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {nodeLabel[id] || (id < 3 ? `L${id + 1}` : `R${id - 2}`)}
                      </text>
                      {partner !== undefined && partner >= 0 && (
                        <text
                          x={pos.x}
                          y={pos.y + NODE_RADIUS + 12}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          ↔ {nodeLabel[partner] || partner}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
              <p className="kmp-phase">
                Matching size: {matchingSize}
                {pairs.length > 0 && (
                  <> — {pairs.map(pairText).join(', ')}</>
                )}
              </p>
              {phase !== null && !isFinal && (
                <p className="kmp-phase">
                  {isFinalBfs
                    ? `Final BFS (phase ${phase}): no augmenting path — the matching is maximum.`
                    : step.line === 2
                      ? `Phase ${phase} BFS: layering from the free left vertices.`
                      : `Phase ${phase} DFS: augmenting along a shortest path.`}
                </p>
              )}
              {isFinal && (
                <p className="kmp-phase">
                  Maximum matching: {pairs.map(pairText).join(', ')} (size {matchingSize}, {phase} phases).
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Hopcroft-Karp"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='hopcroftkarp' subKey='hopcroftkarp' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
