import { useState } from 'react';
import { loadProgress } from '../lib/progress.js';
import {
  isStepDone,
  orderLearningPath,
} from '../lib/learningPath.js';

// Learning Path (Phase 12, extended Phase 13) — the 17
// algorithm modules in learning order, with one status per step
// and a "Go" button that opens the module. The module list and
// the done rule live in lib/learningPath.js (the single source
// of truth, shared with the certificate check and Analytics).
// A step is DONE when its lecture is complete AND its quiz best
// is >= 4/5 (the existing progress fields already express both
// — no new field was needed). IN PROGRESS when anything has been
// attempted (a quiz round or a lecture slide seen). Otherwise
// NOT STARTED. The module also shows the overall progress and
// the current daily streak. Progress is read fresh on mount, so
// returning here after a quiz or a lecture always shows the
// latest state. When every step is done, a hint points at the
// certificate in My Progress (the download itself lives there).

export default function LearningPathVisualizer({ onGoToModule }) {
  const [progress] = useState(() => loadProgress());
  const streak = progress.streak || { current: 0, best: 0, lastDate: null };

  // Phase 31, Study v6: steps render weakest-first
  // (orderLearningPath) instead of in canonical order — New
  // first, then Learning, Practiced, Mastered; stable within
  // a level. Done steps stay done; only the display order
  // changes. No bank lengths are passed here: this component
  // is eagerly imported by App.jsx, so importing QUIZ_DATA
  // would pull the whole quiz bank into the initial chunk —
  // orderLearningPath defaults every bank to length 5, and
  // today every bank holds at least 5 questions, so the
  // levels are exact (see learningPath.js).
  const orderedSteps = orderLearningPath(progress);
  const steps = orderedSteps.map((mod, displayIndex) => {
    const key = mod.key;
    const quiz = progress.quiz[key];
    const lecture = progress.lectures[key];
    const done = isStepDone(progress, key);
    const started = (quiz?.attempts ?? 0) > 0 || (lecture?.seen ?? 0) > 0;
    return {
      key,
      index: displayIndex + 1,
      label: mod.label,
      level: mod.level,
      done,
      status: done ? 'done' : started ? 'in progress' : 'not started',
      quizBest: quiz?.best ?? null,
      quizAttempts: quiz?.attempts ?? 0,
      lectureSeen: lecture?.seen ?? 0,
      lectureTotal: lecture?.total ?? 0,
      lectureCompleted: !!lecture?.completed,
    };
  });

  const doneCount = steps.filter((s) => s.done).length;
  const allDone = doneCount === steps.length;

  return (
    <section className="visualizer">
      <h2>Learning Path</h2>
      <p className="note">
        Work through the modules weakest first — the list is
        ordered by mastery (New, then Learning, Practiced,
        Mastered), so your least-practised module is on top. A
        step is done when you finish its lecture and score at
        least 4/5 on its quiz. Any quiz, lecture or challenge
        round keeps your daily streak going.
      </p>

      <div
        className="progress-stats"
        role="group"
        aria-label="Learning path progress"
      >
        <div className="progress-stat">
          <span className="progress-stat-value">
            {doneCount} / {steps.length}
          </span>
          <span className="progress-stat-label">steps done</span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">
            {streak.current} day{streak.current === 1 ? '' : 's'}
          </span>
          <span className="progress-stat-label">current streak</span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">
            {streak.best} day{streak.best === 1 ? '' : 's'}
          </span>
          <span className="progress-stat-label">best streak</span>
        </div>
      </div>

      {allDone && (
        <p className="path-complete">
          Learning Path complete — certificate ready, see My Progress.
        </p>
      )}

      <ol className="path-list">
        {steps.map((step) => (
          <li
            key={step.key}
            className={`path-step path-step--${step.done ? 'done' : step.status === 'in progress' ? 'progress' : 'todo'}`}
          >
            <span className="path-step-number" aria-hidden="true">
              {step.done ? '✓' : step.index}
            </span>
            <span className="path-step-main">
              <span className="path-step-label">{step.label}</span>
              <span className="path-step-meta">
                {step.level} ·{' '}
                {step.quizBest !== null
                  ? `Quiz best: ${step.quizBest} / 5 (${step.quizAttempts} round${step.quizAttempts === 1 ? '' : 's'})`
                  : 'Quiz best: —'}
                {' · '}
                {step.lectureTotal > 0
                  ? `Lecture: ${step.lectureSeen}/${step.lectureTotal} slides${step.lectureCompleted ? ' ✓' : ''}`
                  : 'Lecture: —'}
              </span>
            </span>
            <span
              className={`path-status path-status--${step.done ? 'done' : step.status === 'in progress' ? 'progress' : 'todo'}`}
            >
              {step.status}
            </span>
            <button
              type="button"
              onClick={() => onGoToModule && onGoToModule(step.key)}
            >
              Go
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
