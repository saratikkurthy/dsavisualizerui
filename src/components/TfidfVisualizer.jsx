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

// TF-IDF visualizer (Phase 24 — "Search & Ranking") —
// ranking, not just matching. Each query term contributes
// tf × idf to every document: tf = count / doc length (how
// much of this document is the term) and idf = ln(N/df) (how
// rare the term is across the corpus). Scores accumulate one
// term per step, and the final step ranks the documents.
//
// One step per query term (line 2) and one final step (line
// 0). `step.data` is the CUMULATIVE scores in MILLIS for all
// docs in doc order (e.g. after "binary": [366, 275, 0, 0, 0,
// 0]; after "tree": [597, 448, 0, 0, 173, 0]). `step.sorted`
// is the ranking so far (doc indices, best first, ties by
// id). `step.nodes` = the documents (`value` = 1 if scored
// so far else 0). `step.highlight` = [docs with score > 0].
//
// Wire note: scores travel in MILLIS and the frontend divides
// by 1000 for display (the K-d tree precedent). The demo
// query is "binary tree": D1 0.597, D2 0.448, D5 0.173, the
// rest 0. A lecture "Try it live" input is the QUERY — try
// "graph traversal" (D6 0.448, D3 0.366, D2 = D5 0.173).

const PSEUDOCODE = [
  '# score every doc, rank by score',
  'for each term: score[d] += tf(d, t) × idf(t)  # one term per step',
  'return docs sorted by score, ties by id',
];

const DEFAULT_DOCS =
  'binary tree search;binary search tree traversal;graph shortest path;hash table lookup;tree traversal preorder inorder;graph traversal breadth depth';
const DEFAULT_QUERY = 'binary tree';

function docLabel(i) {
  return `D${i + 1}`;
}

// "a;b;c" -> ["a", "b", "c"]; empty entries dropped.
function parseDocs(text) {
  return (text || '')
    .split(';')
    .map((d) => d.trim())
    .filter((d) => d.length > 0);
}

function parseQuery(text) {
  return (text || '')
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

function fmtScore(millis) {
  return (millis / 1000).toFixed(3);
}

// Ranking display with ties: consecutive equal scores joined
// with " = ", groups joined with " > ".
function rankingText(sorted, data) {
  if (!sorted || sorted.length === 0) return '';
  const groups = [];
  sorted.forEach((d) => {
    const score = data[d] ?? 0;
    const last = groups[groups.length - 1];
    if (last && last.score === score) last.docs.push(d);
    else groups.push({ score, docs: [d] });
  });
  return groups
    .map((g) => g.docs.map((d) => docLabel(d)).join(' = '))
    .join(' > ');
}

export default function TfidfVisualizer({ initialInput }) {
  // Share link params (Phase 11): ?input=<query>&docs=<corpus>&autorun=1.
  // A lecture "Try it live" input is the QUERY and takes
  // precedence over a share link's query (the DP precedent).
  const shareParams = parseShareParams();
  const [queryInput, setQueryInput] = useState(
    initialInput ?? shareParams.input ?? DEFAULT_QUERY,
  );
  const [docsInput, setDocsInput] = useState(
    shareParams.docs !== undefined ? shareParams.docs : DEFAULT_DOCS,
  );
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // The corpus / query the displayed trace was built with — the
  // bars and the labels read from here, so editing the inputs
  // after a run cannot mislabel the trace (the LRU solvedOps
  // precedent).
  const [solvedDocs, setSolvedDocs] = useState(null);
  const [solvedQuery, setSolvedQuery] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 scores once on load. The ref guards against a
  // second run (StrictMode double-invokes effects in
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
  const data = step && Array.isArray(step.data) ? step.data : [];
  const sorted = step && Array.isArray(step.sorted) ? step.sorted : [];
  const isFinal = step && step.line === 0;

  // Scores in millis, in doc order; the ranking from `sorted`.
  const scores = (solvedDocs || []).map((_, i) => data[i] ?? 0);
  const maxScore = Math.max(0, ...scores);
  const order = sorted.length > 0
    ? sorted
    : (solvedDocs || []).map((_, i) => i);
  // The term this step just added: term steps are line 2, one
  // per query term in query order — the step's index among the
  // term steps is its term index.
  const termStepsBefore = steps
    .slice(0, playback.stepIndex + 1)
    .filter((s) => s.line === 2).length;
  const currentTerm = step && step.line === 2 && solvedQuery
    ? solvedQuery[termStepsBefore - 1]
    : null;

  async function runSolve() {
    const docs = parseDocs(docsInput);
    if (docs.length === 0) {
      setError('Enter at least one document, e.g. "binary tree search;graph shortest path".');
      return;
    }
    if (docs.length > 12) {
      setError('At most 12 documents.');
      return;
    }
    const query = parseQuery(queryInput);
    if (query.length === 0) {
      setError('Enter a query, e.g. "binary tree".');
      return;
    }
    if (query.length > 4) {
      setError('At most 4 query terms.');
      return;
    }
    setError('');
    setLoading(true);
    playback.pause();
    try {
      const res = await postTrace('/api/search/tfidf', {
        words: docs,
        word: query.join(' '),
      });
      const list = Array.isArray(res.steps) ? res.steps : [];
      if (list.length === 0) {
        setError('The backend returned no steps for these documents.');
      }
      setSteps(list);
      setSolvedDocs(docs);
      setSolvedQuery(query);
      playback.reset();
    } catch (err) {
      setError(err.message);
      setSteps([]);
      setSolvedDocs(null);
      setSolvedQuery(null);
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
      <h2>TF-IDF Ranking <FavoriteButton moduleKey='tfidf' /></h2>
      <p className="note">
        Matching is not enough — rank the matches. Each query
        term adds tf × idf to every document: tf is the
        term&apos;s share of the document, idf is ln(N/df), so
        rare terms count more. &quot;binary tree&quot; scores
        D1 0.597, D2 0.448, D5 0.173 — D1 wins on length alone
        (1/3 vs 1/4). Try &quot;graph traversal&quot;: D6
        0.448 beats D3 0.366 by matching both terms.
      </p>

      {/* Input rows */}
      <div className="input-row">
        <label>
          Documents (separate with ; — max 12):
          <input
            type="text"
            value={docsInput}
            onChange={(e) => setDocsInput(e.target.value)}
            placeholder="e.g. binary tree search;graph shortest path"
          />
        </label>
        <label>
          Query (max 4 terms):
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="e.g. binary tree"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Rank Documents'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'tfidf',
            input: queryInput,
            docs: docsInput,
          })}
        />
        <TraceExportButton
          moduleKey='tfidf'
          algorithm='TF-IDF Ranking'
          getParams={() => ({
            module: 'tfidf',
            input: queryInput,
            docs: docsInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="tfidf"
        currentInput={docsInput}
        onLoad={setDocsInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('search', 'tfidf')} />

      {!hasSteps && (
        <p className="empty-note">
          No scores yet — enter documents and a query, then click Rank Documents.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Score bars + pseudocode side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="bars">
                {order.map((di, rank) => {
                  const score = scores[di] ?? 0;
                  const height = maxScore > 0
                    ? Math.max(4, Math.round((score / maxScore) * 220))
                    : 4;
                  const cls = rank === 0 && score > 0
                    ? 'bar bar--highlight'
                    : 'bar bar--normal';
                  return (
                    <div className="bar-wrap" key={docLabel(di)}>
                      <div className="bar-value">{fmtScore(score)}</div>
                      <div
                        className={cls}
                        style={{ height: `${height}px` }}
                      />
                      <div>{docLabel(di)}</div>
                      <div>#{rank + 1}</div>
                    </div>
                  );
                })}
              </div>
              {currentTerm && (
                <p className="kmp-phase">
                  After term &quot;{currentTerm}&quot; — cumulative scores.
                </p>
              )}
              {sorted.length > 0 && (
                <p className="kmp-phase">
                  Ranking: {rankingText(sorted, data)}
                </p>
              )}
              {isFinal && sorted.length > 0 && (
                <p className="kmp-phase">
                  Final ranking: {rankingText(sorted, data)}
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — TF-IDF Ranking"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          <CodePanel moduleKey='tfidf' subKey='tfidf' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
