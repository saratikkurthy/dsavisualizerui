// ComplexityCard (Phase 14) — the Time + Space card shown next to
// the animation in every visualizer. Props: { entry } — one entry
// from getComplexity(), or null, in which case it renders nothing.
// The card is small on purpose: one row of two chips plus an
// optional one-line note, so it fits under the playback controls
// without pushing the canvas down. When `time` is an object it
// shows Best / Average / Worst rows (only the keys present).

export default function ComplexityCard({ entry }) {
  if (!entry) return null;

  const time = entry.time;
  const timeRows =
    time && typeof time === 'object'
      ? [
          ['Best', time.best],
          ['Average', time.average],
          ['Worst', time.worst],
        ].filter(([, value]) => value)
      : null;

  return (
    <div className="complexity-card">
      <div className="complexity-label">{entry.label}</div>
      <div className="complexity-chips">
        <div className="complexity-chip">
          <span className="complexity-chip-title">Time</span>
          {timeRows ? (
            <div className="complexity-rows">
              {timeRows.map(([key, value]) => (
                <div className="complexity-row" key={key}>
                  <span className="complexity-row-key">{key}</span>
                  <span className="complexity-value">{value}</span>
                </div>
              ))}
            </div>
          ) : (
            <span className="complexity-value">{time}</span>
          )}
        </div>
        <div className="complexity-chip">
          <span className="complexity-chip-title">Space</span>
          <span className="complexity-value">{entry.space}</span>
        </div>
      </div>
      {entry.note ? <p className="complexity-note">{entry.note}</p> : null}
    </div>
  );
}
