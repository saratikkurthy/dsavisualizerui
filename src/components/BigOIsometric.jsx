import { useEffect, useRef, useState } from 'react';

// Big-O isometric visualizer (Phase 35) — frontend-only SVG in
// the style of byte-sized-algorithms' Big-O lesson: five block
// platforms on a diamond-grid floor, one cube = one step of
// work. n doubles/halves (buttons + slider, 1..64); the scene
// zooms smoothly (viewBox tween) so O(n²) always fits. Drawn
// cubes are capped per platform (256) with a "+N more" note.
// Spotlight mode dark-fills one growth class and fades the rest;
// O(n²) cubes get a hatched top face ("expensive").
//
// Controlled component: the parent owns n + spotlight (the
// lesson player seeds them from the current step's scene
// params and lets the learner play from there).

export const BIGO_MAX_N = 64;
export const BIGO_CUBE_CAP = 256;

// Growth classes in platform order. `steps(n)` is the exact step
// count; `footprint(n)` is [cols, rows] of cubes — area always
// equals steps, so one cube really is one step.
export const BIGO_CLASSES = [
  {
    key: 'const',
    label: 'O(1)',
    name: 'Constant',
    steps: () => 1,
    footprint: () => [1, 1],
  },
  {
    key: 'log',
    label: 'O(log n)',
    name: 'Logarithmic',
    steps: (n) => Math.floor(Math.log2(Math.max(1, n))) + 1,
    footprint: (n) => [Math.floor(Math.log2(Math.max(1, n))) + 1, 1],
  },
  {
    key: 'lin',
    label: 'O(n)',
    name: 'Linear',
    steps: (n) => n,
    footprint: (n) => [n, 1],
  },
  {
    key: 'nlogn',
    label: 'O(n log n)',
    name: 'Linearithmic',
    steps: (n) => n * (Math.floor(Math.log2(Math.max(1, n))) + 1),
    footprint: (n) => [n, Math.floor(Math.log2(Math.max(1, n))) + 1],
  },
  {
    key: 'quad',
    label: 'O(n²)',
    name: 'Quadratic',
    steps: (n) => n * n,
    footprint: (n) => [n, n],
  },
];

// Pseudocode line (1-based) for each spotlight, matching the
// big-o lesson's pseudocode in data/lessonsData.js.
export const BIGO_LINE_BY_SPOTLIGHT = {
  all: 0,
  const: 2,
  log: 4,
  lin: 6,
  nlogn: 8,
  quad: 10,
};

export function bigoSteps(key, n) {
  const cls = BIGO_CLASSES.find((c) => c.key === key);
  return cls ? cls.steps(n) : 0;
}

// --- Isometric geometry -------------------------------------------
// Grid coords (i, j) on the floor, height h in cubes.
// TILE_W/TILE_H: the diamond tile; CUBE_H: one cube's height.
const TILE_W = 36;
const TILE_H = 18;
const CUBE_H = 20;
const PLATFORM_GAP = 2; // grid units between platforms

function iso(i, j, h = 0) {
  return {
    x: (i - j) * (TILE_W / 2),
    y: (i + j) * (TILE_H / 2) - h * CUBE_H,
  };
}

function pointsAttr(pts) {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

// The three visible faces of the cube at (i, j), height 1.
function cubeFaces(i, j) {
  const top = [iso(i, j, 1), iso(i + 1, j, 1), iso(i + 1, j + 1, 1), iso(i, j + 1, 1)];
  const left = [iso(i, j + 1, 0), iso(i + 1, j + 1, 0), iso(i + 1, j + 1, 1), iso(i, j + 1, 1)];
  const right = [iso(i + 1, j, 0), iso(i + 1, j + 1, 0), iso(i + 1, j + 1, 1), iso(i + 1, j, 1)];
  return { top, left, right };
}

// Shrink a [cols, rows] footprint so cols*rows <= cap, keeping
// the aspect ratio roughly. Returns [drawnCols, drawnRows].
function cappedFootprint(cols, rows, cap) {
  if (cols * rows <= cap) return [cols, rows];
  const factor = Math.sqrt(cap / (cols * rows));
  let dc = Math.max(1, Math.floor(cols * factor));
  let dr = Math.max(1, Math.floor(rows * factor));
  while (dc * dr > cap) {
    if (dc >= dr && dc > 1) dc -= 1;
    else if (dr > 1) dr -= 1;
    else break;
  }
  return [dc, dr];
}

// Build the scene: platform origins along +i, cube list in
// painter's order (ascending i+j so near cubes draw last), and
// the floor rhombus + label anchors.
function buildScene(n) {
  const platforms = [];
  let originI = 0;
  let maxJ = 0;
  for (const cls of BIGO_CLASSES) {
    const [cols, rows] = cls.footprint(n);
    const [dc, dr] = cappedFootprint(cols, rows, BIGO_CUBE_CAP);
    const steps = cls.steps(n);
    const drawn = dc * dr;
    platforms.push({
      ...cls,
      originI,
      cols,
      rows,
      dc,
      dr,
      steps,
      drawn,
      more: steps - drawn,
    });
    originI += cols + PLATFORM_GAP;
    if (rows > maxJ) maxJ = rows;
  }
  const totalI = originI - PLATFORM_GAP;
  const cubes = [];
  for (const p of platforms) {
    for (let a = 0; a < p.dc; a += 1) {
      for (let b = 0; b < p.dr; b += 1) {
        const i = p.originI + a;
        const j = b;
        cubes.push({ key: p.key, i, j, depth: i + j });
      }
    }
  }
  cubes.sort((x, y) => x.depth - y.depth);
  const floor = [
    iso(-1.6, -1.6),
    iso(totalI + 1.6, -1.6),
    iso(totalI + 1.6, maxJ + 1.6),
    iso(-1.6, maxJ + 1.6),
  ];
  return { platforms, cubes, floor, totalI, maxJ };
}

function sceneViewBox(scene) {
  const xs = scene.floor.map((p) => p.x);
  const ys = scene.floor.map((p) => p.y);
  const minX = Math.min(...xs) - 30;
  const maxX = Math.max(...xs) + 30;
  // Labels float above the platforms — leave headroom.
  const minY = Math.min(...ys) - CUBE_H - 78;
  const maxY = Math.max(...ys) + 26;
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

// Smoothly tween the viewBox toward its target (the "zoom" when
// n changes). ~550 ms, easeOutCubic, rAF-driven.
function useTweenedViewBox(target) {
  const [current, setCurrent] = useState(target);
  const currentRef = useRef(target);
  const rafRef = useRef(null);

  useEffect(() => {
    const from = currentRef.current;
    const to = target;
    if (
      from.x === to.x &&
      from.y === to.y &&
      from.w === to.w &&
      from.h === to.h
    ) {
      return undefined;
    }
    const start = performance.now();
    const DURATION = 550;
    function tick(now) {
      const t = Math.min(1, (now - start) / DURATION);
      const e = 1 - Math.pow(1 - t, 3);
      const next = {
        x: from.x + (to.x - from.x) * e,
        y: from.y + (to.y - from.y) * e,
        w: from.w + (to.w - from.w) * e,
        h: from.h + (to.h - from.h) * e,
      };
      currentRef.current = next;
      setCurrent(next);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target.x, target.y, target.w, target.h]);

  return current;
}

export default function BigOIsometric({
  n,
  spotlight,
  onNChange,
  onSpotlightChange,
  interactive = true,
}) {
  const scene = buildScene(n);
  const target = sceneViewBox(scene);
  const vb = useTweenedViewBox(target);
  const spotlightActive = spotlight && spotlight !== 'all';

  function halve() {
    onNChange(Math.max(1, Math.floor(n / 2)));
  }
  function double() {
    onNChange(Math.min(BIGO_MAX_N, n * 2));
  }

  return (
    <div className="bigo">
      <svg
        className="bigo-svg"
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        role="img"
        aria-label={`Big-O platforms at n = ${n}: one cube is one step`}
      >
        <defs>
          {/* Diamond-grid floor tile. */}
          <pattern
            id="bigo-floor-pattern"
            width={TILE_W}
            height={TILE_H}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${TILE_W / 2} 0 L ${TILE_W} ${TILE_H / 2} L ${TILE_W / 2} ${TILE_H} L 0 ${TILE_H / 2} Z`}
              className="bigo-floor-line"
            />
          </pattern>
          {/* Hatched "expensive" fill for O(n²) top faces. */}
          <pattern
            id="bigo-hatch"
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="7" height="7" className="bigo-hatch-bg" />
            <line x1="0" y1="0" x2="0" y2="7" className="bigo-hatch-line" />
          </pattern>
        </defs>

        {/* Floor */}
        <polygon
          points={pointsAttr(scene.floor)}
          className="bigo-floor"
          fill="url(#bigo-floor-pattern)"
        />

        {/* Cubes, painter's order, grouped per platform for
            spotlight dimming. */}
        {scene.platforms.map((p) => {
          const dimmed = spotlightActive && spotlight !== p.key;
          const isSpot = spotlightActive && spotlight === p.key;
          const isQuad = p.key === 'quad';
          return (
            <g
              key={p.key}
              className={`${dimmed ? 'bigo-dim' : ''} ${isSpot ? 'bigo-spot' : ''}`}
            >
              {scene.cubes
                .filter((c) => c.key === p.key)
                .map((c) => {
                  const f = cubeFaces(c.i, c.j);
                  return (
                    <g key={`${c.i}-${c.j}`}>
                      <polygon points={pointsAttr(f.left)} className="bigo-cube-left" />
                      <polygon points={pointsAttr(f.right)} className="bigo-cube-right" />
                      <polygon
                        points={pointsAttr(f.top)}
                        className={isQuad ? 'bigo-cube-top-hatch' : 'bigo-cube-top'}
                        fill={isQuad ? 'url(#bigo-hatch)' : undefined}
                      />
                    </g>
                  );
                })}
            </g>
          );
        })}

        {/* Floating labels: notation + step count. Alternate
            heights so labels do not collide at small n. */}
        {scene.platforms.map((p, idx) => {
          const center = iso(p.originI + p.dc / 2, p.dr / 2, 1);
          const lift = idx % 2 === 0 ? 34 : 58;
          const dimmed = spotlightActive && spotlight !== p.key;
          return (
            <g key={`label-${p.key}`} className={dimmed ? 'bigo-dim' : ''}>
              <text
                x={center.x}
                y={center.y - lift}
                textAnchor="middle"
                className="bigo-label"
              >
                {p.label}
              </text>
              <text
                x={center.x}
                y={center.y - lift + 15}
                textAnchor="middle"
                className="bigo-label-steps"
              >
                {p.steps.toLocaleString()} step{p.steps === 1 ? '' : 's'}
                {p.more > 0 ? ` (+${p.more.toLocaleString()} more)` : ''}
              </text>
            </g>
          );
        })}
      </svg>

      {interactive && (
        <div className="bigo-controls">
          <div className="bigo-n-row">
            <span className="bigo-n-label">
              n = <strong>{n}</strong>
            </span>
            <button type="button" onClick={halve} disabled={n <= 1}>
              ÷ 2
            </button>
            <button type="button" onClick={double} disabled={n >= BIGO_MAX_N}>
              × 2
            </button>
            <input
              type="range"
              min="1"
              max={BIGO_MAX_N}
              value={n}
              onChange={(e) => onNChange(Number(e.target.value))}
              aria-label="Input size n"
              className="bigo-slider"
            />
          </div>
          <div className="bigo-spot-row" role="group" aria-label="Spotlight a growth class">
            <button
              type="button"
              className={!spotlightActive ? 'bigo-chip active' : 'bigo-chip'}
              onClick={() => onSpotlightChange('all')}
            >
              All
            </button>
            {BIGO_CLASSES.map((c) => (
              <button
                key={c.key}
                type="button"
                className={spotlight === c.key ? 'bigo-chip active' : 'bigo-chip'}
                onClick={() => onSpotlightChange(c.key)}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="bigo-counters" aria-live="polite">
            {BIGO_CLASSES.map((c) => (
              <span key={c.key} className="bigo-counter">
                {c.label}: <strong>{c.steps(n).toLocaleString()}</strong>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
