import { useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import useCelebration from '../hooks/useCelebration.js';
import PlayerControls from './PlayerControls.jsx';
import Confetti from './Confetti.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';

// Queue visualizer — Visualgo layout: canvas (horizontal boxes,
// FRONT on the left, REAR on the right) + pseudocode side by side,
// status line, then the media controls at the bottom. Input values
// are front→rear, e.g. "1,2,3" means 1 is at the front. After an
// operation the input is updated to the final queue, so Enqueue /
// Dequeue can be repeated without retyping.

const PSEUDOCODE = {
  enqueue: [
    'enqueue(x)',
    '  rear = rear + 1',
    '  queue[rear] = x',
    '  // x is now at the rear',
  ],
  dequeue: [
    'dequeue()',
    '  if queue is empty: error',
    '  x = queue[front]',
    '  front = front + 1',
    '  return x',
  ],
};

const DEFAULT_QUEUE = '1,2,3';
const DEFAULT_VALUE = '4';
const MAX_VALUES = 20;

function parseValues(text) {
  return text
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, MAX_VALUES);
}

export default function QueueVisualizer({ initialInput }) {
  const [input, setInput] = useState(initialInput ?? DEFAULT_QUEUE);
  const [valueInput, setValueInput] = useState(DEFAULT_VALUE);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState('enqueue'); // 'enqueue' | 'dequeue'
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;

  async function runOperation(op) {
    const values = parseValues(input);
    if (values.length === 0) {
      setError('Enter at least one number for the queue.');
      return;
    }
    let body = { values };
    if (op === 'enqueue') {
      const value = Number(valueInput.trim());
      if (!Number.isFinite(value)) {
        setError('Enter a numeric value to enqueue.');
        return;
      }
      body = { values, value };
    }
    setAction(op);
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/queue/${op}`, body);
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this operation.');
      }
      setSteps(list);
      playback.reset();
      // The final step holds the new queue — adopt it as the input
      // so the next Enqueue/Dequeue starts from the result.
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

  // Box colour: the highlighted index (new rear / about-to-leave
  // front) is orange; a just-enqueued index (in `swapped`) is red.
  function boxClass(index) {
    if (!step) return 'queue-box';
    if (step.swapped && step.swapped.includes(index)) {
      return 'queue-box changed';
    }
    if (step.highlight && step.highlight.includes(index)) {
      return 'queue-box highlighted';
    }
    return 'queue-box';
  }

  const codeLines = PSEUDOCODE[action];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  return (
    <section className="visualizer">
      <h2>Queue</h2>

      {/* Input row */}
      <div className="input-row">
        <label>
          Queue (comma-separated, front → rear, max {MAX_VALUES}):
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
          onClick={() => runOperation('enqueue')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Enqueue'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('dequeue')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Dequeue'}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="queue-canvas" aria-label="Queue, front on the left">
                <span className="queue-label">FRONT</span>
                <div className="queue-row">
                  {step.data.length === 0 && (
                    <p className="empty-note">Queue is empty.</p>
                  )}
                  {step.data.map((value, index) => (
                    <div
                      className={boxClass(index)}
                      key={index}
                      title={`index ${index}: ${value}`}
                    >
                      {value}
                    </div>
                  ))}
                </div>
                <span className="queue-label">REAR</span>
              </div>
            </div>
            <PseudocodePanel
              title={`Pseudocode — ${action === 'enqueue' ? 'Enqueue' : 'Dequeue'}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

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
        </>
      )}
    </section>
  );
}
