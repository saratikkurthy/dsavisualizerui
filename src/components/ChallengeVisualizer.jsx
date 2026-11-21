import { useEffect, useState } from 'react';
import { QUIZ_DATA } from '../data/quizData.js';
import {
  PROGRESS_MODULES,
  loadProgress,
  recordChallengeResult,
  todayString,
} from '../lib/progress.js';
import { getDailyQuestion } from '../lib/daily.js';

// Challenge mode (Phase 11) — four timed sub-modes in one module,
// all reusing the static question bank (no new questions).
//
// Sprint: 10 questions sampled from ALL quiz banks mixed together,
// 30 seconds per question. A live streak counter tracks consecutive
// correct answers in the round. End screen: score /10, best streak
// in the round, and the best sprint score + best streak ever.
//
// Mock Interview: 5 questions, one from each of 5 randomly chosen
// modules, 60 seconds per question. End screen: score /5 and a
// per-module breakdown (which modules were right/wrong).
//
// Adaptive Mock (Phase 24): the same 5-question, 60-second
// mock, but the 5 modules are the user's weakest (see
// pickWeakestModules below) instead of random — one question
// per weakest module, drawn from that module's quiz bank. The
// toggle lives on the Mock Interview idle screen; the end
// screen is the same Phase 11 score sheet, so an adaptive round
// counts as a mock interview (mocksDone) exactly like a random
// one. No new nav entry, no new progress row.
//
// Daily (Phase 13): 1 question, seeded by today's date (see
// lib/daily.js), 60 seconds. Completing it calls the existing
// recordChallengeResult, so it counts toward the streak like any
// challenge round — no new progress field.
//
// Speed Drill (Phase 15): one chosen module, 60 seconds for the
// WHOLE round (not per question). Each answer advances
// immediately — no feedback pause — and the bank cycles when it
// runs out. End screen: score and the best for that module.
// Best per bank is stored in progress.challenge.bestDrill.
//
// Timer rules: the countdown runs only while a question is
// unanswered. Picking an option stops the timer and shows the
// feedback (like the Quiz module) — the user advances with Next.
// When the timer hits 0 the question is marked wrong and the round
// advances immediately. The interval is created in an effect and
// cleared on cleanup, so no stale timer can fire after the
// component unmounts or the user leaves the module.
// Speed Drill is the exception: one 60-second interval for the
// whole round, and hitting 0 ends the round instead of advancing
// one question.

const MODULES = Object.keys(QUIZ_DATA);
const SPRINT_COUNT = 10;
const SPRINT_SECONDS = 30;
const MOCK_COUNT = 5;
const MOCK_SECONDS = 60;
const DAILY_COUNT = 1;
const DAILY_SECONDS = 60;
const DRILL_SECONDS = 60;

const MODE_INFO = {
  sprint: {
    label: 'Sprint',
    count: SPRINT_COUNT,
    seconds: SPRINT_SECONDS,
    blurb:
      '10 questions from every module, mixed together — 30 seconds each. How far can your streak go?',
  },
  mock: {
    label: 'Mock Interview',
    count: MOCK_COUNT,
    seconds: MOCK_SECONDS,
    blurb:
      '5 questions, one from each of 5 random modules — 60 seconds each, like a real interview round.',
  },
  daily: {
    label: 'Daily',
    count: DAILY_COUNT,
    seconds: DAILY_SECONDS,
    blurb:
      'One question, picked fresh each day — 60 seconds on the clock. Completing it counts toward your streak.',
  },
  drill: {
    label: 'Speed Drill',
    // No fixed count: the round runs until the 60-second clock
    // ends, cycling the bank. The idle screen renders drill
    // specially instead of using `count` (see below).
    count: null,
    seconds: DRILL_SECONDS,
    blurb:
      'One module, 60 seconds on the clock — answer as many as you can. Questions cycle when the bank runs out.',
  },
};

// "19 Nov 2026" — the date shown on the Daily mode.
function dailyDateLabel(date = new Date()) {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// Fisher-Yates shuffle of a copy (same helper as QuizVisualizer).
function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Exported for a headless test (the sampling must give 10 mixed
// questions for Sprint and 5 distinct modules for Mock Interview).
export function buildSprintQuestions() {
  const pool = [];
  for (const [module, bank] of Object.entries(QUIZ_DATA)) {
    for (const q of bank) pool.push({ ...q, module });
  }
  return shuffled(pool).slice(0, SPRINT_COUNT);
}

export function buildMockQuestions() {
  return shuffled(MODULES)
    .slice(0, MOCK_COUNT)
    .map((module) => {
      const bank = QUIZ_DATA[module] || [];
      const q = bank[Math.floor(Math.random() * bank.length)];
      return { ...q, module };
    });
}

// Adaptive Mock (Phase 24): pick the 5 weakest modules by
// progress data — the Focus Quiz precedent (lowest quiz accuracy
// = best round score / 5, ties by fewer attempts, then bank
// name), with the Review source as the tiebreak: more missed
// questions first, then more due-today SRS entries. Modules
// never attempted fill the remaining slots alphabetically —
// that is the "thinnest-progress" fallback when fewer than 5
// modules have any progress data. Returns [{ appKey, bankKey,
// label, accuracy (null = unattempted), attempts, missed, due }],
// weakest first. Exported for headless testing.
export function pickWeakestModules(progress) {
  const attempted = [];
  const unattempted = [];
  const today = todayString();
  for (const row of PROGRESS_MODULES) {
    if (
      !row.quizKey ||
      !QUIZ_DATA[row.quizKey] ||
      QUIZ_DATA[row.quizKey].length === 0
    ) {
      continue;
    }
    const entry = progress?.quiz?.[row.key];
    const missed = (progress?.missed?.[row.quizKey] || []).length;
    const srs = progress?.srs?.[row.quizKey] || {};
    const due = Object.values(srs).filter(
      (e) => e && typeof e.due === 'string' && e.due <= today,
    ).length;
    const item = {
      appKey: row.key,
      bankKey: row.quizKey,
      label: row.label,
      accuracy:
        entry && (entry.attempts || 0) >= 1
          ? (entry.best ?? 0) / MOCK_COUNT
          : null,
      attempts: entry?.attempts || 0,
      missed,
      due,
    };
    if (item.accuracy === null) unattempted.push(item);
    else attempted.push(item);
  }
  attempted.sort(
    (a, b) =>
      a.accuracy - b.accuracy ||
      b.missed - a.missed ||
      b.due - a.due ||
      a.attempts - b.attempts ||
      a.bankKey.localeCompare(b.bankKey),
  );
  unattempted.sort((a, b) => a.bankKey.localeCompare(b.bankKey));
  return [...attempted, ...unattempted].slice(0, MOCK_COUNT);
}

// Adaptive Mock questions: 1 random question per weakest
// module, drawn from that module's quiz bank. Exported for
// headless testing.
export function buildAdaptiveMockQuestions() {
  return pickWeakestModules(loadProgress())
    .map((bank) => {
      const questions = QUIZ_DATA[bank.bankKey] || [];
      const q = questions[Math.floor(Math.random() * questions.length)];
      return { ...q, module: bank.bankKey };
    })
    .filter((q) => q.question);
}

// Daily Challenge (Phase 13): today's single seeded question.
// Returns a one-element array (or [] when the bank is empty, so
// startRound's length check applies). Async since Phase 22 —
// getDailyQuestion dynamically imports QUIZ_DATA (see lib/daily.js).
export async function buildDailyQuestion() {
  const daily = await getDailyQuestion(todayString());
  if (!daily) return [];
  return [{ ...daily.question, module: daily.bankKey }];
}

// Speed Drill (Phase 15): the chosen bank, shuffled. The round
// cycles through these questions until the 60-second clock runs
// out, so this is the whole bank in a random order — not a slice.
export function buildDrillQuestions(bankKey) {
  const bank = QUIZ_DATA[bankKey] || [];
  return shuffled(bank).map((q) => ({ ...q, module: bankKey }));
}

export default function ChallengeVisualizer() {
  const [mode, setMode] = useState('sprint'); // 'sprint' | 'mock'
  const [phase, setPhase] = useState('idle'); // 'idle' | 'playing' | 'done'
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null); // option index, null = unanswered
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [roundBestStreak, setRoundBestStreak] = useState(0);
  const [results, setResults] = useState([]); // { module, correct } per question
  const [timeLeft, setTimeLeft] = useState(0);
  // Speed Drill (Phase 15): the bank the drill draws from.
  const [drillBank, setDrillBank] = useState(MODULES[0]);
  // Adaptive Mock (Phase 24): when on, the Mock Interview draws
  // from the 5 weakest modules instead of 5 random ones.
  const [adaptive, setAdaptive] = useState(false);
  const [challengeStats, setChallengeStats] = useState(
    () =>
      loadProgress().challenge || {
        bestSprint: 0,
        bestStreak: 0,
        mocksDone: 0,
        bestDrill: {},
      },
  );

  const secondsPerQuestion = MODE_INFO[mode].seconds;
  const question = phase === 'playing' ? questions[index] : null;
  const answered = picked !== null;
  const isLast = phase === 'playing' && index >= questions.length - 1;
  // The weakest modules for the adaptive mock toggle — recomputed
  // from saved progress on every render, so a round just played
  // (which records quiz scores) changes the list next time.
  const weakestList =
    mode === 'mock' && adaptive ? pickWeakestModules(loadProgress()) : [];

  // Countdown: one interval per question, created only while the
  // question is unanswered. The cleanup clears it when the user
  // answers, moves on, leaves the module, or the component
  // unmounts — so a stale timer can never fire afterwards.
  // Speed Drill is excluded: its 60 seconds run for the whole
  // round (see the drill effects below), not per question.
  useEffect(() => {
    if (phase !== 'playing' || picked !== null || mode === 'drill') {
      return undefined;
    }
    setTimeLeft(secondsPerQuestion);
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, index, picked, mode, secondsPerQuestion]);

  // Speed Drill (Phase 15): one 60-second countdown for the whole
  // round. The interval is created when the round starts and
  // cleared when the round ends, the mode changes, or the
  // component unmounts — so no stale timer can fire afterwards.
  useEffect(() => {
    if (phase !== 'playing' || mode !== 'drill') return undefined;
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, mode]);

  // Speed Drill: when the 60-second clock hits 0 the round ends
  // immediately (no per-question timeout). The effect re-runs
  // every second, so its closure always sees the current score.
  useEffect(() => {
    if (
      mode === 'drill' &&
      phase === 'playing' &&
      timeLeft === 0 &&
      questions.length > 0
    ) {
      finishRound(score, roundBestStreak);
    }
    // finishRound is intentionally not a dep: the effect must fire
    // exactly when the clock hits 0, with the current render's state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase, mode, questions]);

  // Time out: when the countdown reaches 0 on an unanswered
  // question, mark it wrong and advance immediately (no feedback
  // pause). The effect re-runs every second, so its closure always
  // sees the current question — and a timed-out answer is always
  // wrong, so the score and round best streak in the closure are
  // already the final values for this question.
  useEffect(() => {
    if (
      phase === 'playing' &&
      picked === null &&
      timeLeft === 0 &&
      questions.length > 0 &&
      mode !== 'drill'
    ) {
      handleTimeout();
    }
    // handleTimeout is intentionally not a dep: the effect must fire
    // exactly when timeLeft hits 0, with the current render's state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase, picked, questions]);

  // Async since Phase 22: the daily mode awaits
  // buildDailyQuestion (dynamic quizData import); the other modes
  // build synchronously, and awaiting a plain value is a no-op.
  async function startRound(nextMode) {
    const built =
      nextMode === 'mock'
        ? adaptive
          ? buildAdaptiveMockQuestions()
          : buildMockQuestions()
        : nextMode === 'daily'
          ? await buildDailyQuestion()
          : nextMode === 'drill'
            ? buildDrillQuestions(drillBank)
            : buildSprintQuestions();
    if (built.length === 0) return;
    setQuestions(built);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setRoundBestStreak(0);
    setResults([]);
    setTimeLeft(MODE_INFO[nextMode].seconds);
    setPhase('playing');
  }

  function finishRound(finalScore, finalStreak) {
    const updated = recordChallengeResult({
      mode,
      score: finalScore,
      streak: finalStreak,
      // Speed Drill records the best per bank; the other modes
      // ignore bankKey.
      bankKey: mode === 'drill' ? drillBank : undefined,
    });
    setChallengeStats(
      updated.challenge || {
        bestSprint: 0,
        bestStreak: 0,
        mocksDone: 0,
        bestDrill: {},
      },
    );
    setPhase('done');
  }

  function pickOption(optionIndex) {
    if (answered || !question) return;
    const correct = optionIndex === question.answer;
    if (mode === 'drill') {
      // Speed Drill: no feedback pause — score immediately and
      // move to the next question, cycling the bank when it runs
      // out. `picked` stays null, so no feedback block renders and
      // the per-question timer (already excluded for drill) never
      // starts.
      setResults((r) => [...r, { module: question.module, correct }]);
      if (correct) setScore((s) => s + 1);
      setIndex((i) => (i + 1) % questions.length);
      return;
    }
    setPicked(optionIndex);
    setResults((r) => [...r, { module: question.module, correct }]);
    if (correct) {
      // pickOption runs from the click handler of the latest render,
      // so `streak` here is the current streak — compute the next
      // one directly instead of nesting a setState inside an updater.
      const nextStreak = streak + 1;
      setScore((s) => s + 1);
      setStreak(nextStreak);
      setRoundBestStreak((best) => Math.max(best, nextStreak));
    } else {
      setStreak(0);
    }
  }

  function nextQuestion() {
    if (isLast) {
      finishRound(score, roundBestStreak);
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  }

  function handleTimeout() {
    setResults((r) => [
      ...r,
      { module: questions[index].module, correct: false },
    ]);
    setStreak(0);
    if (isLast) {
      finishRound(score, roundBestStreak);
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

  function switchMode(nextMode) {
    setMode(nextMode);
    setPhase('idle');
    setPicked(null);
  }

  const timerLow = timeLeft <= 5;

  return (
    <section className="visualizer quiz challenge">
      <h2>Challenge</h2>

      {/* Mode toggle */}
      <div className="algo-picker" role="group" aria-label="Challenge mode">
        {Object.entries(MODE_INFO).map(([key, info]) => (
          <button
            key={key}
            type="button"
            className={mode === key ? 'chip active' : 'chip'}
            onClick={() => switchMode(key)}
            disabled={phase === 'playing'}
          >
            {info.label}
          </button>
        ))}
      </div>

      <p className="note">{MODE_INFO[mode].blurb}</p>

      {phase === 'idle' && (
        <div className="quiz-start">
          {mode === 'drill' ? (
            <>
              <p>
                Speed Drill:{' '}
                <strong>60 seconds, as many questions as you can.</strong>
              </p>
              <div className="input-row drill-row">
                <label>
                  Module:
                  <select
                    value={drillBank}
                    onChange={(e) => setDrillBank(e.target.value)}
                    aria-label="Drill module"
                  >
                    {MODULES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {(challengeStats.bestDrill?.[drillBank] ?? 0) > 0 && (
                <p>
                  Best for {drillBank}:{' '}
                  {challengeStats.bestDrill[drillBank]}.
                </p>
              )}
            </>
          ) : (
            <p>
              {MODE_INFO[mode].label}:{' '}
              <strong>
                {MODE_INFO[mode].count} question
                {MODE_INFO[mode].count === 1 ? '' : 's'},{' '}
                {MODE_INFO[mode].seconds} seconds each.
              </strong>
            </p>
          )}
          {mode === 'daily' && (
            <p>
              Today&apos;s challenge —{' '}
              <strong>{dailyDateLabel()}</strong>
            </p>
          )}
          {mode === 'sprint' && challengeStats.bestSprint > 0 && (
            <p>
              Best sprint so far: {challengeStats.bestSprint} /{' '}
              {SPRINT_COUNT} (best streak {challengeStats.bestStreak}).
            </p>
          )}
          {mode === 'mock' && challengeStats.mocksDone > 0 && (
            <p>Mock interviews completed: {challengeStats.mocksDone}.</p>
          )}
          {mode === 'mock' && (
            <>
              <p>
                <label>
                  <input
                    type="checkbox"
                    checked={adaptive}
                    onChange={(e) => setAdaptive(e.target.checked)}
                  />{' '}
                  Focus my weakest modules
                </label>
              </p>
              {adaptive && weakestList.length > 0 && (
                <p>
                  Weakest modules this round:{' '}
                  <strong>
                    {weakestList.map((w) => w.label).join(', ')}
                  </strong>
                  .
                </p>
              )}
            </>
          )}
          <button
            type="button"
            className="primary"
            onClick={() => startRound(mode)}
          >
            Start {MODE_INFO[mode].label}
          </button>
        </div>
      )}

      {phase === 'playing' && question && (
        <div className="quiz-card">
          {mode === 'drill' ? (
            <p className="quiz-progress">
              Speed Drill — {drillBank} · answered {results.length}
            </p>
          ) : (
            <p className="quiz-progress">
              Question {index + 1} of {questions.length} — {question.module}
            </p>
          )}
          <p className="challenge-meta">
            <span
              className={`challenge-timer${timerLow ? ' low' : ''}`}
              aria-label={`${timeLeft} seconds left`}
            >
              {timeLeft}s left
            </span>
            {mode === 'drill' ? (
              <span className="challenge-streak">Score: {score}</span>
            ) : (
              <span className="challenge-streak">Streak: {streak}</span>
            )}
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
          {mode === 'daily' ? (
            <>
              <p>
                Daily challenge — {dailyDateLabel()}:{' '}
                <strong>
                  {score} / {questions.length}
                </strong>
              </p>
              <p>
                {score === questions.length
                  ? 'Done for today — come back tomorrow for a new question.'
                  : 'Not today — the same question is here if you want another try.'}
              </p>
            </>
          ) : mode === 'sprint' ? (
            <>
              <p>
                Sprint score:{' '}
                <strong>
                  {score} / {questions.length}
                </strong>
              </p>
              <p>Best streak this round: {roundBestStreak}.</p>
              <p>
                Best sprint ever: {challengeStats.bestSprint} /{' '}
                {questions.length} (best streak ever{' '}
                {challengeStats.bestStreak}).
              </p>
            </>
          ) : mode === 'drill' ? (
            <>
              <p>
                Speed Drill — {drillBank}:{' '}
                <strong>{score} correct</strong> in 60 seconds.
              </p>
              <p>
                Best for {drillBank}:{' '}
                {challengeStats.bestDrill?.[drillBank] ?? 0}.
              </p>
            </>
          ) : (
            <>
              <p>
                Mock interview score:{' '}
                <strong>
                  {score} / {questions.length}
                </strong>
              </p>
              <ul className="challenge-breakdown">
                {results.map((r, i) => (
                  <li key={i} className={r.correct ? 'correct' : 'wrong'}>
                    {r.module}: {r.correct ? 'Correct' : 'Wrong'}
                  </li>
                ))}
              </ul>
              <p>Mock interviews completed: {challengeStats.mocksDone}.</p>
            </>
          )}
          <p>
            {score === questions.length
              ? 'Perfect round — interview-ready on this set.'
              : score >= questions.length - 1
                ? 'Nearly perfect — review the one you missed and go again.'
                : 'Keep practising — run the visualizer for the modules you missed, then retry.'}
          </p>
          <button
            type="button"
            className="primary"
            onClick={() => startRound(mode)}
          >
            Play again
          </button>
        </div>
      )}
    </section>
  );
}
