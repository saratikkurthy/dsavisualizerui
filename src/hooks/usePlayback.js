import { useEffect, useRef, useState } from 'react';

// Shared playback logic for every visualizer (Visualgo-style media
// controls). Owns the step index, play/pause, speed and stepping, so
// no visualizer duplicates the timer code.
//
// Usage:
//   const playback = usePlayback(steps);
//   const second = usePlayback(otherSteps, { keyboard: false });
//   // playback.currentStep, playback.stepIndex, playback.isPlaying,
//   // playback.speed, playback.play/pause/togglePlay/stepForward/
//   // stepBack/reset/setSpeed/goTo
//
// The optional second argument disables the keyboard shortcuts
// (Phase 12, Compare mode: two playbacks on one page must not
// both answer to Space/arrows — the first keeps the shortcuts,
// the second does not). It defaults to on, so every existing
// caller is unchanged.
//
// Callers must call playback.reset() after loading a new trace, so
// the index goes back to step 0. Keyboard (Phase 19): App.jsx owns
// the keydown listener and dispatches 'dsa-shortcut' events — Space
// = play/pause, ArrowRight = step forward, ArrowLeft = step back,
// R = reset (ignored while typing in an input, textarea, select,
// button, link or contentEditable element).
export default function usePlayback(steps, { keyboard = true } = {}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(400); // ms per step
  const timerRef = useRef(null);

  const total = Array.isArray(steps) ? steps.length : 0;
  const currentStep =
    total > 0 ? steps[Math.min(stepIndex, total - 1)] : null;

  // Autoplay: advance one step every `speed` ms while playing.
  // Stops automatically at the last step.
  useEffect(() => {
    if (!isPlaying || total === 0) return undefined;
    if (stepIndex >= total - 1) {
      setIsPlaying(false);
      return undefined;
    }
    timerRef.current = setTimeout(() => {
      setStepIndex((i) => Math.min(i + 1, total - 1));
    }, speed);
    return () => clearTimeout(timerRef.current);
  }, [isPlaying, stepIndex, speed, total]);

  // Stop any pending timer when the component unmounts.
  useEffect(() => () => clearTimeout(timerRef.current), []);

  function play() {
    if (total > 0) setIsPlaying(true);
  }

  function pause() {
    setIsPlaying(false);
  }

  function togglePlay() {
    setIsPlaying((p) => !p);
  }

  function stepForward() {
    setIsPlaying(false);
    setStepIndex((i) => Math.min(i + 1, total - 1));
  }

  function stepBack() {
    setIsPlaying(false);
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  function reset() {
    setIsPlaying(false);
    setStepIndex(0);
  }

  // Jump straight to a step (the progress scrubber). Clamps to
  // [0, total - 1] and pauses playback while scrubbing, so the
  // timer does not fight the drag.
  function goTo(index) {
    setIsPlaying(false);
    if (total === 0) {
      setStepIndex(0);
      return;
    }
    const n = Number.isFinite(index) ? Math.floor(index) : 0;
    setStepIndex(Math.max(0, Math.min(n, total - 1)));
  }

// Keyboard shortcuts (shared by all visualizers). Skipped
  // when keyboard is false (Phase 12 Compare mode, second run).
  // Phase 19: App.jsx owns the only keydown listener — it ignores
  // typing targets (input / textarea / select / button / link /
  // contentEditable) and dispatches a 'dsa-shortcut' CustomEvent
  // with detail { action }. This hook only listens for that event,
  // so a shortcut can never fire twice: the hook used to listen
  // for keydown itself, and keeping both listeners would have
  // toggled play twice (a no-op) and stepped twice per keypress.
  // Only the mounted instance listens — a hidden component has no
  // listener — and Quiz / Challenge never use this hook at all, so
  // no shortcut can act on them.
  useEffect(() => {
    if (!keyboard) return undefined;
    function onShortcut(e) {
      const action = e.detail && e.detail.action;
      if (action === 'toggle') {
        togglePlay();
      } else if (action === 'stepForward') {
        stepForward();
      } else if (action === 'stepBack') {
        stepBack();
      } else if (action === 'reset') {
        reset();
      }
    }
    window.addEventListener('dsa-shortcut', onShortcut);
    return () => window.removeEventListener('dsa-shortcut', onShortcut);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, keyboard]);

  return {
    stepIndex,
    currentStep,
    isPlaying,
    speed,
    play,
    pause,
    togglePlay,
    stepForward,
    stepBack,
    reset,
    goTo,
    setSpeed,
  };
}
