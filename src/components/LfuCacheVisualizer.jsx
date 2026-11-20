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

// LFU Cache visualizer (Phase 20) — mirrors LruCacheVisualizer
// (Phase 17): the op builder queues up to 10 ops ("put <key>
// <value>" or "get <key>") and sends them as `words` to
// /api/lfu/simulate with `capacity`. The difference is the
// eviction rule: the victim is the lowest frequency, ties broken
// by least-recently-used within that frequency. A step's `data`
// is the cache keys in eviction order (frequency ascending, then
// recency ascending); `aux` is the frequencies, aligned with
// `data`; `highlight` holds the key the op touched. Line-3 steps
// are get hits and put-updates and render green; line-4 steps
// are puts that evicted something.
// A lecture "Try it live" input is a comma-separated op list
// ('put 1 1,put 2 2,get 1,put 3 3,...'); capacity defaults to 2,
// the LeetCode 460 demo capacity.

const PSEUDOCODE = [
  'freq = {}; order = {}; minFreq = 1',
  'get(k): if k missing return -1',
  '  freq[k]++; move k to its freq list',
  'put(k, v): if full, evict LFU (LRU tie-break)',
  '  insert k with freq 1; minFreq = 1',
  'return value or -1',
];

const DEFAULT_CAPACITY = 2;
const DEFAULT_OPS = [
  { type: 'put', key: 1, value: 1 },
  { type: 'put', key: 2, value: 2 },
  { type: 'get', key: 1 },
  { type: 'put', key: 3, value: 3 },
  { type: 'get', key: 2 },
  { type: 'get', key: 3 },
  { type: 'put', key: 4, value: 4 },
  { type: 'get', key: 1 },
  { type: 'get', key: 3 },
  { type: 'get', key: 4 },
];
const MAX_OPS = 10;

function parseOps(text) {
  if (!text) return [];
  const ops = [];
  for (const token of String(text).split(',')) {
    const parts = token.trim().split(/\s+/).filter(Boolean);
    if (parts[0] === 'put' && parts.length === 3) {
      const key = Number(parts[1]);
      const value = Number(parts[2]);
      if (
        Number.isInteger(key) && key >= 0 && key <= 99 &&
        Number.isInteger(value) && value >= 0 && value <= 999
      ) {
        ops.push({ type: 'put', key, value });
      }
    } else if (parts[0] === 'get' && parts.length === 2) {
      const key = Number(parts[1]);
      if (Number.isInteger(key) && key >= 0 && key <= 99) {
        ops.push({ type: 'get', key });
      }
    }
  }
  return ops.slice(0, MAX_OPS);
}

function opsToString(ops) {
  return ops
    .map((o) =>
      o.type === 'put' ? `put ${o.key} ${o.value}` : `get ${o.key}`,
    )
    .join(',');
}

export default function LfuCacheVisualizer({ initialInput }) {
  // Share link params (Phase 11):
  // ?capacity=2&words=put+1+1,put+2+2&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's words (the DP precedent). Params that fail to parse
  // are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialOps = (() => {
    const fromInput = parseOps(initialInput);
    if (fromInput.length > 0) return fromInput;
    const fromShare = parseOps(shareParams.words);
    if (fromShare.length > 0) return fromShare;
    return DEFAULT_OPS;
  })();
  const [ops, setOps] = useState(initialOps);
  const [capacityInput, setCapacityInput] = useState(
    /^\d+$/.test(shareParams.capacity || '')
      ? shareParams.capacity
      : String(DEFAULT_CAPACITY),
  );
  const [opType, setOpType] = useState('put'); // 'put' | 'get'
  const [keyInput, setKeyInput] = useState('1');
  const [valueInput, setValueInput] = useState('1');
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The ops the displayed trace was solved with — the key:value
  // boxes read values from here, so editing the builder after a
  // run cannot mislabel the cache.
  const [solvedOps, setSolvedOps] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the queued ops once on load. The ref guards
  // against a second run (StrictMode double-invokes effects in
  // development). runSimulation is a hoisted function
  // declaration, so it is defined by the time this effect runs.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoRan.current && shareParams.autorun === '1') {
      autoRan.current = true;
      runSimulation();
    }
    // Mount-only: the share params never change during the
    // component's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const cacheKeys = step && Array.isArray(step.data) ? step.data : [];
  const frequencies = step && Array.isArray(step.aux) ? step.aux : [];
  const highlighted = step && Array.isArray(step.highlight)
    ? step.highlight
    : [];
  const isHit = step && step.line === 3;

  // Last put value per key, from the ops the trace was solved
  // with (fall back to the live builder when nothing ran yet).
  const valueByKey = {};
  (solvedOps || ops).forEach((o) => {
    if (o.type === 'put') valueByKey[o.key] = o.value;
  });

  // Saved inputs (Phase 19): the queued ops serialized the same
  // way the share link does (opsToString); loading parses them
  // back and replaces the queue (a bad string leaves it alone).
  function loadSavedLfu(text) {
    const parsed = parseOps(text);
    if (parsed.length > 0) setOps(parsed);
  }

  function addOp() {
    const key = Number(keyInput.trim());
    if (!Number.isInteger(key) || key < 0 || key > 99) {
      setError('Key must be an integer from 0 to 99.');
      return;
    }
    if (ops.length >= MAX_OPS) {
      setError(`At most ${MAX_OPS} ops — remove one first.`);
      return;
    }
    let op;
    if (opType === 'put') {
      const value = Number(valueInput.trim());
      if (!Number.isInteger(value) || value < 0 || value > 999) {
        setError('Value must be an integer from 0 to 999.');
        return;
      }
      op = { type: 'put', key, value };
    } else {
      op = { type: 'get', key };
    }
    setError('');
    setOps([...ops, op]);
  }

  function removeOp(index) {
    setOps(ops.filter((_, i) => i !== index));
  }

  async function runSimulation() {
    const capacity = Number(capacityInput.trim());
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 5) {
      setError('Capacity must be an integer from 1 to 5.');
      return;
    }
    if (ops.length === 0) {
      setError('Queue at least one op first.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/lfu/simulate', {
        capacity,
        words: ops.map((o) =>
          o.type === 'put' ? `put ${o.key} ${o.value}` : `get ${o.key}`,
        ),
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this simulation.');
      }
      setSteps(list);
      setSolvedOps(ops);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedOps(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  function cacheBoxClass(key) {
    if (!highlighted.includes(key)) return 'aux-box';
    return isHit ? 'aux-box seg-current seg-final' : 'aux-box seg-current';
  }

  return (
    <section className="visualizer">
      <h2>LFU Cache <FavoriteButton moduleKey='lfu' /></h2>
      <p className="note">
        Least Frequently Used: the next eviction victim is the key
        used fewest times, ties broken by least-recently-used
        within that frequency. The boxes are in eviction order —
        the first box is evicted next — and each box shows its
        frequency badge.
      </p>

      {/* Op builder */}
      <div className="input-row">
        <label>
          Capacity (1–5):
          <input
            type="text"
            className="target-input"
            value={capacityInput}
            onChange={(e) => setCapacityInput(e.target.value)}
            placeholder="2"
          />
        </label>
        <label>
          Op:
          <select
            value={opType}
            onChange={(e) => setOpType(e.target.value)}
          >
            <option value="put">put</option>
            <option value="get">get</option>
          </select>
        </label>
        <label>
          Key (0–99):
          <input
            type="text"
            className="target-input"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="1"
          />
        </label>
        {opType === 'put' && (
          <label>
            Value (0–999):
            <input
              type="text"
              className="target-input"
              value={valueInput}
              onChange={(e) => setValueInput(e.target.value)}
              placeholder="1"
            />
          </label>
        )}
        <button type="button" onClick={addOp}>
          Add
        </button>
        <button
          type="button"
          className="primary"
          onClick={runSimulation}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'lfu',
            capacity: capacityInput,
            words: opsToString(ops),
            input: opsToString(ops),
          })}
        />
        <TraceExportButton
          moduleKey='lfu'
          algorithm='LFU Cache'
          getParams={() => ({
            module: 'lfu',
            capacity: capacityInput,
            words: opsToString(ops),
            input: opsToString(ops),
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="lfu"
        currentInput={opsToString(ops)}
        onLoad={loadSavedLfu}
      />

      {/* Queued ops */}
      <div className="input-row">
        <span className="note">
          Queued ops ({ops.length}/{MAX_OPS}):
        </span>
        {ops.length === 0 && (
          <span className="note">none — add an op above.</span>
        )}
        {ops.map((o, i) => (
          <span key={i} className="note">
            {o.type === 'put'
              ? `put ${o.key} ${o.value}`
              : `get ${o.key}`}{' '}
            <button
              type="button"
              onClick={() => removeOp(i)}
              aria-label={`Remove op ${i + 1}`}
            >
              ×
            </button>
          </span>
        ))}
        {ops.length > 0 && (
          <button type="button" onClick={() => setOps([])}>
            Clear
          </button>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('lfu', 'lfu')} />

      {!hasSteps && (
        <p className="empty-note">
          No simulation yet — queue some ops, then click Run.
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
              {cacheKeys.length === 0 ? (
                <p className="empty-note">Cache is empty.</p>
              ) : (
                <div className="aux-panel">
                  <p className="aux-title">
                    Cache — eviction order (left = evicted next):
                  </p>
                  <div className="aux-boxes">
                    {cacheKeys.map((key, i) => (
                      <div className={cacheBoxClass(key)} key={i}>
                        <span className="aux-index">
                          {i === 0 ? 'Evict next' : `#${i + 1}`}
                        </span>
                        <span className="aux-value">
                          {key}
                          {': '}
                          {valueByKey[key] !== undefined
                            ? valueByKey[key]
                            : '?'}
                        </span>
                        <span className="aux-index">
                          {`freq ${frequencies[i] ?? '?'}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — LFU Cache"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='lfu' subKey='lfu' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
