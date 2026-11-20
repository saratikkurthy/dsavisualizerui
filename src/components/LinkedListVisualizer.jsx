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

// Linked list visualizer — Visualgo layout: canvas (nodes as boxes
// with → arrows, "null" at the end) + pseudocode side by side,
// status line, then the media controls at the bottom. After Insert /
// Delete the input is updated to the final list, so operations can
// be repeated without retyping.

const PSEUDOCODE = {
  insert: [
    'insert(x, i)',
    '  walk to node i - 1',
    '  newNode.next = node.next',
    '  node.next = newNode',
    '  // x is now at index i',
  ],
  delete: [
    'delete(i)',
    '  walk to node i - 1',
    '  node.next = node.next.next',
    '  // node at index i is gone',
  ],
  search: [
    'search(target)',
    '  node = head',
    '  while node != null',
    '    if node.value == target: return node',
    '    node = node.next',
    '  return null (not found)',
  ],
};

const ACTION_LABELS = {
  insert: 'Insert',
  delete: 'Delete',
  search: 'Search',
};

const DEFAULT_LIST = '1,2,3,4';
const DEFAULT_VALUE = '5';
const DEFAULT_INDEX = '1';
const DEFAULT_TARGET = '3';
const MAX_VALUES = 20;

function parseValues(text) {
  return text
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, MAX_VALUES);
}

export default function LinkedListVisualizer({ initialInput }) {
  // Share link params (Phase 11):
  // ?values=1,2,3,4&value=5&index=1&target=3&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? (shareParams.values || DEFAULT_LIST),
  );
  const [valueInput, setValueInput] = useState(
    /^-?\d+(\.\d+)?$/.test(shareParams.value || '')
      ? shareParams.value
      : DEFAULT_VALUE,
  );
  const [indexInput, setIndexInput] = useState(
    /^-?\d+$/.test(shareParams.index || '')
      ? shareParams.index
      : DEFAULT_INDEX,
  );
  const [targetInput, setTargetInput] = useState(
    /^-?\d+(\.\d+)?$/.test(shareParams.target || '')
      ? shareParams.target
      : DEFAULT_TARGET,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState('insert'); // 'insert' | 'delete' | 'search'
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

  async function runOperation(op) {
    const values = parseValues(input);
    if (values.length === 0) {
      setError('Enter at least one number for the list.');
      return;
    }
    let body = { values };
    if (op === 'insert') {
      const value = Number(valueInput.trim());
      const index = Number(indexInput.trim());
      if (!Number.isFinite(value)) {
        setError('Enter a numeric value to insert.');
        return;
      }
      if (!Number.isInteger(index) || index < 0) {
        setError('Enter a non-negative integer index.');
        return;
      }
      body = { values, value, index };
    } else if (op === 'delete') {
      const index = Number(indexInput.trim());
      if (!Number.isInteger(index) || index < 0) {
        setError('Enter a non-negative integer index.');
        return;
      }
      body = { values, index };
    } else {
      const target = Number(targetInput.trim());
      if (!Number.isFinite(target)) {
        setError('Enter a numeric target to search for.');
        return;
      }
      body = { values, target };
    }
    setAction(op);
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/list/${op}`, body);
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this operation.');
      }
      setSteps(list);
      playback.reset();
      // The final step holds the new list — adopt it as the input
      // (a no-op for search) so the next operation starts from it.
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

  // Node colour: the node being visited is orange; the just-inserted
  // node (in `swapped`) is red; a found node (in `sorted`) is green.
  function nodeClass(index) {
    if (!step) return 'list-node';
    if (step.sorted && step.sorted.includes(index)) {
      return 'list-node found';
    }
    if (step.swapped && step.swapped.includes(index)) {
      return 'list-node changed';
    }
    if (step.highlight && step.highlight.includes(index)) {
      return 'list-node highlighted';
    }
    return 'list-node';
  }

  const codeLines = PSEUDOCODE[action];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  return (
    <section className="visualizer">
      <h2>Linked List <FavoriteButton moduleKey='list' /></h2>

      {/* Input row */}
      <div className="input-row">
        <label>
          List (comma-separated, max {MAX_VALUES}):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 1,2,3,4"
          />
        </label>
        <label>
          Value:
          <input
            type="text"
            className="target-input"
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
            placeholder="5"
          />
        </label>
        <label>
          Index:
          <input
            type="text"
            className="target-input"
            value={indexInput}
            onChange={(e) => setIndexInput(e.target.value)}
            placeholder="1"
          />
        </label>
        <label>
          Target:
          <input
            type="text"
            className="target-input"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder="3"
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
          onClick={() => runOperation('delete')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Delete'}
        </button>
        <button
          type="button"
          onClick={() => runOperation('search')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Search'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'list',
            values: input,
            input,
            value: valueInput,
            index: indexInput,
            target: targetInput,
          })}
        />
        <TraceExportButton
          moduleKey='list'
          algorithm='Linked List'
          getParams={() => ({
            module: 'list',
            values: input,
            input,
            value: valueInput,
            index: indexInput,
            target: targetInput,
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="list" currentInput={input} onLoad={setInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('list', 'list')} />

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="list-canvas" aria-label="Linked list nodes">
                {step.data.length === 0 && (
                  <p className="empty-note">List is empty.</p>
                )}
                {step.data.map((value, index) => (
                  <span className="list-node-wrap" key={index}>
                    <span
                      className={nodeClass(index)}
                      title={`index ${index}: ${value}`}
                    >
                      {value}
                    </span>
                    <span className="list-arrow" aria-hidden="true">→</span>
                  </span>
                ))}
                {step.data.length > 0 && (
                  <span className="list-null">null</span>
                )}
              </div>
            </div>
            <PseudocodePanel
              title={`Pseudocode — ${ACTION_LABELS[action]}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='list' subKey={action} currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
