import { useEffect, useRef, useState } from 'react';
import { QUIZ_DATA } from '../data/quizData.js';
import { PROBLEMS } from '../data/problemsData.js';

// Interview Packs (Phase 25) — timed company-style rounds built
// ONLY from the app's own quiz banks and problems (no invented
// content). Each pack is a whole-round countdown (the Speed Drill
// precedent: one interval for the round, hitting 0 ends it), one
// item at a time, ending on a score sheet (per-item right/wrong +
// the module each came from + time used, the Phase 11 score-sheet
// precedent). The score sheet has a Print button (window.print())
// and print CSS (the cheat-sheet precedent: .print-area + the
// @media print rules hide the nav and force black on white).
// No new quiz, lecture or progress row for packs.
//
// PACK CONTENTS (exact — indices are into QUIZ_DATA[bank]):
//   Google-style loop, 60 min: coding 'number-of-islands'
//     (Medium, Graphs) + 'edit-distance' (Hard, Dynamic
//     Programming); quiz: 'System Design' [0,1], 'Google Maps'
//     [0,1], 'Google Maps at Scale' [0] (5 questions).
//   Amazon-style loop, 45 min: coding 'product-except-self'
//     (Medium, Arrays & Hashing) + 'validate-bst' (Medium,
//     Trees); quiz: 'Hash Table' [0..4] + 'System Design'
//     [0..4] (10 questions).
//   Meta-style loop, 45 min: coding 'invert-binary-tree'
//     (Easy, Trees) + 'group-anagrams' (Medium, Arrays &
//     Hashing); quiz: 'Graph' [0..4] + 'Google Maps' [0..4]
//     (10 questions).
// A coding item is self-marked ("I solved it" / "I didn't solve
// it") — the app has no judge — and the approach is revealed
// after marking, so the user can compare. A quiz item is marked
// by picking an option, like the Challenge module.

export const PACKS = {
  google: {
    label: 'Google-style loop',
    minutes: 60,
    blurb:
      '2 coding problems + 5 system-design questions — a Google on-site loop.',
    coding: ['number-of-islands', 'edit-distance'],
    quiz: [
      { bank: 'System Design', indices: [0, 1] },
      { bank: 'Google Maps', indices: [0, 1] },
      { bank: 'Google Maps at Scale', indices: [0] },
    ],
  },
  amazon: {
    label: 'Amazon-style loop',
    minutes: 45,
    blurb:
      '2 coding problems + 10 quiz questions — an Amazon loop with system-design breadth.',
    coding: ['product-except-self', 'validate-bst'],
    quiz: [
      { bank: 'Hash Table', indices: [0, 1, 2, 3, 4] },
      { bank: 'System Design', indices: [0, 1, 2, 3, 4] },
    ],
  },
  meta: {
    label: 'Meta-style loop',
    minutes: 45,
    blurb:
      '2 coding problems + 10 quiz questions — a Meta loop, fast and broad.',
    coding: ['invert-binary-tree', 'group-anagrams'],
    quiz: [
      { bank: 'Graph', indices: [0, 1, 2, 3, 4] },
      { bank: 'Google Maps', indices: [0, 1, 2, 3, 4] },
    ],
  },
};

// Resolve a pack definition to its item list: coding problems
// first (in listed order), then quiz questions (in listed order).
// Items the data does not resolve are dropped, so a missing bank
// or problem can never crash a run — buildPackItems(pack).length
// is the pack's real item count. Exported for headless testing.
export function buildPackItems(packKey) {
  const pack = PACKS[packKey];
  if (!pack) return [];
  const items = [];
  for (const id of pack.coding) {
    const problem = PROBLEMS.find((p) => p.id === id);
    if (!problem) continue;
    items.push({
      kind: 'code',
      id: problem.id,
      label: problem.title,
      module: problem.module,
      pattern: problem.pattern,
      difficulty: problem.difficulty,
      approach: problem.approach,
      quizBank: problem.quizBank,
    });
  }
  for (const { bank, indices } of pack.quiz) {
    const questions = QUIZ_DATA[bank] || [];
    for (const i of indices) {
      const q = questions[i];
      if (!q) continue;
      items.push({
        kind: 'quiz',
        label: q.question,
        module: bank,
        question: q.question,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation,
      });
    }
  }
  return items;
}

export function formatPackTime(totalSeconds) {
  const s = Math.max(0, totalSeconds);
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return `${m}:${String(rest).padStart(2, '0')}`;
}

const LOW_SECONDS = 300; // the timer turns "low" under 5 minutes

export default function InterviewPacksVisualizer() {
  const [packKey, setPackKey] = useState('google');
  const [phase, setPhase] = useState('idle'); // 'idle' | 'playing' | 'done'
  const [items, setItems] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null); // quiz option index, null = unanswered
  const [codeMarked, setCodeMarked] = useState(null); // true/false once a code item is marked
  const [showApproach, setShowApproach] = useState(false);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState([]); // { label, module, correct, kind } per item
  const [timeLeft, setTimeLeft] = useState(0);
  const [timeUsed, setTimeUsed] = useState(0);
  const startedAtRef = useRef(0);

  const pack = PACKS[packKey];
  const item = phase === 'playing' ? items[index] : null;
  const isLast = phase === 'playing' && index >= items.length - 1;
  const answered =
    item && (item.kind === 'quiz' ? picked !== null : codeMarked !== null);
  const timerLow = timeLeft <= LOW_SECONDS;

  // Whole-round countdown (Speed Drill precedent): one interval
  // for the round, created when the round starts and cleared when
  // it ends, the component unmounts, or the user leaves the
  // module — so no stale timer can fire afterwards.
  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  // Time out: when the countdown reaches 0, the round ends
  // immediately and every unanswered item counts as wrong. The
  // effect re-runs every second, so its closure always sees the
  // current items/results — and the timeout path is the only
  // caller that finishes with a partial results list.
  useEffect(() => {
    if (phase !== 'playing' || timeLeft !== 0 || items.length === 0) return;
    const total = pack.minutes * 60;
    const filled = [...results];
    for (let i = filled.length; i < items.length; i += 1) {
      filled.push({
        label: items[i].label,
        module: items[i].module,
        correct: false,
        kind: items[i].kind,
      });
    }
    setResults(filled);
    setTimeUsed(total);
    setPhase('done');
    // finishRound is intentionally not a dep: the effect must fire
    // exactly when the clock hits 0, with the current render's state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase, items]);

  function startPack(nextKey) {
    const built = buildPackItems(nextKey);
    if (built.length === 0) return;
    setPackKey(nextKey);
    setItems(built);
    setIndex(0);
    setPicked(null);
    setCodeMarked(null);
    setShowApproach(false);
    setScore(0);
    setResults([]);
    setTimeLeft(PACKS[nextKey].minutes * 60);
    setTimeUsed(0);
    startedAtRef.current = Date.now();
    setPhase('playing');
  }

  function finishRound(nextResults, nextScore) {
    setResults(nextResults);
    setScore(nextScore);
    setTimeUsed(Math.round((Date.now() - startedAtRef.current) / 1000));
    setPhase('done');
  }

  function recordResult(correct) {
    const next = [
      ...results,
      { label: item.label, module: item.module, correct, kind: item.kind },
    ];
    const nextScore = score + (correct ? 1 : 0);
    if (isLast) {
      finishRound(next, nextScore);
    } else {
      setResults(next);
      setScore(nextScore);
      setIndex((i) => i + 1);
      setPicked(null);
      setCodeMarked(null);
      setShowApproach(false);
    }
  }

  function pickOption(optionIndex) {
    if (picked !== null || !item) return;
    setPicked(optionIndex);
  }

  function nextItem() {
    if (!item) return;
    const correct =
      item.kind === 'quiz' ? picked === item.answer : codeMarked === true;
    recordResult(correct);
  }

  function markCode(solved) {
    if (codeMarked !== null || !item) return;
    setCodeMarked(solved);
    setShowApproach(true);
  }

  function optionClass(optionIndex) {
    if (picked === null) return 'quiz-option';
    if (optionIndex === item.answer) return 'quiz-option correct';
    if (optionIndex === picked) return 'quiz-option wrong';
    return 'quiz-option disabled';
  }

  return (
    <section className="visualizer quiz">
      <h2>Interview Packs</h2>
      <p className="note">
        Timed company-style loops built from this app&apos;s own quiz
        banks and interview problems. One item at a time, on the
        clock — then a printable score sheet.
      </p>

      {phase === 'idle' && (
        <div className="quiz-start">
          <div className="algo-picker" role="group" aria-label="Interview pack">
            {Object.entries(PACKS).map(([key, info]) => (
              <button
                key={key}
                type="button"
                className={packKey === key ? 'chip active' : 'chip'}
                onClick={() => setPackKey(key)}
              >
                {info.label}
              </button>
            ))}
          </div>
          <p>
            {pack.label}:{' '}
            <strong>
              {pack.minutes} minutes, {buildPackItems(packKey).length}{' '}
              items
            </strong>{' '}
            — {pack.blurb}
          </p>
          <ul className="challenge-breakdown">
            {buildPackItems(packKey).map((entry, i) => (
              <li key={i}>
                {entry.kind === 'code' ? 'Coding' : 'Quiz'} — {entry.label} (
                {entry.module})
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="primary"
            onClick={() => startPack(packKey)}
          >
            Start {pack.label}
          </button>
        </div>
      )}

      {phase === 'playing' && item && (
        <div className="quiz-card">
          <p className="quiz-progress">
            Item {index + 1} of {items.length} — {item.module}
          </p>
          <p className="challenge-meta">
            <span
              className={`challenge-timer${timerLow ? ' low' : ''}`}
              aria-label={`${timeLeft} seconds left`}
            >
              {formatPackTime(timeLeft)} left
            </span>
            <span className="challenge-streak">Score: {score}</span>
          </p>
          {item.kind === 'code' ? (
            <>
              <p className="quiz-question">{item.label}</p>
              <p className="note">
                {item.pattern} · {item.difficulty} · from the Interview
                Problems set — solve it on paper or in your IDE, then
                mark it honestly.
              </p>
              {!showApproach && (
                <button
                  type="button"
                  onClick={() => setShowApproach(true)}
                >
                  Show approach
                </button>
              )}
              {showApproach && (
                <p className="quiz-explanation">{item.approach}</p>
              )}
              {codeMarked === null ? (
                <div className="quiz-options">
                  <button
                    type="button"
                    className="quiz-option"
                    onClick={() => markCode(true)}
                  >
                    I solved it
                  </button>
                  <button
                    type="button"
                    className="quiz-option"
                    onClick={() => markCode(false)}
                  >
                    I didn&apos;t solve it
                  </button>
                </div>
              ) : (
                <div className="quiz-feedback">
                  <p className="quiz-result">
                    {codeMarked
                      ? 'Marked as solved.'
                      : 'Marked as not solved — review the approach above.'}
                  </p>
                  <button
                    type="button"
                    className="primary"
                    onClick={nextItem}
                  >
                    {isLast ? 'See score' : 'Next item'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="quiz-question">{item.question}</p>
              <div className="quiz-options">
                {item.options.map((option, i) => (
                  <button
                    key={i}
                    type="button"
                    className={optionClass(i)}
                    onClick={() => pickOption(i)}
                    disabled={picked !== null}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {picked !== null && (
                <div className="quiz-feedback">
                  <p className="quiz-result">
                    {picked === item.answer
                      ? 'Correct!'
                      : `Not quite — the correct answer is: ${item.options[item.answer]}`}
                  </p>
                  <p className="quiz-explanation">{item.explanation}</p>
                  <button
                    type="button"
                    className="primary"
                    onClick={nextItem}
                  >
                    {isLast ? 'See score' : 'Next item'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {phase === 'done' && (
        // `print-area` (Phase 15): the @media print rules in
        // product.css hide everything else on the page, so only
        // this wrapper prints. The button itself is hidden in print.
        <div className="print-area">
          <div className="packs-print-bar">
            <button type="button" onClick={() => window.print()}>
              Print score report
            </button>
          </div>
          <div className="quiz-score">
            <p>
              {pack.label} — score:{' '}
              <strong>
                {score} / {items.length}
              </strong>
            </p>
            <p>
              Time used: <strong>{formatPackTime(timeUsed)}</strong> of{' '}
              {pack.minutes}:00.
            </p>
            <ul className="challenge-breakdown">
              {results.map((r, i) => (
                <li key={i} className={r.correct ? 'correct' : 'wrong'}>
                  {r.kind === 'code' ? 'Coding' : 'Quiz'} — {r.label} (
                  {r.module}): {r.correct ? 'Correct' : 'Wrong'}
                </li>
              ))}
            </ul>
            <p>
              {score === items.length
                ? 'Perfect round — interview-ready on this set.'
                : score >= items.length - 1
                  ? 'Nearly perfect — review the one you missed and go again.'
                  : 'Keep practising — run the visualizer for the modules you missed, then retry.'}
            </p>
            <button
              type="button"
              className="primary"
              onClick={() => setPhase('idle')}
            >
              Back to packs
            </button>{' '}
            <button
              type="button"
              onClick={() => startPack(packKey)}
            >
              Run {pack.label} again
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
