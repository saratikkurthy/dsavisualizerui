import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import usePlayback from '../hooks/usePlayback.js';
import useCelebration from '../hooks/useCelebration.js';
import PlayerControls from './PlayerControls.jsx';
import Confetti from './Confetti.jsx';
import PseudocodePanel from './PseudocodePanel.jsx';
import ShareButton from './ShareButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// A* pathfinding visualizer — Visualgo layout: canvas (grid) +
// pseudocode side by side, status line, then the media controls at
// the bottom. Each step carries the full grid as `table` (the same
// List<List<Integer>> as the knapsack table) with a state code per
// cell: 0 = free/unvisited, 1 = wall, 2 = in open set, 3 = closed /
// visited, 4 = current cell, 5 = path. `highlight` is [row, col] —
// the cell being processed. The backend moves 4-directionally with
// cost 1 per step and Manhattan distance as the heuristic.
//
// Before solving, the canvas shows the editable grid: click a cell
// to toggle a wall (start / goal cells cannot be walls). Changing
// any input or toggling a wall clears the trace, so the canvas goes
// back to edit mode. The default grid matches the backend test:
// 5x5, walls (1,1),(1,2),(1,3), start (0,0), goal (4,4) — path
// length 8.

const PSEUDOCODE = [
  'A*(grid, start, goal)',
  '  open = {start}, g[start] = 0',
  '  f = g + h — h is the Manhattan distance to the goal',
  '  pop the cell with the smallest f',
  '  if it is the goal: follow the path back',
  '  mark it closed, add its free neighbours to open',
];

const DEFAULT_ROWS = '5';
const DEFAULT_COLS = '5';
const DEFAULT_START = '0,0';
const DEFAULT_GOAL = '4,4';
const DEFAULT_WALLS = new Set(['1,1', '1,2', '1,3']);
const MIN_SIZE = 3;
const MAX_SIZE = 10;

function keyOf(r, c) {
  return `${r},${c}`;
}

// "1,2" -> [1, 2]; anything else -> null.
function parseCell(text) {
  const parts = text.split(',').map((s) => s.trim());
  if (parts.length !== 2) return null;
  const r = Number(parts[0]);
  const c = Number(parts[1]);
  if (!Number.isInteger(r) || !Number.isInteger(c)) return null;
  return [r, c];
}

export default function PathfindingVisualizer() {
  // Share link params (Phase 11):
  // ?rows=5&cols=5&walls=1,1;1,2;1,3&start=0,0&goal=4,4&autorun=1.
  // Params that fail to parse are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initialRows = (() => {
    const n = Number(shareParams.rows);
    return Number.isInteger(n) && n >= MIN_SIZE && n <= MAX_SIZE
      ? String(n)
      : DEFAULT_ROWS;
  })();
  const initialCols = (() => {
    const n = Number(shareParams.cols);
    return Number.isInteger(n) && n >= MIN_SIZE && n <= MAX_SIZE
      ? String(n)
      : DEFAULT_COLS;
  })();
  const initialStart = (() => {
    const cell = shareParams.start ? parseCell(shareParams.start) : null;
    return cell ? `${cell[0]},${cell[1]}` : DEFAULT_START;
  })();
  const initialGoal = (() => {
    const cell = shareParams.goal ? parseCell(shareParams.goal) : null;
    return cell ? `${cell[0]},${cell[1]}` : DEFAULT_GOAL;
  })();
  const initialWalls = (() => {
    if (!shareParams.walls) return DEFAULT_WALLS;
    const r = Number(initialRows);
    const c = Number(initialCols);
    const start = parseCell(initialStart);
    const goal = parseCell(initialGoal);
    const set = new Set();
    for (const entry of shareParams.walls.split(';')) {
      const cell = parseCell(entry);
      if (!cell) continue;
      if (cell[0] < 0 || cell[0] >= r || cell[1] < 0 || cell[1] >= c) continue;
      if (start && cell[0] === start[0] && cell[1] === start[1]) continue;
      if (goal && cell[0] === goal[0] && cell[1] === goal[1]) continue;
      set.add(keyOf(cell[0], cell[1]));
    }
    return set.size > 0 ? set : DEFAULT_WALLS;
  })();
  const [rowsInput, setRowsInput] = useState(initialRows);
  const [colsInput, setColsInput] = useState(initialCols);
  const [startInput, setStartInput] = useState(initialStart);
  const [goalInput, setGoalInput] = useState(initialGoal);
  const [walls, setWalls] = useState(initialWalls);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The rows/cols/start/goal the displayed trace was solved with —
  // kept separate from the inputs so editing an input after solving
  // cannot mislabel the grid.
  const [solved, setSolved] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 solves the grid once on load. The ref guards
  // against a second run (StrictMode double-invokes effects in
  // development). runSolve is a hoisted function declaration,
  // so it is defined by the time this effect runs.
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
  const table =
    step && Array.isArray(step.table) ? step.table : [];

  const rows = Number(rowsInput.trim());
  const cols = Number(colsInput.trim());
  const sizeOk =
    Number.isInteger(rows) &&
    Number.isInteger(cols) &&
    rows >= MIN_SIZE &&
    rows <= MAX_SIZE &&
    cols >= MIN_SIZE &&
    cols <= MAX_SIZE;
  const start = parseCell(startInput);
  const goal = parseCell(goalInput);

  // The grid as the backend sees it: 1 where a wall is, else 0.
  function buildGrid(r, c) {
    const grid = [];
    for (let i = 0; i < r; i++) {
      const row = [];
      for (let j = 0; j < c; j++) {
        row.push(walls.has(keyOf(i, j)) ? 1 : 0);
      }
      grid.push(row);
    }
    return grid;
  }

  function clearTrace() {
    if (steps.length > 0) {
      setSteps([]);
      setSolved(null);
      playback.reset();
    }
  }

  function toggleWall(r, c) {
    if (start && start[0] === r && start[1] === c) return;
    if (goal && goal[0] === r && goal[1] === c) return;
    const next = new Set(walls);
    if (next.has(keyOf(r, c))) next.delete(keyOf(r, c));
    else next.add(keyOf(r, c));
    setWalls(next);
    clearTrace();
  }

  function onRowsChange(value) {
    setRowsInput(value);
    clearTrace();
  }

  function onColsChange(value) {
    setColsInput(value);
    clearTrace();
  }

  function onStartChange(value) {
    setStartInput(value);
    clearTrace();
  }

  function onGoalChange(value) {
    setGoalInput(value);
    clearTrace();
  }

  async function runSolve() {
    if (!sizeOk) {
      setError(`Rows and columns must be whole numbers between ${MIN_SIZE} and ${MAX_SIZE}.`);
      return;
    }
    if (!start) {
      setError('Start must be "row,col" — e.g. 0,0.');
      return;
    }
    if (!goal) {
      setError('Goal must be "row,col" — e.g. 4,4.');
      return;
    }
    if (start[0] < 0 || start[0] >= rows || start[1] < 0 || start[1] >= cols) {
      setError('Start is outside the grid.');
      return;
    }
    if (goal[0] < 0 || goal[0] >= rows || goal[1] < 0 || goal[1] >= cols) {
      setError('Goal is outside the grid.');
      return;
    }
    if (walls.has(keyOf(start[0], start[1]))) {
      setError('Start is on a wall — click the cell to clear it.');
      return;
    }
    if (walls.has(keyOf(goal[0], goal[1]))) {
      setError('Goal is on a wall — click the cell to clear it.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/graph/astar', {
        grid: buildGrid(rows, cols),
        startCell: start,
        goalCell: goal,
      });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this grid.');
      }
      setSteps(list);
      setSolved({ rows, cols, start, goal });
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolved(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const codeLines = PSEUDOCODE;
  const activeLine =
    step && step.line >= 1 && step.line <= codeLines.length
      ? step.line
      : 0;

  // Which grid to draw: the trace table when steps exist, otherwise
  // the editable input grid.
  const displayRows = hasSteps && solved ? solved.rows : sizeOk ? rows : 5;
  const displayCols = hasSteps && solved ? solved.cols : sizeOk ? cols : 5;

  function cellState(r, c) {
    if (hasSteps && table.length > 0) {
      const row = table[r];
      if (row && row[c] != null) return row[c];
      return 0;
    }
    return walls.has(keyOf(r, c)) ? 1 : 0;
  }

  function cellClass(r, c) {
    const state = cellState(r, c);
    const isStart =
      (solved ? solved.start : start) &&
      (solved ? solved.start : start)[0] === r &&
      (solved ? solved.start : start)[1] === c;
    const isGoal =
      (solved ? solved.goal : goal) &&
      (solved ? solved.goal : goal)[0] === r &&
      (solved ? solved.goal : goal)[1] === c;
    // Start / goal keep their colours even when the trace covers
    // them (the goal is in the path, the start is closed).
    if (isStart) return 'pf-cell pf-start';
    if (isGoal) return 'pf-cell pf-goal';
    switch (state) {
      case 1:
        return 'pf-cell pf-wall';
      case 2:
        return 'pf-cell pf-open';
      case 3:
        return 'pf-cell pf-closed';
      case 4:
        return 'pf-cell pf-current';
      case 5:
        return 'pf-cell pf-path';
      default:
        return 'pf-cell pf-free';
    }
  }

  function cellLabel(r, c) {
    const isStart =
      (solved ? solved.start : start) &&
      (solved ? solved.start : start)[0] === r &&
      (solved ? solved.start : start)[1] === c;
    const isGoal =
      (solved ? solved.goal : goal) &&
      (solved ? solved.goal : goal)[0] === r &&
      (solved ? solved.goal : goal)[1] === c;
    if (isStart) return 'S';
    if (isGoal) return 'G';
    return '';
  }

  return (
    <section className="visualizer">
      <h2>Pathfinding — A* Search</h2>
      <p className="note">
        A* finds the shortest path on a grid — it is Dijkstra&apos;s
        search guided by a heuristic (Manhattan distance to the
        goal), so it heads straight for the goal instead of
        expanding in all directions.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Rows ({MIN_SIZE}–{MAX_SIZE}):
          <input
            type="text"
            className="target-input"
            value={rowsInput}
            onChange={(e) => onRowsChange(e.target.value)}
            placeholder="5"
          />
        </label>
        <label>
          Columns ({MIN_SIZE}–{MAX_SIZE}):
          <input
            type="text"
            className="target-input"
            value={colsInput}
            onChange={(e) => onColsChange(e.target.value)}
            placeholder="5"
          />
        </label>
        <label>
          Start (row,col):
          <input
            type="text"
            className="target-input"
            value={startInput}
            onChange={(e) => onStartChange(e.target.value)}
            placeholder="0,0"
          />
        </label>
        <label>
          Goal (row,col):
          <input
            type="text"
            className="target-input"
            value={goalInput}
            onChange={(e) => onGoalChange(e.target.value)}
            placeholder="4,4"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Solve'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'pathfinding',
            rows: rowsInput,
            cols: colsInput,
            walls: [...walls].join(';'),
            start: startInput,
            goal: goalInput,
          })}
        />
      </div>

      {error && <p className="error">{error}</p>}

      {!hasSteps && (
        <p className="empty-note">
          Click a cell to toggle a wall (start S and goal G cannot be
          walls), then click Solve.
        </p>
      )}

      {/* Canvas + pseudocode side by side */}
      <div className="viz-layout">
        <div className={celebrating ? 'canvas celebrating' : 'canvas'}>
          {celebrating && <Confetti />}
          <div
            className="pf-grid"
            style={{
              gridTemplateColumns: `repeat(${displayCols}, 40px)`,
            }}
            role="grid"
            aria-label="Pathfinding grid"
          >
            {Array.from({ length: displayRows }, (_, r) =>
              Array.from({ length: displayCols }, (_, c) => (
                <button
                  key={keyOf(r, c)}
                  type="button"
                  className={cellClass(r, c)}
                  onClick={() => {
                    if (!hasSteps) toggleWall(r, c);
                  }}
                  aria-label={`Cell ${r},${c}`}
                >
                  {cellLabel(r, c)}
                </button>
              )),
            )}
          </div>
          <p className="pf-legend">
            <span className="pf-legend-item pf-start">S start</span>
            <span className="pf-legend-item pf-goal">G goal</span>
            <span className="pf-legend-item pf-wall">wall</span>
            <span className="pf-legend-item pf-open">open set</span>
            <span className="pf-legend-item pf-closed">closed</span>
            <span className="pf-legend-item pf-current">current</span>
            <span className="pf-legend-item pf-path">path</span>
          </p>
        </div>
        <PseudocodePanel
          title="Pseudocode — A*"
          lines={codeLines}
          activeLine={activeLine}
        />
      </div>

      {/* Status line */}
      {hasSteps && step && (
        <p className="message">{step.message}</p>
      )}

      {/* Media controls at the bottom */}
      {hasSteps && (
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
      )}
    </section>
  );
}
