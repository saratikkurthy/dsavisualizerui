// Call-stack scene for the Recursion lesson (Phase 35).
// `frames` is ordered bottom → top (first call first); the most
// recent call renders at the top, like the Stack visualizer.
// Frame: { call, note, state: 'active' | 'waiting' | 'returned',
// result? }. The active frame is the one currently executing;
// waiting frames are paused mid-call; a frame with `result`
// has just computed its return value.

export default function CallStackScene({ frames }) {
  const list = Array.isArray(frames) ? frames : [];
  const rendered = [...list].reverse();
  return (
    <div className="callstack" aria-label="Call stack, most recent call on top">
      {rendered.length === 0 && (
        <p className="empty-note">Call stack is empty — every call has returned.</p>
      )}
      {rendered.map((frame, pos) => {
        const isTop = pos === 0;
        const stateClass =
          frame.state === 'active'
            ? 'callstack-frame active'
            : frame.state === 'returned'
              ? 'callstack-frame returned'
              : 'callstack-frame waiting';
        return (
          <div className="callstack-row" key={`${frame.call}-${pos}`}>
            <div className={stateClass}>
              <span className="callstack-call">{frame.call}</span>
              <span className="callstack-note">{frame.note}</span>
              {frame.result !== undefined && frame.result !== null && (
                <span className="callstack-result">returns {frame.result}</span>
              )}
            </div>
            {isTop && <span className="callstack-top-label">TOP →</span>}
          </div>
        );
      })}
      {rendered.length > 0 && (
        <p className="callstack-caption">
          {rendered.length} frame{rendered.length === 1 ? '' : 's'} on the stack
        </p>
      )}
    </div>
  );
}
