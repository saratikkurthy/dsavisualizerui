import { addDays, todayString } from '../lib/progress.js';

// Streak calendar (Phase 16) — a GitHub-style activity grid for
// the last 12 weeks (84 days, ending today), rendered as a card
// inside My Progress. No new progress fields: it reads `activity`
// (quiz questions answered + lectures completed per day).
//
// Intensity from the day's activity total (quiz + lectures):
// 0 = empty, 1–2 = light, 3–5 = medium, 6+ = strong. Colours
// come only from the theme variables (--surface-2 for empty,
// --accent at increasing opacity for activity), so the grid reads
// in all four themes. Each cell carries a title and an aria-label
// ("2026-11-19: 7 activities").

const WEEKS = 12;
const DAYS = WEEKS * 7;

function activityLevel(total) {
  if (total <= 0) return 0;
  if (total <= 2) return 1;
  if (total <= 5) return 2;
  return 3;
}

const LEVEL_OPACITY = [0, 0.35, 0.65, 1];

export default function StreakCalendar({ activity }) {
  const today = todayString();
  const days = [];
  for (let i = DAYS - 1; i >= 0; i -= 1) {
    const date = addDays(today, -i);
    const entry = activity && activity[date];
    const total =
      (entry && entry.quiz ? entry.quiz : 0) +
      (entry && entry.lectures ? entry.lectures : 0);
    days.push({ date, total, level: activityLevel(total) });
  }
  const totalActivity = days.reduce((sum, d) => sum + d.total, 0);

  return (
    <div className="quiz-card streak-calendar-card">
      <h3>Activity — last 12 weeks</h3>
      <p className="note">
        {totalActivity} {totalActivity === 1 ? 'activity' : 'activities'} in
        the last 12 weeks.
      </p>
      <div
        className="streak-calendar-grid"
        role="grid"
        aria-label="Activity in the last 12 weeks"
        style={{
          display: 'grid',
          gridTemplateRows: 'repeat(7, 14px)',
          gridAutoFlow: 'column',
          gridAutoColumns: '14px',
          gap: '3px',
        }}
      >
        {days.map((day) => (
          <div
            key={day.date}
            role="gridcell"
            title={`${day.date}: ${day.total} ${day.total === 1 ? 'activity' : 'activities'}`}
            aria-label={`${day.date}: ${day.total} ${day.total === 1 ? 'activity' : 'activities'}`}
            style={{
              width: '14px',
              height: '14px',
              borderRadius: '3px',
              backgroundColor:
                day.level === 0 ? 'var(--surface-2)' : 'var(--accent)',
              opacity: day.level === 0 ? 1 : LEVEL_OPACITY[day.level],
              border: '1px solid var(--border)',
              boxSizing: 'border-box',
            }}
          />
        ))}
      </div>
      <p className="note streak-calendar-legend">
        Less
        {[0, 1, 2, 3].map((level) => (
          <span
            key={level}
            aria-hidden="true"
            style={{
              display: 'inline-block',
              width: '12px',
              height: '12px',
              borderRadius: '3px',
              margin: '0 2px',
              verticalAlign: 'middle',
              backgroundColor:
                level === 0 ? 'var(--surface-2)' : 'var(--accent)',
              opacity: level === 0 ? 1 : LEVEL_OPACITY[level],
              border: '1px solid var(--border)',
              boxSizing: 'border-box',
            }}
          />
        ))}
        More
      </p>
    </div>
  );
}
