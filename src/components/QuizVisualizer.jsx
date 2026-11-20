import { useRef, useState } from 'react';
import { QUIZ_DATA } from '../data/quizData.js';
import TraceQuizVisualizer from './TraceQuizVisualizer.jsx';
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
  const [mode, setMode] = useState('bank'); // 'bank' | 'trace'
  const [module, setModule] = useState(
    initialBank && QUIZ_DATA[initialBank] ? initialBank : MODULES[0],
  );
  const [phase, setPhase] = useState('idle'); // 'idle' | 'playing' | 'done'
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null); // option index, null = unanswered
  const [score, setScore] = useState(0);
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
    setPhase('playing');
  }

  function pickOption(optionIndex) {
    if (answered || !question) return;
    setPicked(optionIndex);
    if (optionIndex === question.answer) {
      setScore((s) => s + 1);
    } else if (Number.isInteger(question.bankIndex)) {
      missedRef.current.push(question.bankIndex);
    }
  }

  function nextQuestion() {
    if (isLast) {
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

      {/* Mode toggle: static question bank vs trace-generated quiz */}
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
      </div>

      {mode === 'trace' ? (
        <TraceQuizVisualizer />
      ) : (
        <>
      <p className="note">
        Test yourself on each module — 5 multiple-choice questions, with
        an explanation after every answer.
      </p>

      {/* Module picker */}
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

      {phase === 'idle' && (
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
            Question {index + 1} of {questions.length} — {module}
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

      {phase === 'done' && (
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
