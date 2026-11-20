import { useMemo, useRef, useState } from 'react';
import { QUIZ_DATA } from '../data/quizData.js';
import {
  PROGRESS_MODULES,
  loadProgress,
  recordQuizScore,
  recordMissedQuestions,
} from '../lib/progress.js';

// Focus Quiz (Phase 18) — a quiz built from the user's weakest
// banks. Accuracy is the same measure Analytics uses: the best
// round score for the bank (recordQuizScore stores best + attempts
// per app module key) over the 5-question round size. The 3
// weakest banks with at least 1 attempt are picked (lowest
// accuracy, ties by fewer attempts, then bank name); remaining
// slots are filled with unattempted banks, alphabetically. 10
// questions round-robin across the 3 banks. Untimed, feedback
// after each question (the Quiz mode pattern); results are
// recorded per bank via recordQuizScore, and wrong answers go to
// Review as missed questions, exactly like a Quiz round.

const ROUND_SIZE = 5; // questions per quiz round (QuizVisualizer)
const BANK_COUNT = 3;
const FOCUS_COUNT = 10;

// Fisher-Yates shuffle of a copy.
function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Pure: pick the focus banks for a progress.quiz object.
// Returns [{ appKey, bankKey, label, accuracy (null = unattempted),
// attempts }], weakest first. Exported for headless testing.
export function pickFocusBanks(progressQuiz) {
  const attempted = [];
  const unattempted = [];
  for (const row of PROGRESS_MODULES) {
    if (
      !row.quizKey ||
      !QUIZ_DATA[row.quizKey] ||
      QUIZ_DATA[row.quizKey].length === 0
    ) {
      continue;
    }
    const entry = progressQuiz?.[row.key];
    if (entry && (entry.attempts || 0) >= 1) {
      attempted.push({
        appKey: row.key,
        bankKey: row.quizKey,
        label: row.label,
        accuracy: (entry.best ?? 0) / ROUND_SIZE,
        attempts: entry.attempts,
      });
    } else {
      unattempted.push({
        appKey: row.key,
        bankKey: row.quizKey,
        label: row.label,
        accuracy: null,
        attempts: 0,
      });
    }
  }
  attempted.sort(
    (a, b) =>
      a.accuracy - b.accuracy ||
      a.attempts - b.attempts ||
      a.bankKey.localeCompare(b.bankKey),
  );
  unattempted.sort((a, b) => a.bankKey.localeCompare(b.bankKey));
  return [...attempted, ...unattempted].slice(0, BANK_COUNT);
}

// Pure: sample up to FOCUS_COUNT questions round-robin across the
// picked banks (shuffled per bank). Each question carries bankKey,
// appKey and bankIndex (its position in its bank, for Review).
// Exported for headless testing.
export function buildFocusQuestions(picked) {
  const pools = picked.map((bank) =>
    shuffled(
      QUIZ_DATA[bank.bankKey].map((q, i) => ({
        ...q,
        bankIndex: i,
        bankKey: bank.bankKey,
        appKey: bank.appKey,
      })),
    ),
  );
  const questions = [];
  let round = 0;
  let added = true;
  while (questions.length < FOCUS_COUNT && added) {
    added = false;
    for (const pool of pools) {
      if (questions.length >= FOCUS_COUNT) break;
      if (pool[round]) {
        questions.push(pool[round]);
        added = true;
      }
    }
    round += 1;
  }
  return questions;
}

export default function FocusQuizVisualizer({ onGoToModule }) {
  // Banks are picked once per mount / retry from the saved
  // progress — retrying re-picks, so a bank that improved drops
  // out of the weakest three.
  const [picked, setPicked] = useState(() => {
    const progress = loadProgress();
    return pickFocusBanks(progress.quiz || {});
  });
  const hasAttempts = useMemo(
    () => picked.some((bank) => bank.attempts >= 1),
    [picked],
  );
  const [phase, setPhase] = useState('idle'); // 'idle' | 'playing' | 'done'
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState(null);
  const [score, setScore] = useState(0);
  // Per-bank results for the results screen, keyed by bankKey:
  // { correct, total, missed: [bankIndex] }.
  const [results, setResults] = useState({});
  const missedRef = useRef({}); // bankKey -> [bankIndex]

  const question = phase === 'playing' ? questions[index] : null;
  const answered = pickedOption !== null;
  const isLast = phase === 'playing' && index >= questions.length - 1;

  function startFocus() {
    setQuestions(buildFocusQuestions(picked));
    setIndex(0);
    setPickedOption(null);
    setScore(0);
    setResults({});
    missedRef.current = {};
    setPhase('playing');
  }

  function retryFocus() {
    const progress = loadProgress();
    setPicked(pickFocusBanks(progress.quiz || {}));
    setPhase('idle');
  }

  function pickOption(optionIndex) {
    if (answered || !question) return;
    setPickedOption(optionIndex);
    if (optionIndex === question.answer) {
      setScore((s) => s + 1);
    } else if (Number.isInteger(question.bankIndex)) {
      const bank = missedRef.current[question.bankKey] || [];
      bank.push(question.bankIndex);
      missedRef.current[question.bankKey] = bank;
    }
  }

  function nextQuestion() {
    if (isLast) {
      // The round is finished — record the results per bank so
      // weak banks improve as the user practices, and send the
      // wrong answers to Review (the Quiz mode pattern).
      // Per-bank correct = questions in that bank minus the
      // missed ones (the missed lists are the only wrong
      // answers — a question is either picked right or missed).
      const perBank = {};
      for (const q of questions) {
        if (!perBank[q.bankKey]) {
          perBank[q.bankKey] = { correct: 0, total: 0, appKey: q.appKey };
        }
        perBank[q.bankKey].total += 1;
      }
      for (const [bankKey, entry] of Object.entries(perBank)) {
        const missed = missedRef.current[bankKey] || [];
        entry.correct = entry.total - missed.length;
        if (entry.appKey) {
          recordQuizScore(entry.appKey, entry.correct, entry.total);
        }
        if (missed.length > 0) {
          recordMissedQuestions(bankKey, missed);
        }
      }
      setResults(perBank);
      setPhase('done');
    } else {
      setIndex((i) => i + 1);
      setPickedOption(null);
    }
  }

  function optionClass(optionIndex) {
    if (!answered) return 'quiz-option';
    if (optionIndex === question.answer) return 'quiz-option correct';
    if (optionIndex === pickedOption) return 'quiz-option wrong';
    return 'quiz-option disabled';
  }

  // Empty state: no quiz attempts at all yet — Focus has nothing
  // to rank. (A bank with attempts exists whenever hasAttempts
  // is true; the filler banks are unattempted by design.)
  if (!hasAttempts) {
    return (
      <section className="visualizer quiz">
        <h2>Focus Quiz</h2>
        <p className="note">
          Take a quiz first — Focus needs your results to find weak
          areas.
        </p>
        <button
          type="button"
          className="primary"
          onClick={() => onGoToModule && onGoToModule('quiz')}
        >
          Go to Quiz
        </button>
      </section>
    );
  }

  if (phase === 'idle') {
    return (
      <section className="visualizer quiz">
        <h2>Focus Quiz</h2>
        <p className="note">
          Ten questions from your three weakest banks — untimed,
          with feedback after each question. Your results are
          recorded per bank, so the weakest banks change as you
          improve.
        </p>
        <p>
          Weakest:{' '}
          {picked.map((bank) => (
            <span key={bank.bankKey}>
              <strong>{bank.label}</strong>{' '}
              {bank.accuracy === null
                ? '(no attempts yet)'
                : `${Math.round(bank.accuracy * 100)}%`}
              {picked.indexOf(bank) < picked.length - 1 ? ', ' : ''}
            </span>
          ))}
        </p>
        <button type="button" className="primary" onClick={startFocus}>
          Start focus quiz
        </button>
      </section>
    );
  }

  if (phase === 'done') {
    return (
      <section className="visualizer quiz">
        <h2>Focus Quiz — results</h2>
        <p>
          You scored <strong>{score}</strong> out of {questions.length}.
        </p>
        {Object.entries(results).map(([bankKey, entry]) => (
          <p key={bankKey}>
            {bankKey}: <strong>{entry.correct}</strong> / {entry.total}
          </p>
        ))}
        {Object.values(results).some(
          (entry) => entry.correct < entry.total,
        ) && (
          <p className="note">
            Wrong answers were added to Review for spaced repetition.
          </p>
        )}
        <button type="button" className="primary" onClick={retryFocus}>
          Try again (re-pick weakest banks)
        </button>
      </section>
    );
  }

  return (
    <section className="visualizer quiz">
      <h2>Focus Quiz</h2>
      <p className="quiz-progress">
        Question {index + 1} of {questions.length} — {question.bankKey}
      </p>
      <div className="quiz-card">
        <h3 className="quiz-question">{question.question}</h3>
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
            <p>
              {pickedOption === question.answer
                ? 'Correct.'
                : `Wrong — the answer is: ${question.options[question.answer]}.`}
            </p>
            {question.explanation && <p>{question.explanation}</p>}
            <button
              type="button"
              className="primary"
              onClick={nextQuestion}
            >
              {isLast ? 'See results' : 'Next question'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
