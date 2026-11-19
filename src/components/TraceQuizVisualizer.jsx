import { useState } from 'react';
import { postTrace } from '../services/api.js';
import {
  TRACE_ALGORITHMS,
  QUESTIONS_PER_ROUND,
  generateRound,
} from '../lib/traceQuiz.js';
import { recordQuizScore } from '../lib/progress.js';

// Trace Quiz — questions generated from live backend traces.
// Each round: 5 questions, one at a time, instant feedback with
// the step's message and the resulting array, then a score.
// "Try again" generates a fresh round. The backend must be up —
// unlike the static question bank, this mode calls the trace
// endpoints (same ones the visualizers use).

const ALGO_BY_KEY = Object.fromEntries(
  TRACE_ALGORITHMS.map((a) => [a.key, a]),
);

// Fetch a trace for one algorithm: returns the steps array.
async function fetchTrace(algoKey, values, target) {
  const algo = ALGO_BY_KEY[algoKey];
  const body = algo.kind === 'search' ? { values, target } : { values };
  const data = await postTrace(algo.endpoint, body);
  const steps = Array.isArray(data.steps) ? data.steps : [];
  if (steps.length === 0) {
    throw new Error('The backend returned no steps.');
  }
  return steps;
}

export default function TraceQuizVisualizer() {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'generating' | 'playing' | 'done'
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [error, setError] = useState('');

  const question = phase === 'playing' ? questions[index] : null;
  const answered = picked !== null;
  const isLast = phase === 'playing' && index >= questions.length - 1;

  async function startRound() {
    setPhase('generating');
    setError('');
    setPicked(null);
    setScore(0);
    setIndex(0);
    try {
      const round = await generateRound(fetchTrace);
      setQuestions(round);
      setPhase('playing');
    } catch (err) {
      setError(err.message);
      setPhase('idle');
    }
  }

  function pickOption(optionIndex) {
    if (answered || !question) return;
    setPicked(optionIndex);
    if (optionIndex === question.answer) {
      setScore((s) => s + 1);
    }
  }

  function nextQuestion() {
    if (isLast) {
      // The round is finished — record the best score under the
      // Trace Quiz module (saved progress).
      recordQuizScore('trace', score, QUESTIONS_PER_ROUND);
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
    <div className="trace-quiz">
      <p className="note">
        Questions are generated from real traces — sorting and search
        algorithms on small random inputs. Each question names the
        algorithm and the input; answer from what the trace actually
        does. Needs the backend (same as the visualizers).
      </p>

      {phase === 'idle' && (
        <div className="quiz-start">
          <p>
            {QUESTIONS_PER_ROUND} questions, drawn from Bubble, Selection,
            Insertion, Merge, Quick, Counting, Radix, Linear and Binary
            search traces.
          </p>
          {error && <p className="error">{error}</p>}
          <button type="button" className="primary" onClick={startRound}>
            Generate a round
          </button>
        </div>
      )}

      {phase === 'generating' && (
        <div className="quiz-start">
          <p>Generating your round — fetching traces from the backend…</p>
        </div>
      )}

      {phase === 'playing' && question && (
        <div className="quiz-card">
          <p className="quiz-progress">
            Question {index + 1} of {questions.length} — Trace Quiz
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
            Your Trace Quiz score: <strong>{score} / {questions.length}</strong>
          </p>
          <p>
            {score === questions.length
              ? 'Perfect — you can read a trace like a pro.'
              : score >= 3
                ? 'Good work — run the visualizer for the algorithm you missed and try again.'
                : 'Keep practising — watch the trace play step by step, then retake the quiz.'}
          </p>
          <button type="button" className="primary" onClick={startRound}>
            Try again (fresh round)
          </button>
        </div>
      )}
    </div>
  );
}
