import { useEffect, useState } from 'react';
import { openLesson } from '../lib/lessonLink.js';
import { getLessonEntries } from '../lib/progress.js';

// Course-tree sidebar (Phase 35) — the left column of the new
// shell. Two trees: Guided Lessons (grouped by topic group,
// with per-group x/y completion and a status dot per lesson)
// and All Visualizers (the TOPIC_GROUPS tree from TopicNav).
// The overall lesson progress bar is pinned at the bottom.
// Hidden on small screens by shell.css — the Phase 34 hamburger
// menu in the header remains the small-screen nav.
//
// The lesson data loads lazily (dynamic import, the favorites
// precedent in App.jsx) so lessonsData stays out of the initial
// chunk; the visualizer tree renders immediately and the
// lessons section fills in when the chunk lands.
//
// Props: modules (App's MODULES), groups (TOPIC_GROUPS),
// activeModule, activeGroup, onSelectModule(key).

function lessonDot(entry) {
  if (!entry) return '○';
  return entry.completed ? '✓' : '◐';
}

export default function CourseSidebar({
  modules,
  groups,
  activeModule,
  activeGroup,
  onSelectModule,
}) {
  const [entries, setEntries] = useState(() => getLessonEntries());
  const [currentLessonId, setCurrentLessonId] = useState(null);
  const [lessonData, setLessonData] = useState(null); // { lessons, byGroup }
  const [expanded, setExpanded] = useState(() => {
    const initial = new Set();
    if (activeGroup) initial.add(activeGroup);
    return initial;
  });

  // Lazy-load the lesson catalogue (see header note).
  useEffect(() => {
    let cancelled = false;
    import('../data/lessonsData.js')
      .then((mod) => {
        if (cancelled) return;
        const byGroup = mod.lessonsByGroup();
        setLessonData({ lessons: mod.LESSONS, byGroup });
        setExpanded((prev) => {
          const next = new Set(prev);
          Object.keys(byGroup).forEach((id) => next.add(id));
          return next;
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep the active visualizer's group expanded.
  useEffect(() => {
    if (!activeGroup) return;
    setExpanded((prev) => {
      if (prev.has(activeGroup)) return prev;
      const next = new Set(prev);
      next.add(activeGroup);
      return next;
    });
  }, [activeGroup]);

  // Fresh lesson progress + current-lesson highlight.
  useEffect(() => {
    function refresh() {
      setEntries(getLessonEntries());
    }
    function onOpened(e) {
      setCurrentLessonId(e.detail ? e.detail.lessonId : null);
    }
    window.addEventListener('dsa-lessons-changed', refresh);
    window.addEventListener('dsa-lesson-opened', onOpened);
    return () => {
      window.removeEventListener('dsa-lessons-changed', refresh);
      window.removeEventListener('dsa-lesson-opened', onOpened);
    };
  }, []);

  function toggle(groupId) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }

  function pickLesson(lessonId) {
    openLesson(lessonId, 0);
    onSelectModule('lessons');
  }

  const labelByKey = {};
  (modules || []).forEach((m) => {
    labelByKey[m.key] = m.label;
  });

  const allLessons = lessonData ? lessonData.lessons : [];
  const lessonGroups = lessonData ? lessonData.byGroup : {};
  const totalLessons = allLessons.length;
  const doneLessons = allLessons.filter(
    (l) => entries[l.id] && entries[l.id].completed,
  ).length;
  const pct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;

  return (
    <aside className="course-sidebar" aria-label="Course navigation">
      <div className="sidebar-scroll">
        {lessonData && (
          <>
            <h2 className="sidebar-heading">Guided Lessons</h2>
            {groups
              .filter((g) => lessonGroups[g.id])
              .map((g) => {
                const lessons = lessonGroups[g.id];
            const done = lessons.filter(
              (l) => entries[l.id] && entries[l.id].completed,
            ).length;
            const isOpen = expanded.has(g.id);
            return (
              <div className="sidebar-group" key={`lessons-${g.id}`}>
                <button
                  type="button"
                  className="sidebar-group-head"
                  aria-expanded={isOpen}
                  onClick={() => toggle(g.id)}
                >
                  <span className="sidebar-caret" aria-hidden="true">
                    {isOpen ? '▾' : '▸'}
                  </span>
                  <span className="sidebar-group-label">{g.label}</span>
                  <span className="sidebar-count">
                    {done}/{lessons.length}
                  </span>
                </button>
                {isOpen && (
                  <ul className="sidebar-list">
                    {lessons.map((l) => {
                      const active =
                        activeModule === 'lessons' && currentLessonId === l.id;
                      return (
                        <li key={l.id}>
                          <button
                            type="button"
                            className={
                              active ? 'sidebar-item active' : 'sidebar-item'
                            }
                            aria-current={active ? 'true' : undefined}
                            onClick={() => pickLesson(l.id)}
                          >
                            <span
                              className={
                                entries[l.id] && entries[l.id].completed
                                  ? 'sidebar-dot done'
                                  : 'sidebar-dot'
                              }
                              aria-hidden="true"
                            >
                              {lessonDot(entries[l.id])}
                            </span>
                            <span className="sidebar-item-label">{l.title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
          </>
        )}

        <h2 className="sidebar-heading">Visualizers</h2>
        {groups.map((g) => {
          const isOpen = expanded.has(g.id);
          return (
            <div className="sidebar-group" key={`viz-${g.id}`}>
              <button
                type="button"
                className="sidebar-group-head"
                aria-expanded={isOpen}
                onClick={() => toggle(g.id)}
              >
                <span className="sidebar-caret" aria-hidden="true">
                  {isOpen ? '▾' : '▸'}
                </span>
                <span className="sidebar-group-label">{g.label}</span>
                <span className="sidebar-count">{g.keys.length}</span>
              </button>
              {isOpen && (
                <ul className="sidebar-list">
                  {g.keys.map((key) => (
                    <li key={key}>
                      <button
                        type="button"
                        className={
                          activeModule === key
                            ? 'sidebar-item active'
                            : 'sidebar-item'
                        }
                        aria-current={activeModule === key ? 'true' : undefined}
                        onClick={() => onSelectModule(key)}
                      >
                        <span className="sidebar-item-label">
                          {labelByKey[key] || key}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {/* Overall lesson progress, pinned at the sidebar bottom
          (rendered once the lesson catalogue has loaded). */}
      {lessonData && (
        <div className="sidebar-progress">
          <div className="sidebar-progress-meta">
            <span>Lesson progress</span>
            <span>
              {doneLessons}/{totalLessons}
            </span>
          </div>
          <div
            className="sidebar-progress-bar"
            role="progressbar"
            aria-valuenow={doneLessons}
            aria-valuemin={0}
            aria-valuemax={totalLessons}
            aria-label="Lessons completed"
          >
            <div
              className="sidebar-progress-fill"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}
    </aside>
  );
}
