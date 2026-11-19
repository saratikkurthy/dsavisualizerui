// Shared media controls (Visualgo-style control bar under the canvas).
// Presentational only — all state lives in the usePlayback hook.
// Also renders the live stats row (Step X of Y, Comparisons, Swaps —
// counted from the trace up to the current step: line 2 is a
// comparison, line 3 is a swap/mutation) and the progress scrubber
// (drag to jump to any step; scrubbing pauses playback).
//
// Props:
//   isPlaying, onTogglePlay, onStepForward, onStepBack, onReset,
//   speed (ms per step), onSpeedChange(ms), stepIndex (0-based),
//   totalSteps, steps (the trace array, for the stats counts),
//   onGoTo(index) (jump to a step), disabled (true when no trace
//   is loaded).
export default function PlayerControls({
  isPlaying,
  onTogglePlay,
  onStepForward,
  onStepBack,
  onReset,
  speed,
  onSpeedChange,
  stepIndex,
  totalSteps,
  steps,
  onGoTo,
  disabled,
}) {
  const atStart = stepIndex <= 0;
  const atEnd = totalSteps > 0 && stepIndex >= totalSteps - 1;
  const shownStep = totalSteps > 0 ? stepIndex + 1 : 0;

  // Live counts up to and including the current step.
  const list = Array.isArray(steps) ? steps : [];
  let comparisons = 0;
  let swaps = 0;
  for (let i = 0; i <= stepIndex && i < list.length; i++) {
    if (list[i] && list[i].line === 2) comparisons++;
    else if (list[i] && list[i].line === 3) swaps++;
  }

  const max = Math.max(totalSteps - 1, 0);

  return (
    <div className="controls" role="group" aria-label="Playback controls">
      <div className="stats-row" aria-live="polite">
        <span>
          Step <strong>{shownStep}</strong> of <strong>{totalSteps}</strong>
        </span>
        <span>
          Comparisons: <strong>{comparisons}</strong>
        </span>
        <span>
          Swaps: <strong>{swaps}</strong>
        </span>
      </div>

      <div className="controls-row">
        <button
          type="button"
          className="primary"
          onClick={onTogglePlay}
          disabled={disabled || (!isPlaying && atEnd)}
        >
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <button
          type="button"
          onClick={onStepBack}
          disabled={disabled || atStart}
        >
          |◀ Step
        </button>
        <button
          type="button"
          onClick={onStepForward}
          disabled={disabled || atEnd}
        >
          Step ▶|
        </button>
        <button type="button" onClick={onReset} disabled={disabled}>
          Reset
        </button>
        <label className="speed">
          Speed: {speed} ms
          <input
            type="range"
            min="100"
            max="1000"
            step="50"
            value={speed}
            disabled={disabled}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            aria-label="Playback speed in milliseconds per step"
          />
        </label>
      </div>

      <div className="scrubber">
        <input
          type="range"
          min="0"
          max={max}
          step="1"
          value={stepIndex}
          disabled={disabled || totalSteps === 0}
          onChange={(e) => onGoTo && onGoTo(Number(e.target.value))}
          aria-label="Scrub to a step"
        />
      </div>
    </div>
  );
}
