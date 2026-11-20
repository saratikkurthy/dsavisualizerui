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

// Max Flow visualizer (Phase 20) — Edmonds-Karp on a directed
// network. One step per BFS node visit (line 2, `highlight` =
// visited-so-far) + one step per augmentation (line 4,
// `highlight` = the path nodes) + one final step (line 0).
// `data` = flow per edge, in input-edge order; `edges` = EdgeDto
// list with `weight` = capacity, so each edge draws as
// flow/capacity. Edges are directed (0-1 means 0 can push flow
// to 1), but the drawing shows them as plain lines, like the
// other graph visualizers — the direction lives in the trace,
// not the picture. The source and sink are marked S and T under
// their nodes.
//
// A lecture "Try it live" input is the edges text
// ('0-1:16,0-2:13,...'); source defaults to 0 and sink to 5,
// which is the CLRS demo, so the tryIt needs no source/sink.

const PSEUDOCODE = [
  'flow = 0; residual = capacities',
  'while BFS finds a path from s to t in residual:',
  '  bottleneck = min residual on path',
  '  add bottleneck to flow on each path edge',
  '  subtract from forward, add to reverse residual',
  'return flow',
];

const DEFAULT_EDGES = '0-1:16,0-2:13,1-2:10,1-3:12,2-1:4,2-4:14,3-2:9,3-5:20,4-3:7,4-5:4';
const DEFAULT_SOURCE = 0;
const DEFAULT_SINK = 5;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

// "0-1:16,0-2:13, ..." -> [[0,1,16],[0,2,13],...]; the SCC
// edge format plus ":capacity" (the design's tryIt format).
// Malformed entries are ignored; capacity must be 1..99,
// nodes 0..9 (the backend validates the same way).
function parseEdges(text) {
  const triples = [];
  (text || '').split(',').forEach((entry) => {
    const compact = entry.replace(/\s+/g, '');
    const m = compact.match(/^(\d+)-(\d+):(\d+)$/);
    if (!m) return;
    const u = Number(m[1]);
    const v = Number(m[2]);
    const c = Number(m[3]);
    if (u < 0 || u > 9 || v < 0 || v > 9 || c < 1 || c > 99) return;
    triples.push([u, v, c]);
  });
  return triples;
}

function parseNodeId(text, fallback) {
  const n = Number(String(text ?? '').trim());
  return Number.isInteger(n) && n >= 0 && n <= 9 ? n : fallback;
}

// Running flow total from the steps seen so far (up to the
// current step, so scrubbing backwards rewinds it): augment
// steps say "…by {b}: flow {total}." and the final step says
// "Max flow = {total} …". Returns 0 before the first augment.
function parseFlowSoFar(steps, upTo) {
  let total = 0;
  for (let i = 0; i <= upTo && i < steps.length; i++) {
    const msg = steps[i].message || '';
    const fin = msg.match(/Max flow = (\d+)/);
    if (fin) {
      total = Number(fin[1]);
      continue;
    }
    const aug = msg.match(/flow (\d+)\./);
    if (aug) total = Number(aug[1]);
  }
  return total;
}

// Circle layout fallback, used only when a step carries no
// node positions (the backend normally supplies them, like the
// other graph endpoints).
function circleLayout(ids) {
  const cx = SVG_WIDTH / 2;
  const cy = SVG_HEIGHT / 2;
  const r = 120;
  return ids.map((id, i) => ({
    id,
    value: id,
    x: Math.round(cx + r * Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / ids.length)),
    y: Math.round(cy + r * Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / ids.length)),
  }));
}

export default function MaxFlowVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=0-1:16,...&start=0
  // &target=5&autorun=1. A lecture "Try it live" input takes
  // precedence over a share link's input (the DP precedent).
  // Params that fail to parse are ignored (the defaults are
  // used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_EDGES,
  );
  const [sourceInput, setSourceInput] = useState(
    shareParams.start !== undefined
      ? String(parseNodeId(shareParams.start, DEFAULT_SOURCE))
      : String(DEFAULT_SOURCE),
  );
  const [sinkInput, setSinkInput] = useState(
    shareParams.target !== undefined
      ? String(parseNodeId(shareParams.target, DEFAULT_SINK))
      : String(DEFAULT_SINK),
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the network once on load. The ref guards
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
  const flows = step && Array.isArray(step.data) ? step.data : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];
  // The source/sink the displayed trace was solved with (the
  // S/T markers read from here, so editing the inputs after a
  // run cannot mislabel the graph — the LRU solvedOps precedent).
  const [solvedEnds, setSolvedEnds] = useState(null);

  // Nodes: the backend's positions when present; a circle
  // layout over the node ids seen in the edges otherwise.
  const nodes = step && Array.isArray(step.nodes) && step.nodes.length > 0
    ? step.nodes
    : (() => {
        const ids = [];
        edges.forEach((e) => {
          if (!ids.includes(e.from)) ids.push(e.from);
          if (!ids.includes(e.to)) ids.push(e.to);
        });
        return circleLayout(ids.sort((a, b) => a - b));
      })();

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  const flowSoFar = parseFlowSoFar(steps, playback.stepIndex);
  const source = solvedEnds ? solvedEnds.source : DEFAULT_SOURCE;
  const sink = solvedEnds ? solvedEnds.sink : DEFAULT_SINK;

  async function runSolve() {
    const graphEdges = parseEdges(input);
    if (graphEdges.length === 0) {
      setError('Enter at least one edge, e.g. "0-1:16,0-2:13".');
      return;
    }
    const start = parseNodeId(sourceInput, DEFAULT_SOURCE);
    const target = parseNodeId(sinkInput, DEFAULT_SINK);
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/maxflow', {
        graphEdges,
        start,
        target,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these edges.');
      }
      setSteps(list);
      setSolvedEnds({ source: start, sink: target });
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedEnds(null);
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

  // On an augment step (line 4) the highlighted nodes are the
  // path, so the edges between them draw amber too. On BFS
  // visit steps the highlight is just visited-so-far, so no
  // edge is singled out.
  function edgeClass(edge) {
    if (
      step &&
      step.line === 4 &&
      highlighted.includes(edge.from) &&
      highlighted.includes(edge.to)
    ) {
      return 'graph-edge augment';
    }
    return 'graph-edge';
  }

  return (
    <section className="visualizer">
      <h2>Max Flow <FavoriteButton moduleKey='maxflow' /></h2>
      <p className="note">
        Edmonds-Karp: BFS keeps finding a path from the source (S)
        to the sink (T) in the residual network, and each path
        pushes its bottleneck flow through. Every edge shows
        flow/capacity — when no path is left, the flow is maximal.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1:16, 0-2:13 — capacity after the colon):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1:16,0-2:13,1-3:12,3-5:20"
          />
        </label>
        <label>
          Source:
          <input
            type="text"
            className="target-input"
            value={sourceInput}
            onChange={(e) => setSourceInput(e.target.value)}
            placeholder="0"
          />
        </label>
        <label>
          Sink:
          <input
            type="text"
            className="target-input"
            value={sinkInput}
            onChange={(e) => setSinkInput(e.target.value)}
            placeholder="5"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Max Flow'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'maxflow',
            input,
            start: sourceInput,
            target: sinkInput,
          })}
        />
        <TraceExportButton
          moduleKey='maxflow'
          algorithm='Max Flow'
          getParams={() => ({
            module: 'maxflow',
            input,
            start: sourceInput,
            target: sinkInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="maxflow"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('graph', 'maxflow')} />

      {!hasSteps && (
        <p className="empty-note">
          No network yet — enter edges, then click Find Max Flow.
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
                <p className="empty-note">No network yet — click Find Max Flow.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Flow network"
                >
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    const midX = (from.x + to.x) / 2;
                    const midY = (from.y + to.y) / 2;
                    const flow = flows[i] ?? 0;
                    return (
                      <g key={`e-${i}`}>
                        <line
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className={edgeClass(edge)}
                        />
                        <text
                          x={midX}
                          y={midY - 8}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {`${flow}/${edge.weight ?? '?'}`}
                        </text>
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
                        {node.id}
                      </text>
                      {(node.id === source || node.id === sink) && (
                        <text
                          x={node.x}
                          y={node.y + NODE_RADIUS + 12}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {node.id === source ? 'S' : 'T'}
                        </text>
                      )}
                    </g>
                  ))}
                </svg>
              )}
              {/* Flow so far: the last total the trace reported
                  up to this step, so scrubbing rewinds it. */}
              <p className="kmp-phase">
                Flow so far: {flowSoFar} (source {source} → sink {sink})
              </p>
            </div>
            <PseudocodePanel
              title="Pseudocode — Edmonds-Karp"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='maxflow' subKey='maxflow' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
