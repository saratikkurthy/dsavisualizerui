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
import SavedInputsBar from './SavedInputsBar.jsx';
import CopyTraceButton from './CopyTraceButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Skip List visualizer (Phase 18) — Visualgo layout: tower
// canvas (SVG) + pseudocode side by side, status line, then the
// media controls at the bottom.
//
// A skip list is a sorted linked list with express lanes: each
// key is a tower whose height is drawn by coin flips (level 1
// plus one more per heads). Each step carries the towers as
// `nodes` [{id, value = key, x = sorted index 0-based,
// y = level 1-based, 1 = bottom}] and `edges` (horizontal
// forward links per level + vertical tower links). The header
// column is NOT a node — the frontend draws it. One step per
// insert (line 2), then the final step (line 0).
//
// Levels are random in a real skip list; this demo uses a fixed
// seed (Random(42)) so the trace is reproducible — the same
// values always draw the same heights.

const PSEUDOCODE = [
  'insert(k)',
  '  flip a coin for the level',
  '  link k in at each level',
  '  // level 1 is the full sorted list',
];

const DEFAULT_KEYS = '3,6,7,9,12';
const MAX_VALUES = 8;
const COL_WIDTH = 72;
const ROW_HEIGHT = 44;
const CELL_WIDTH = 56;
const CELL_HEIGHT = 30;
const HEADER_X = 50;
const TOP_MARGIN = 34;
const BOTTOM_MARGIN = 16;

function parseValues(text) {
  return text
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, MAX_VALUES);
}

export default function SkipListVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?values=3,6,7,9,12&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's values (the DP precedent). Params that fail to parse
  // are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? (shareParams.values || DEFAULT_KEYS),
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 inserts once on load. The ref guards against a
  // second run (StrictMode double-invokes effects in development).
  // runInsert is a hoisted function declaration, so it is defined
  // by the time this effect runs.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoRan.current && shareParams.autorun === '1') {
      autoRan.current = true;
      runInsert();
    }
    // Mount-only: the share params never change during the
    // component's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  // Columns: one per key (x = sorted index). The header column
  // sits one column-width left of the first key.
  const keyCount = nodes.length > 0 ? Math.max(...nodes.map((n) => n.x)) + 1 : 0;
  const maxLevel = nodes.length > 0 ? Math.max(...nodes.map((n) => n.y)) : 1;
  const svgWidth = HEADER_X + (keyCount + 1) * COL_WIDTH + 20;
  const svgHeight =
    TOP_MARGIN + maxLevel * ROW_HEIGHT + BOTTOM_MARGIN;

  function colX(sortedIndex) {
    return HEADER_X + (sortedIndex + 1) * COL_WIDTH;
  }
  // y = 1 is the bottom level.
  function rowY(level) {
    return (
      TOP_MARGIN + (maxLevel - level) * ROW_HEIGHT + ROW_HEIGHT / 2
    );
  }

  async function runInsert() {
    const values = parseValues(input);
    if (values.length === 0) {
      setError('Enter at least one key to insert.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/skiplist/insert', { values });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this insert.');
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

  return (
    <section className="visualizer">
      <h2>Skip List <FavoriteButton moduleKey='skiplist' /></h2>
      <p className="note">
        A sorted linked list with express lanes — each key is a
        tower, and higher levels skip ahead. Levels are random in a
        real skip list; this demo uses a fixed seed so the trace is
        reproducible.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Keys (comma-separated, inserted in order, max {MAX_VALUES}):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 3,6,7,9,12"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runInsert}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Insert'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'skiplist', values: input, input })}
        />
        <TraceExportButton
          moduleKey='skiplist'
          algorithm='Skip List'
          getParams={() => ({ module: 'skiplist', values: input, input })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="skiplist" currentInput={input} onLoad={setInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('skiplist', 'skiplist')} />

      {!hasSteps && (
        <p className="empty-note">
          No skip list yet — enter keys, then click Insert.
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
                <p className="empty-note">Skip list is empty.</p>
              ) : (
                <svg
                  className="bst-svg"
                  width={svgWidth}
                  height={svgHeight}
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  role="img"
                  aria-label="Skip list"
                >
                  {edges.map((edge, i) => {
                    const from = byId[edge.from];
                    const to = byId[edge.to];
                    if (!from || !to) return null;
                    return (
                      <line
                        key={`e-${i}`}
                        x1={colX(from.x)}
                        y1={rowY(from.y)}
                        x2={colX(to.x)}
                        y2={rowY(to.y)}
                        className="bst-edge"
                      />
                    );
                  })}
                  {/* Header column (frontend-drawn, not a node):
                      one empty cell per level, labelled "head". */}
                  {Array.from({ length: maxLevel }, (_, i) => {
                    const level = i + 1;
                    return (
                      <g key={`head-${level}`}>
                        <rect
                          x={HEADER_X - CELL_WIDTH / 2}
                          y={rowY(level) - CELL_HEIGHT / 2}
                          width={CELL_WIDTH}
                          height={CELL_HEIGHT}
                          rx={6}
                          className="bst-node"
                          style={{ opacity: 0.45 }}
                        />
                        {level === maxLevel && (
                          <text
                            x={HEADER_X}
                            y={rowY(level) - CELL_HEIGHT / 2 - 8}
                            className="bst-node-label"
                            textAnchor="middle"
                          >
                            head
                          </text>
                        )}
                      </g>
                    );
                  })}
                  {nodes.map((node) => {
                    const isHighlighted = highlighted.includes(node.id);
                    return (
                      <g key={node.id}>
                        <rect
                          x={colX(node.x) - CELL_WIDTH / 2}
                          y={rowY(node.y) - CELL_HEIGHT / 2}
                          width={CELL_WIDTH}
                          height={CELL_HEIGHT}
                          rx={6}
                          className={
                            isHighlighted ? 'bst-node highlighted' : 'bst-node'
                          }
                        />
                        <text
                          x={colX(node.x)}
                          y={rowY(node.y)}
                          className="bst-node-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {node.value}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Skip List Insert"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='skiplist' subKey='skiplist' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
