import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import useCelebration from '../hooks/useCelebration.js';
import PlayerControls from './PlayerControls.jsx';
import Confetti from './Confetti.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';
import ComplexityCard from './ComplexityCard.jsx';
import { getComplexity } from '../data/complexityData.js';
import ShareButton from './ShareButton.jsx';
import CopyTraceButton from './CopyTraceButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Hash Table visualizer — Visualgo layout: canvas (bucket rows) +
// pseudocode side by side, status line, then the media controls at
// the bottom. Capacity is fixed at 11 and always sent with the
// request. The hash function is h(v) = v mod 11 with linear probing.
// A step's `data` is the table array (null = empty bucket),
// `highlight` holds the bucket indexes being probed, `swapped`
// holds the bucket a key was just placed in. After a successful
// insert the keys input is updated (inserted value appended), so
// inserts can be repeated without retyping.

const PSEUDOCODE = {
  insert: [
    'insert(x)',
    '  probe buckets from h = hash(x)',
    '  place x in the first empty bucket',
    '  // done',
  ],
  search: [
    'search(target)',
    '  probe buckets from h = hash(target)',
    '  stop at an empty bucket (not found)',
    '  return target if found',
  ],
};

const CAPACITY = 11;
const DEFAULT_KEYS = '5,16,27';
const DEFAULT_VALUE = '38';
const DEFAULT_TARGET = '16';
const MAX_VALUES = 20;

function parseValues(text) {
  return text
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, MAX_VALUES);
}

export default function HashTableVisualizer({ initialInput }) {
  // Share link params (Phase 11):
  // ?values=5,16,27&value=38&target=16&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [input, setInput] = useState(
    initialInput ?? (shareParams.values || DEFAULT_KEYS),
  );
  const [valueInput, setValueInput] = useState(
    /^-?\d+(\.\d+)?$/.test(shareParams.value || '')
      ? shareParams.value
      : DEFAULT_VALUE,
  );
  const [targetInput, setTargetInput] = useState(
    /^-?\d+(\.\d+)?$/.test(shareParams.target || '')
      ? shareParams.target
      : DEFAULT_TARGET,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState('insert'); // 'insert' | 'search'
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
  const table = step && Array.isArray(step.data) ? step.data : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];
  const placed = step && Array.isArray(step.swapped) ? step.swapped : [];

  async function runOperation(op) {
    const values = parseValues(input);
    let body = { values, capacity: CAPACITY };
    if (op === 'insert') {
      const value = Number(valueInput.trim());
      if (!Number.isFinite(value)) {
        setError('Enter a numeric value to insert.');
        return;
      }
      body = { values, value, capacity: CAPACITY };
    } else {
      const target = Number(targetInput.trim());
      if (!Number.isFinite(target)) {
        setError('Enter a numeric target to search for.');
        return;
      }
      body = { values, target, capacity: CAPACITY };
    }
    setAction(op);
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/hash/${op}`, body);
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this operation.');
      }
      setSteps(list);
      playback.reset();
      // After a successful insert, append the value to the keys
      // input so the next insert starts from the same table.
      if (op === 'insert') {
        const last = list[list.length - 1];
        if (last && /Inserted/.test(last.message || '')) {
          const value = Number(valueInput.trim());
          setInput([...values, value].join(','));
        }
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

  function rowClass(index) {
    if (placed.includes(index)) return 'hash-row placed';
    if (highlighted.includes(index)) return 'hash-row highlighted';
    return 'hash-row';
  }

  return (
    <section className="visualizer">
      <h2>Hash Table</h2>
      <p className="note">
        Capacity {CAPACITY} — hash function h(v) = v mod {CAPACITY}, linear
        probing on collision.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Keys (comma-separated, max {MAX_VALUES}):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 5,16,27"
          />
        </label>
        <label>
          Value:
          <input
            type="text"
            className="target-input"
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
            placeholder="38"
          />
        </label>
        <label>
          Target:
          <input
            type="text"
            className="target-input"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder="16"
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
          onClick={() => runOperation('search')}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Search'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'hash',
            values: input,
            value: valueInput,
            target: targetInput,
          })}
        />
      </div>

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('hash', 'hash')} />

      {!hasSteps && (
        <p className="empty-note">No table yet — click Insert or Search.</p>
      )}

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              {table.length === 0 ? (
                <p className="empty-note">No table yet — click Insert or Search.</p>
              ) : (
                <div className="hash-table" aria-label="Hash table buckets">
                  {table.map((value, index) => (
                    <div key={index} className={rowClass(index)}>
                      <span className="hash-index">{index}</span>
                      <span className="hash-value">
                        {value === null || value === undefined
                          ? 'empty'
                          : value}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <PseudocodePanel
              title={`Pseudocode — Hash ${action === 'insert' ? 'Insert' : 'Search'}`}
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
          <CopyTraceButton steps={steps} />
        </>
      )}
    </section>
  );
}
