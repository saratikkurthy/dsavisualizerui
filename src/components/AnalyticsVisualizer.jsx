import { useState } from 'react';
import { loadProgress } from '../lib/progress.js';
import { LEARNING_PATH_MODULES } from '../lib/learningPath.js';

// Analytics (Phase 13) — read-only, fresh on mount. One mastery
// bar per Learning Path module (quiz best x/5 plus lecture
// done/not), and a totals row: questions attempted, lectures read,
// current/best streak, challenge bests. Pure CSS/div bars, no
// chart library. No new progress fields.

const QUIZ_TOTAL = 5;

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
    </section>
  );
}
