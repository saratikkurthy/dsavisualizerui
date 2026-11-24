import { useRef, useState } from 'react';
import { QUIZ_DATA } from '../data/quizData.js';
import TraceQuizVisualizer from './TraceQuizVisualizer.jsx';
import { buildExamQuestions } from './ExamVisualizer.jsx';
import {
  recordQuizScore,
  recordMissedQuestions,
  appKeyForQuizModule,
} from '../lib/progress.js';

// Quiz mode — two modes behind a toggle at the top. Question
// Bank: the static bank (fully client-side, no backend calls).
// Trace Quiz: questions generated from live backend traces
// (TraceQuizVisualizer.jsx). Bank flow: pick a module, start the
// quiz, answer one question at a time: picking an option marks it
// correct (green) or wrong (red), reveals the correct answer and
// the explanation, then moves on. After the last question the
// score is shown and "Try again" reshuffles the questions and
// restarts.

const MODULES = Object.keys(QUIZ_DATA);
const QUESTIONS_PER_QUIZ = 5;
// Custom quiz builder (Phase 29, Study v5): question counts
// for a custom round. 'all' is the buildExamQuestions rule —
// one question per picked bank plus one extra.
const CUSTOM_COUNTS = [5, 10, 20, 'all'];

// Fisher-Yates shuffle of a copy (so "Try again" gives a new order).
function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function QuizVisualizer({ initialBank }) {
  // `initialBank` (Phase 18, search): an optional starting bank —
  // App passes it when a search result is clicked, and the remount
  // key App sets makes it take effect. Invalid values fall back to
  // the first bank.
  const [mode, setMode] = useState('bank'); // 'bank' | 'trace' | 'custom'
  const [module, setModule] = useState(
    initialBank && QUIZ_DATA[initialBank] ? initialBank : MODULES[0],
  );
  const [phase, setPhase] = useState('idle'); // 'idle' | 'playing' | 'done'
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null); // option index, null = unanswered
  const [score, setScore] = useState(0);
  // Custom quiz builder (Phase 29, Study v5): the banks picked
  // for the next custom round (default: all of them), the
  // question count, and the per-bank results of the finished
  // round. The round itself draws through the existing
  // buildExamQuestions (same round-robin rotation as the exam)
  // and plays in this same round UI.
  const [selectedBanks, setSelectedBanks] = useState(MODULES);
  const [customCount, setCustomCount] = useState(5);
  const [customResults, setCustomResults] = useState(null);
  const customMissedRef = useRef({}); // bankKey -> [bankIndex]
  // Missed questions (Phase 13, Review mode): bank indices answered
  // wrong in this round, collected as the round is played and
  // recorded when it finishes. A ref, not state — the list is only
  // read at the end, never rendered.
  const missedRef = useRef([]);

  const question = phase === 'playing' ? questions[index] : null;
  const answered = picked !== null;
  const isLast = phase === 'playing' && index >= questions.length - 1;

  function startQuiz() {
    const bank = QUIZ_DATA[module] || [];
    // Keep each question's position in its bank (bankIndex) so a
    // wrong answer can be recorded as a missed-question index for
    // Review mode. The sampled objects are copies — the bank is
    // never mutated.
    setQuestions(
      shuffled(bank.map((q, i) => ({ ...q, bankIndex: i }))).slice(
        0,
        QUESTIONS_PER_QUIZ,
      ),
    );
    setIndex(0);
    setPicked(null);
    setScore(0);
    missedRef.current = [];
    customMissedRef.current = {};
    setCustomResults(null);
    setPhase('playing');
  }

  // Custom quiz builder (Phase 29, Study v5): toggle one bank
  // in the picked set. The question count the setup screen
  // shows is what buildExamQuestions will draw: 'all' is one
  // per picked bank plus one extra; a number is capped at the
  // questions the picked banks hold.
  function toggleBank(bank) {
    setSelectedBanks((prev) =>
      prev.includes(bank)
        ? prev.filter((b) => b !== bank)
        : [...prev, bank],
    );
  }

  function customQuestionCount() {
    const available = selectedBanks.reduce(
      (n, bank) => n + (QUIZ_DATA[bank] || []).length,
      0,
    );
    if (customCount === 'all') return selectedBanks.length + 1;
    return Math.min(customCount, available);
  }

  function startCustomQuiz() {
    const built = buildExamQuestions(selectedBanks, customCount);
    if (built.length === 0) return;
    // buildExamQuestions already stamps each question with its
    // bank (`module`) and its index in that bank (`bankIndex`),
    // so wrong answers record under the right bank below.
    setQuestions(built);
    setIndex(0);
    setPicked(null);
    setScore(0);
    missedRef.current = [];
    customMissedRef.current = {};
    setCustomResults(null);
    setPhase('playing');
  }

  function pickOption(optionIndex) {
    if (answered || !question) return;
    setPicked(optionIndex);
    if (optionIndex === question.answer) {
      setScore((s) => s + 1);
    } else if (Number.isInteger(question.bankIndex)) {
      // Custom rounds span banks, so the miss is filed under
      // the question's own bank (the drill-plan pattern);
      // single-bank rounds keep the flat list.
      if (mode === 'custom' && question.module) {
        const bank = customMissedRef.current[question.module] || [];
        bank.push(question.bankIndex);
        customMissedRef.current[question.module] = bank;
      } else {
        missedRef.current.push(question.bankIndex);
      }
    }
  }

  function nextQuestion() {
    if (isLast) {
      if (mode === 'custom') {
        // Custom rounds record per bank through the existing
        // recordQuizScore / recordMissedQuestions, so mastery
        // levels update from a custom round exactly like a
        // normal one (the drill-plan pattern).
        const perBank = {};
        for (const q of questions) {
          if (!perBank[q.module]) {
            perBank[q.module] = { correct: 0, total: 0 };
          }
          perBank[q.module].total += 1;
        }
        for (const [bank, entry] of Object.entries(perBank)) {
          const missed = customMissedRef.current[bank] || [];
          entry.correct = entry.total - missed.length;
          const appKey = appKeyForQuizModule(bank);
          if (appKey) recordQuizScore(appKey, entry.correct, entry.total);
          if (missed.length > 0) {
            recordMissedQuestions(bank, missed);
          }
        }
        setCustomResults(perBank);
      } else {
        // The round is finished — record the best score for this
        // module (saved progress). `score` is current here: picking
        // the last answer re-rendered before this button appeared.
        const appKey = appKeyForQuizModule(module);
        if (appKey) recordQuizScore(appKey, score, QUESTIONS_PER_QUIZ);
        // Review mode (Phase 13): record the questions answered
        // wrong in this round, under the bank's own key.
        if (missedRef.current.length > 0) {
          recordMissedQuestions(module, missedRef.current);
        }
      }
      setPhase('done');
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  }

  function optionClass(optionIndex) {
    if (!answered) return 'quiz-option';
    if (optionIndex === question.answer) return 'quiz-option correct';
    if (optionIndex === picked) return 'quiz-option wrong';
    return 'quiz-option disabled';
  }

  return (
    <section className="visualizer quiz">
      <h2>Quiz</h2>

      {/* Mode toggle: static question bank vs trace-generated quiz
          vs custom quiz (Phase 29, Study v5) */}
      <div className="algo-picker" role="group" aria-label="Quiz mode">
        <button
          type="button"
          className={mode === 'bank' ? 'chip active' : 'chip'}
          onClick={() => setMode('bank')}
        >
          Question Bank
        </button>
        <button
          type="button"
          className={mode === 'trace' ? 'chip active' : 'chip'}
          onClick={() => setMode('trace')}
        >
          Trace Quiz
        </button>
        <button
          type="button"
          className={mode === 'custom' ? 'chip active' : 'chip'}
          onClick={() => setMode('custom')}
        >
          Custom Quiz
        </button>
      </div>

      {mode === 'trace' ? (
        <TraceQuizVisualizer />
      ) : (
        <>
      <p className="note">
        {mode === 'custom'
          ? 'Build your own round — pick the banks and the question count, then answer one question at a time, with an explanation after every answer.'
          : 'Test yourself on each module — 5 multiple-choice questions, with an explanation after every answer.'}
      </p>

      {/* Module picker (single-bank mode only) */}
      {mode === 'bank' && (
      <div className="algo-picker" role="group" aria-label="Quiz module">
        {MODULES.map((m) => (
          <button
            key={m}
            type="button"
            className={module === m ? 'chip active' : 'chip'}
            onClick={() => {
              setModule(m);
              setPhase('idle');
              setPicked(null);
            }}
            disabled={phase === 'playing'}
          >
            {m}
          </button>
        ))}
      </div>
      )}

      {/* Custom quiz builder setup (Phase 29, Study v5): bank
          multi-select (default all) + question count. The picked
          bank count and the question count are shown before
          starting; the draw is the exam's round-robin rotation. */}
      {mode === 'custom' && phase === 'idle' && (
        <div className="quiz-start">
          <p>
            <strong>{selectedBanks.length}</strong> bank
            {selectedBanks.length === 1 ? '' : 's'} picked ·{' '}
            <strong>{customQuestionCount()}</strong> question
            {customQuestionCount() === 1 ? '' : 's'} in the round.
          </p>
          <div className="algo-picker" role="group" aria-label="Custom quiz banks">
            {MODULES.map((m) => (
              <button
                key={m}
                type="button"
                className={selectedBanks.includes(m) ? 'chip active' : 'chip'}
                onClick={() => toggleBank(m)}
                aria-pressed={selectedBanks.includes(m)}
              >
                {m}
              </button>
            ))}
          </div>
          <p>
            <button type="button" onClick={() => setSelectedBanks(MODULES)}>
              Select all
            </button>{' '}
            <button type="button" onClick={() => setSelectedBanks([])}>
              Clear
            </button>
          </p>
          <div className="algo-picker" role="group" aria-label="Custom quiz question count">
            {CUSTOM_COUNTS.map((count) => (
              <button
                key={String(count)}
                type="button"
                className={customCount === count ? 'chip active' : 'chip'}
                onClick={() => setCustomCount(count)}
                aria-pressed={customCount === count}
              >
                {count === 'all' ? `All (${selectedBanks.length + 1})` : `${count} questions`}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="primary"
            onClick={startCustomQuiz}
            disabled={selectedBanks.length === 0}
          >
            Start custom quiz
          </button>
          {selectedBanks.length === 0 && (
            <p className="note">Pick at least one bank to start.</p>
          )}
        </div>
      )}

      {phase === 'idle' && mode === 'bank' && (
        <div className="quiz-start">
          <p>
            Module: <strong>{module}</strong> — 5 questions.
          </p>
          <button type="button" className="primary" onClick={startQuiz}>
            Start quiz
          </button>
        </div>
      )}

      {phase === 'playing' && question && (
        <div className="quiz-card">
          <p className="quiz-progress">
            Question {index + 1} of {questions.length} —{' '}
            {mode === 'custom' ? question.module : module}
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
                  ? 'Correct!'
                  : `Not quite — the correct answer is: ${question.options[question.answer]}`}
              </p>
              <p className="quiz-explanation">{question.explanation}</p>
              <button type="button" className="primary" onClick={nextQuestion}>
                {isLast ? 'See score' : 'Next question'}
              </button>
            </div>
          )}
        </div>
      )}

      {phase === 'done' && mode === 'custom' && (
        <div className="quiz-score">
          <p>
            Your custom quiz score:{' '}
            <strong>{score} / {questions.length}</strong>
          </p>
          {customResults &&
            Object.entries(customResults).map(([bank, entry]) => (
              <p key={bank}>
                {bank}: <strong>{entry.correct}</strong> / {entry.total}
              </p>
            ))}
          {customResults &&
            Object.values(customResults).some(
              (entry) => entry.correct < entry.total,
            ) && (
              <p className="note">
                Wrong answers were added to Review for spaced repetition.
              </p>
            )}
          <button type="button" className="primary" onClick={startCustomQuiz}>
            Try again (new draw)
          </button>{' '}
          <button type="button" onClick={() => setPhase('idle')}>
            Change banks
          </button>
        </div>
      )}

      {phase === 'done' && mode === 'bank' && (
        <div className="quiz-score">
          <p>
            Your score for {module}: <strong>{score} / {questions.length}</strong>
          </p>
          <p>
            {score === questions.length
              ? 'Perfect — you know this module cold.'
              : score >= 3
                ? 'Good work — review the ones you missed and try again.'
                : 'Keep practising — run the visualizer for this module, then retake the quiz.'}
          </p>
          <button type="button" className="primary" onClick={startQuiz}>
            Try again
          </button>
        </div>
      )}
        </>
      )}
    </section>
  );
}
