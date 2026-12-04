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
  parseClauses,
  validateTwoSat,
} from '../lib/validateInput.js';

// 2-SAT visualizer (Phase 34) — POST /api/graph/twosat.
// A 2-SAT formula is a conjunction of clauses with two
// literals each, e.g. (x1 ∨ x2) ∧ (¬x1 ∨ x3). Each clause
// (a ∨ b) is two implications — ¬a → b and ¬b → a — so the
// formula becomes a directed graph over 2n literal nodes
// (variable i, 0-based: false = 2i, true = 2i+1; negation =
// v^1). The formula is unsatisfiable exactly when some
// variable and its negation land in the same strongly
// connected component (Kosaraju); otherwise the component
// order gives a satisfying assignment.
//
// Step contract (design Track A1, sim-verified): build
// (line 2, no edges yet) + one Step per clause (line 3,
// `data` = [clauseIdx], `highlight` = [¬a, b, ¬b, a], edges
// = implication edges added so far) + one Step per SCC
// (line 4, `data` = [compIdx], `highlight` = members
// ascending) + final (line 0, `data` = assignment [0/1 per
// var], or [] with `highlight` = [2i, 2i+1] of the first
// conflicting variable when unsatisfiable). `nodes` carry
// the literal labels "¬x1"/"x1"/… (GraphService circular
// layout). The demo "1,2;-1,3;-2,-3;2,3": 8 steps, SCCs
// {x1, ¬x2, x3} and {¬x1, x2, ¬x3}, assignment x1=F,
// x2=T, x3=F.
//
// Edges are directed (arrowheads, the Arborescence pattern);
// the two edges a clause adds draw amber, the SCC members
// draw blue, and on the final step the true literals draw
// green. All numbers on screen come from `data` /
// `highlight` / `nodes` / `edges`.

const PSEUDOCODE = [
  '2-SAT: build the implication graph, then find its SCCs',
  'build: one node per literal — x and ¬x for every variable',
  'clause (a ∨ b): add edges ¬a → b and ¬b → a',
  'SCCs (Kosaraju): a variable and its negation in one SCC means unsatisfiable',
];

const DEFAULT_CLAUSES = '1,2;-1,3;-2,-3;2,3';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

export default function TwoSatVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?module=twosat
  // &input=1,2;-1,3&autorun=1. A lecture "Try it live" input
  // takes precedence over a share link's clauses (the
  // GameOfLife precedent). Params that fail to parse are
  // ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialClauses =
    parseClauses(initialInput || '').length > 0
      ? initialInput
      : parseClauses(shareParams.input || '').length > 0
        ? shareParams.input
        : DEFAULT_CLAUSES;
  const [input, setInput] = useState(initialClauses);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the formula once on load. The ref guards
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
  const isClause = step && step.line === 3;
  const isScc = step && step.line === 4;
  const unsat = isFinal && data.length === 0;

  // Nodes: the backend's positions when present; a circle
  // layout over the 2n literal ids from the clause text
  // otherwise.
  const nodes =
    step && Array.isArray(step.nodes) && step.nodes.length > 0
      ? step.nodes
      : (() => {
          const parsed = parseClauses(input);
          const nVars = parsed.reduce(
            (m, [a, b]) => Math.max(m, Math.abs(a), Math.abs(b)),
            0,
          );
          const ids = Array.from({ length: 2 * nVars }, (_, i) => i);
          const cx = SVG_WIDTH / 2;
          const cy = SVG_HEIGHT / 2;
          return ids.map((id, i) => ({
            id,
            value: id,
            x: Math.round(
              cx +
                120 *
                  Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / ids.length),
            ),
            y: Math.round(
              cy +
                120 *
                  Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / ids.length),
            ),
          }));
        })();

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // The literal name of a node id: the backend's label when
  // it sends one, else derived (false = 2i is ¬x(i+1),
  // true = 2i+1 is x(i+1)).
  function labelFor(node) {
    if (node && node.label) return node.label;
    const id = node ? node.id : 0;
    return id % 2 === 1 ? `x${Math.floor(id / 2) + 1}` : `¬x${id / 2 + 1}`;
  }
  const labelOfId = (id) => labelFor(byId[id] || { id });

  // Reciprocal implication pairs (a→b and b→a both present)
  // are offset perpendicular so the two arrowheads stay
  // readable (the Arborescence pattern).
  const pairCount = {};
  edges.forEach((e) => {
    const key = `${Math.min(e.from, e.to)}-${Math.max(e.from, e.to)}`;
    pairCount[key] = (pairCount[key] || 0) + 1;
  });
  const pairSeen = {};

  // On a clause step, highlight = [¬a, b, ¬b, a]: the two
  // new implication edges are (highlight[0] → highlight[1])
  // and (highlight[2] → highlight[3]).
  const newEdgeKeys = new Set();
  if (isClause && highlighted.length === 4) {
    newEdgeKeys.add(`${highlighted[0]}->${highlighted[1]}`);
    newEdgeKeys.add(`${highlighted[2]}->${highlighted[3]}`);
  }

  // The true literals on the final step: variable i (0-based)
  // contributes node 2i + data[i].
  const trueLiterals = new Set(
    isFinal && !unsat ? data.map((bit, i) => 2 * i + bit) : [],
  );

  async function runSolve() {
    const validationError = validateTwoSat(input);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      // Send the normalised clause string (no spaces), so the
      // backend parser sees exactly its documented format.
      const word = parseClauses(input)
        .map(([a, b]) => `${a},${b}`)
        .join(';');
      const result = await postTrace('/api/graph/twosat', { word });
      const list = Array.isArray(result.steps) ? result.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these clauses.');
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
    if (isFinal && !unsat) {
      return trueLiterals.has(id) ? 'graph-node visited' : 'graph-node';
    }
    if (isFinal && unsat) {
      return highlighted.includes(id)
        ? 'graph-node highlighted'
        : 'graph-node';
    }
    if (isScc && highlighted.includes(id)) return 'graph-node forward';
    if (isClause && highlighted.includes(id)) {
      return 'graph-node highlighted';
    }
    return 'graph-node';
  }

  function edgeClass(edge) {
    return newEdgeKeys.has(`${edge.from}->${edge.to}`)
      ? 'graph-edge augment'
      : 'graph-edge';
  }

  return (
    <section className="visualizer">
      <h2>2-SAT <FavoriteButton moduleKey='twosat' /></h2>
      <p className="note">
        Each clause (a ∨ b) becomes two implications, ¬a → b and
        ¬b → a, over one node per literal. The formula is
        unsatisfiable exactly when a variable and its negation
        share a strongly connected component; otherwise the SCC
        order reads off an assignment. The demo
        1,2;-1,3;-2,-3;2,3 is satisfiable: x1=F, x2=T, x3=F.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Clauses (e.g. 1,2;-1,3 — signed literals, pairs by
          &quot;,&quot; clauses by &quot;;&quot;):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 1,2;-1,3;-2,-3;2,3"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run 2-SAT'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'twosat',
            input,
          })}
        />
        <TraceExportButton
          moduleKey='twosat'
          algorithm="2-SAT"
          getParams={() => ({
            module: 'twosat',
            input,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="twosat"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('graph', 'twosat')} />

      {!hasSteps && (
        <p className="empty-note">
          No formula yet — enter clauses, then click Run 2-SAT.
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
                <p className="empty-note">No formula yet — click Run 2-SAT.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Implication graph with literal nodes"
                >
                  <defs>
                    <marker
                      id="ts-arrow"
                      viewBox="0 0 10 10"
                      refX="9"
                      refY="5"
                      markerWidth="7"
                      markerHeight="7"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
                    </marker>
                    <marker
                      id="ts-arrow-augment"
                      viewBox="0 0 10 10"
                      refX="9"
                      refY="5"
                      markerWidth="7"
                      markerHeight="7"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b" />
                    </marker>
                  </defs>
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    const key = `${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`;
                    const reciprocal = (pairCount[key] || 0) > 1;
                    const seen = pairSeen[key] || 0;
                    pairSeen[key] = seen + 1;
                    // Shorten the line so the arrow stops at the
                    // target circle's edge (Arborescence pattern).
                    const dx = to.x - from.x;
                    const dy = to.y - from.y;
                    const len = Math.hypot(dx, dy) || 1;
                    const ux = dx / len;
                    const uy = dy / len;
                    const off = reciprocal ? (seen === 0 ? 6 : -6) : 0;
                    const px = -uy * off;
                    const py = ux * off;
                    const x1 = from.x + ux * (NODE_RADIUS + 2) + px;
                    const y1 = from.y + uy * (NODE_RADIUS + 2) + py;
                    const x2 = to.x - ux * (NODE_RADIUS + 2) + px;
                    const y2 = to.y - uy * (NODE_RADIUS + 2) + py;
                    const isNew = newEdgeKeys.has(`${edge.from}->${edge.to}`);
                    return (
                      <line
                        key={`e-${i}`}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        className={edgeClass(edge)}
                        markerEnd={
                          isNew ? 'url(#ts-arrow-augment)' : 'url(#ts-arrow)'
                        }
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
                        style={{ fontSize: 12 }}
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {labelFor(node)}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
              <p className="kmp-phase">
                {isFinal && !unsat
                  ? `Satisfiable: ${data
                      .map((bit, i) => `x${i + 1}=${bit ? 'T' : 'F'}`)
                      .join(', ')}`
                  : isFinal && unsat
                    ? `Unsatisfiable: x${highlighted[0] / 2 + 1} and ¬x${highlighted[0] / 2 + 1} share an SCC`
                    : isScc
                      ? `SCC ${data[0] + 1}: {${highlighted.map(labelOfId).join(', ')}}`
                      : isClause
                        ? `Clause ${data[0] + 1}: ${labelOfId(highlighted[0])} → ${labelOfId(highlighted[1])} and ${labelOfId(highlighted[2])} → ${labelOfId(highlighted[3])}`
                        : `Literal nodes: ${nodes.length} (${nodes.length / 2} variables)`}
              </p>
              {isScc && (
                <p className="kmp-phase">
                  Mutually reachable literals — they must all take
                  the same truth value
                </p>
              )}
              {isFinal && !unsat && (
                <p className="kmp-phase">
                  True literals draw green — the assignment satisfies
                  every clause
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — 2-SAT"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='twosat' subKey='twosat' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
