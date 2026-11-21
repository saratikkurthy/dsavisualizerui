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

// Voronoi Diagram visualizer (Phase 24 — Computational
// Geometry) — the plane split into one cell per site, where
// every point in a cell is nearer to that cell's site than to
// any other. Each cell is the bounding box clipped by the
// perpendicular-bisector half-plane against every other site
// (Sutherland–Hodgman), so a cell's edges all lie on
// bisectors and neighbouring cells share a bisector edge.
//
// Step contract (design §A4 + §B NodeDto pin): 12 clip steps
// (line 2 — one per (site, other-site) pair, sites in input
// order A, B, C, D, others in input order) + final (line 0)
// = 13 steps. `step.nodes` is the 4 sites as NodeDto {id,
// value:1 for the site being clipped, x, y, label:"A"…}.
// `step.data` = the CURRENT cell polygon flattened in
// HUNDREDTHS ([x1,y1,…] ×100, integers); `step.highlight` =
// [the site index being clipped]; `step.edges` = []. The
// final step's data is [] — the four finished cells are the
// last clip step of each site, accumulated from the trace
// (never parsed from the message). Cell areas are computed
// here by the shoelace formula; on the demo they sum to 100,
// the area of the [0,0,10,10] box. Numbers shown here come
// from data / nodes / highlight, never from message text.
//
// A lecture "Try it live" input is the points text; the demo
// defaults need nothing else.

const PSEUDOCODE = [
  '# Voronoi: clip the box by every bisector half-plane',
  'cell(site) = bounding box [0,0,10,10]',
  'for other in sites: cell = clip(cell, bisector(site, other))',
  'keep the side containing the site',
  'the four cells tile the box',
];

const DEFAULT_POINTS = '2,2;8,2;5,8;5,5';
const SVG_SIZE = 480;
const CELL_FILLS = [
  'rgba(37, 99, 235, 0.14)',
  'rgba(34, 197, 94, 0.14)',
  'rgba(245, 158, 11, 0.14)',
  'rgba(168, 85, 247, 0.14)',
];

// "2,2;8,2;..." -> [[2,2],[8,2],...]; malformed entries dropped.
function parsePoints(text) {
  const out = [];
  (text || '').split(';').forEach((entry) => {
    const parts = entry.trim().split(',');
    if (parts.length !== 2) return;
    const x = Number(parts[0].trim());
    const y = Number(parts[1].trim());
    if (Number.isFinite(x) && Number.isFinite(y)) out.push([x, y]);
  });
  return out;
}

// Flat hundredths [x1,y1,...] -> [[x1,y1],...] in box units.
function hundredthsToPoly(flat) {
  const out = [];
  for (let i = 0; i + 1 < flat.length; i += 2) {
    out.push([flat[i] / 100, flat[i + 1] / 100]);
  }
  return out;
}

// Shoelace area of a polygon.
function polyArea(poly) {
  let s = 0;
  for (let i = 0; i < poly.length; i += 1) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

const fmt = (n) => {
  // Round to hundredths, then drop trailing zeros so the design's
  // values read as pinned: 0.5, not 0.50.
  return String(Math.round(n * 100) / 100);
};

export default function VoronoiVisualizer({ initialInput }) {
  const shareParams = parseShareParams();
  const [pointsInput, setPointsInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_POINTS,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The sites the displayed trace was built with — the cell
  // labels read from here, so editing the inputs after a run
  // cannot mislabel the trace (the LRU solvedOps precedent).
  const [solvedPoints, setSolvedPoints] = useState(null);
  const playback = usePlayback(steps);
  const celebrating = useCelebration(steps, playback.stepIndex);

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
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;
  // Trace nodes arrive as NodeDto {id, value, x, y, label};
  // they are already the shape the drawing code uses.
  const nodes =
    step && Array.isArray(step.nodes) && step.nodes.length > 0
      ? step.nodes
      : (solvedPoints ?? parsePoints(pointsInput)).map(([x, y], i) => ({
          id: i,
          value: 0,
          x,
          y,
          label: String.fromCharCode(65 + i),
        }));
  const points = solvedPoints ?? parsePoints(pointsInput);

  // The cell being clipped on this step, from `data`
  // (hundredths). Empty on the final step.
  const currentCell = step && step.line === 2 ? hundredthsToPoly(data) : [];
  const clippingSite =
    highlighted.length > 0
      ? nodes.find((n) => n.id === highlighted[0])
      : null;
  // Finished cells so far: the last clip step of each site,
  // accumulated from the trace history. On the final step all
  // four are finished.
  const finishedCells = new Map();
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i += 1) {
    const s = steps[i];
    if (
      s.line === 2 &&
      Array.isArray(s.highlight) &&
      s.highlight.length > 0 &&
      Array.isArray(s.data) &&
      s.data.length > 0
    ) {
      finishedCells.set(s.highlight[0], hundredthsToPoly(s.data));
    }
  }
  const finishedAreas = [...finishedCells.entries()].map(([id, poly]) => ({
    id,
    area: polyArea(poly),
    vertices: poly.length,
  }));
  const totalArea = finishedAreas.reduce((n, c) => n + c.area, 0);

  // Fixed plot: the [0,0,10,10] bounding box.
  const projX = (x) => (x / 10) * SVG_SIZE;
  const projY = (y) => SVG_SIZE - (y / 10) * SVG_SIZE;
  const polyPoints = (poly) =>
    poly.map(([x, y]) => `${projX(x)},${projY(y)}`).join(' ');
  const cellText = (poly) =>
    poly.map(([x, y]) => `(${fmt(x)},${fmt(y)})`).join(', ');

  async function runSolve() {
    const pts = parsePoints(pointsInput);
    if (pts.length < 2) {
      setError('Enter at least 2 sites, e.g. "2,2;8,2".');
      return;
    }
    if (pts.length > 8) {
      setError('At most 8 sites.');
      return;
    }
    if (pts.some(([x, y]) => x < 0 || x > 10 || y < 0 || y > 10)) {
      setError('Each site is "x,y" with both coordinates between 0 and 10.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/geometry/voronoi', {
        word: pointsInput,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these sites.');
      }
      setSteps(list);
      setSolvedPoints(pts);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedPoints(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  const phaseLabel = !step
    ? ''
    : step.line === 2
      ? 'Clipping the cell by one bisector — the kept side contains the site.'
      : 'Done — the four cells tile the box.';

  return (
    <section className="visualizer">
      <h2>Voronoi Diagram <FavoriteButton moduleKey='voronoi' /></h2>
      <p className="note">
        One cell per site: every point in a cell is nearer to
        that site than to any other. Each cell is the [0,0,10,10]
        box clipped by the perpendicular bisector against every
        other site. On the demo, D sits in the middle, so its
        cell is the bounded triangle (0.5,6.5), (5,2), (9.5,6.5)
        — and the four cell areas sum to 100.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Sites (x,y;… — 2–8, inside 0–10):
          <input
            type="text"
            value={pointsInput}
            onChange={(e) => setPointsInput(e.target.value)}
            placeholder="e.g. 2,2;8,2;5,8;5,5"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Build Voronoi Diagram'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'voronoi',
            input: pointsInput,
          })}
        />
        <TraceExportButton
          moduleKey='voronoi'
          algorithm='Voronoi Diagram'
          getParams={() => ({
            module: 'voronoi',
            input: pointsInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="voronoi"
        currentInput={pointsInput}
        onLoad={setPointsInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('geometry', 'voronoi')} />

      {!hasSteps && (
        <p className="empty-note">
          No diagram yet — enter sites, then click Build Voronoi Diagram.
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
              <svg
                className="graph-svg"
                width={SVG_SIZE}
                height={SVG_SIZE}
                viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
                role="img"
                aria-label="Voronoi cells in the 10 by 10 box"
              >
                {/* The box border. */}
                <rect
                  x={0}
                  y={0}
                  width={SVG_SIZE}
                  height={SVG_SIZE}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth={2}
                />
                {/* Finished cells (from the trace history). */}
                {[...finishedCells.entries()].map(([id, poly]) => (
                  <polygon
                    key={`cell-${id}`}
                    points={polyPoints(poly)}
                    fill={CELL_FILLS[id % CELL_FILLS.length]}
                    stroke="#2563eb"
                    strokeWidth={1.5}
                  />
                ))}
                {/* The cell being clipped on this step (amber
                    outline over its current shape). */}
                {step.line === 2 && currentCell.length >= 3 && (
                  <polygon
                    points={polyPoints(currentCell)}
                    fill="rgba(245, 158, 11, 0.12)"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                  />
                )}
                {/* Sites. */}
                {nodes.map((n) => {
                  const isClipping =
                    clippingSite !== null && clippingSite !== undefined && n.id === clippingSite.id;
                  return (
                    <g key={`p-${n.id}`}>
                      <circle
                        className="graph-node"
                        cx={projX(n.x)}
                        cy={projY(n.y)}
                        r={isClipping ? 9 : 7}
                        fill="#dc2626"
                        stroke={isClipping ? '#f59e0b' : '#ffffff'}
                        strokeWidth={isClipping ? 3 : 1.5}
                      />
                      <text
                        x={projX(n.x)}
                        y={projY(n.y) - 13}
                        textAnchor="middle"
                        dominantBaseline="central"
                        style={{ fill: 'var(--text)', fontSize: 12, fontWeight: 700 }}
                      >
                        {n.label ?? String.fromCharCode(65 + n.id)} ({n.x}, {n.y})
                      </text>
                    </g>
                  );
                })}
              </svg>
              <p className="kmp-phase">{phaseLabel}</p>
              {clippingSite && step.line === 2 && (
                <p className="kmp-phase">
                  Clipping cell {clippingSite.label ?? String.fromCharCode(65 + clippingSite.id)} — {currentCell.length} vertices
                  {currentCell.length > 0 ? `: ${cellText(currentCell)}` : ''}.
                </p>
              )}
              {finishedAreas.length > 0 && (
                <p className="kmp-phase">
                  Cells finished: {finishedAreas.map(
                    (c) => `${String.fromCharCode(65 + c.id)} (${c.vertices} vertices, area ${c.area.toFixed(2)})`,
                  ).join(' · ')}.
                </p>
              )}
              {isFinal && finishedCells.size === nodes.length && (
                <p className="kmp-phase">
                  {[...finishedCells.entries()].map(([id, poly]) => (
                    `Cell ${String.fromCharCode(65 + id)}: ${cellText(poly)}`
                  )).join(' · ')}. Areas sum to {totalArea.toFixed(2)}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Voronoi Diagram"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='voronoi' subKey='voronoi' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
