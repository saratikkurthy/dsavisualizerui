import { useState } from 'react';
import { PROGRESS_MODULES, loadProgress } from '../lib/progress.js';

// Learning Path (Phase 12) — the 14 algorithm modules in learning
// order, with one status per step and a "Go" button that opens the
// module. A step is DONE when its lecture is complete AND its quiz
// best is >= 4/5 (the existing progress fields already express
// both — no new field was needed). IN PROGRESS when anything has
// been attempted (a quiz round or a lecture slide seen). Otherwise
// NOT STARTED. The module also shows the overall progress and the
// current daily streak. Progress is read fresh on mount, so
// returning here after a quiz or a lecture always shows the
// latest state.

const PATH_ORDER = [
  'sorting',
  'search',
  'stack',
  'queue',
  'list',
  'bst',
  'heap',
  'hash',
  'graph',
  'pathfinding',
  'avl',
  'rbt',
  'trie',
  'dp',
];

const QUIZ_PASS = 4;

export default function LearningPathVisualizer({ onGoToModule }) {
  const [progress] = useState(() => loadProgress());
  const streak = progress.streak || { current: 0, best: 0, lastDate: null };

  const steps = PATH_ORDER.map((key, index) => {
    const mod = PROGRESS_MODULES.find((m) => m.key === key);
    const quiz = progress.quiz[key];
    const lecture = progress.lectures[key];
    const done =
      !!lecture?.completed && (quiz?.best ?? 0) >= QUIZ_PASS;
    const started = (quiz?.attempts ?? 0) > 0 || (lecture?.seen ?? 0) > 0;
    return {
      key,
      index: index + 1,
      label: mod?.label ?? key,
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

  return (
    <section className="visualizer">
      <h2>Learning Path</h2>
      <p className="note">
        Work through the modules in order — a step is done when you
        finish its lecture and score at least {QUIZ_PASS}/5 on its
        quiz. Any quiz, lecture or challenge round keeps your daily
        streak going.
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
