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

// Suffix Automaton visualizer (Phase 26 — String Algorithms
// v2). A SAM is the smallest automaton that recognises every
// substring of a word: one state per set of end positions, with
// a suffix link to the state of the longest proper suffix.
//
// Step contract (design §A1 + §B NodeDto pin): 5 extension
// steps (line 2, one per character) + final (line 0) = 6 steps.
// Extension step: `highlight` = [the new state id] (or [new,
// clone] when a clone is created), `data` = [state count so
// far], `sorted` = [the last state id]. Final step: `data` =
// [distinct substrings], `sorted` = [last state]. `step.nodes`
// is one NodeDto per state created so far, in id order
// (`value` = the state's len, `label` = its longest string);
// `step.edges` = transitions (`weight` = null) plus suffix
// links (`weight` = -1, drawn dashed). A transition's label is
// the last character of the target node's label — sound because
// all incoming transitions to a SAM state share one label.
//
// The demo "baaba" builds with exactly one clone (state 4, of
// state 2, at the 3rd character 'a'): 7 states, 11 distinct
// substrings. Every number on screen comes from `data` /
// `sorted` / `nodes` / `edges` — never from message text. The
// states table's "new substrings" column is len[v] −
// len[link[v]] per state, summed on the final step.

const PSEUDOCODE = [
  '# suffix automaton: one state per set of end positions',
  'extend(c): add a new state for the whole prefix',
  '  if the split needs it, clone the state q',
  '  suffix links point to the longest proper suffix state',
];

const DEFAULT_WORD = 'baaba';
const MAX_WORD = 8;

function validWord(text) {
  return /^[a-z]{1,8}$/.test(text);
}

const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 17;

export default function SAMVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?word=baaba&autorun=1.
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
  // The word the displayed trace was built with — the longest
  // strings and the table read from here, so editing the input
  // after a run cannot mislabel the trace.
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
  const lastState = sorted.length > 0 ? sorted[0] : null;
  const highlightSet = new Set(highlighted);

  // Layout: one column per distinct len, states stacked inside
  // their column (the backend sends x = y = 0). Columns adapt
  // to the widest automaton the input allows (≤ 8 letters).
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

  // Suffix links (weight -1) and transitions (weight null).
  const suffixLinks = edges.filter((e) => e.weight === -1);
  const linkOf = {};
  suffixLinks.forEach((e) => {
    linkOf[e.from] = e.to;
  });
  // New substrings contributed by each state: len[v] −
  // len[link[v]] (the root contributes 0). Summed, they are
  // the distinct-substring count.
  function contribution(id) {
    const nd = byId[id];
    if (!nd || id === 0) return 0;
    const link = linkOf[id];
    const linkLen = link !== undefined && byId[link] ? byId[link].value : 0;
    return nd.value - linkLen;
  }
  const totalContribution = nodes.reduce(
    (sum, n) => sum + contribution(n.id),
    0,
  );

  // The clone, when this step created one: the extension step
  // highlights [new, clone].
  const cloneId =
    step && step.line === 2 && highlighted.length === 2
      ? highlighted[1]
      : null;
  const newId =
    step && step.line === 2 && highlighted.length >= 1
      ? highlighted[0]
      : null;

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
      const data = await postTrace('/api/string/sam', { word: w });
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
      <h2>Suffix Automaton <FavoriteButton moduleKey='sam' /></h2>
      <p className="note">
        The suffix automaton is the smallest automaton that
        recognises every substring of the word — one state per
        set of end positions. Solid edges are transitions
        (labelled by the character); dashed edges are suffix
        links to the longest proper suffix state. On the demo
        &lsquo;baaba&rsquo; the 3rd character clones state 2 into
        state 4: 7 states, 11 distinct substrings.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Word (1–8 lowercase letters):
          <input
            type="text"
            value={wordInput}
            onChange={(e) => setWordInput(e.target.value)}
            placeholder="e.g. baaba"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Build Automaton'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'sam', word: wordInput, input: wordInput })}
        />
        <TraceExportButton
          moduleKey='sam'
          algorithm='Suffix Automaton'
          getParams={() => ({ module: 'sam', word: wordInput, input: wordInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="sam" currentInput={wordInput} onLoad={setWordInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('string', 'sam')} />

      {!hasSteps && (
        <p className="empty-note">
          No automaton yet — enter a word, then click Build Automaton.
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
                <p className="empty-note">No states yet.</p>
              ) : (
                <svg
                  className="graph-svg"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                  role="img"
                  aria-label="Suffix automaton"
                >
                  {edges.map((e, i) => {
                    const from = nodePos(e.from);
                    const to = nodePos(e.to);
                    const isLink = e.weight === -1;
                    const toNode = byId[e.to];
                    // A transition's label is the last character
                    // of the target state's longest string.
                    const label =
                      !isLink && toNode && toNode.label
                        ? toNode.label.slice(-1)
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
                          {n.label === '' ? 'ε' : n.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
              {step.line === 2 && data.length >= 1 && (
                <p className="kmp-phase">
                  States: {data[0]}
                  {lastState !== null && byId[lastState]
                    ? ` — last state ${lastState} ('${byId[lastState].label || 'ε'}').`
                    : '.'}
                  {newId !== null ? ` New state ${newId}.` : ''}
                  {cloneId !== null ? ` Clone state ${cloneId} created.` : ''}
                </p>
              )}
              {isFinal && data.length >= 1 && (
                <p className="kmp-phase">
                  Distinct substrings: {data[0]} — each state
                  contributes len − len[link]; the contributions
                  sum to {totalContribution}.
                </p>
              )}
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="Automaton states">
                  <thead>
                    <tr>
                      <th scope="col">State</th>
                      <th scope="col">Longest string</th>
                      <th scope="col">len</th>
                      <th scope="col">Suffix link</th>
                      <th scope="col">New substrings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nodes.map((n) => (
                      <tr key={n.id}>
                        <td className={highlightSet.has(n.id) ? 'dp-cell dp-current' : 'dp-cell'}>
                          {n.id}
                        </td>
                        <td className="dp-cell">{n.label === '' ? 'ε' : n.label}</td>
                        <td className="dp-cell">{n.value}</td>
                        <td className="dp-cell">
                          {n.id === 0 ? '—' : linkOf[n.id] !== undefined ? linkOf[n.id] : '—'}
                        </td>
                        <td className="dp-cell">{contribution(n.id)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <PseudocodePanel
              title="Pseudocode — Suffix Automaton"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='sam' subKey='sam' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
