// Lesson deep links (Phase 35). Lessons are addressable as
// ?module=lessons&lesson=<id>&step=<n> — the same query-param
// style the app already uses for share links (?module=...).
// App.jsx reads ?module= on load; LessonsVisualizer reads
// ?lesson= / ?step= and keeps the URL in sync as the learner
// steps (history.replaceState — no history spam).
//
// openLesson() is the one entry point used by the sidebar, the
// Ctrl+K palette and the My Progress card: it sets the URL (so
// a not-yet-mounted LessonsVisualizer opens the right lesson)
// and dispatches 'dsa-open-lesson' (so an already-mounted one
// switches immediately). Callers still call goToModule /
// onGoToModule('lessons') themselves, exactly like every other
// navigation in the app.

export function lessonSearchParams(lessonId, step) {
  const params = new URLSearchParams();
  params.set('module', 'lessons');
  if (lessonId) params.set('lesson', lessonId);
  if (Number.isFinite(step) && step > 0) params.set('step', String(step));
  return params;
}

export function syncLessonUrl(lessonId, step) {
  if (typeof window === 'undefined' || !window.history) return;
  const params = lessonSearchParams(lessonId, step);
  const url = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, '', url);
}

export function openLesson(lessonId, step = 0) {
  syncLessonUrl(lessonId, step);
  window.dispatchEvent(
    new CustomEvent('dsa-open-lesson', { detail: { lessonId, step } }),
  );
}
