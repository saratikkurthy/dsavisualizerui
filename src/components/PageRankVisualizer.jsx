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

// PageRank visualizer (Phase 24 — "Search & Ranking") —
// links are votes. Every page starts at 1/N; each iteration
// recomputes every rank from the previous iteration's ranks:
// r = (1-d)/N + d × (link share + dangling/N), with damping
// d = 0.85 fixed. A dangling page (no out-links, F here)
// would drain rank out of the system, so its mass is spread
// equally over all pages each iteration (the teleport fix).
//
// One step per iteration (line 2, 10 fixed iterations) and
// one final step (line 0). `step.data` is the ranks in MILLIS
// for all pages in page order (e.g. iteration 1: [190, 119,
// 474, 119, 49, 49]). `step.sorted` is the ranking so far
// (page indices, best first, ties by id). `step.nodes` =
// the pages (NodeDto, `value` = rank position, 1-based, 0
// before iteration 1; x/y are 0 — layout is the frontend's,
// the Traffic precedent). `step.edges` = the links.
// `step.highlight` = [page with the largest change this
// iteration].
//
// Wire note: ranks travel in MILLIS and the frontend divides
// by 1000 for display (the K-d tree precedent). The demo:
// A→B,C; B→C; C→A; D→C; E→D,C; F→[] (dangling). After 10
// iterations C 0.3745 > A 0.3496 > B 0.1761 > D 0.0415 >
// E = F 0.0291. A lecture "Try it live" input is the links
// text, so the tryIt needs nothing else.

const PSEUDOCODE = [
  '# start uniform, then iterate',
  'r = (1-d)/N + d × (link share + dangling/N)  # one iteration',
  'repeat 10 times; rank by final r',
];

const DEFAULT_EDGES = '0-1,0-2,1-2,2-0,3-2,4-3,4-2';
const DEFAULT_ITERATIONS = '10';
// The demo has 6 pages (A–F); F is dangling — it appears in
// no link, so the page count must be sent explicitly as
// `value`, or the backend defaults to max-linked-id + 1 and
// F never appears in the trace (integration fix, Phase 24).
const DEFAULT_PAGES = '6';
const SVG_SIZE = 480;
const NODE_RADIUS = 20;

function pageLabel(i) {
  return String.fromCharCode(65 + i);
}

// Circle layout over the page ids (the frontend's layout —
// the backend sends x/y 0 for PageRank nodes).
function circleLayout(ids) {
  const cx = SVG_SIZE / 2;
  const cy = SVG_SIZE / 2;
  const r = 150;
  return ids.map((id, i) => ({
    id,
    x: Math.round(cx + r * Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / ids.length)),
    y: Math.round(cy + r * Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / ids.length)),
  }));
}

// "0-1,0-2,1-2" -> [[0,1],[0,2],[1,2]]; a ":w" suffix (if
// any) is ignored — PageRank links are unweighted.
function parseLinks(text) {
  const out = [];
  (text || '').split(',').forEach((entry) => {
    const m = entry.trim().match(/^(\d+)\s*-\s*(\d+)(?::\s*[\d.]+)?$/);
    if (!m) return;
    const u = Number(m[1]);
    const v = Number(m[2]);
    if (!Number.isInteger(u) || !Number.isInteger(v)) return;
    out.push([u, v]);
  });
  return out;
}

function fmtRank(millis) {
  return (millis / 1000).toFixed(3);
}

export default function PageRankVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=<links>&pages=<n>
  // &iterations=<n>&autorun=1. A lecture "Try it live" input
  // is the links text and takes precedence over a share link's
  // input (the DP precedent).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_EDGES,
  );
  const [pagesInput, setPagesInput] = useState(
    shareParams.pages !== undefined
      ? shareParams.pages
      : DEFAULT_PAGES,
  );
  const [iterationsInput, setIterationsInput] = useState(
    shareParams.iterations !== undefined
      ? shareParams.iterations
      : DEFAULT_ITERATIONS,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The links / iteration count the displayed trace was built
  // with — the layout and the labels read from here, so editing
  // the inputs after a run cannot mislabel the trace (the LRU
  // solvedOps precedent).
  const [solvedEdges, setSolvedEdges] = useState(null);
  const [solvedIterations, setSolvedIterations] = useState(null);
  const [solvedPages, setSolvedPages] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs PageRank once on load. The ref guards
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

  // Pages: the solved page count (0..pages-1) first, so a
  // dangling page such as F is drawn even before a trace
  // loads; the backend trace's nodes (authoritative per §B)
  // and the solved links only add pages, never remove them.
  const nodeIds = [];
  const addId = (id) => {
    if (!nodeIds.includes(id)) nodeIds.push(id);
  };
  const pageCount = solvedPages ?? (Number(pagesInput) || 6);
  for (let i = 0; i < pageCount; i += 1) addId(i);
  if (step && Array.isArray(step.nodes)) {
    step.nodes.forEach((n) => addId(n.id));
  }
  if (solvedEdges) {
    solvedEdges.forEach(([u, v]) => {
      addId(u);
      addId(v);
    });
  }
  nodeIds.sort((a, b) => a - b);
  const layout = circleLayout(nodeIds);
  const byId = {};
  layout.forEach((n) => {
    byId[n.id] = n;
  });
  const nodeValue = {};
  const nodeLabel = {};
  if (step && Array.isArray(step.nodes)) {
    step.nodes.forEach((n) => {
      nodeValue[n.id] = n.value;
      nodeLabel[n.id] = n.label || pageLabel(n.id);
    });
  }
  nodeIds.forEach((id) => {
    if (nodeLabel[id] === undefined) nodeLabel[id] = pageLabel(id);
  });

  // Ranks in millis, in page order; the ranking from `sorted`.
  const ranks = nodeIds.map((id) => data[id] ?? 0);
  const maxRank = Math.max(0, ...ranks);
  const order = sorted.length > 0 ? sorted : nodeIds;

  // Largest change this iteration, from the trace history
  // (never from message text): max |this - previous| over
  // pages, in millis / 1000. Before iteration 1 the ranks
  // were uniform 1/N.
  let maxDelta = null;
  if (step && step.line === 2 && data.length > 0) {
    let prev = null;
    for (let i = playback.stepIndex - 1; i >= 0; i -= 1) {
      if (steps[i].line === 2 && Array.isArray(steps[i].data)) {
        prev = steps[i].data;
        break;
      }
    }
    const n = nodeIds.length || data.length;
    const prevMillis = prev !== null
      ? prev
      : nodeIds.map(() => 1000 / n);
    let best = 0;
    data.forEach((v, i) => {
      const d = Math.abs(v - (prevMillis[i] ?? 1000 / n));
      if (d > best) best = d;
    });
    maxDelta = best / 1000;
  }

  // Reciprocal link pairs (A→C and C→A) are offset in
  // opposite perpendicular directions so both arrows read.
  const pairCount = {};
  (solvedEdges || []).forEach(([u, v]) => {
    const key = `${Math.min(u, v)}-${Math.max(u, v)}`;
    pairCount[key] = (pairCount[key] || 0) + 1;
  });
  const pairSeen = {};

  async function runSolve() {
    const links = parseLinks(input);
    if (links.length === 0) {
      setError('Enter at least one link, e.g. "0-1,0-2,1-2".');
      return;
    }
    if (links.length > 12) {
      setError('At most 12 links.');
      return;
    }
    const ids = new Set();
    links.forEach(([u, v]) => {
      ids.add(u);
      ids.add(v);
    });
    if (ids.size > 8) {
      setError('At most 8 pages (ids 0–7).');
      return;
    }
    const iterations = Number(iterationsInput);
    if (!Number.isInteger(iterations) || iterations < 1 || iterations > 20) {
      setError('Iterations must be a whole number from 1 to 20.');
      return;
    }
    const pages = Number(pagesInput);
    if (!Number.isInteger(pages) || pages < 1 || pages > 8) {
      setError('Pages must be a whole number from 1 to 8.');
      return;
    }
    const maxId = Math.max(-1, ...[...ids]);
    if (pages <= maxId) {
      setError('Pages must cover every linked page id.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/search/pagerank', {
        graphEdges: links,
        index: iterations,
        value: pages,
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these links.');
      }
      setSteps(list);
      setSolvedEdges(links);
      setSolvedIterations(iterations);
      setSolvedPages(pages);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedEdges(null);
      setSolvedIterations(null);
      setSolvedPages(null);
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
    if (sorted.length > 0 && sorted[0] === id) return 'graph-node forward';
    return 'graph-node';
  }

  return (
    <section className="visualizer">
      <h2>PageRank <FavoriteButton moduleKey='pagerank' /></h2>
      <p className="note">
        Links are votes: a page&apos;s rank is the rank of the
        pages linking to it, split by their out-links — with a
        15% teleport so no cycle or dangling page traps the
        rank. C has four in-links and ends first at 0.375;
        dangling F ends last at 0.029. Watch A and C trade the
        lead before they settle.
      </p>

      {/* Input rows */}
      <div className="input-row">
        <label>
          Links (u-v pairs, pages 0–7 — max 12):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1,0-2,1-2,2-0,3-2,4-3,4-2"
          />
        </label>
        <label>
          Pages (1–8):
          <input
            type="text"
            value={pagesInput}
            onChange={(e) => setPagesInput(e.target.value)}
            placeholder="6"
          />
        </label>
        <label>
          Iterations (1–20):
          <input
            type="text"
            value={iterationsInput}
            onChange={(e) => setIterationsInput(e.target.value)}
            placeholder="10"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run PageRank'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'pagerank',
            input,
            pages: pagesInput,
            iterations: iterationsInput,
          })}
        />
        <TraceExportButton
          moduleKey='pagerank'
          algorithm='PageRank'
          getParams={() => ({
            module: 'pagerank',
            input,
            pages: pagesInput,
            iterations: iterationsInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="pagerank"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('search', 'pagerank')} />

      {!hasSteps && (
        <p className="empty-note">
          No ranks yet — enter links and iterations, then click Run PageRank.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Web graph + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <svg
                className="graph-svg"
                width={SVG_SIZE}
                height={SVG_SIZE}
                viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
                role="img"
                aria-label="Web graph with PageRank scores"
              >
                <defs>
                  <marker
                    id="pr-arrow"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
                  </marker>
                </defs>
                {(solvedEdges || []).map(([u, v], i) => {
                  const from = byId[u];
                  const to = byId[v];
                  if (!from || !to) return null;
                  const key = `${Math.min(u, v)}-${Math.max(u, v)}`;
                  const reciprocal = (pairCount[key] || 0) > 1;
                  const seen = pairSeen[key] || 0;
                  pairSeen[key] = seen + 1;
                  // Shorten the line so the arrow stops at the
                  // target circle's edge.
                  const dx = to.x - from.x;
                  const dy = to.y - from.y;
                  const len = Math.hypot(dx, dy) || 1;
                  const ux = dx / len;
                  const uy = dy / len;
                  // Perpendicular offset for reciprocal pairs.
                  const off = reciprocal ? (seen === 0 ? 6 : -6) : 0;
                  const px = -uy * off;
                  const py = ux * off;
                  const x1 = from.x + ux * (NODE_RADIUS + 2) + px;
                  const y1 = from.y + uy * (NODE_RADIUS + 2) + py;
                  const x2 = to.x - ux * (NODE_RADIUS + 2) + px;
                  const y2 = to.y - uy * (NODE_RADIUS + 2) + py;
                  return (
                    <line
                      key={`e-${i}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      className="graph-edge"
                      markerEnd="url(#pr-arrow)"
                    />
                  );
                })}
                {nodeIds.map((id) => {
                  const n = byId[id];
                  const rank = data[id] ?? 0;
                  const pos = nodeValue[id] ?? 0;
                  return (
                    <g key={id}>
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={NODE_RADIUS}
                        className={nodeClass(id)}
                      />
                      <text
                        x={n.x}
                        y={n.y}
                        className="graph-node-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {nodeLabel[id]}
                      </text>
                      <text
                        x={n.x}
                        y={n.y + NODE_RADIUS + 12}
                        className="graph-edge-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {fmtRank(rank)}
                      </text>
                      {pos > 0 && (
                        <text
                          x={n.x}
                          y={n.y - NODE_RADIUS - 8}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          #{pos}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
              {highlighted.length > 0 && maxDelta !== null && (
                <p className="kmp-phase">
                  Largest change: {pageLabel(highlighted[0])} (±{maxDelta.toFixed(3)}).
                </p>
              )}
              {sorted.length > 0 && (
                <p className="kmp-phase">
                  Ranking: {order.map((id) => `${nodeLabel[id]} ${fmtRank(data[id] ?? 0)}`).join(' > ')}
                </p>
              )}
              {isFinal && sorted.length > 0 && (
                <p className="kmp-phase">
                  Final ranking: {order.map((id) => `${nodeLabel[id]} ${fmtRank(data[id] ?? 0)}`).join(' > ')}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — PageRank"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='pagerank' subKey='pagerank' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
