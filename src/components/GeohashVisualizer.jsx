import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import useCelebration from '../hooks/useCelebration.js';
import PlayerControls from './PlayerControls.jsx';
import Confetti from './Confetti.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';
import CodePanel from './CodePanel.jsx';
import ComplexityCard from './ComplexityCard.jsx';
import { getComplexity } from '../data/complexityData.js';
import ShareButton from './ShareButton.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import TraceExportButton from './TraceExportButton.jsx';
import CopyTraceButton from './CopyTraceButton.jsx';
import SavedInputsBar from './SavedInputsBar.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Geohash visualizer (Phase 22 — "How Google Maps Works") — how
// a map turns a latitude/longitude into a short string that names
// a grid cell, so "places near me" is a prefix lookup instead of
// a scan. The bits interleave: even bits bisect the longitude
// range, odd bits the latitude range, and every 5 bits emit one
// base32 character. One step per bit (line 3 for a longitude bit,
// line 4 for a latitude bit, `data` = the bits so far,
// `highlight` = [the latest bit], `aux` = [bits completed]) and
// one final step (line 0, `data` = all bits, `sorted` =
// [precision], message gives the hash and all 8 neighbours).
//
// The frontend decodes the bits into lat/lon bounds itself
// (standard geohash decode) and draws the shrinking cell on a
// world map plane, with the point plotted inside it. On the final
// step it draws the 3×3 grid of neighbour cells (centre
// highlighted) with the neighbour hashes labelled — the
// neighbours are computed by re-encoding the adjacent cell
// centres, the same method the backend uses, never by string
// manipulation.
//
// A lecture "Try it live" input is the plain 'lat,lon' string
// ('33.236,-96.786' — Prosper, TX, Babu's town); precision
// defaults to 6, so the tryIt needs nothing else.

const PSEUDOCODE = [
  'latRange = [-90, 90]; lonRange = [-180, 180]',
  'for i in 0 .. precision*5 - 1:',
  '    if i is even: bisect lonRange, bit = 1 if lon in upper half',
  '    else: bisect latRange, bit = 1 if lat in upper half',
  '    every 5 bits: emit a base32 character',
];

const B32 = '0123456789bcdefghjkmnpqrstuvwxyz';
const DEFAULT_LAT = '33.236';
const DEFAULT_LON = '-96.786';
const DEFAULT_PRECISION = '6';
const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;

// Standard geohash decode: the bits in step.data, interleaved
// longitude-first, narrow the lat/lon ranges to the cell.
function decodeBits(bits) {
  let latMin = -90;
  let latMax = 90;
  let lonMin = -180;
  let lonMax = 180;
  let isLon = true;
  (bits || []).forEach((bit) => {
    if (isLon) {
      const mid = (lonMin + lonMax) / 2;
      if (bit) lonMin = mid;
      else lonMax = mid;
    } else {
      const mid = (latMin + latMax) / 2;
      if (bit) latMin = mid;
      else latMax = mid;
    }
    isLon = !isLon;
  });
  return { latMin, latMax, lonMin, lonMax };
}

// Standard geohash encode (same bisection, interleaved
// longitude-first). Used for the neighbour cells: re-encode the
// adjacent cell centres, never string-manipulate the hash.
function encodePoint(lat, lon, precision) {
  let latMin = -90;
  let latMax = 90;
  let lonMin = -180;
  let lonMax = 180;
  let isLon = true;
  const bits = [];
  while (bits.length < precision * 5) {
    if (isLon) {
      const mid = (lonMin + lonMax) / 2;
      if (lon >= mid) {
        bits.push(1);
        lonMin = mid;
      } else {
        bits.push(0);
        lonMax = mid;
      }
    } else {
      const mid = (latMin + latMax) / 2;
      if (lat >= mid) {
        bits.push(1);
        latMin = mid;
      } else {
        bits.push(0);
        latMax = mid;
      }
    }
    isLon = !isLon;
  }
  let hash = '';
  for (let i = 0; i < bits.length; i += 5) {
    let v = 0;
    for (let j = 0; j < 5; j += 1) v = (v << 1) | bits[i + j];
    hash += B32[v];
  }
  return hash;
}

// The base32 characters completed so far (one per 5 bits).
function partialHash(bits) {
  let hash = '';
  for (let i = 0; i + 5 <= (bits || []).length; i += 5) {
    let v = 0;
    for (let j = 0; j < 5; j += 1) v = (v << 1) | bits[i + j];
    hash += B32[v];
  }
  return hash;
}

function parseLatLon(text) {
  const parts = String(text ?? '').split(',');
  if (parts.length !== 2) return null;
  const lat = Number(parts[0].trim());
  const lon = Number(parts[1].trim());
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return [String(lat), String(lon)];
}

export default function GeohashVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=33.236,-96.786
  // &precision=6&autorun=1. A lecture "Try it live" input takes
  // precedence over a share link's input (the DP precedent).
  // Params that fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const sharedLatLon = shareParams.input
    ? parseLatLon(shareParams.input)
    : null;
  const tryItLatLon = initialInput ? parseLatLon(initialInput) : null;
  const [latInput, setLatInput] = useState(
    tryItLatLon ? tryItLatLon[0] : sharedLatLon ? sharedLatLon[0] : DEFAULT_LAT,
  );
  const [lonInput, setLonInput] = useState(
    tryItLatLon ? tryItLatLon[1] : sharedLatLon ? sharedLatLon[1] : DEFAULT_LON,
  );
  const [precisionInput, setPrecisionInput] = useState(
    shareParams.precision !== undefined &&
      /^\d+$/.test(String(shareParams.precision))
      ? String(shareParams.precision)
      : DEFAULT_PRECISION,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The point the displayed trace was encoded for — the cell
  // bounds and the containment line read from here, so editing
  // the inputs after a run cannot mislabel the trace (the LRU
  // solvedOps precedent).
  const [solvedPoint, setSolvedPoint] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 encodes the point once on load. The ref guards
  // against a second run (StrictMode double-invokes effects in
  // development). runSolve is a hoisted function declaration, so
  // it is defined by the time this effect runs.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!autoRan.current && shareParams.autorun === '1') {
      autoRan.current = true;
      runSolve();
    }
    // Mount-only: the share params never change during the
    // component's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasSteps = steps.length > 0;
  const step = playback.currentStep;
  const bits = step && Array.isArray(step.data) ? step.data : [];
  const isFinal = step && step.line === 0;
  const precision = step && Array.isArray(step.sorted) && step.sorted.length > 0
    ? step.sorted[0]
    : Math.floor(bits.length / 5);
  const cell = decodeBits(bits);
  const hash = partialHash(bits);
  const lat = solvedPoint ? solvedPoint[0] : Number(latInput);
  const lon = solvedPoint ? solvedPoint[1] : Number(lonInput);
  const containsPoint =
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= cell.latMin &&
    lat <= cell.latMax &&
    lon >= cell.lonMin &&
    lon <= cell.lonMax;

  // Neighbour hashes (final step only): re-encode the adjacent
  // cell centres. Directions map to grid offsets [dx, dy] with
  // north up (dy -1 is the row above the centre).
  const neighbours = {};
  if (isFinal && bits.length > 0) {
    const dLat = cell.latMax - cell.latMin;
    const dLon = cell.lonMax - cell.lonMin;
    const cLat = (cell.latMin + cell.latMax) / 2;
    const cLon = (cell.lonMin + cell.lonMax) / 2;
    const defs = {
      N: [0, -dLat],
      S: [0, dLat],
      E: [dLon, 0],
      W: [-dLon, 0],
      NE: [dLon, -dLat],
      NW: [-dLon, -dLat],
      SE: [dLon, dLat],
      SW: [-dLon, dLat],
    };
    Object.entries(defs).forEach(([dir, [dLo, dLa]]) => {
      neighbours[dir] = encodePoint(cLat + dLa, cLon + dLo, precision);
    });
  }
  // The 3x3 grid, reading order top row to bottom row.
  const gridCells = isFinal
    ? [
        { dir: 'NW', hash: neighbours.NW, dx: -1, dy: -1 },
        { dir: 'N', hash: neighbours.N, dx: 0, dy: -1 },
        { dir: 'NE', hash: neighbours.NE, dx: 1, dy: -1 },
        { dir: 'W', hash: neighbours.W, dx: -1, dy: 0 },
        { dir: 'centre', hash, dx: 0, dy: 0 },
        { dir: 'E', hash: neighbours.E, dx: 1, dy: 0 },
        { dir: 'SW', hash: neighbours.SW, dx: -1, dy: 1 },
        { dir: 'S', hash: neighbours.S, dx: 0, dy: 1 },
        { dir: 'SE', hash: neighbours.SE, dx: 1, dy: 1 },
      ]
    : [];

  // World-map plane projection: lon -180..180 -> x 0..560,
  // lat 90..-90 -> y 0..320 (north up).
  const projX = (lo) => ((lo + 180) / 360) * SVG_WIDTH;
  const projY = (la) => ((90 - la) / 180) * SVG_HEIGHT;
  const cellX = projX(cell.lonMin);
  const cellY = projY(cell.latMax);
  const cellW = Math.max(projX(cell.lonMax) - cellX, 1);
  const cellH = Math.max(projY(cell.latMin) - cellY, 1);
  const pointX = projX(lon);
  const pointY = projY(lat);

  async function runSolve() {
    const latVal = Number(String(latInput).trim());
    if (!Number.isFinite(latVal) || latVal < -90 || latVal > 90) {
      setError('Latitude must be between -90 and 90.');
      return;
    }
    const lonVal = Number(String(lonInput).trim());
    if (!Number.isFinite(lonVal) || lonVal < -180 || lonVal > 180) {
      setError('Longitude must be between -180 and 180.');
      return;
    }
    const precVal = Number(String(precisionInput).trim());
    if (!Number.isInteger(precVal) || precVal < 1 || precVal > 12) {
      setError('Precision must be a whole number from 1 to 12.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/geo/geohash', {
        word: `${latVal},${lonVal}`,
        index: precVal,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this point.');
      }
      setSteps(list);
      setSolvedPoint([latVal, lonVal]);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedPoint(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  const fmt = (v) => v.toFixed(4);

  return (
    <section className="visualizer">
      <h2>Geohash <FavoriteButton moduleKey='geohash' /></h2>
      <p className="note">
        A geohash turns a latitude/longitude into a short string
        that names a grid cell: each bit halves the world in one
        direction, longitude first, and every five bits become one
        base32 character. Nearby places share a prefix, so
        &quot;places near me&quot; is a prefix lookup instead of
        a scan of every place on Earth. The cell on the map
        shrinks with each bit; on the final step the 3×3 grid
        shows the eight neighbouring cells.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Latitude (-90 to 90):
          <input
            type="text"
            className="target-input"
            value={latInput}
            onChange={(e) => setLatInput(e.target.value)}
            placeholder="33.236"
          />
        </label>
        <label>
          Longitude (-180 to 180):
          <input
            type="text"
            className="target-input"
            value={lonInput}
            onChange={(e) => setLonInput(e.target.value)}
            placeholder="-96.786"
          />
        </label>
        <label>
          Precision (1–12 chars):
          <input
            type="text"
            className="target-input"
            value={precisionInput}
            onChange={(e) => setPrecisionInput(e.target.value)}
            placeholder="6"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Encode Geohash'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'geohash',
            input: `${latInput},${lonInput}`,
            precision: precisionInput,
          })}
        />
        <TraceExportButton
          moduleKey='geohash'
          algorithm='Geohash'
          getParams={() => ({
            module: 'geohash',
            input: `${latInput},${lonInput}`,
            precision: precisionInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="geohash"
        currentInput={`${latInput},${lonInput}`}
        onLoad={(text) => {
          const parsed = parseLatLon(text);
          if (!parsed) return;
          setLatInput(parsed[0]);
          setLonInput(parsed[1]);
        }}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('string', 'geohash')} />

      {!hasSteps && (
        <p className="empty-note">
          No geohash yet — enter a latitude and longitude, then click Encode Geohash.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Canvas + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <svg
                className="graph-svg"
                width={SVG_WIDTH}
                height={SVG_HEIGHT}
                viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                role="img"
                aria-label="Geohash cell on a world map plane"
              >
                {/* The current cell, shrinking with each bit. */}
                <rect
                  x={cellX}
                  y={cellY}
                  width={cellW}
                  height={cellH}
                  fill="rgba(245, 158, 11, 0.18)"
                  stroke="#f59e0b"
                  strokeWidth={2}
                />
                {/* The point, plotted inside the cell. */}
                {Number.isFinite(pointX) && Number.isFinite(pointY) && (
                  <circle
                    cx={pointX}
                    cy={pointY}
                    r={5}
                    fill="#2563eb"
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                )}
              </svg>
              <p className="kmp-phase">
                Bits so far: {bits.length} · hash so far: &apos;{hash || '—'}&apos;
              </p>
              <p className="kmp-phase">
                Cell: lat [{fmt(cell.latMin)}, {fmt(cell.latMax)}] · lon [{fmt(cell.lonMin)}, {fmt(cell.lonMax)}]
              </p>
              <p className="kmp-phase">
                Point ({lat}, {lon}) is {containsPoint ? 'inside' : 'outside'} the cell.
              </p>
              {/* Neighbour grid on the final step: the centre cell
                  highlighted, each neighbour labelled with its
                  hash (re-encoded from the adjacent cell centre). */}
              {isFinal && gridCells.length === 9 && (
                <div className="aux-panel">
                  <p className="aux-title">Neighbour cells (centre highlighted):</p>
                  <svg
                    width={300}
                    height={180}
                    viewBox="0 0 300 180"
                    role="img"
                    aria-label="Neighbouring geohash cells"
                  >
                    {gridCells.map((c) => {
                      const x = (c.dx + 1) * 100;
                      const y = (c.dy + 1) * 60;
                      const isCentre = c.dx === 0 && c.dy === 0;
                      return (
                        <g key={c.dir}>
                          <rect
                            x={x + 2}
                            y={y + 2}
                            width={96}
                            height={56}
                            fill={isCentre ? '#22c55e' : 'var(--surface)'}
                            stroke={isCentre ? '#22c55e' : 'var(--border)'}
                            strokeWidth={1.5}
                          />
                          <text
                            x={x + 50}
                            y={y + 24}
                            textAnchor="middle"
                            dominantBaseline="central"
                            style={{
                              fill: isCentre ? '#052e16' : 'var(--text)',
                              fontSize: 12,
                              fontWeight: 700,
                            }}
                          >
                            {c.dir}
                          </text>
                          <text
                            x={x + 50}
                            y={y + 44}
                            textAnchor="middle"
                            dominantBaseline="central"
                            style={{
                              fill: isCentre ? '#052e16' : 'var(--text)',
                              fontSize: 13,
                            }}
                          >
                            {c.hash}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Geohash"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='geohash' subKey='geohash' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
