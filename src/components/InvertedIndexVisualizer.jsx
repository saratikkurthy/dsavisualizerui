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

// Inverted Index visualizer (Phase 24 — "Search & Ranking") —
// how search engines answer a query without reading every
// document. The corpus is flipped once, at build time, into a
// dictionary from term to posting list (the sorted document ids
// containing the term). A lookup then jumps straight to the
// list, and an AND query intersects the lists.
//
// One step per document indexed (line 2), one per query term
// looked up (line 3), and one final step (line 0). `step.nodes`
// = the documents (NodeDto, `value` = 1 if indexed so far on
// build steps, in this term's posting list on query steps, in
// the result on the final step). `step.data` is [doc index] on
// build steps, the posting list on query steps, and the AND
// result on the final step. `step.highlight` is [doc index] on
// build steps, the posting list on query steps, the result on
// the final step.
//
// Wire note: the demo query is "tree traversal" (AND) → [D2,
// D5]: tree → [D1, D2, D5] ∩ traversal → [D2, D5, D6]. A
// lecture "Try it live" input is the QUERY (the documents
// default to the demo corpus), so the tryIt needs nothing
// else — try "binary graph" to see an AND query return [].

const PSEUDOCODE = [
  '# build the index, then answer the query',
  'for each doc: for each term: postings[term].append(doc)  # build',
  'lists = [postings[t] for t in query]  # look up each term',
  'return intersect(lists)  # AND',
];

const DEFAULT_DOCS =
  'binary tree search;binary search tree traversal;graph shortest path;hash table lookup;tree traversal preorder inorder;graph traversal breadth depth';
const DEFAULT_QUERY = 'tree traversal';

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

// Terms of one doc, lowercased, deduplicated (a term is listed
// once per document — the backend counts a doc once per term).
function docTerms(text) {
  return [...new Set(text.toLowerCase().split(/\s+/).filter(Boolean))];
}

// Full index of the solved corpus: [[term, [doc indices]], ...]
// sorted alphabetically by term.
function buildIndex(docs) {
  const map = new Map();
  docs.forEach((text, di) => {
    docTerms(text).forEach((t) => {
      if (!map.has(t)) map.set(t, []);
      map.get(t).push(di);
    });
  });
  return [...map.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

export default function InvertedIndexVisualizer({ initialInput }) {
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
  // index table and the labels read from here, so editing the
  // inputs after a run cannot mislabel the trace (the LRU
  // solvedOps precedent).
  const [solvedDocs, setSolvedDocs] = useState(null);
  const [solvedQuery, setSolvedQuery] = useState(null);
  const playback = usePlayback(steps);
  // True for ~2s when playback first reaches the final step.
  const celebrating = useCelebration(steps, playback.stepIndex);

  // Autorun (Phase 11, shareable links): a share link with
  // autorun=1 builds the index once on load. The ref guards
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
  const data = step && Array.isArray(step.data) ? step.data : [];
  const highlighted =
    step && Array.isArray(step.highlight) ? step.highlight : [];
  const isFinal = step && step.line === 0;

  // Documents: the backend's nodes when present (value 1 =
  // indexed / in this posting list / in the result); the solved
  // corpus otherwise.
  const nodes = step && Array.isArray(step.nodes) && step.nodes.length > 0
    ? step.nodes
    : (solvedDocs || []).map((text, i) => ({
        id: i,
        value: 0,
        label: docLabel(i),
        x: 0,
        y: 0,
      }));
  const nodeValue = {};
  nodes.forEach((n) => {
    nodeValue[n.id] = n.value;
  });

  // How many documents are indexed at the current step: on a
  // build step, docs 0..data[0]; on later steps, all of them.
  const indexedCount = !hasSteps
    ? 0
    : step && step.line === 2
      ? (data[0] ?? -1) + 1
      : (solvedDocs || []).length;
  const indexSoFar = solvedDocs
    ? buildIndex(solvedDocs.slice(0, indexedCount))
    : [];

  // Query progress from the trace history (never from message
  // text): each line-3 step's data is one term's posting list;
  // the running AND is their intersection.
  const queryTerms = solvedQuery || [];
  let queryStepsSeen = 0;
  let andSoFar = null;
  for (let i = 0; i <= playback.stepIndex && i < steps.length; i += 1) {
    const s = steps[i];
    if (s.line === 3 && Array.isArray(s.data)) {
      queryStepsSeen += 1;
      const list = new Set(s.data);
      andSoFar = andSoFar === null
        ? [...s.data]
        : andSoFar.filter((d) => list.has(d));
    }
  }
  const currentTerm = queryStepsSeen > 0
    ? queryTerms[queryStepsSeen - 1]
    : null;
  const result = isFinal && Array.isArray(step.data) ? step.data : null;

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
      setError('Enter a query, e.g. "tree traversal".');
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
      const res = await postTrace('/api/search/invertedindex', {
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
      <h2>Inverted Index <FavoriteButton moduleKey='invertedindex' /></h2>
      <p className="note">
        How search finds documents without reading them all:
        build a dictionary from each term to the documents
        containing it, then answer a query by intersecting the
        posting lists. The demo query &quot;tree traversal&quot;
        returns [D2, D5] — D1 drops out (no &quot;traversal&quot;)
        and D6 drops out (no &quot;tree&quot;). Try &quot;binary
        graph&quot; to see an AND query return nothing.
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
          Query (AND — max 4 terms):
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="e.g. tree traversal"
          />
        </label>
        <button
          type="button"
          className="primary"
          onClick={runSolve}
          disabled={loading}
        >
          {loading ? 'Loading…' : 'Build Index & Search'}
        </button>
        <ShareButton
          getParams={() => ({
            module: 'invertedindex',
            input: queryInput,
            docs: docsInput,
          })}
        />
        <TraceExportButton
          moduleKey='invertedindex'
          algorithm='Inverted Index'
          getParams={() => ({
            module: 'invertedindex',
            input: queryInput,
            docs: docsInput,
          })}
          steps={steps}
        />
      </div>
      <SavedInputsBar
        moduleKey="invertedindex"
        currentInput={docsInput}
        onLoad={setDocsInput}
      />

      {error && <p className="error">{error}</p>}

      <ComplexityCard entry={getComplexity('search', 'invertedindex')} />

      {!hasSteps && (
        <p className="empty-note">
          No index yet — enter documents and a query, then click Build Index &amp; Search.
        </p>
      )}

      {hasSteps && step && (
        <>
          {/* Documents + index table side by side */}
          <div className="viz-layout">
            <div
              className={celebrating ? 'canvas celebrating' : 'canvas'}
            >
              {celebrating && <Confetti />}
              <div className="hash-table">
                {(solvedDocs || []).map((text, i) => (
                  <div
                    key={docLabel(i)}
                    className={nodeValue[i] === 1 ? 'hash-row highlighted' : 'hash-row'}
                  >
                    <strong>{docLabel(i)}</strong>
                    <span>{text}</span>
                  </div>
                ))}
              </div>
              {step.line === 3 && currentTerm && (
                <p className="kmp-phase">
                  Term &quot;{currentTerm}&quot; → [
                  {data.map((d) => docLabel(d)).join(', ')}]
                </p>
              )}
              {andSoFar !== null && queryStepsSeen > 0 && (
                <p className="kmp-phase">
                  AND so far: [{andSoFar.map((d) => docLabel(d)).join(', ')}]
                </p>
              )}
              {isFinal && result !== null && (
                <p className="kmp-phase">
                  Result: {result.length > 0
                    ? `[${result.map((d) => docLabel(d)).join(', ')}]`
                    : '[] — no document contains all query terms'}
                  {' '}(green).
                </p>
              )}
            </div>
            <PseudocodePanel
              title="Pseudocode — Inverted Index"
              lines={PSEUDOCODE}
              activeLine={activeLine}
            />
          </div>

          {/* Posting-list table */}
          {indexSoFar.length > 0 && (
            <div className="hash-table">
              {indexSoFar.map(([term, list]) => (
                <div
                  key={term}
                  className={
                    currentTerm === term ? 'hash-row highlighted' : 'hash-row'
                  }
                >
                  <strong>{term}</strong>
                  <span>[{list.map((d) => docLabel(d)).join(', ')}]</span>
                </div>
              ))}
            </div>
          )}

          <CodePanel moduleKey='invertedindex' subKey='invertedindex' currentLine={steps[playback.stepIndex]?.line ?? 0} />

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
