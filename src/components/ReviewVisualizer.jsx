import { useEffect, useState } from 'react';
import { QUIZ_DATA } from '../data/quizData.js';
import {
  loadProgress,
  recordReviewGrade,
  gradeReviewPreview,
  todayString,
} from '../lib/progress.js';

// Review mode (Phase 16, spaced repetition) — re-quiz the
// questions answered wrong in earlier Quiz rounds, on a schedule.
// The missed list lives in saved progress (progress.js,
// `missed: { [bankKey]: number[] }`); the schedule lives in
// `srs: { [bankKey]: { [index]: { due, step } } }` with intervals
// [1, 3, 7, 14] days.
//
// Flow: the idle screen lists Due today first (missed questions
// with due <= today, sorted by due date), then Not yet due (the
// rest, each with its due date). A round takes up to 10 due
// questions, 30 seconds each, same question card as the Quiz
// module. After answering, the user GRADES the recall
// (Phase 28, Study v4) — Again / Hard / Good / Easy — and the
// grade moves the SAME { due, step } entry: Again restarts at
// step 0 (due tomorrow), Hard keeps the step, Good advances one
// step, Easy advances two (capped at step 3). A time-out counts
// as Again. Grading never graduates a question (the design as
// written): at step 3 Good/Easy reschedule it for +14 days, so
// it stays in the missed list and comes back.
//
// Review is NOT in PROGRESS_MODULES (it has no bank of its own)
// and is NOT a Learning Path step.

const REVIEW_COUNT = 10;
const REVIEW_SECONDS = 30;
const LIST_LIMIT = 10;

// A missed question's SRS entry. A question with no entry yet
// (missed before Phase 16) is due today at step 0.
function srsEntry(srs, bankKey, index) {
  const entry = srs?.[bankKey]?.[index];
  if (entry && typeof entry.due === 'string') {
    return { due: entry.due, step: entry.step || 0 };
  }
  return { due: todayString(), step: 0 };
}

// All missed questions, split into due-today (due <= today,
// sorted by due date) and not-yet-due (sorted by due date). A
// stored index that no longer exists in its bank (content
// changed) is skipped.
function splitMissed(missed, srs) {
  const due = [];
  const later = [];
  const today = todayString();
  for (const bankKey of Object.keys(QUIZ_DATA)) {
    const indices = missed[bankKey] || [];
    for (const i of indices) {
      const q = (QUIZ_DATA[bankKey] || [])[i];
      if (!q) continue;
      const entry = srsEntry(srs, bankKey, i);
      const item = { ...q, bankKey, index: i, due: entry.due, step: entry.step };
      if (entry.due <= today) due.push(item);
      else later.push(item);
    }
  }
  const byDue = (a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0);
  due.sort(byDue);
  later.sort(byDue);
  return { due, later };
}

function totalMissed(missed) {
  return Object.values(missed || {}).reduce(
    (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
    0,
  );
}

// "2026-11-19" -> "19 Nov 2026". Parsed at noon so the local
// timezone cannot shift it by a day.
function formatDueDate(dateStr) {
  try {
    return new Date(`${dateStr}T12:00:00`).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export default function ReviewVisualizer({ onGoToModule }) {
  const [missed, setMissed] = useState(() => loadProgress().missed || {});
  const [srs, setSrs] = useState(() => loadProgress().srs || {});
  const [phase, setPhase] = useState('idle'); // 'idle' | 'playing' | 'done'
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null); // option index, null = unanswered
  const [graded, setGraded] = useState(false); // grade picked for this question
  const [answerNote, setAnswerNote] = useState('');
  const [againCount, setAgainCount] = useState(0); // graded Again this round
  const [advanced, setAdvanced] = useState(0); // graded Hard/Good/Easy this round
  const [remaining, setRemaining] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);

  const question = phase === 'playing' ? questions[index] : null;
  const answered = picked !== null;
  const isLast = phase === 'playing' && index >= questions.length - 1;
  const missedTotal = totalMissed(missed);
  const { due: dueList, later: laterList } = splitMissed(missed, srs);

  // Countdown: one interval per question, created only while the
  // question is unanswered (same pattern as ChallengeVisualizer).
  useEffect(() => {
    if (phase !== 'playing' || picked !== null) return undefined;
    setTimeLeft(REVIEW_SECONDS);
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, index, picked]);

  // Time out: when the countdown reaches 0 on an unanswered
  // question, mark it wrong (step 0, due tomorrow) and advance
  // immediately.
  useEffect(() => {
    if (phase === 'playing' && picked === null && timeLeft === 0 && questions.length > 0) {
      handleTimeout();
    }
    // handleTimeout is intentionally not a dep: the effect must fire
    // exactly when timeLeft hits 0, with the current render's state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase, picked, questions]);

  function startReview() {
    const fresh = loadProgress();
    const { due } = splitMissed(fresh.missed || {}, fresh.srs || {});
    const sampled = due.slice(0, REVIEW_COUNT);
    if (sampled.length === 0) return;
    setMissed(fresh.missed || {});
    setSrs(fresh.srs || {});
    setQuestions(sampled);
    setIndex(0);
    setPicked(null);
    setGraded(false);
    setAnswerNote('');
    setAgainCount(0);
    setAdvanced(0);
    setRemaining(0);
    setTimeLeft(REVIEW_SECONDS);
    setPhase('playing');
  }

  function finishReview() {
    // Re-read the missed list: what is left now (including any
    // questions not sampled this round) is "still to review".
    const fresh = loadProgress();
    setMissed(fresh.missed || {});
    setSrs(fresh.srs || {});
    setRemaining(totalMissed(fresh.missed || {}));
    setPhase('done');
  }

  function pickOption(optionIndex) {
    if (answered || !question) return;
    const correct = optionIndex === question.answer;
    setPicked(optionIndex);
    setGraded(false);
    // The SRS write happens in gradeQuestion, not here — the
    // grade is how hard the recall felt, not whether the
    // picked option was right.
    setAnswerNote(
      correct
        ? 'Correct — grade how hard it felt below.'
        : 'Not quite — grade how hard it felt below.',
    );
  }

  // Phase 28, Study v4: difficulty grading. The grade moves
  // the question's { due, step } entry (see recordReviewGrade
  // in progress.js); the next-review date under each button
  // comes from gradeReviewPreview on the question's step.
  function gradeQuestion(grade) {
    if (!answered || graded || !question) return;
    const result = recordReviewGrade(
      question.bankKey,
      question.index,
      grade,
    );
    setGraded(true);
    if (grade === 'again') {
      setAgainCount((c) => c + 1);
    } else {
      setAdvanced((a) => a + 1);
    }
    setAnswerNote(
      result.graduated
        ? `Graded ${grade} — graduated, this question leaves review.`
        : `Graded ${grade} — next review ${formatDueDate(result.nextDue)} (${result.intervalDays} day${result.intervalDays === 1 ? '' : 's'}).`,
    );
  }

  function nextQuestion() {
    if (isLast) {
      finishReview();
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
      setGraded(false);
      setAnswerNote('');
    }
  }

  function handleTimeout() {
    // A time-out counts as a wrong answer: Again (step 0, due
    // tomorrow) — the same as grading it Again by hand.
    recordReviewGrade(question.bankKey, question.index, 'again');
    if (isLast) {
      finishReview();
    } else {
      setIndex((i) => i + 1);
    }
  }

  function optionClass(optionIndex) {
    if (!answered) return 'quiz-option';
    if (optionIndex === question.answer) return 'quiz-option correct';
    if (optionIndex === picked) return 'quiz-option wrong';
    return 'quiz-option disabled';
  }

  function goToQuiz() {
    if (typeof onGoToModule === 'function') onGoToModule('quiz');
  }

  const timerLow = timeLeft <= 5;

  return (
    <section className="visualizer quiz review">
      <h2>Review</h2>

      <p className="note">
        The questions you got wrong in the Quiz, on a schedule — 1
        day, then 3, 7, then 14 days. After answering, grade how
        hard the recall felt: Again brings it back tomorrow, Hard
        keeps the step, Good advances one step, Easy advances two.
        30 seconds per question.
      </p>

      {missedTotal === 0 && phase !== 'playing' && phase !== 'done' && (
        <div className="quiz-start">
          <p>Nothing to review — nice work.</p>
          <button type="button" className="primary" onClick={goToQuiz}>
            Go to Quiz
          </button>
        </div>
      )}

      {missedTotal > 0 && phase === 'idle' && (
        <div className="quiz-start">
          <h3>Due today ({dueList.length})</h3>
          {dueList.length > 0 ? (
            <>
              <ul className="challenge-breakdown">
                {dueList.slice(0, LIST_LIMIT).map((q) => (
                  <li key={`${q.bankKey}:${q.index}`}>
                    {q.bankKey}: {q.question}
                  </li>
                ))}
              </ul>
              {dueList.length > LIST_LIMIT && (
                <p className="note">
                  …and {dueList.length - LIST_LIMIT} more due today.
                </p>
              )}
              <p>
                This round takes the first {Math.min(dueList.length, REVIEW_COUNT)}{' '}
                due {dueList.length === 1 ? 'question' : 'questions'}.
              </p>
              <button type="button" className="primary" onClick={startReview}>
                Start review
              </button>
            </>
          ) : (
            <p>
              Nothing due today — the rest is scheduled for later.
            </p>
          )}
          {laterList.length > 0 && (
            <>
              <h3>Not yet due ({laterList.length})</h3>
              <ul className="challenge-breakdown">
                {laterList.slice(0, LIST_LIMIT).map((q) => (
                  <li key={`${q.bankKey}:${q.index}`}>
                    {q.bankKey}: {q.question} — due {formatDueDate(q.due)}
                  </li>
                ))}
              </ul>
              {laterList.length > LIST_LIMIT && (
                <p className="note">
                  …and {laterList.length - LIST_LIMIT} more scheduled.
                </p>
              )}
            </>
          )}
        </div>
      )}

      {phase === 'playing' && question && (
        <div className="quiz-card">
          <p className="quiz-progress">
            Question {index + 1} of {questions.length} — {question.bankKey}
          </p>
          <p className="challenge-meta">
            <span
              className={`challenge-timer${timerLow ? ' low' : ''}`}
              aria-label={`${timeLeft} seconds left`}
            >
              {timeLeft}s left
            </span>
          </p>
          <p className="quiz-question">{question.question}</p>
          <div className="quiz-options">
            {question.options.map((option, i) => (
              <button
                key={i}
                type="button"
                className={optionClass(i)}
                onClick={() => pickOption(i)}
                disabled={answered}
              >
                {option}
              </button>
            ))}
          </div>
          {answered && (
            <div className="quiz-feedback">
              <p className="quiz-result">{answerNote}</p>
              {!(
                picked === question.answer
              ) && (
                <p className="quiz-result">
                  The correct answer is:{' '}
                  {question.options[question.answer]}
                </p>
              )}
              <p className="quiz-explanation">{question.explanation}</p>
              {/* Grade buttons (Phase 28, Study v4): the
                  next-review date under each comes from the
                  question's current step. The Next button
                  appears only after grading. */}
              {!graded && (
                <div>
                  <p>How hard was that to recall?</p>
                  <div className="input-row">
                    {['again', 'hard', 'good', 'easy'].map((grade) => {
                      const preview = gradeReviewPreview(
                        question.step,
                        grade,
                      );
                      return (
                        <button
                          key={grade}
                          type="button"
                          onClick={() => gradeQuestion(grade)}
                        >
                          {grade[0].toUpperCase() + grade.slice(1)}
                          <br />
                          <span className="note">
                            {preview
                              ? preview.graduated
                                ? 'Graduates'
                                : formatDueDate(preview.due)
                              : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {graded && (
                <button type="button" className="primary" onClick={nextQuestion}>
                  {isLast ? 'See results' : 'Next question'}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {phase === 'done' && (
        <div className="quiz-score">
          <p>
            <strong>{againCount}</strong> graded Again (due tomorrow)
            {advanced > 0 && (
              <>
                , <strong>{advanced}</strong> scheduled for a later review
              </>
            )}
            {remaining > 0 ? (
              <>
                , <strong>{remaining}</strong> still to review.
              </>
            ) : (
              '. Nothing left to review — nice work.'
            )}
          </p>
          <button type="button" className="primary" onClick={goToQuiz}>
            Back to Quiz
          </button>{' '}
          {/* Only when more questions are still due today: wrong
              answers come back tomorrow, so a second round right
              away would find nothing to ask. */}
          {remaining > 0 && dueList.length > 0 && (
            <button type="button" onClick={startReview}>
              Review again
            </button>
          )}
        </div>
      )}
    </section>
  );
}
