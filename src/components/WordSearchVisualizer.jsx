import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import BackendErrorPanel from './BackendErrorPanel.jsx';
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
import SavedInputsBar from './SavedInputsBar.jsx';
import CopyTraceButton from './CopyTraceButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';
import { validateWordSearch } from '../lib/validateInput.js';

// Word Search visualizer (Phase 29 — "Matrices v2"). Given a
// board of letters and a word, find the word by DFS: start at
// a cell matching the first letter, then step to a neighbour
// matching the next letter — neighbours tried up, right, down,
// left — never reusing a cell.
//
// Step contract (design §A, sim-verified): 11 steps for the
// demo — 1 build + 9 examinations + 1 final. Lines: build 2,
// examination 3, final 0 — the pseudocode's line 1 is the
// overview line. Nodes are the cells, id = r*C+c, value = the
// char code (65='A'), label = the single letter; no edges.
// Build data = [0] (matched length). Examination data = [k,
// matched 1/0] (k = the word index being matched); highlight
// = [the examined cell]; sorted = the path so far as cell
// ids. A no-match step renders its cell struck through — it is
// NOT added to sorted. Final data = [6] (the word length),
// sorted = the full path. The board is drawn from the nodes;
// the path reads from step.sorted and the match verdict from
// step.data — never from message text.
//
// The demo: board A,B,C,E;S,F,C,S;A,D,E,E, word "ABCCED",
// found along (0,0),(0,1),(0,2),(1,2),(2,2),(2,1), with 3
// dead ends: (0,3), (1,3), (2,3).

const PSEUDOCODE = [
  'word search: DFS from the first letter, trying neighbours up, right, down, left',
  'build: start at every cell matching the first letter (the demo starts at (0,0))',
  'examine the neighbour: match → step in and continue; no match → dead end, backtrack',
];

const DEFAULT_BOARD = 'A,B,C,E;S,F,C,S;A,D,E,E';
const DEFAULT_WORD = 'ABCCED';

// "board|word" -> { board, word }; a bare board keeps the
// default word. The board never contains "|", so the first
// "|" is the split (the MatrixMult precedent).
function parsePair(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const bar = raw.indexOf('|');
  if (bar < 0) return { board: raw, word: DEFAULT_WORD };
  return {
    board: raw.slice(0, bar).trim(),
    word: raw.slice(bar + 1).trim() || DEFAULT_WORD,
  };
}

function toPair(board, word) {
  return `${board}|${word}`;
}

export default function WordSearchVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=board|word&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's input (the DP precedent). Params that fail to parse
  // are ignored (the defaults are used).
  const shareParams = parseShareParams();
  const initial =
    parsePair(initialInput ?? shareParams.input) || {
      board: DEFAULT_BOARD,
      word: DEFAULT_WORD,
    };
  const [boardInput, setBoardInput] = useState(initial.board);
  const [wordInput, setWordInput] = useState(initial.word);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  // The inputs the displayed trace was solved with — the board
  // and the word panel read from here, so editing an input
  // after a run cannot mislabel the trace (the LRU solvedOps
  // precedent).
  const [solved, setSolved] = useState(null);
  const playback = usePlayback(steps);
  const celebrating = useCelebration(steps, playback.stepIndex);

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
  const stepIndex = playback.stepIndex;
  const nodes =
    step && Array.isArray(step.nodes) ? step.nodes : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const data = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const highlightedSet = new Set(highlighted);
  const sorted =
    step && Array.isArray(step.sorted) ? step.sorted : [];
  const sortedSet = new Set(sorted);
  const board = solved ? solved.board : [];
  const rows = board.length;
  const cols = rows > 0 ? board[0].length : 0;
  const isExam = step && step.line === 3;
  const isFinal = step && step.line === 0;
  // [k, matched] on examination steps; [word length] on the
  // final step; [0] on the build step.
  const examK = isExam && data.length >= 2 ? data[0] : null;
  const examMatched = isExam && data.length >= 2 ? data[1] : null;
  const word = solved ? solved.word : '';
  // Dead ends so far: the examined cells of no-match steps
  // up to and including this one (line 3, data[1] === 0).
  // They render struck through and are never in sorted.
  const deadSet = new Set();
  steps.slice(0, stepIndex + 1).forEach((s) => {
    if (
      s.line === 3 &&
      Array.isArray(s.data) &&
      s.data.length >= 2 &&
      s.data[1] === 0 &&
      Array.isArray(s.highlight)
    ) {
      s.highlight.forEach((id) => deadSet.add(id));
    }
  });
  // The path as letters, from sorted (the path so far).
  const pathLetters = sorted
    .map((id) => (byId[id] ? byId[id].label : '?'))
    .join(' → ');
  const pathCoords = sorted
    .map((id) => {
      if (cols === 0) return '?';
      return `(${Math.floor(id / cols)},${id % cols})`;
    })
    .join(', ');
  // The examined cell's letter and its (r, c).
  const examCell = highlighted.length > 0 ? highlighted[0] : null;
  const examLetter =
    examCell !== null && byId[examCell] ? byId[examCell].label : null;
  const examRc =
    examCell !== null && cols > 0
      ? [Math.floor(examCell / cols), examCell % cols]
      : null;

  async function runSolve() {
    const validationError = validateWordSearch(boardInput, wordInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setBackendError(null);
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/matrix/wordsearch', {
        word: boardInput.trim(),
        words: [wordInput.trim()],
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this search.');
      }
      setSteps(list);
      const parsedBoard = boardInput
        .trim()
        .split(';')
        .map((row) => row.split(',').map((cell) => cell.trim()));
      setSolved({ board: parsedBoard, word: wordInput.trim() });
      playback.reset();
    } catch (err) {
      setBackendError(err.message);
      setSteps([]);
      setSolved(null);
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  function cellClass(id) {
    if (sortedSet.has(id)) return 'dp-cell dp-final';
    if (highlightedSet.has(id)) return 'dp-cell dp-current';
    return 'dp-cell';
  }

  function cellStyle(id) {
    // Dead ends are struck through (the StringMatching
    // inline-style precedent) — never in sorted.
    if (deadSet.has(id) && !sortedSet.has(id)) {
      return { textDecoration: 'line-through', opacity: 0.6 };
    }
    return undefined;
  }

  return (
    <section className="visualizer">
      <h2>Word Search <FavoriteButton moduleKey='wordsearch' /></h2>
      <p className="note">
        Find the word by depth-first search: start at a cell
        matching the first letter, then step to a neighbour
        matching the next — neighbours tried up, right, down,
        left — never reusing a cell. The demo finds
        &quot;ABCCED&quot; with 3 dead ends.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Board (rows separated by &quot;;&quot;, letters by &quot;,&quot;):
          <input
            type="text"
            value={boardInput}
            onChange={(e) => setBoardInput(e.target.value)}
            placeholder="e.g. A,B,C,E;S,F,C,S;A,D,E,E"
          />
        </label>
        <label>
          Word:
          <input
            type="text"
            className="target-input"
            value={wordInput}
            onChange={(e) => setWordInput(e.target.value)}
            placeholder="ABCCED"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Find Word'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'wordsearch', input: toPair(boardInput, wordInput) })}
        />
        <TraceExportButton
          moduleKey='wordsearch'
          algorithm='Word Search'
          getParams={() => ({ module: 'wordsearch', input: toPair(boardInput, wordInput) })}
          steps={steps}
        />
      </div>

      <SavedInputsBar
        moduleKey="wordsearch"
        currentInput={toPair(boardInput, wordInput)}
        onLoad={(saved) => {
          const pair = parsePair(saved);
          if (pair) {
            setBoardInput(pair.board);
            setWordInput(pair.word);
          }
        }}
      />

      {error && <p className="error">{error}</p>}
      {backendError && (
        <BackendErrorPanel message={backendError} onRetry={runSolve} />
      )}

      <ComplexityCard entry={getComplexity('matrix', 'wordsearch')} />

      {!hasSteps && (
        <p className="empty-note">
          No search yet — enter a board and a word, then click Find Word.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Board + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="Board">
                  <tbody>
                    {Array.from({ length: rows }, (_, r) => (
                      <tr key={r}>
                        {Array.from({ length: cols }, (_, c) => {
                          const id = r * cols + c;
                          return (
                            <td
                              key={c}
                              className={cellClass(id)}
                              style={cellStyle(id)}
                            >
                              {byId[id] !== undefined
                                ? byId[id].label
                                : board[r][c]}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {isExam && examK !== null && examMatched !== null && examRc && (
                <p className="kmp-phase">
                  Matching &quot;{word}&quot;: index {examK} needs &apos;{word[examK]}&apos; — cell ({examRc[0]},{examRc[1]}) is &apos;{examLetter}&apos;:
                  {examMatched === 1
                    ? ` match, path grows to ${sorted.length} letter${sorted.length === 1 ? '' : 's'}.`
                    : ' no match — dead end, backtrack.'}
                </p>
              )}
              {sorted.length > 0 && (
                <p className="kmp-phase">
                  Path: <strong>{pathLetters}</strong> {pathCoords}
                </p>
              )}
              {deadSet.size > 0 && (
                <p className="kmp-phase">
                  Dead ends so far: {deadSet.size} ({[...deadSet].map((id) => `(${Math.floor(id / cols)},${id % cols})`).join(', ')}) — struck through, not part of the path.
                </p>
              )}
              {isFinal && sorted.length > 0 && (
                <p className="kmp-phase">
                  Found &quot;{word}&quot; — {word.length} letters, path {pathCoords}.
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Word Search"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='wordsearch' subKey='wordsearch' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
