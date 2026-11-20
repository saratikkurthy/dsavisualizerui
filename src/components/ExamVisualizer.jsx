import { useEffect, useRef, useState } from 'react';
import { QUIZ_DATA } from '../data/quizData.js';
import {
  loadProgress,
  recordExamResult,
  recordMissedQuestions,
} from '../lib/progress.js';

// Exam mode (Phase 16) — a timed exam across all quiz banks:
// exactly 1 question from each bank, plus 1 extra from a random
// bank (never repeating a question already picked). 30:00 on the
// clock; one question at a time, no immediate feedback — answers
// are recorded, not judged, until the end. At 0:00 the exam
// auto-submits.
//
// The totals are DERIVED from QUIZ_DATA (Phase 17), never
// hardcoded: total = number of banks + 1, pass mark =
// ceil(80% of total). Adding a bank grows the exam automatically.
//
// Results: score / total, a per-bank breakdown, and a full review
// of every question (your answer vs the correct answer, with the
// explanation). Every WRONG answer is also recorded as a missed
// question, so it appears in Review mode under spaced repetition
// (Phase 17, §C2). At >= pass mark a "Download certificate"
// button renders an exam certificate (canvas PNG, same 1200x850
// shape as the Learning Path one). A "Retake" button starts a
// fresh exam (new sample, timer reset).
//
// Timer rules (the Sprint pattern): a single interval drives the
// countdown; it is created when the round starts and cleared on
// submit and on unmount, so no stale timer can fire afterwards.
//
// The exam is NOT a Learning Path step and gets NO
// PROGRESS_MODULES entry. Results are recorded through
// recordExamResult in progress.js (best / attempts / last score).

const EXAM_COUNT = Object.keys(QUIZ_DATA).length + 1;
const EXAM_SECONDS = 30 * 60;
const PASS_MARK = Math.ceil(0.8 * EXAM_COUNT);

// Fisher-Yates shuffle of a copy (same helper as QuizVisualizer).
function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Exported for a headless test: 1 question per bank + 1 extra
// from a random bank, no repeated question.
export function buildExamQuestions() {
  const banks = Object.keys(QUIZ_DATA);
  const picked = [];
  const used = new Set();
  for (const bank of banks) {
    const bankQs = QUIZ_DATA[bank] || [];
    if (bankQs.length === 0) continue;
    const idx = Math.floor(Math.random() * bankQs.length);
    picked.push({ ...bankQs[idx], module: bank, bankIndex: idx });
    used.add(`${bank}:${idx}`);
  }
  // One extra from a random bank — a question not already picked.
  // Banks are tried in random order; a bank with only one question
  // (already picked) is skipped.
  for (const bank of shuffled(banks)) {
    const bankQs = QUIZ_DATA[bank] || [];
    const available = bankQs
      .map((q, i) => i)
      .filter((i) => !used.has(`${bank}:${i}`));
    if (available.length === 0) continue;
    const idx = available[Math.floor(Math.random() * available.length)];
    picked.push({ ...bankQs[idx], module: bank, bankIndex: idx });
    break;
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
function downloadExamCertificate(name, score) {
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
  ctx.fillText(`has passed the DSA Visualizer exam with ${score}/${EXAM_COUNT}`, 600, 560);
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
  const [timeLeft, setTimeLeft] = useState(EXAM_SECONDS);
  const [finalScore, setFinalScore] = useState(0);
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

  // Countdown: a single interval for the whole exam, created when
  // the round starts and cleared on submit and on unmount.
  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  // Auto-submit: when the clock hits 0 the exam submits
  // immediately. The effect re-runs every second, so its closure
  // always sees the current answers.
  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0 && questions.length > 0) {
      finishExam();
    }
    // finishExam is intentionally not a dep: the effect must fire
    // exactly when the clock hits 0, with the current render's state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase, questions]);

  function startExam() {
    const built = buildExamQuestions();
    if (built.length === 0) return;
    submittedRef.current = false;
    setQuestions(built);
    setAnswers(built.map(() => null));
    setIndex(0);
    setTimeLeft(EXAM_SECONDS);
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
    const updated = recordExamResult(score, EXAM_COUNT);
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

  const timerLow = timeLeft <= 60;
  const passed = finalScore >= PASS_MARK;

  return (
    <section className="visualizer quiz exam">
      <h2>Exam</h2>

      <p className="note">
        A timed exam across every module — {EXAM_COUNT} questions, 30
        minutes, pass mark {PASS_MARK}/{EXAM_COUNT}. One question at
        a time, no feedback until the end. The clock auto-submits at
        0:00.
      </p>

      {phase === 'idle' && (
        <div className="quiz-start">
          <p>
            <strong>{EXAM_COUNT} questions</strong> — one from each
            module, plus one extra. <strong>30 minutes</strong> on the
            clock. Pass mark:{' '}
            <strong>
              {PASS_MARK}/{EXAM_COUNT}
            </strong>
            .
          </p>
          {examStats.attempts > 0 ? (
            <p>
              Personal best: <strong>{examStats.best} / {EXAM_COUNT}</strong>{' '}
              ({examStats.attempts} {examStats.attempts === 1 ? 'attempt' : 'attempts'}
              , last score {examStats.lastScore} / {EXAM_COUNT}).
            </p>
          ) : (
            <p>No attempts yet — this is your first exam.</p>
          )}
          <button type="button" className="primary" onClick={startExam}>
            Start exam
          </button>
        </div>
      )}

      {phase === 'playing' && question && (
        <div className="quiz-card">
          <p className="quiz-progress">
            Question {index + 1} of {questions.length} — {question.module} ·
            answered {answeredCount}/{questions.length}
          </p>
          <p className="challenge-meta">
            <span
              className={`challenge-timer${timerLow ? ' low' : ''}`}
              aria-label={`${formatTime(timeLeft)} left`}
            >
              {formatTime(timeLeft)} left
            </span>
          </p>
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
              ? `Passed — ${PASS_MARK} or more out of ${questions.length}. Interview-ready on this set.`
              : `Not yet — the pass mark is ${PASS_MARK}/${questions.length}. Review the questions below, run the visualizer for the modules you missed, and retake.`}
          </p>
          <p>
            Personal best: <strong>{examStats.best} / {EXAM_COUNT}</strong>{' '}
            ({examStats.attempts} {examStats.attempts === 1 ? 'attempt' : 'attempts'}).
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
                {!correct && (
                  <p className="quiz-result">
                    Correct answer: {q.options[q.answer]}
                  </p>
                )}
                <p className="quiz-explanation">{q.explanation}</p>
              </div>
            );
          })}
          <button type="button" className="primary" onClick={startExam}>
            Retake
          </button>
        </div>
      )}
    </section>
  );
}
