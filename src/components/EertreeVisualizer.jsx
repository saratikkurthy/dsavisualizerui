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
import SavedInputsBar from './SavedInputsBar.jsx';
import CopyTraceButton from './CopyTraceButton.jsx';
import { parseShareParams } from '../lib/shareLink.js';

// Palindromic Tree (Eertree) visualizer (Phase 26 — String
// Algorithms v2). One node per distinct palindromic substring,
// plus two roots: the length −1 root and the empty root. A
// next-edge adds the same character on both sides of a
// palindrome; a suffix link points to the longest proper
// palindromic suffix.
//
// Step contract (design §A2 + §B NodeDto pin): 5 character
// steps (line 2, one per character) + final (line 0) = 6 steps.
// Character step: `highlight` = [the new node id] (or [the
// reused node id] when the palindrome already exists),
// `data` = [node count so far], `sorted` = [the longest
// suffix-palindrome's node id]. Final step: `data` = [distinct
// palindromes], `sorted` = [longest palindrome's node id].
// `step.nodes` is one NodeDto per tree node created so far, in
// id order (`value` = the node's len, `label` = the palindrome
// string, "−1" for the len −1 root, "ε" for the len 0 root);
// `step.edges` = next-edges (`weight` = null) plus suffix links
// (`weight` = -1, drawn dashed). A next-edge's label is the
// first character of the target node's label — a palindrome's
// first and last characters are the same.
//
// The demo "ababa" has 5 distinct palindromes (a, b, aba, bab,
// ababa) and the longest is "ababa". Every number on screen
// comes from `data` / `sorted` / `nodes` / `edges` — never from
// message text. A reused palindrome is detected from the trace
// itself: the node count does not grow from the previous step.

const PSEUDOCODE = [
  '# palindromic tree: one node per distinct palindrome',
  'add(c): find the longest suffix-palindrome c extends',
  '  new node for the new palindrome; link to its suffix',
  '  the two roots are the empty and the −1 palindromes',
];

const DEFAULT_WORD = 'ababa';
const MAX_WORD = 8;

function validWord(text) {
  return /^[a-z]{1,8}$/.test(text);
}

const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 17;

export default function EertreeVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?word=ababa&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's word. Params that fail to parse are ignored (the
  // defaults are used).
  const shareParams = parseShareParams();
  const initialWord =
    validWord(initialInput || '') ? initialInput
    : validWord(shareParams.word || '') ? shareParams.word
    : DEFAULT_WORD;
  const [wordInput, setWordInput] = useState(initialWord);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The word the displayed trace was built with — the table
  // reads from here, so editing the input after a run cannot
  // mislabel the trace.
  const [solvedWord, setSolvedWord] = useState('');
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
  const data = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const sorted =
    step && Array.isArray(step.sorted) ? step.sorted : [];
  const isFinal = step && step.line === 0;
  const nodes =
    step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges =
    step && Array.isArray(step.edges) ? step.edges : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const word = solvedWord || wordInput.trim() || DEFAULT_WORD;
  const longestId = sorted.length > 0 ? sorted[0] : null;
  const highlightSet = new Set(highlighted);

  // Layout: one column per distinct len, nodes stacked inside
  // their column (the backend sends x = y = 0). Columns adapt
  // to the widest tree the input allows (≤ 8 letters).
  const lens = [...new Set(nodes.map((n) => n.value))].sort((a, b) => a - b);
  const colOf = {};
  lens.forEach((len, i) => {
    colOf[len] = i;
  });
  const colCount = Math.max(1, lens.length);
  const colWidth =
    colCount > 1 ? (SVG_WIDTH - 120) / (colCount - 1) : 0;
  const inCol = {};
  nodes.forEach((n) => {
    (inCol[n.value] = inCol[n.value] || []).push(n.id);
  });
  function nodePos(id) {
    const nd = byId[id];
    if (!nd) return { x: SVG_WIDTH / 2, y: SVG_HEIGHT / 2 };
    const col = inCol[nd.value] || [id];
    const row = col.indexOf(id);
    const x = 60 + colOf[nd.value] * colWidth;
    const y =
      SVG_HEIGHT / 2 + (row - (col.length - 1) / 2) * 64;
    return { x, y };
  }

  // Suffix links (weight -1) and next-edges (weight null).
  const suffixLinks = edges.filter((e) => e.weight === -1);
  const linkOf = {};
  suffixLinks.forEach((e) => {
    linkOf[e.from] = e.to;
  });

  // A reused palindrome: the node count did not grow from the
  // previous step, so this step's highlighted node already
  // existed.
  const prevStep =
    playback.stepIndex > 0 ? steps[playback.stepIndex - 1] : null;
  const prevCount =
    prevStep && Array.isArray(prevStep.data) && prevStep.data.length > 0
      ? prevStep.data[0]
      : null;
  const reused =
    step && step.line === 2 && prevCount !== null && data.length > 0
      ? data[0] === prevCount
      : false;
  const currentNodeId = highlighted.length > 0 ? highlighted[0] : null;
  const currentNode =
    currentNodeId !== null ? byId[currentNodeId] : null;

  async function runSolve() {
    const w = wordInput.trim();
    if (!validWord(w)) {
      setError(
        'Enter a word of 1–8 lowercase letters (a–z only).',
      );
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/string/eertree', { word: w });
      const list = Array.isArray(data.steps) ? data.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for this word.');
      }
      setSteps(list);
      setSolvedWord(w);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedWord('');
      playback.reset();
    } finally {
      setLoading(false);
    }
  }

  const activeLine =
    step && step.line >= 1 && step.line <= PSEUDOCODE.length
      ? step.line
      : 0;

  return (
    <section className="visualizer">
      <h2>Palindromic Tree <FavoriteButton moduleKey='eertree' /></h2>
      <p className="note">
        The palindromic tree keeps one node per distinct
        palindromic substring, plus two roots (the empty
        palindrome and the length −1 palindrome). Solid edges add
        the same character on both sides; dashed edges are suffix
        links to the longest proper palindromic suffix. On the
        demo &lsquo;ababa&rsquo; there are 5 distinct palindromes
        and the longest is &lsquo;ababa&rsquo;.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Word (1–8 lowercase letters):
          <input
            type="text"
            value={wordInput}
            onChange={(e) => setWordInput(e.target.value)}
            placeholder="e.g. ababa"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Build Tree'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'eertree', word: wordInput, input: wordInput })}
        />
        <TraceExportButton
          moduleKey='eertree'
          algorithm='Palindromic Tree'
          getParams={() => ({ module: 'eertree', word: wordInput, input: wordInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="eertree" currentInput={wordInput} onLoad={setWordInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('string', 'eertree')} />

      {!hasSteps && (
        <p className="empty-note">
          No tree yet — enter a word, then click Build Tree.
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
              {nodes.length === 0 ? (
                <p className="empty-note">No nodes yet.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Palindromic tree"
                >
                  {edges.map((e, i) => {
                    const from = nodePos(e.from);
                    const to = nodePos(e.to);
                    const isLink = e.weight === -1;
                    const toNode = byId[e.to];
                    // A next-edge's label is the first character
                    // of the target palindrome (its first and
                    // last characters are the same).
                    const label =
                      !isLink && toNode && toNode.label
                        ? toNode.label.slice(0, 1)
                        : null;
                    return (
                      <g key={`e-${i}`}>
                        <line
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className={
                            isLink ? 'graph-edge failure' : 'graph-edge'
                          }
                        />
                        {label && (
                          <text
                            x={(from.x + to.x) / 2}
                            y={(from.y + to.y) / 2 - 8}
                            className="graph-edge-label"
                            textAnchor="middle"
                            dominantBaseline="central"
                          >
                            {label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                  {nodes.map((n) => {
                    const p = nodePos(n.id);
                    return (
                      <g key={`n-${n.id}`}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={NODE_RADIUS}
                          className={
                            highlightSet.has(n.id)
                              ? 'graph-node highlighted'
                              : 'graph-node'
                          }
                        />
                        <text
                          x={p.x}
                          y={p.y}
                          className="graph-node-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {n.id}
                        </text>
                        <text
                          x={p.x}
                          y={p.y + NODE_RADIUS + 12}
                          className="graph-edge-label"
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {n.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
              {step.line === 2 && data.length >= 1 && (
                <p className="kmp-phase">
                  Nodes: {data[0]}
                  {currentNode
                    ? reused
                      ? ` — palindrome '${currentNode.label}' already exists (node ${currentNode.id}) — no new node.`
                      : ` — new node ${currentNode.id} ('${currentNode.label}').`
                    : '.'}
                  {longestId !== null && byId[longestId]
                    ? ` Longest suffix-palindrome: '${byId[longestId].label}' (node ${longestId}).`
                    : ''}
                </p>
              )}
              {isFinal && data.length >= 1 && (
                <p className="kmp-phase">
                  Distinct palindromes: {data[0]}
                  {longestId !== null && byId[longestId]
                    ? ` — longest: '${byId[longestId].label}' (length ${byId[longestId].value}).`
                    : '.'}
                </p>
              )}
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="Palindromic tree nodes">
                  <thead>
                    <tr>
                      <th scope="col">Node</th>
                      <th scope="col">Palindrome</th>
                      <th scope="col">len</th>
                      <th scope="col">Suffix link</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nodes.map((n) => (
                      <tr key={n.id}>
                        <td className={highlightSet.has(n.id) ? 'dp-cell dp-current' : 'dp-cell'}>
                          {n.id}
                        </td>
                        <td className="dp-cell">{n.label}</td>
                        <td className="dp-cell">{n.value}</td>
                        <td className="dp-cell">
                          {n.id === 0 ? '—' : linkOf[n.id] !== undefined ? linkOf[n.id] : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <PseudocodePanel
              title="Pseudocode — Palindromic Tree"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='eertree' subKey='eertree' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
