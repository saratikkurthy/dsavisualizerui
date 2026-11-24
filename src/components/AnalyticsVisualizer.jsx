import { useState } from 'react';
import {
  PROGRESS_MODULES,
  loadProgress,
  todayString,
  addDays,
} from '../lib/progress.js';
import { LEARNING_PATH_MODULES } from '../lib/learningPath.js';

// Analytics (Phase 13) — read-only, fresh on mount. One mastery
// bar per Learning Path module (quiz best x/5 plus lecture
// done/not), and a totals row: questions attempted, lectures read,
// current/best streak, challenge bests. Pure CSS/div bars, no
// chart library. No new progress fields.
//
// Phase 28, Track C: four more sections, all derived ONLY from
// the existing progress state — no new store, no network calls:
// accuracy per bank, questions per day this week, most-practiced
// modules, and the exam score trend. Anything not derivable is
// omitted with a one-line note (see accuracyPerBank).

const QUIZ_TOTAL = 5;

// Pure: accuracy per bank, from quiz bests + missed counts.
// A quiz round is 5 questions, so the best round is best/5 and
// the rounds attempted are `attempts`. A per-question correct
// total is NOT stored (best is the max round, not the sum, and
// `missed` lists distinct question indices, not wrong-answer
// counts) — so the row shows the best round, the rounds
// attempted and the missed count, and the UI says so. Only
// banks with attempts or missed questions are listed.
// Exported for headless testing.
export function accuracyPerBank(progress) {
  const rows = [];
  for (const row of PROGRESS_MODULES) {
    if (!row.quizKey) continue;
    const entry = progress?.quiz?.[row.key];
    const missed = progress?.missed?.[row.quizKey];
    const attempts = entry ? entry.attempts || 0 : 0;
    const missedCount = Array.isArray(missed) ? missed.length : 0;
    if (attempts === 0 && missedCount === 0) continue;
    rows.push({
      bankKey: row.quizKey,
      label: row.label,
      best: entry ? entry.best ?? 0 : 0,
      total: QUIZ_TOTAL,
      attempts,
      missed: missedCount,
    });
  }
  rows.sort((a, b) => {
    if (a.best !== b.best) return a.best - b.best;
    return a.bankKey.localeCompare(b.bankKey);
  });
  return rows;
}

// Pure: quiz questions (and lectures) per day this week,
// Monday–Sunday from `activity`. Exported for headless testing.
export function questionsPerDayThisWeek(progress) {
  const today = todayString();
  const dow = (new Date(`${today}T12:00:00`).getDay() + 6) % 7; // 0 = Mon
  const weekStart = addDays(today, -dow);
  const days = [];
  for (let i = 0; i < 7; i += 1) {
    const date = addDays(weekStart, i);
    const a = progress?.activity?.[date] || { quiz: 0, lectures: 0 };
    days.push({ date, quiz: a.quiz || 0, lectures: a.lectures || 0 });
  }
  return { weekStart, weekEnd: addDays(weekStart, 6), days };
}

// Pure: the 5 most-practiced modules by quiz + lecture
// activity — quiz questions (rounds × 5) plus lecture slides
// seen. Exported for headless testing.
export function mostPracticed(progress) {
  const rows = [];
  for (const row of PROGRESS_MODULES) {
    const quizEntry = progress?.quiz?.[row.key];
    const lectureEntry = progress?.lectures?.[row.key];
    const quizQuestions = (quizEntry?.attempts || 0) * QUIZ_TOTAL;
    const lectureSlides = lectureEntry?.seen || 0;
    const total = quizQuestions + lectureSlides;
    if (total === 0) continue;
    rows.push({
      appKey: row.key,
      label: row.label,
      quizQuestions,
      lectureSlides,
      total,
    });
  }
  rows.sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    return a.label.localeCompare(b.label);
  });
  return rows.slice(0, 5);
}

// Pure: the exam score trend from `exam.history`, oldest first
// (date, score/total). Exported for headless testing.
export function examScoreTrend(progress) {
  const history = Array.isArray(progress?.exam?.history)
    ? progress.exam.history
    : [];
  return history.map((h) => ({
    date: h.date,
    score: h.score,
    total: h.total,
  }));
}

export default function AnalyticsVisualizer() {
  const [progress] = useState(() => loadProgress());

  const quizEntries = Object.values(progress.quiz || {});
  const questionsAttempted = quizEntries.reduce(
    (sum, entry) => sum + (entry.attempts || 0) * QUIZ_TOTAL,
    0,
  );
  const lecturesRead = Object.values(progress.lectures || {}).filter(
    (entry) => (entry.seen || 0) > 0,
  ).length;
  const streak = progress.streak || { current: 0, best: 0 };
  const challenge = progress.challenge || {
    bestSprint: 0,
    bestStreak: 0,
    mocksDone: 0,
  };

  const accuracy = accuracyPerBank(progress);
  const week = questionsPerDayThisWeek(progress);
  const practiced = mostPracticed(progress);
  const examTrend = examScoreTrend(progress);
  const weekQuizTotal = week.days.reduce((n, d) => n + d.quiz, 0);

  return (
    <section className="visualizer analytics">
      <h2>Analytics</h2>

      <p className="note">
        Mastery per Learning Path module — quiz best score out of 5,
        and whether the lecture is finished.
      </p>

      {/* Totals row */}
      <div className="progress-stats" role="group" aria-label="Totals">
        <div className="progress-stat">
          <span className="progress-stat-value">{questionsAttempted}</span>
          <span className="progress-stat-label">questions attempted</span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">{lecturesRead}</span>
          <span className="progress-stat-label">lectures read</span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">
            {streak.current} / {streak.best}
          </span>
          <span className="progress-stat-label">
            streak (current / best)
          </span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">
            {challenge.bestSprint} / 10
          </span>
          <span className="progress-stat-label">best sprint</span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">{challenge.mocksDone}</span>
          <span className="progress-stat-label">mock interviews</span>
        </div>
      </div>

      {/* One mastery bar per Learning Path module */}
      <div className="analytics-rows">
        {LEARNING_PATH_MODULES.map((mod) => {
          const best = progress.quiz[mod.key]?.best ?? 0;
          const lectureDone = !!progress.lectures[mod.key]?.completed;
          const pct = Math.round((best / QUIZ_TOTAL) * 100);
          return (
            <div className="analytics-row" key={mod.key}>
              <span className="analytics-label">{mod.label}</span>
              <div
                className="analytics-bar"
                role="img"
                aria-label={`${mod.label}: quiz best ${best} of ${QUIZ_TOTAL}, lecture ${lectureDone ? 'complete' : 'not complete'}`}
              >
                <div
                  className="analytics-bar-fill"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="analytics-value">
                {best} / {QUIZ_TOTAL}
              </span>
              <span className="analytics-lecture">
                {lectureDone ? 'Lecture ✓' : 'Lecture —'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Phase 28, Track C: accuracy per bank */}
      <h3>Accuracy per bank</h3>
      <p className="note">
        Best round per bank (weakest first), with rounds attempted
        and missed questions. Per-question correct totals are not
        stored — the best round and the missed total are shown
        instead.
      </p>
      {accuracy.length === 0 ? (
        <p className="note">No quiz attempts yet.</p>
      ) : (
        <table className="study-table">
          <thead>
            <tr>
              <th>Bank</th>
              <th>Best round</th>
              <th>Rounds</th>
              <th>Missed</th>
            </tr>
          </thead>
          <tbody>
            {accuracy.map((row) => (
              <tr key={row.bankKey}>
                <td>{row.label}</td>
                <td>
                  {row.best}/{row.total} (
                  {Math.round((row.best / row.total) * 100)}%)
                </td>
                <td>{row.attempts}</td>
                <td>{row.missed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Phase 28, Track C: questions per day this week */}
      <h3>Questions per day this week</h3>
      <p className="note">
        {week.weekStart} – {week.weekEnd} ·{' '}
        <strong>{weekQuizTotal}</strong> quiz questions this week.
      </p>
      <table className="study-table">
        <thead>
          <tr>
            <th>Day</th>
            <th>Quiz questions</th>
            <th>Lectures</th>
          </tr>
        </thead>
        <tbody>
          {week.days.map((day) => (
            <tr key={day.date}>
              <td>{day.date}</td>
              <td>{day.quiz}</td>
              <td>{day.lectures}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Phase 28, Track C: most-practiced modules */}
      <h3>Most practiced modules</h3>
      <p className="note">
        Top 5 by quiz + lecture activity (quiz rounds × 5
        questions, plus lecture slides seen).
      </p>
      {practiced.length === 0 ? (
        <p className="note">No activity yet.</p>
      ) : (
        <ol>
          {practiced.map((row) => (
            <li key={row.appKey}>
              <strong>{row.label}</strong> — {row.total} (
              {row.quizQuestions} quiz questions,{' '}
              {row.lectureSlides} lecture slides)
            </li>
          ))}
        </ol>
      )}

      {/* Phase 28, Track C: exam score trend */}
      <h3>Exam score trend</h3>
      <p className="note">
        Exam attempts over time, from the saved exam history.
      </p>
      {examTrend.length === 0 ? (
        <p className="note">No exam attempts yet.</p>
      ) : (
        <table className="study-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {examTrend.map((attempt, i) => (
              <tr key={`${attempt.date}-${i}`}>
                <td>{attempt.date}</td>
                <td>
                  {attempt.score}/{attempt.total} (
                  {Math.round((attempt.score / attempt.total) * 100)}
                  %)
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
