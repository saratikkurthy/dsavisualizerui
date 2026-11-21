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

// Suffix Trie visualizer (Phase 27 — String Matching v3). A
// suffix trie holds every suffix of a word in one trie, so
// every substring is a root-to-node path. Insert the suffixes
// longest-first; a suffix that is a prefix of an earlier
// suffix adds nothing — its path already exists.
//
// Step contract (design §A): 5 suffix steps (line 2, one per
// suffix) + final (line 0) = 6 steps. Suffix step i:
// `highlight` = the node ids created by that insertion ([] for
// a suffix that is already present), `data` = [node count so
// far]. Final step: `data` = [total nodes]. `step.nodes` is one
// NodeDto per trie node created so far (`value` = depth,
// `label` = the string); `step.edges` = transitions
// (`weight` = null). A transition's label is the last character
// of the target node's label.
//
// The demo "ababa" has 10 nodes (root + 9): suffix 0 creates
// 5 nodes, suffix 1 creates 4, and suffixes 2, 3, 4 create
// nothing ("already present"). Every number on screen comes
// from `data` / `highlight` / `nodes` / `edges` — never from
// message text. "Already present" is detected from the trace
// itself: a suffix step with an empty highlight created no
// nodes.

const PSEUDOCODE = [
  '# suffix trie: insert every suffix into one trie',
  'insert(suffix): walk the trie, creating missing nodes',
  'a suffix already present creates no new nodes',
  'the trie holds every substring as a root-to-node path',
];

const DEFAULT_WORD = 'ababa';
const MAX_WORD = 12;

function validWord(text) {
  return /^[a-z]{1,12}$/.test(text);
}

const SVG_WIDTH = 560;
const SVG_HEIGHT = 320;
const NODE_RADIUS = 17;

export default function SuffixTrieVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?word=ababa&autorun=1.
  // A lecture "Try it live" input takes precedence over a share
  // link's word. Params that fail to parse are ignored (the
  // defaults are used).
  const shareParams = parseShareParams();
  const initialWord =
    validWord(initialInput || '') ? initialInput
    : validWord(shareParams.word || '') ? shareParams.word
    : validWord(shareParams.input || '') ? shareParams.input
    : DEFAULT_WORD;
  const [wordInput, setWordInput] = useState(initialWord);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The word the displayed trace was built with — the suffix
  // table reads from here, so editing the input after a run
  // cannot mislabel the trace.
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
  const nodes =
    step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges =
    step && Array.isArray(step.edges) ? step.edges : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  const word = solvedWord || wordInput.trim() || DEFAULT_WORD;
  const isFinal = step && step.line === 0;
  const isSuffixStep = step && step.line === 2;
  const highlightSet = new Set(highlighted);

  // The suffix being inserted on this step: the ordinal of this
  // suffix step among the suffix steps seen so far. -1 on the
  // final step.
  let suffixIndex = -1;
  if (step) {
    let seen = 0;
    for (let j = 0; j <= playback.stepIndex && j < steps.length; j++) {
      if (steps[j].line === 2) {
        if (j === playback.stepIndex) suffixIndex = seen;
        seen += 1;
      }
    }
  }
  // Per-suffix summary, derived from the trace history: each
  // suffix step's highlight is the nodes it created.
  const suffixRows = [];
  let seenSuffix = 0;
  for (let j = 0; j <= playback.stepIndex && j < steps.length; j++) {
    const s = steps[j];
    if (s.line !== 2) continue;
    suffixRows.push({
      index: seenSuffix,
      suffix: word.slice(seenSuffix),
      created: Array.isArray(s.highlight) ? s.highlight : [],
      count: Array.isArray(s.data) && s.data.length > 0 ? s.data[0] : null,
    });
    seenSuffix += 1;
  }

  // Layout: one column per depth, nodes stacked inside their
  // column (the backend sends x = y = 0).
  const depths = [...new Set(nodes.map((n) => n.value))].sort((a, b) => a - b);
  const colOf = {};
  depths.forEach((d, i) => {
    colOf[d] = i;
  });
  const colCount = Math.max(1, depths.length);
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

  async function runSolve() {
    const w = wordInput.trim();
    if (!validWord(w)) {
      setError(
        'Enter a word of 1–12 lowercase letters (a–z only).',
      );
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const data = await postTrace('/api/string/suffixtrie', { word: w });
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
      <h2>Suffix Trie <FavoriteButton moduleKey='suffixtrie' /></h2>
      <p className="note">
        Every suffix of the word, in one trie — so every
        substring is a root-to-node path. Insert the suffixes
        longest-first, creating only the nodes that are missing.
        On the demo &lsquo;ababa&rsquo; suffixes 2, 3 and 4 add
        nothing: their paths already exist.
      </p>

      {/* Input row */}
      <div className="input-row">
        <label>
          Word (1–12 lowercase letters):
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
          {loading ? 'Loading…' : 'Build Trie'}
        </button>
        <ShareButton
          getParams={() => ({ module: 'suffixtrie', word: wordInput, input: wordInput })}
        />
        <TraceExportButton
          moduleKey='suffixtrie'
          algorithm='Suffix Trie'
          getParams={() => ({ module: 'suffixtrie', word: wordInput, input: wordInput })}
          steps={steps}
        />
      </div>

      <SavedInputsBar moduleKey="suffixtrie" currentInput={wordInput} onLoad={setWordInput} />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('string', 'suffixtrie')} />

      {!hasSteps && (
        <p className="empty-note">
          No trie yet — enter a word, then click Build Trie.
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
                  aria-label="Suffix trie"
                >
                  {edges.map((e, i) => {
                    const from = nodePos(e.from);
                    const to = nodePos(e.to);
                    const toNode = byId[e.to];
                    // A transition's label is the last character
                    // of the target node's string.
                    const label =
                      toNode && toNode.label ? toNode.label.slice(-1) : null;
                    return (
                      <g key={`e-${i}`}>
                        <line
                          x1={from.x}
                          y1={from.y}
                          x2={to.x}
                          y2={to.y}
                          className="graph-edge"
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
              {isSuffixStep && suffixIndex >= 0 && (
                <p className="kmp-phase">
                  Suffix {suffixIndex} ('{word.slice(suffixIndex)}'):
                  {highlighted.length > 0
                    ? ` created ${highlighted.length} new node${highlighted.length === 1 ? '' : 's'} (${highlighted.join(', ')}) — ${data.length >= 1 ? data[0] : nodes.length} nodes in total.`
                    : ' already present — no new nodes.'}
                </p>
              )}
              {isFinal && data.length >= 1 && (
                <p className="kmp-phase">
                  Suffix trie done: {data[0]} nodes (root + {data[0] - 1}).
                  {suffixRows.filter((r) => r.created.length === 0).length > 0
                    ? ` Suffixes ${suffixRows.filter((r) => r.created.length === 0).map((r) => r.index).join(', ')} added nothing — already present.`
                    : ''}
                </p>
              )}
              {suffixRows.length > 0 && (
                <div className="dp-table-wrap">
                  <table className="dp-table" aria-label="Suffix insertions">
                    <thead>
                      <tr>
                        <th scope="col">Suffix</th>
                        <th scope="col">String</th>
                        <th scope="col">New nodes</th>
                        <th scope="col">Nodes so far</th>
                      </tr>
                    </thead>
                    <tbody>
                      {suffixRows.map((r) => (
                        <tr key={r.index}>
                          <td className={r.index === suffixIndex ? 'dp-cell dp-current' : 'dp-cell'}>
                            {r.index}
                          </td>
                          <td className="dp-cell">{r.suffix}</td>
                          <td className="dp-cell">
                            {r.created.length > 0 ? r.created.join(', ') : 'already present'}
                          </td>
                          <td className="dp-cell">{r.count !== null ? r.count : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="dp-table-wrap">
                <table className="dp-table" aria-label="Trie nodes">
                  <thead>
                    <tr>
                      <th scope="col">Node</th>
                      <th scope="col">String</th>
                      <th scope="col">Depth</th>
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <PseudocodePanel
              title="Pseudocode — Suffix Trie"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='suffixtrie' subKey='suffixtrie' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
