import { useEffect, useState } from 'react';
import { LESSONS, getLesson } from '../data/lessonsData.js';
import LessonPlayer from './LessonPlayer.jsx';
import { parseShareParams } from '../lib/shareLink.js';
import { syncLessonUrl } from '../lib/lessonLink.js';
import { getLessonEntries } from '../lib/progress.js';

// Lessons module (Phase 35) — the 'lessons' nav key. Two views:
// the lesson home (card grid with per-lesson progress) and the
// LessonPlayer for one lesson. The open lesson + step live in
// the URL (?module=lessons&lesson=<id>&step=<n>) so a lesson
// step is shareable; 'dsa-open-lesson' events (sidebar, Ctrl+K
// palette, My Progress card — see lib/lessonLink.js) switch the
// open lesson without a remount.

function initialLessonFromUrl() {
  const params = parseShareParams();
  const lesson = params.lesson ? getLesson(params.lesson) : null;
  if (!lesson) return { lessonId: null, step: 0 };
  const step = Number.parseInt(params.step, 10);
  return {
    lessonId: lesson.id,
    step: Number.isFinite(step) ? Math.max(0, step) : 0,
  };
}

function statusFor(entry, totalSteps) {
  if (!entry) return { label: 'Not started', action: 'Start lesson' };
  if (entry.completed) return { label: '✓ Completed', action: 'Review lesson' };
  return {
    label: `In progress · step ${Math.min(entry.seen, totalSteps)}/${totalSteps}`,
    action: 'Continue lesson',
  };
}

export default function LessonsVisualizer({ onTryIt }) {
  const [view, setView] = useState(initialLessonFromUrl);
  const [entries, setEntries] = useState(() => getLessonEntries());

  // Keep card statuses fresh when progress changes anywhere
  // (the player dispatches this after every recorded step).
  useEffect(() => {
    function refresh() {
      setEntries(getLessonEntries());
    }
    window.addEventListener('dsa-lessons-changed', refresh);
    return () => window.removeEventListener('dsa-lessons-changed', refresh);
  }, []);

  // External open requests (sidebar / palette / progress card).
  useEffect(() => {
    function onOpen(e) {
      const lessonId = e.detail && e.detail.lessonId;
      const lesson = lessonId ? getLesson(lessonId) : null;
      if (!lesson) return;
      const step = Number.isFinite(e.detail.step) ? e.detail.step : 0;
      setView({ lessonId: lesson.id, step });
    }
    window.addEventListener('dsa-open-lesson', onOpen);
    return () => window.removeEventListener('dsa-open-lesson', onOpen);
  }, []);

  function openLesson(lessonId, step = 0) {
    setView({ lessonId, step });
    syncLessonUrl(lessonId, step);
  }

  function closeLesson() {
    setView({ lessonId: null, step: 0 });
    syncLessonUrl(null, 0);
    window.dispatchEvent(
      new CustomEvent('dsa-lesson-opened', { detail: { lessonId: null } }),
    );
  }

  const lesson = view.lessonId ? getLesson(view.lessonId) : null;

  if (lesson) {
    return (
      <LessonPlayer
        key={lesson.id}
        lesson={lesson}
        initialStep={view.step}
        onStepChange={(i) => syncLessonUrl(lesson.id, i)}
        onTryIt={onTryIt}
        onExit={closeLesson}
      />
    );
  }

  const completedCount = LESSONS.filter(
    (l) => entries[l.id] && entries[l.id].completed,
  ).length;

  return (
    <section className="visualizer lessons-home" aria-label="Guided lessons">
      <h2>Guided Lessons</h2>
      <p className="note">
        Short, step-by-step lessons — one idea per step, with the
        visualization, pseudocode and counters in sync. Use ← / →
        to step. {completedCount} of {LESSONS.length} completed.
      </p>
      <div className="lesson-grid">
        {LESSONS.map((l) => {
          const status = statusFor(entries[l.id], l.steps.length);
          const entry = entries[l.id];
          return (
            <article className="lesson-card lesson-home-card" key={l.id}>
              <div className="lesson-card-meta">
                <span className="lesson-concept">{l.concept}</span>
                <span className="lesson-step-count">
                  {l.steps.length} steps · ~{l.minutes} min
                </span>
              </div>
              <h3>{l.title}</h3>
              <p>{l.summary}</p>
              <p
                className={
                  entry && entry.completed
                    ? 'lesson-status done'
                    : 'lesson-status'
                }
              >
                {status.label}
              </p>
              <button
                type="button"
                className="primary"
                onClick={() => openLesson(l.id, entry && !entry.completed ? Math.max(0, entry.seen - 1) : 0)}
              >
                {status.action}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
