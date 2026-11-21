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

// Traffic-aware Dijkstra visualizer (Phase 23 — "Graphs &
// Google Maps, part 2") — ETA with live traffic: the same trip
// at rush hour takes a different road. Snapshot model: each
// edge's weight is fixed for the whole trip, looked up once from
// the departure hour — 7:00–9:00 is rush hour, so an edge's
// weight is base × its rush factor then, and base × 1 otherwise.
// That keeps Dijkstra exact (static weights per run) and is how
// short trips are approximated in practice.
//
// One step per settle (line 2, `data` = [arrival time at the
// settled node] — the first step's `data` also carries the
// departure hour), one per relax (line 3, `data` = [effective
// weight]), and one final step (line 0, `sorted` = the path).
// `step.edges` carries the EFFECTIVE weights in tenths, not the
// base weights (design §A5 — divide by 10 when rendering; the
// first step's data is [departureHour, effectiveTenths]). The
// demo is the Phase 22 street graph: departing
// 8:00 the jammed 2–3 is avoided and the route is 0–1–2–4–5
// (length 9); departing 10:00 it is the plain shortest path
// 0–1–2–3–4–5 (length 7). After a trace loads, the visualizer
// also fetches the same input at the other departure hour
// (rush ↔ off-peak) and shows both routes side by side — the
// Phase 22 routing-compare pattern, counted from the traces,
// never from message text.
//
// Wire note: TraceRequest.values is a List<Integer>, so rush
// factors travel as integers in TENTHS (15 = ×1.5) and the
// backend divides by 10. The user types decimals
// ("1.5,1.5,1,3,5,1,1,1,1,1,1"); the frontend converts them
// before POSTing. A lecture "Try it live" input is the edges
// text; start defaults to 0, target to 5, hour to 8, and the
// factors to the demo factors, so the tryIt needs none of them.

const PSEUDOCODE = [
  '# snapshot model: weights fixed for the trip by departure hour',
  'settle u = extract-min (dist = arrival time at u)',
  'relax edge u-v: w = base * (rush factor if 7<=hour<=9 else 1)',
  'return path + arrival times',
];

const DEFAULT_EDGES = '0-1:2,0-2:4,1-2:1,1-3:5,2-3:1,2-4:4,2-6:1,3-4:2,3-5:6,4-5:1,6-7:1';
const DEFAULT_START = 0;
const DEFAULT_TARGET = 5;
const DEFAULT_HOUR = 8;
const DEFAULT_FACTORS = '1.5,1.5,1,3,5,1,1,1,1,1,1';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

// Fixed street positions for the demo graph — main road y=50,
// side street 6-7 below node 2 (the BidirectionalDijkstra
// precedent: this is the same map, the same roads, a different
// hour).
const STREET_POS = {
  0: [20, 50],
  1: [120, 50],
  2: [220, 50],
  3: [320, 50],
  4: [420, 50],
  5: [520, 50],
  6: [220, 150],
  7: [220, 250],
};

// "0-1:4,0-2, ..." -> [[0,1,4],[0,2,1],...] — the
// GraphVisualizer parser (a weight after a colon, default 1;
// malformed entries are ignored; nodes must be 0..20).
function parseEdges(text) {
  const pairs = [];
  (text || '').split(',').forEach((entry) => {
    const compact = entry.replace(/\s+/g, '');
    const m = compact.match(/^(\d+)-(\d+)(?::(-?\d+))?$/);
    if (!m) return;
    const from = Number(m[1]);
    const to = Number(m[2]);
    const weight = m[3] !== undefined ? Number(m[3]) : 1;
    if (from < 0 || from > 20 || to < 0 || to > 20) return;
    if (!Number.isFinite(weight)) return;
    pairs.push([from, to, weight]);
  });
  return pairs;
}

function parseNodeId(text, fallback) {
  const n = Number(String(text ?? '').trim());
  return Number.isInteger(n) && n >= 0 && n <= 20 ? n : fallback;
}

function parseHour(text, fallback) {
  const n = Number(String(text ?? '').trim());
  return Number.isInteger(n) && n >= 0 && n <= 23 ? n : fallback;
}

// "1.5,1.5,1,3,5,..." -> [15, 15, 10, 30, 50, ...] (tenths —
// see the header comment). Returns null when the text is not a
// list of positive numbers with at most 1 decimal place.
function parseFactors(text) {
  const trimmed = String(text ?? '').trim();
  if (trimmed === '') return null;
  const parts = trimmed.split(',');
  const out = [];
  for (const part of parts) {
    const f = Number(part.trim());
    if (!Number.isFinite(f) || f <= 0) return null;
    const tenths = f * 10;
    if (Math.abs(tenths - Math.round(tenths)) > 1e-9) return null;
    out.push(Math.round(tenths));
  }
  return out;
}

function isRushHour(hour) {
  return hour >= 7 && hour <= 9;
}

function hourLabel(hour) {
  return `${hour}:00 ${isRushHour(hour) ? 'rush' : 'off-peak'}`;
}

// Circle layout fallback, used when the graph is not the demo
// street network — the Bridges precedent.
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

// Node positions for a graph: the fixed street map when every
// node has one, a circle otherwise.
function layoutNodes(ids) {
  const sorted = [...ids].sort((a, b) => a - b);
  if (sorted.every((id) => STREET_POS[id] !== undefined)) {
    return sorted.map((id) => ({
      id,
      value: id,
      x: STREET_POS[id][0],
      y: STREET_POS[id][1],
    }));
  }
  return circleLayout(sorted);
}

// Route + length from a trace, computed from the steps — never
// from message text. Length is the target's arrival time from
// its settle step; the path is the final step's `sorted`,
// validated against the edge list (starts at the source, ends
// at the target, consecutive nodes joined by an edge).
function routeFromTrace(traceSteps, start, target, edgeList) {
  if (!Array.isArray(traceSteps) || traceSteps.length === 0) {
    return { length: null, path: [] };
  }
  let length = null;
  for (const s of traceSteps) {
    if (
      s.line === 2 &&
      Array.isArray(s.highlight) &&
      s.highlight.length > 0 &&
      s.highlight[0] === target &&
      Array.isArray(s.data) &&
      s.data.length > 0
    ) {
      // data[0] is the arrival in tenths (design §A5).
      length = s.data[0] / 10;
    }
  }
  const edgeSet = new Set();
  (edgeList || []).forEach(([u, v]) => {
    edgeSet.add(`${Math.min(u, v)}-${Math.max(u, v)}`);
  });
  const finalStep = traceSteps[traceSteps.length - 1];
  let path = [];
  if (
    finalStep &&
    Array.isArray(finalStep.sorted) &&
    finalStep.sorted.length >= 2 &&
    finalStep.sorted[0] === start &&
    finalStep.sorted[finalStep.sorted.length - 1] === target
  ) {
    let valid = true;
    for (let i = 0; i + 1 < finalStep.sorted.length; i += 1) {
      const a = finalStep.sorted[i];
      const b = finalStep.sorted[i + 1];
      if (!edgeSet.has(`${Math.min(a, b)}-${Math.max(a, b)}`)) {
        valid = false;
        break;
      }
    }
    if (valid) path = finalStep.sorted;
  }
  return { length, path };
}

export default function TrafficVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=0-1:2,...&start=0
  // &target=5&hour=8&values=1.5,1.5,1,3,5,1,1,1,1,1,1&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's input (the DP precedent). Params that fail to parse
  // are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_EDGES,
  );
  const [startInput, setStartInput] = useState(
    shareParams.start !== undefined
      ? String(parseNodeId(shareParams.start, DEFAULT_START))
      : String(DEFAULT_START),
  );
  const [targetInput, setTargetInput] = useState(
    shareParams.target !== undefined
      ? String(parseNodeId(shareParams.target, DEFAULT_TARGET))
      : String(DEFAULT_TARGET),
  );
  const [hourInput, setHourInput] = useState(
    shareParams.hour !== undefined
      ? String(parseHour(shareParams.hour, DEFAULT_HOUR))
      : String(DEFAULT_HOUR),
  );
  const [factorsInput, setFactorsInput] = useState(
    shareParams.values !== undefined ? shareParams.values : DEFAULT_FACTORS,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The input the displayed trace was solved with — the canvas,
  // the compare fetch and the arrival captions read from here,
  // so editing the inputs after a run cannot mislabel the trace
  // (the LRU solvedOps precedent).
  const [solvedEdges, setSolvedEdges] = useState(null);
  const [solvedStart, setSolvedStart] = useState(null);
  const [solvedTarget, setSolvedTarget] = useState(null);
  const [solvedHour, setSolvedHour] = useState(null);
  const [solvedValues, setSolvedValues] = useState(null);
  // Off-peak compare (Phase 22 routing-compare pattern):
  // { rush: { length, path }, offPeak: { length, path } } keyed
  // by the run's hour, or null when the other fetch fails.
  const [compare, setCompare] = useState(null);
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

  // Off-peak compare: once a trace loads, run the same trip at
  // the other departure hour (rush ↔ off-peak) and read both
  // routes from the traces. A failed fetch hides the line
  // instead of showing a guess.
  useEffect(() => {
    if (steps.length === 0 || !solvedEdges || solvedHour === null) {
      setCompare(null);
      return undefined;
    }
    const otherHour = isRushHour(solvedHour) ? 10 : 8;
    let cancelled = false;
    const body = {
      graphEdges: solvedEdges,
      start: solvedStart,
      target: solvedTarget,
      index: otherHour,
    };
    if (solvedValues) body.values = solvedValues;
    postTrace('/api/graph/traffic', body)
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data.steps) ? data.steps : [];
        const mine = routeFromTrace(steps, solvedStart, solvedTarget, solvedEdges);
        const other = routeFromTrace(list, solvedStart, solvedTarget, solvedEdges);
        setCompare({
          [solvedHour]: mine,
          [otherHour]: other,
        });
      })
      .catch(() => {
        if (!cancelled) setCompare(null);
      });
    return () => {
      cancelled = true;
    };
    // Re-run when a new trace loads (steps identity changes);
    // solvedEdges/solvedStart/solvedTarget/solvedHour are set
    // in the same tick as steps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps]);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  // step.edges carries EFFECTIVE weights in tenths (design §A5);
  // divide by 10 once here so labels and rush factors render
  // minutes (a null weight stays null).
  const edges = step && Array.isArray(step.edges)
    ? step.edges.map((e) => ({ ...e, weight: e.weight == null ? null : e.weight / 10 }))
    : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];
  const sorted = step && Array.isArray(step.sorted) ? step.sorted : [];
  const isFinal = step && step.line === 0;

  // The departure hour of this run: the first step's data is
  // [departureHour, effectiveTenths] (design §A5) — the hour is
  // data[0]. Fall back to the solved input hour.
  const runHour = steps.length > 0 && Array.isArray(steps[0].data) && steps[0].data.length > 0
    ? steps[0].data[0]
    : solvedHour;

  // Arrival times so far, from the settle-step history
  // (line 2, highlight = [node], data = [arrival]).
  const arrivals = new Map();
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i += 1) {
    const s = steps[i];
    if (
      s.line === 2 &&
      Array.isArray(s.highlight) &&
      s.highlight.length > 0 &&
      Array.isArray(s.data) &&
      s.data.length > 0
    ) {
      // data[0] is the arrival in tenths (design §A5).
      arrivals.set(s.highlight[0], s.data[0] / 10);
    }
  }
  // The route, drawn green on the final step (the final step's
  // `sorted`, validated the same way as the compare).
  const route = isFinal
    ? routeFromTrace(steps, solvedStart, solvedTarget, solvedEdges).path
    : [];
  const pathEdgeKeys = new Set();
  for (let i = 0; i + 1 < route.length; i += 1) {
    const a = route[i];
    const b = route[i + 1];
    pathEdgeKeys.add(`${Math.min(a, b)}-${Math.max(a, b)}`);
  }
  // The edge being relaxed right now (line 3 steps highlight
  // exactly its two endpoints).
  const activeEdgeKey =
    step && step.line === 3 && highlighted.length === 2
      ? `${Math.min(highlighted[0], highlighted[1])}-${Math.max(highlighted[0], highlighted[1])}`
      : null;

  // Base weights (from the solved input) for the rush-factor
  // display: factor = effective / base.
  const baseWeights = new Map();
  if (solvedEdges) {
    solvedEdges.forEach(([u, v, w]) => {
      baseWeights.set(`${Math.min(u, v)}-${Math.max(u, v)}`, w);
    });
  }
  function factorLabel(edge) {
    const key = `${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`;
    const base = baseWeights.get(key);
    if (base === undefined || edge.weight == null || base === 0) return '';
    const f = edge.weight / base;
    if (Math.abs(f - 1) < 1e-9) return '';
    return ` ×${Number.isInteger(f) ? f : f.toFixed(1)}`;
  }

  // Nodes and edges come from the solved input (the layout is
  // the frontend's, not the backend's — the bidijkstra
  // precedent).
  const nodeIds = [];
  if (solvedEdges) {
    solvedEdges.forEach(([u, v]) => {
      if (!nodeIds.includes(u)) nodeIds.push(u);
      if (!nodeIds.includes(v)) nodeIds.push(v);
    });
  }
  const nodes = layoutNodes(nodeIds);
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  async function runSolve() {
    const graphEdges = parseEdges(input);
    if (graphEdges.length === 0) {
      setError('Enter at least one edge, e.g. "0-1:2,1-2:1".');
      return;
    }
    if (graphEdges.length > 12) {
      setError('At most 12 edges.');
      return;
    }
    if (graphEdges.some(([, , w]) => w <= 0)) {
      setError('Weights must be positive — traffic-aware Dijkstra needs non-negative weights.');
      return;
    }
    const start = parseNodeId(startInput, DEFAULT_START);
    const target = parseNodeId(targetInput, DEFAULT_TARGET);
    const ids = new Set();
    graphEdges.forEach(([u, v]) => {
      ids.add(u);
      ids.add(v);
    });
    if (!ids.has(start)) {
      setError(`Start node ${start} is not in the graph.`);
      return;
    }
    if (!ids.has(target)) {
      setError(`Target node ${target} is not in the graph.`);
      return;
    }
    if (start === target) {
      setError('Start and target must be different.');
      return;
    }
    const hour = parseHour(hourInput, DEFAULT_HOUR);
    if (String(hour) !== String(hourInput).trim()) {
      setError('Departure hour must be a whole number from 0 to 23.');
      return;
    }
    // Rush factors: blank means "all 1" (omit `values`); otherwise
    // one positive number per edge, at most 1 decimal place.
    let values;
    if (factorsInput.trim() !== '') {
      values = parseFactors(factorsInput);
      if (!values) {
        setError('Rush factors must be positive numbers with at most 1 decimal place, e.g. "1.5,1.5,1,3,5,1,1,1,1,1,1".');
        return;
      }
      if (values.length !== graphEdges.length) {
        setError(`Rush factors need one value per edge (${graphEdges.length} edges, got ${values.length}).`);
        return;
      }
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const body = { graphEdges, start, target, index: hour };
      if (values) body.values = values;
      const data = await postTrace('/api/graph/traffic', body);
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these edges.');
      }
      setSteps(list);
      setSolvedEdges(graphEdges);
      setSolvedStart(start);
      setSolvedTarget(target);
      setSolvedHour(hour);
      setSolvedValues(values ?? null);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedEdges(null);
      setSolvedStart(null);
      setSolvedTarget(null);
      setSolvedHour(null);
      setSolvedValues(null);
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
    if (arrivals.has(id)) return 'graph-node forward';
    return 'graph-node';
  }

  function edgeClass(edge) {
    const key = `${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`;
    if (activeEdgeKey && key === activeEdgeKey) return 'graph-edge augment';
    if (pathEdgeKeys.has(key)) return 'graph-edge path';
    return 'graph-edge';
  }

  function arrivalCaption(id) {
    return arrivals.has(id) ? String(arrivals.get(id)) : '–';
  }

  // The compare line, both runs in departure order (rush first).
  function compareLine() {
    if (!compare) return null;
    const hours = Object.keys(compare)
      .map((h) => Number(h))
      .sort((a, b) => a - b);
    const parts = hours.map((h) => {
      const r = compare[h];
      const via = r.path.length > 0 ? ` via ${r.path.join('-')}` : '';
      const len = r.length === null || r.length === undefined ? '?' : r.length;
      return `${h}:00 ${isRushHour(h) ? 'rush' : 'off-peak'}: ${len}${via}`;
    });
    return parts.join(' · ');
  }

  return (
    <section className="visualizer">
      <h2>Traffic-Aware Dijkstra <FavoriteButton moduleKey='traffic' /></h2>
      <p className="note">
        ETA with live traffic: the same trip at rush hour takes a
        different road. Each edge has a rush factor — the main
        roads slow down, and 2–3 jams — so departing at 8:00 the
        route avoids 2–3 and runs 0–1–2–4–5 (9 minutes), while at
        10:00 it is the plain shortest path 0–1–2–3–4–5 (7
        minutes). Edge labels show the effective weight, with the
        rush factor when it is not ×1. Distances under each node
        are arrival times in minutes.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Edges (e.g. 0-1:2, 1-2:1 — weight after a colon, max 12):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0-1:2,0-2:4,1-2:1,1-3:5,2-3:1,2-4:4,2-6:1,3-4:2,3-5:6,4-5:1,6-7:1"
          />
        </label>
        <label>
          Start:
          <input
            type="text"
            className="target-input"
            value={startInput}
            onChange={(e) => setStartInput(e.target.value)}
            placeholder="0"
          />
        </label>
        <label>
          Target:
          <input
            type="text"
            className="target-input"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder="5"
          />
        </label>
        <label>
          Departure hour (0–23):
          <input
            type="text"
            className="target-input"
            value={hourInput}
            onChange={(e) => setHourInput(e.target.value)}
            placeholder="8"
          />
        </label>
        <label>
          Rush factors, one per edge (blank = all ×1):
          <input
            type="text"
            value={factorsInput}
            onChange={(e) => setFactorsInput(e.target.value)}
            placeholder="e.g. 1.5,1.5,1,3,5,1,1,1,1,1,1"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Route'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'traffic',
            input,
            start: startInput,
            target: targetInput,
            hour: hourInput,
            values: factorsInput,
          })}
        />
        <TraceExportButton
          moduleKey='traffic'
          algorithm='Traffic-Aware Dijkstra'
          getParams={() => ({
            module: 'traffic',
            input,
            start: startInput,
            target: targetInput,
            hour: hourInput,
            values: factorsInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="traffic"
        currentInput={input}
        onLoad={setInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('graph', 'traffic')} />

      {!hasSteps && (
        <p className="empty-note">
          No route yet — enter edges, then click Find Route.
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
                <p className="empty-note">No graph yet — click Find Route.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Graph"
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
                            {factorLabel(edge)}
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
                        {node.id}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + NODE_RADIUS + 12}
                        className="graph-edge-label"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {arrivalCaption(node.id)}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
              {runHour !== null && (
                <p className="kmp-phase">
                  Departing {runHour}:00 — {isRushHour(runHour) ? 'rush hour' : 'off-peak'}
                </p>
              )}
              {route.length > 0 && (
                <p className="kmp-phase">
                  Route: {route.join(' → ')}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Traffic-Aware Dijkstra"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='traffic' subKey='traffic' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
          {/* Off-peak compare (Track B): both runs, from the
              traces. Hidden when the other fetch fails. */}
          {compare && compareLine() && (
            <p className="kmp-phase">{compareLine()}</p>
          )}
        </>
      )}
    </section>
  );
}
