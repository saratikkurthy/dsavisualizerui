import { useEffect, useRef, useState } from 'react';
import { QUIZ_DATA } from '../data/quizData.js';
import {
  loadProgress,
  recordExamResult,
  recordMissedQuestions,
} from '../lib/progress.js';

// Exam mode (Phase 16) — a timed exam across quiz banks: one
// question at a time, no immediate feedback — answers are
// recorded, not judged, until the end. At 0:00 the exam
// auto-submits.
//
// Phase 28, Study v4: the exam starts from a SETUP screen —
// the user picks banks (multi-select, default all), a question
// count (10 / 20 / 40 / all) and an optional time limit (none,
// 15, 30, 60 min — a countdown that auto-submits). The draw is
// round-robin across the selected banks (one question per bank
// per pass, a random unpicked question each time, the Focus Quiz
// / drill-plan rotation) until the count is met; "all" is one
// per bank plus one extra (the full exam). The pass mark is
// ceil(80% of the questions actually drawn).
//
// The totals are DERIVED from QUIZ_DATA (Phase 17), never
// hardcoded: full-exam total = number of banks + 1. Adding a
// bank grows the exam automatically.
//
// Results: score / total, a per-bank breakdown, and a full review
// of every question (your answer vs the correct answer, with the
// explanation). Every WRONG answer is also recorded as a missed
// question, so it appears in Review mode under spaced repetition
// (Phase 17, §C2). At >= pass mark a "Download certificate"
// button renders an exam certificate (canvas PNG, same 1200x850
// shape as the Learning Path one). A "Retake" button returns to
// the setup screen (new sample, timer reset).
//
// Timer rules (the Sprint pattern): a single interval drives the
// countdown; it is created when the round starts and cleared on
// submit and on unmount, so no stale timer can fire afterwards.
// With "No limit" there is no interval and no auto-submit.
//
// The exam is NOT a Learning Path step and gets NO
// PROGRESS_MODULES entry. Results are recorded through
// recordExamResult in progress.js (best / attempts / last score
// + history, which now also carries the banks used and the
// per-question results).

const ALL_BANKS = Object.keys(QUIZ_DATA);
const EXAM_COUNT = ALL_BANKS.length + 1;
const COUNT_OPTIONS = [10, 20, 40, 'all'];
const TIME_OPTIONS = [
  { value: 0, label: 'No limit' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 60, label: '60 min' },
];

// Fisher-Yates shuffle of a copy (same helper as QuizVisualizer).
function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Exported for a headless test: round-robin draw across
// `selectedBanks` (default: all banks) until `count` is met
// ('all' = one per bank plus one extra). One question per bank
// per pass, a random unpicked question each time; a bank with no
// fresh question left is skipped. The result is shuffled, so the
// bank order does not leak the answer order.
export function buildExamQuestions(selectedBanks, count) {
  const banks = (
    Array.isArray(selectedBanks) && selectedBanks.length > 0
      ? selectedBanks
      : ALL_BANKS
  ).filter((bank) => (QUIZ_DATA[bank] || []).length > 0);
  if (banks.length === 0) return [];
  const totalAvailable = banks.reduce(
    (n, bank) => n + QUIZ_DATA[bank].length,
    0,
  );
  const target =
    count === 'all'
      ? banks.length + 1
      : Math.min(count || banks.length + 1, totalAvailable);
  const picked = [];
  const used = new Set();
  let added = true;
  while (picked.length < target && added) {
    added = false;
    for (const bank of banks) {
      if (picked.length >= target) break;
      const available = QUIZ_DATA[bank]
        .map((q, i) => i)
        .filter((i) => !used.has(`${bank}:${i}`));
      if (available.length === 0) continue;
      const idx = available[Math.floor(Math.random() * available.length)];
      used.add(`${bank}:${idx}`);
      picked.push({ ...QUIZ_DATA[bank][idx], module: bank, bankIndex: idx });
      added = true;
    }
  }
  return shuffled(picked);
}

// "30:00" — mm:ss for the countdown.
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

// Exam certificate (Phase 16) — same 1200x850 canvas shape as the
// Learning Path certificate in ProgressVisualizer.jsx.
function downloadExamCertificate(name, score, total) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 850;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, 1200, 850);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 1152, 802);
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 1120, 770);
  // Three bars of different heights, centred.
  ctx.fillStyle = '#38bdf8';
  const barBase = 230;
  const bars = [
    { x: 528, h: 50 },
    { x: 568, h: 90 },
    { x: 608, h: 130 },
  ];
  for (const bar of bars) {
    ctx.fillRect(bar.x, barBase - bar.h, 32, bar.h);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e6edf3';
  ctx.font = '32px Georgia, serif';
  ctx.fillText('DSA Visualizer', 600, 300);
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Certificate of Achievement', 600, 400);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '48px Georgia, serif';
  ctx.fillText(name, 600, 500);
  ctx.fillStyle = '#8b949e';
  ctx.font = '28px Georgia, serif';
  ctx.fillText(`has passed the DSA Visualizer exam with ${score}/${total}`, 600, 560);
  const date = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  ctx.font = '24px Georgia, serif';
  ctx.fillText(date, 600, 640);
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dsa-visualizer-exam-certificate.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export default function ExamVisualizer() {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'playing' | 'done'
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // option index or null per question
  const [timeLeft, setTimeLeft] = useState(30 * 60);
  const [finalScore, setFinalScore] = useState(0);
  // Setup (Phase 28, Study v4): banks selected, question count
  // and time limit for the next exam. Defaults: all banks, the
  // full exam, 30 minutes (the pre-Phase-28 behaviour).
  const [selectedBanks, setSelectedBanks] = useState(ALL_BANKS);
  const [countChoice, setCountChoice] = useState('all');
  const [timeChoice, setTimeChoice] = useState(30);
  // How many questions were wrong in the finished exam — shown
  // on the results screen (they were added to Review for spaced
  // repetition). Reset on every new exam.
  const [missedAdded, setMissedAdded] = useState(0);
  const [examStats, setExamStats] = useState(
    () =>
      loadProgress().exam || {
        best: 0,
        attempts: 0,
        lastScore: 0,
        lastDate: null,
      },
  );
  // Guards finishExam against running twice (auto-submit at 0:00
  // and the Submit button racing, or the effect re-firing).
  const submittedRef = useRef(false);

  const question = phase === 'playing' ? questions[index] : null;
  const isLast = phase === 'playing' && index >= questions.length - 1;
  const answeredCount = answers.filter((a) => a !== null && a !== undefined).length;
  // Pass mark for the exam actually taken (not the full-exam
  // total when the setup asked for fewer questions).
  const passMark = Math.ceil(
    0.8 * (questions.length > 0 ? questions.length : EXAM_COUNT),
  );

  // Countdown: a single interval for the whole exam, created when
  // the round starts and cleared on submit and on unmount. Only
  // when a time limit was chosen — "No limit" has no interval.
  useEffect(() => {
    if (phase !== 'playing' || timeChoice === 0) return undefined;
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, timeChoice]);

  // Auto-submit: when the clock hits 0 the exam submits
  // immediately. The effect re-runs every second, so its closure
  // always sees the current answers. Only with a time limit —
  // "No limit" never auto-submits.
  useEffect(() => {
    if (
      phase === 'playing' &&
      timeChoice !== 0 &&
      timeLeft === 0 &&
      questions.length > 0
    ) {
      finishExam();
    }
    // finishExam is intentionally not a dep: the effect must fire
    // exactly when the clock hits 0, with the current render's state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase, questions]);

  function toggleBank(bank) {
    setSelectedBanks((prev) =>
      prev.includes(bank)
        ? prev.filter((b) => b !== bank)
        : [...prev, bank],
    );
  }

  function startExam() {
    if (selectedBanks.length === 0) return;
    const built = buildExamQuestions(selectedBanks, countChoice);
    if (built.length === 0) return;
    submittedRef.current = false;
    setQuestions(built);
    setAnswers(built.map(() => null));
    setIndex(0);
    setTimeLeft(timeChoice === 0 ? 0 : timeChoice * 60);
    setFinalScore(0);
    setMissedAdded(0);
    setPhase('playing');
  }

  function finishExam() {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const score = questions.reduce(
      (sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0),
      0,
    );
    // Exam review (Phase 17, §C2): every wrong answer goes into
    // Review as a missed question (due tomorrow, step 0 — the
    // existing recordMissedQuestions behaviour), so it comes back
    // under spaced repetition. `module` is the quiz bank key and
    // `bankIndex` the question's index within that bank.
    let missed = 0;
    questions.forEach((q, i) => {
      if (answers[i] !== q.answer) {
        recordMissedQuestions(q.module, [q.bankIndex]);
        missed += 1;
      }
    });
    setMissedAdded(missed);
    // Phase 28: the history entry also carries the banks used
    // and the per-question results, for the dashboard trends.
    const perQuestion = questions.map((q, i) => ({
      bank: q.module,
      index: q.bankIndex,
      correct: answers[i] === q.answer,
    }));
    const updated = recordExamResult(score, questions.length, {
      banks: [...selectedBanks],
      perQuestion,
    });
    setExamStats(
      updated.exam || { best: 0, attempts: 0, lastScore: 0, lastDate: null },
    );
    setFinalScore(score);
    setPhase('done');
  }

  function pickOption(optionIndex) {
    if (!question) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = optionIndex;
      return next;
    });
  }

  // A picked option is marked as selected with the theme accent —
  // NOT the green "correct" class: there is no feedback during an
  // exam, and green would leak whether the pick was right.
  function optionStyle(optionIndex) {
    if (answers[index] !== optionIndex) return undefined;
    return {
      borderColor: 'var(--accent)',
      fontWeight: 600,
    };
  }

  // Per-bank breakdown for the results screen, in quizData bank
  // order: { bank, correct, total }.
  function breakdown() {
    const rows = [];
    const byBank = new Map();
    questions.forEach((q, i) => {
      if (!byBank.has(q.module)) {
        byBank.set(q.module, { bank: q.module, correct: 0, total: 0 });
        rows.push(byBank.get(q.module));
      }
      const row = byBank.get(q.module);
      row.total += 1;
      if (answers[i] === q.answer) row.correct += 1;
    });
    return rows;
  }

  const timerLow = timeChoice !== 0 && timeLeft <= 60;
  const passed = finalScore >= passMark;
  const lastHistory =
    Array.isArray(examStats.history) && examStats.history.length > 0
      ? examStats.history[examStats.history.length - 1]
      : null;

  return (
    <section className="visualizer quiz exam">
      <h2>Exam</h2>

      <p className="note">
        A timed exam across the modules you pick — one question at
        a time, no feedback until the end. Pick your banks, how
        many questions, and a time limit (or none); the clock
        auto-submits at 0:00. The full exam is {EXAM_COUNT}{' '}
        questions (one from each module, plus one extra) with pass
        mark {Math.ceil(0.8 * EXAM_COUNT)}/{EXAM_COUNT}.
      </p>

      {phase === 'idle' && (
        <div className="quiz-start">
          {examStats.attempts > 0 ? (
            <p>
              Personal best: <strong>{examStats.best}</strong> (
              {examStats.attempts}{' '}
              {examStats.attempts === 1 ? 'attempt' : 'attempts'}, last
              score {examStats.lastScore}
              {lastHistory ? ` / ${lastHistory.total}` : ''}).
            </p>
          ) : (
            <p>No attempts yet — this is your first exam.</p>
          )}
          <h3>Banks ({selectedBanks.length} of {ALL_BANKS.length})</h3>
          <p>
            <button type="button" onClick={() => setSelectedBanks(ALL_BANKS)}>
              Select all
            </button>{' '}
            <button type="button" onClick={() => setSelectedBanks([])}>
              Clear
            </button>
          </p>
          <div
            style={{
              maxHeight: 220,
              overflowY: 'auto',
              border: '1px solid var(--border)',
              borderRadius: 6,
              padding: 8,
              textAlign: 'left',
            }}
          >
            {ALL_BANKS.map((bank) => (
              <label
                key={bank}
                style={{ display: 'block', padding: '2px 0' }}
              >
                <input
                  type="checkbox"
                  checked={selectedBanks.includes(bank)}
                  onChange={() => toggleBank(bank)}
                />{' '}
                {bank}
              </label>
            ))}
          </div>
          <h3>Questions</h3>
          <div className="input-row">
            {COUNT_OPTIONS.map((option) => (
              <label key={String(option)} style={{ marginRight: 12 }}>
                <input
                  type="radio"
                  name="exam-count"
                  checked={countChoice === option}
                  onChange={() => setCountChoice(option)}
                />{' '}
                {option === 'all' ? `All (${EXAM_COUNT})` : option}
              </label>
            ))}
          </div>
          <h3>Time limit</h3>
          <div className="input-row">
            {TIME_OPTIONS.map((option) => (
              <label key={option.value} style={{ marginRight: 12 }}>
                <input
                  type="radio"
                  name="exam-time"
                  checked={timeChoice === option.value}
                  onChange={() => setTimeChoice(option.value)}
                />{' '}
                {option.label}
              </label>
            ))}
          </div>
          <p>
            <button
              type="button"
              className="primary"
              onClick={startExam}
              disabled={selectedBanks.length === 0}
            >
              Start exam
            </button>
          </p>
          {selectedBanks.length === 0 && (
            <p className="note">Pick at least one bank to start.</p>
          )}
        </div>
      )}

      {phase === 'playing' && question && (
        <div className="quiz-card">
          <p className="quiz-progress">
            Question {index + 1} of {questions.length} — {question.module} ·
            answered {answeredCount}/{questions.length}
          </p>
          {timeChoice !== 0 && (
            <p className="challenge-meta">
              <span
                className={`challenge-timer${timerLow ? ' low' : ''}`}
                aria-label={`${formatTime(timeLeft)} left`}
              >
                {formatTime(timeLeft)} left
              </span>
            </p>
          )}
          {timeChoice === 0 && (
            <p className="challenge-meta">
              <span aria-label="No time limit">No time limit</span>
            </p>
          )}
          <p className="quiz-question">{question.question}</p>
          <div className="quiz-options">
            {question.options.map((option, i) => (
              <button
                key={i}
                type="button"
                className="quiz-option"
                style={optionStyle(i)}
                onClick={() => pickOption(i)}
                aria-pressed={answers[index] === i}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="input-row">
            <button
              type="button"
              onClick={() => setIndex((v) => Math.max(0, v - 1))}
              disabled={index === 0}
            >
              Previous
            </button>{' '}
            {isLast ? (
              <button type="button" className="primary" onClick={finishExam}>
                Submit exam
              </button>
            ) : (
              <button
                type="button"
                className="primary"
                onClick={() => setIndex((v) => Math.min(questions.length - 1, v + 1))}
              >
                Next question
              </button>
            )}
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="quiz-score">
          <p>
            Exam score:{' '}
            <strong>
              {finalScore} / {questions.length}
            </strong>
          </p>
          <p>
            {passed
              ? `Passed — ${passMark} or more out of ${questions.length}. Interview-ready on this set.`
              : `Not yet — the pass mark is ${passMark}/${questions.length}. Review the questions below, run the visualizer for the modules you missed, and retake.`}
          </p>
          <p>
            Personal best: <strong>{examStats.best}</strong> (
            {examStats.attempts}{' '}
            {examStats.attempts === 1 ? 'attempt' : 'attempts'}).
          </p>
          {missedAdded > 0 && (
            <p>
              {missedAdded} question{missedAdded === 1 ? '' : 's'} added
              to Review for spaced repetition.
            </p>
          )}
          {passed && (
            <p>
              <button
                type="button"
                className="primary"
                onClick={() =>
                  downloadExamCertificate(
                    loadProgress().name || 'DSA Learner',
                    finalScore,
                    questions.length,
                  )
                }
              >
                Download certificate
              </button>
            </p>
          )}
          <h3>Per-module breakdown</h3>
          <ul className="challenge-breakdown">
            {breakdown().map((row) => (
              <li
                key={row.bank}
                className={row.correct === row.total ? 'correct' : 'wrong'}
              >
                {row.bank}: {row.correct}/{row.total}
              </li>
            ))}
          </ul>
          <h3>Review</h3>
          {questions.map((q, i) => {
            const picked = answers[i];
            const correct = picked === q.answer;
            return (
              <div className="quiz-card" key={i}>
                <p className="quiz-progress">
                  Question {i + 1} — {q.module}
                </p>
                <p className="quiz-question">{q.question}</p>
                <p className="quiz-result">
                  {picked === null || picked === undefined
                    ? 'Your answer: no answer given.'
                    : `Your answer: ${q.options[picked]}${correct ? ' ✓' : ' ✗'}`}
                </p>
                <p className="quiz-result">
                  Correct answer: {q.options[q.answer]}
                </p>
                <p className="quiz-explanation">{q.explanation}</p>
              </div>
            );
          })}
          <button
            type="button"
            className="primary"
            onClick={() => {
              setPhase('idle');
              setQuestions([]);
              setAnswers([]);
            }}
          >
            Back to setup
          </button>
        </div>
      )}
    </section>
  );
}
