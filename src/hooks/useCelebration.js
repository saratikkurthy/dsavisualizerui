import { useEffect, useRef, useState } from 'react';

// Celebration state for a trace visualizer: true for ~2 seconds
// when playback first reaches the final step of a trace, then
// false again. Fires once per completion — re-renders while sitting
// on the final step do not replay it, but resetting and playing to
// the end again does (the previous index was not the final step),
// and a newly loaded trace starts over (the steps array identity
// changed). Stepping back off the final step dismisses it early.
//
// Usage:
//   const celebrating = useCelebration(steps, playback.stepIndex);
//   {celebrating && <Confetti />}
export default function useCelebration(steps, stepIndex) {
  const [celebrating, setCelebrating] = useState(false);
  // Last (steps array, index) seen — used to detect the moment
  // playback ENTERS the final step, rather than merely being on it.
  const prevRef = useRef({ steps: null, index: -1 });
  const total = Array.isArray(steps) ? steps.length : 0;
  const isFinal = total > 1 && stepIndex === total - 1;

  useEffect(() => {
    const prev = prevRef.current;
    const enteredFinal =
      isFinal && !(prev.steps === steps && prev.index === total - 1);
    prevRef.current = { steps, index: stepIndex };
    if (enteredFinal) {
      setCelebrating(true);
      const timer = setTimeout(() => setCelebrating(false), 2000);
      return () => clearTimeout(timer);
    }
    // Not on the final step (stepped back, reset, or a new trace
    // loaded): make sure no celebration is showing.
    if (!isFinal) {
      setCelebrating(false);
    }
    return undefined;
  }, [isFinal, steps, stepIndex, total]);

  return celebrating;
}
