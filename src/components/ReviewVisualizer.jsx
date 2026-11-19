import { useEffect, useState } from 'react';
import { QUIZ_DATA } from '../data/quizData.js';
import { loadProgress, clearMissedQuestion } from '../lib/progress.js';

// Review mode (Phase 13) — re-quiz only the questions answered
// wrong in earlier Quiz rounds. The missed list lives in saved
// progress (progress.js, `missed: { [bankKey]: number[] }`), so it
// survives reloads and syncs with the account like the rest of
// progress.
//
// Flow: up to 10 missed questions sampled across banks (banks in
// quizData order, missed indices in stored order), 30 seconds per
// question, same question card as the Quiz module. Answering one
// correctly clears it from the missed list immediately. End screen:
// "X cleared, Y still to review" + a button back to Quiz. Empty
// state (no missed questions): "Nothing to review — nice work."
//
// Review is NOT in PROGRESS_MODULES (it has no bank of its own)
// and is NOT a Learning Path step.

const REVIEW_COUNT = 10;
const REVIEW_SECONDS = 30;

// Sample up to REVIEW_COUNT missed questions. Banks in quizData
// order, missed indices in stored order. A stored index that no
// longer exists in its bank (content changed) is skipped.
function sampleMissed(missed) {
  const out = [];
  for (const bankKey of Object.keys(QUIZ_DATA)) {
    const indices = missed[bankKey] || [];
    for (const i of indices) {
      const q = (QUIZ_DATA[bankKey] || [])[i];
      if (q) out.push({ ...q, bankKey, index: i });
      if (out.length >= REVIEW_COUNT) return out;
    }
  }
  return out;
}

function totalMissed(missed) {
  return Object.values(missed || {}).reduce(
    (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
    0,
  );
}

export default function ReviewVisualizer({ onGoToModule }) {
  const [missed, setMissed] = useState(() => loadProgress().missed || {});
  const [phase, setPhase] = useState('idle'); // 'idle' | 'playing' | 'done'
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null); // option index, null = unanswered
  const [cleared, setCleared] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);

  const question = phase === 'playing' ? questions[index] : null;
  const answered = picked !== null;
  const isLast = phase === 'playing' && index >= questions.length - 1;
  const missedTotal = totalMissed(missed);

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
  // question, mark it wrong and advance immediately.
  useEffect(() => {
    if (phase === 'playing' && picked === null && timeLeft === 0 && questions.length > 0) {
      handleTimeout();
    }
    // handleTimeout is intentionally not a dep: the effect must fire
    // exactly when timeLeft hits 0, with the current render's state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase, picked, questions]);

  function startReview() {
    const sampled = sampleMissed(loadProgress().missed || {});
    if (sampled.length === 0) return;
    setMissed(loadProgress().missed || {});
    setQuestions(sampled);
    setIndex(0);
    setPicked(null);
    setCleared(0);
    setRemaining(0);
    setTimeLeft(REVIEW_SECONDS);
    setPhase('playing');
  }

  function finishReview() {
    // Re-read the missed list: what is left now (including any
    // questions not sampled this round) is "still to review".
    setMissed(loadProgress().missed || {});
    setRemaining(totalMissed(loadProgress().missed || {}));
    setPhase('done');
  }

  function pickOption(optionIndex) {
    if (answered || !question) return;
    const correct = optionIndex === question.answer;
    setPicked(optionIndex);
    if (correct) {
      // Cleared immediately — the question leaves the missed list
      // the moment it is answered right.
      clearMissedQuestion(question.bankKey, question.index);
      setCleared((c) => c + 1);
    }
  }

  function nextQuestion() {
    if (isLast) {
      finishReview();
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  }

  function handleTimeout() {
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
        The questions you got wrong in the Quiz, one more time — 30
        seconds each. Answer one correctly and it leaves this list.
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
          <p>
            <strong>{missedTotal}</strong> question
            {missedTotal === 1 ? '' : 's'} to review
            {missedTotal > REVIEW_COUNT
              ? ` — this round takes the first ${REVIEW_COUNT}`
              : ''}
            .
          </p>
          <button type="button" className="primary" onClick={startReview}>
            Start review
          </button>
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
              <p className="quiz-result">
                {picked === question.answer
                  ? 'Correct — cleared from your review list.'
                  : `Not quite — the correct answer is: ${question.options[question.answer]}`}
              </p>
              <p className="quiz-explanation">{question.explanation}</p>
              <button type="button" className="primary" onClick={nextQuestion}>
                {isLast ? 'See results' : 'Next question'}
              </button>
            </div>
          )}
        </div>
      )}

      {phase === 'done' && (
        <div className="quiz-score">
          <p>
            <strong>{cleared}</strong> cleared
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
          {remaining > 0 && (
            <button type="button" onClick={startReview}>
              Review again
            </button>
          )}
        </div>
      )}
    </section>
  );
}
