// Confetti burst shown over the canvas when a trace completes.
// Plain CSS keyframes, no dependency. The pieces are generated from
// a fixed seed, so their positions are stable across renders (the
// component itself only mounts while `celebrating` is true).
// Render inside a relatively-positioned `.canvas` — the burst is
// absolutely positioned over it and never intercepts clicks.

const COLORS = ['#4682b4', '#ff8c00', '#e74c3c', '#27ae60', '#f1c40f'];

// Deterministic pseudo-random generator (mulberry32).
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = (() => {
  const rand = mulberry32(20261118);
  return Array.from({ length: 28 }, (_, i) => ({
    left: rand() * 100, // % across the canvas
    delay: rand() * 0.35, // s before this piece starts falling
    duration: 1.3 + rand() * 0.7, // s to fall
    size: 6 + Math.floor(rand() * 6), // px
    color: COLORS[i % COLORS.length],
    round: rand() > 0.6,
  }));
})();

export default function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {PIECES.map((piece, i) => (
        <span
          key={i}
          className={`confetti-piece${piece.round ? ' round' : ''}`}
          style={{
            left: `${piece.left}%`,
            width: `${piece.size}px`,
            height: `${piece.size * (piece.round ? 1 : 0.6)}px`,
            backgroundColor: piece.color,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
