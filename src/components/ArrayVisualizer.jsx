import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import useCelebration from '../hooks/useCelebration.js';
import PlayerControls from './PlayerControls.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';
import CodePanel from './CodePanel.jsx';
import ComplexityCard from './ComplexityCard.jsx';
import { getComplexity } from '../data/complexityData.js';
import Confetti from './Confetti.jsx';
import ShareButton from './ShareButton.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import TraceExportButton from './TraceExportButton.jsx';
import SavedInputsBar from './SavedInputsBar.jsx';
import CopyTraceButton from './CopyTraceButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Array search visualizer (Linear / Binary) — Visualgo layout:
// canvas (boxes) + pseudocode side by side, status line, then the
// media controls at the bottom. Same Step JSON contract as sorting,
// but the array is drawn as boxes and only the probed index is
// highlighted (orange; green when the target is found).

const PSEUDOCODE = {
  linear: [
    'for i = 0 to n - 1',
    '  if a[i] == target',
    '    return i',
    '  // not found yet, keep going',
    'return -1 (not found)',
  ],
  binary: [
    'lo = 0; hi = n - 1',
    'while lo <= hi',
    '  mid = (lo + hi) / 2',
    '  if a[mid] == target: return mid',
    '  if a[mid] < target: lo = mid + 1',
    '  else: hi = mid - 1',
  ],
};

const DEFAULT_VALUES = '1,2,5,8,11,14';
const DEFAULT_TARGET = '8';
const MAX_VALUES = 20;

function parseValues(text) {
  return text
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n))
    .slice(0, MAX_VALUES);
}

export default function ArrayVisualizer({ initialInput }) {
  // Share link params (Phase 11):
  // ?algo=binary&values=1,2,5,8,11,14&target=8&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const [mode, setMode] = useState(() => {
    const algo = shareParams.algo;
    return algo === 'linear' || algo === 'binary' ? algo : 'linear';
  }); // 'linear' | 'binary'
  const [input, setInput] = useState(
    initialInput ?? (shareParams.values || DEFAULT_VALUES),
  );
  const [targetInput, setTargetInput] = useState(
    /^-?\d+(\.\d+)?$/.test(shareParams.target || '')
      ? shareParams.target
      : DEFAULT_TARGET,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 runs the visualizer once on load. The ref guards
  // against a second run (StrictMode double-invokes effects in
  // development). handleRun is a hoisted function declaration, so
  // it is defined by the time this effect runs.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoRan.current && shareParams.autorun === '1') {
      autoRan.current = true;
      handleRun();
    }
    // Mount-only: the share params never change during the
    // component's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const modeLabel = mode === 'linear' ? 'Linear Search' : 'Binary Search';

  async function handleRun() {
    const values = parseValues(input);
    const target = Number(targetInput.trim());
    if (values.length === 0) {
      setError('Enter at least one number, separated by commas.');
      return;
    }
    if (!Number.isFinite(target)) {
      setError('Enter a numeric target to search for.');
      return;
    }
    // Binary search needs a sorted array: sort a copy and tell the
    // user, so the values they typed are not silently reordered.
    const toSend =
      mode === 'binary' ? [...values].sort((a, b) => a - b) : values;
    if (mode === 'binary') {
      setInput(toSend.join(','));
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace(`/api/search/${mode}`, {
        values: toSend,
        target,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this input.');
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

  function handleModeChange(nextMode) {
    setMode(nextMode);
    setSteps([]);
    setError('');
    playback.reset();
  }

  // Box colour: the found index (in `sorted`, per the Step contract)
  // is green; the currently probed index is orange.
  function boxClass(index) {
    if (!step) return 'box';
    if (step.sorted && step.sorted.includes(index)) return 'box found';
    if (step.highlight && step.highlight.includes(index)) {
      return 'box probed';
    }
    return 'box';
  }

  const codeLines = PSEUDOCODE[mode];
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  return (
    <section className="visualizer">
      <h2>Array Search <FavoriteButton moduleKey='search' /></h2>

      {/* Search mode picker */}
      <div className="algo-picker" role="group" aria-label="Search algorithm">
        <button
          type="button"
          className={mode === 'linear' ? 'active' : ''}
          onClick={() => handleModeChange('linear')}
        >
          Linear Search
        </button>
        <button
          type="button"
          className={mode === 'binary' ? 'active' : ''}
          onClick={() => handleModeChange('binary')}
        >
          Binary Search
        </button>
      </div>

      {mode === 'binary' && (
        <p className="note">
          Binary search needs a sorted array — the values are sorted
          automatically before the search runs.
        </p>
      )}

      {/* Input row */}
      <div className="input-row">
        <label>
          Values (comma-separated, max {MAX_VALUES}):
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 1,2,5,8,11,14"
          />
        </label>
        <label>
          Target:
          <input
            type="text"
            className="target-input"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder="8"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={handleRun}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Run'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'search',
            algo: mode,
            values: input,
            input,
            target: targetInput,
          })}
        />
        <TraceExportButton
          moduleKey='search'
          algorithm='Array Search'
          getParams={() => ({
            module: 'search',
            algo: mode,
            values: input,
            input,
            target: targetInput,
          })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="search" currentInput={input} onLoad={setInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('search', mode)} />

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div
                className={celebrating ? 'boxes wave' : 'boxes'}
                aria-label="Array boxes"
              >
                {step.data.map((value, index) => (
                  <div
                    className={boxClass(index)}
                    key={index}
                    title={`index ${index}`}
                    style={{
                      // Stagger the celebration wave left to right.
                      animationDelay: celebrating
                        ? `${index * 55}ms`
                        : undefined,
                    }}
                  >
                    <span className="box-value">{value}</span>
                    <span className="box-index">{index}</span>
                  </div>
                ))}
              </div>
            </div>
            <PseudocodePanel
              title={`Pseudocode — ${modeLabel}`}
              lines={codeLines}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='search' subKey={mode} currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
