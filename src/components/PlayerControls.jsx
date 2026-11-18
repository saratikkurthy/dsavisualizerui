// Shared media controls (Visualgo-style control bar under the canvas).
// Presentational only — all state lives in the usePlayback hook.
//
// Props:
//   isPlaying, onTogglePlay, onStepForward, onStepBack, onReset,
//   speed (ms per step), onSpeedChange(ms), stepIndex (0-based),
//   totalSteps, disabled (true when no trace is loaded).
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
  disabled,
}) {
  const atStart = stepIndex <= 0;
  const atEnd = totalSteps > 0 && stepIndex >= totalSteps - 1;
  const shownStep = totalSteps > 0 ? stepIndex + 1 : 0;

  return (
    <div className="controls" role="group" aria-label="Playback controls">
      <button
        type="button"
        className="primary"
        onClick={onTogglePlay}
        disabled={disabled || (!isPlaying && atEnd)}
      >
        {isPlaying ? '⏸ Pause' : '▶ Play'}
      </button>
      <button type="button" onClick={onStepBack} disabled={disabled || atStart}>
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
      <span className="step-counter">
        Step {shownStep} of {totalSteps}
      </span>
    </div>
  );
}
