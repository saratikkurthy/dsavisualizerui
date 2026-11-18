// Shared pseudocode panel shown beside the canvas (Visualgo-style).
// Props:
//   title — panel heading, e.g. "Pseudocode — Bubble Sort"
//   lines — array of pseudocode strings
//   activeLine — 1-based line to highlight; 0 or out of range
//     highlights nothing.
export default function PseudocodePanel({ title, lines, activeLine }) {
  const safeLines = Array.isArray(lines) ? lines : [];
  return (
    <div className="code-panel">
      <h3>{title}</h3>
      <ol>
        {safeLines.map((line, i) => (
          <li key={i} className={activeLine === i + 1 ? 'active' : ''}>
            <code>{line}</code>
          </li>
        ))}
      </ol>
    </div>
  );
}
