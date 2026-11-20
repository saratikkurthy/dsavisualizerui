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

// Stack visualizer — Visualgo layout: canvas (vertical boxes, TOP
// at the top) + pseudocode side by side, status line, then the media
// controls at the bottom. Input values are bottom→top, e.g. "1,2,3"
// means 3 is on top. After an operation the input is updated to the
// final stack, so Push/Pop can be repeated without retyping.

const PSEUDOCODE = {
  push: [
    'push(x)',
    '  top = top + 1',
    '  stack[top] = x',
    '  // x is now on top',
  ],
  pop: [
    'pop()',
    '  if stack is empty: error',
    '  x = stack[top]',
    '  top = top - 1',
    '  return x',
  ],
};

const DEFAULT_STACK = '1,2,3';
const DEFAULT_VALUE = '4';
const MAX_VALUES = 20;

function parseValues(text) {
  return text
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, MAX_VALUES);
}

export default function StackVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?values=1,2,3&value=4&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? (shareParams.values || DEFAULT_STACK),
  );
  const [valueInput, setValueInput] = useState(
    /^-?\d+(\.\d+)?$/.test(shareParams.value || '')
      ? shareParams.value
      : DEFAULT_VALUE,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState('push'); // 'push' | 'pop'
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
      runOperation('push');
    }
    // Mount-only: the share params never change during the
    // component's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;

  async function runOperation(op) {
    const values = parseValues(input);
    if (values.length === 0) {
      setError('Enter at least one number for the stack.');
      return;
    }
    let body = { values };
    if (op === 'push') {
      const value = Number(valueInput.trim());
      if (!Number.isFinite(value)) {
        setError('Enter a numeric value to push.');
        return;
      }
      body = { values, value };
    }
    setAction(op);
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/stack/${op}`, body);
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this operation.');
      }
      setSteps(list);
      playback.reset();
      // The final step holds the new stack — adopt it as the input
      // so the next Push/Pop starts from the result.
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

  // Box colour: the highlighted index (new top / about-to-pop) is
  // orange; a just-pushed index (in `swapped`) is red.
  function boxClass(index) {
    if (!step) return 'stack-box';
    if (step.swapped && step.swapped.includes(index)) {
      return 'stack-box changed';
    }
    if (step.highlight && step.highlight.includes(index)) {
      return 'stack-box highlighted';
    }
    return 'stack-box';
  }

  const codeLines = PSEUDOCODE[action];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  // Render top-first: the last array element is the top of the stack.
  const rendered = step ? [...step.data].reverse() : [];

  return (
    <section className="visualizer">
      <h2>Stack <FavoriteButton moduleKey='stack' /></h2>

      {/* Input row */}
      <div className="input-row">
        <label>
          Stack (comma-separated, bottom → top, max {MAX_VALUES}):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 1,2,3"
          />
        </label>
        <label>
          Value:
          <input
            type="text"
            className="target-input"
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
            placeholder="4"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={() => runOperation('push')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Push'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('pop')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Pop'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'stack',
            values: input,
            input,
            value: valueInput,
          })}
        />
        <TraceExportButton
          moduleKey='stack'
          algorithm='Stack'
          getParams={() => ({
            module: 'stack',
            values: input,
            input,
            value: valueInput,
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="stack" currentInput={input} onLoad={setInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('stack', 'stack')} />

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div
                className="stack-canvas"
                aria-label="Stack, top at the top"
              >
                {rendered.length === 0 && (
                  <p className="empty-note">Stack is empty.</p>
                )}
                {rendered.map((value, pos) => {
                  // pos 0 is the top; map back to the original index.
                  const index = step.data.length - 1 - pos;
                  const isTop = pos === 0;
                  return (
                    <div className="stack-row" key={index}>
                      <div
                        className={boxClass(index)}
                        title={`index ${index}: ${value}`}
                      >
                        {value}
                      </div>
                      {isTop && <span className="stack-top-label">TOP →</span>}
                    </div>
                  );
                })}
              </div>
            </div>
            <PseudocodePanel
              title={`Pseudocode — ${action === 'push' ? 'Push' : 'Pop'}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='stack' subKey={action} currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
