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

// Min-Heap visualizer — Visualgo layout: canvas (SVG tree + array
// form) + pseudocode side by side, status line, then the media
// controls at the bottom. Steps carry BOTH the heap array (`data`)
// and the tree (`nodes` [{id, value, x, y}] and `edges` [{from, to}];
// node ids are array indexes). After an operation the input is
// updated to the final heap array, so operations can be repeated
// without retyping.

const PSEUDOCODE = {
  insert: [
    'insert(x)',
    '  compare x with its parent',
    '  swap x with parent while x < parent',
    '  // heap property restored',
  ],
  'extract-min': [
    'extractMin()',
    '  compare the root with its smaller child',
    '  swap the root down while it is larger',
    '  return the old minimum',
  ],
};

const DEFAULT_HEAP = '1,3,8,5,4';
const DEFAULT_VALUE = '2';
const MAX_VALUES = 20;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 18;

function parseValues(text) {
  return text
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, MAX_VALUES);
}

export default function HeapVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?values=1,3,8,5,4&value=2&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? (shareParams.values || DEFAULT_HEAP),
  );
  const [valueInput, setValueInput] = useState(
    /^-?\d+(\.\d+)?$/.test(shareParams.value || '')
      ? shareParams.value
      : DEFAULT_VALUE,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState('insert'); // 'insert' | 'extract-min'
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the default operation once on load. The ref
  // guards against a second run (StrictMode double-invokes effects
  // in development). runOperation is a hoisted function
  // declaration, so it is defined by the time this effect runs.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoRan.current && shareParams.autorun === '1') {
      autoRan.current = true;
      runOperation('insert');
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
  const heapArray = step && Array.isArray(step.data) ? step.data : [];

  // Map node id -> node, for drawing edges.
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });

  async function runOperation(op) {
    const values = parseValues(input);
    if (op === 'insert') {
      const value = Number(valueInput.trim());
      if (!Number.isFinite(value)) {
        setError('Enter a numeric value to insert.');
        return;
      }
      await runTrace(op, { values, value });
    } else {
      // Extract-min works on an empty heap too (the backend returns
      // the single "Heap is empty" step), so empty input is allowed.
      await runTrace(op, { values });
    }
  }

  async function runTrace(op, body) {
    setAction(op);
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/heap/${op}`, body);
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this operation.');
      }
      setSteps(list);
      playback.reset();
      // Adopt the final heap array as the input so the next
      // operation starts from the result.
      const last = list[list.length - 1];
      if (last && Array.isArray(last.data)) {
        setInput(last.data.join(','));
      }
    } catch (err) {
      setError(err.message);
      setSteps([]);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const codeLines = PSEUDOCODE[action];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  return (
    <section className="visualizer">
      <h2>Min-Heap <FavoriteButton moduleKey='heap' /></h2>

      {/* Input row */}
      <div className="input-row">
        <label>
          Heap array (comma-separated, level order, max {MAX_VALUES}):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 1,3,8,5,4"
          />
        </label>
        <label>
          Value:
          <input
            type="text"
            className="target-input"
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
            placeholder="2"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={() => runOperation('insert')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Insert'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('extract-min')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Extract-Min'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'heap',
            values: input,
            input,
            value: valueInput,
          })}
        />
        <TraceExportButton
          moduleKey='heap'
          algorithm='Min-Heap'
          getParams={() => ({
            module: 'heap',
            values: input,
            input,
            value: valueInput,
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="heap" currentInput={input} onLoad={setInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('heap', 'heap')} />

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {nodes.length === 0 ? (
                <p className="empty-note">Heap is empty.</p>
              ) : (
                <svg
                  className="bst-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Min-heap tree"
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
                        className="bst-edge"
                      />
                    );
                  })}
                  {nodes.map((node) => {
                    const isHighlighted = highlighted.includes(node.id);
                    return (
                      <g key={node.id}>
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={NODE_RADIUS}
                          className={
                            isHighlighted ? 'bst-node highlighted' : 'bst-node'
                          }
                        />
                        <text
                          x={node.x}
                          y={node.y}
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
              {/* Array form of the heap, under the tree */}
              {heapArray.length > 0 && (
                <div className="heap-array" aria-label="Heap as an array">
                  {heapArray.map((value, i) => (
                    <div
                      key={i}
                      className={
                        highlighted.includes(i)
                          ? 'box probed'
                          : 'box'
                      }
                      title={`index ${i}: ${value}`}
                    >
                      <span className="box-value">{value}</span>
                      <span className="box-index">{i}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <PseudocodePanel
              title={`Pseudocode — Heap ${action === 'insert' ? 'Insert' : 'Extract-Min'}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='heap' subKey={action} currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
