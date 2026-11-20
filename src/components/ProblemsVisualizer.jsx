import { useState } from 'react';
import { PROBLEMS, PATTERNS, DIFFICULTIES } from '../data/problemsData.js';

// Interview Problems map (Phase 19) — 40 classic problems, each
// mapped to the pattern that solves it, the visualizer that
// teaches it, and the quiz bank that drills it. Filters by
// pattern and difficulty. "Open visualizer" navigates to the
// module; "Quiz" navigates to Quiz with that bank selected (the
// Phase 18 search pattern: App.jsx sets preset.searchBank, which
// QuizVisualizer reads as its initialBank prop). This module has
// no progress row (§A8) — it is a map, not a module of its own.
// Note: the 'Interview Problems' quiz bank itself has no
// PROGRESS_MODULES row, so QuizVisualizer cannot record scores
// for it (it only records when appKeyForQuizModule finds a row);
// the banks linked from here all have rows, so those rounds do
// record.
export default function ProblemsVisualizer({ onGoToModule, onGoToQuizBank }) {
  const [pattern, setPattern] = useState('All');
  const [difficulty, setDifficulty] = useState('All');

  const shown = PROBLEMS.filter(
    (p) =>
      (pattern === 'All' || p.pattern === pattern) &&
      (difficulty === 'All' || p.difficulty === difficulty),
  );

  const badgeStyle = (level) => ({
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: '10px',
    fontSize: '12px',
    fontWeight: 600,
    background:
      level === 'Easy'
        ? 'var(--success-bg, #14532d)'
        : level === 'Medium'
          ? 'var(--warning-bg, #713f12)'
          : 'var(--danger-bg, #7f1d1d)',
    color: 'var(--text)',
  });

  return (
    <section className="visualizer">
      <h2>Interview Problems</h2>
      <p className="note">
        40 classic problems, grouped by the pattern that solves them.
        Open the visualizer that teaches the pattern, or drill the
        quiz bank it maps to.
      </p>

      <div className="input-row">
        <label>
          Pattern:
          <select
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            aria-label="Filter by pattern"
          >
            <option value="All">All patterns</option>
            {PATTERNS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Difficulty:
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Filter by difficulty"
          >
            <option value="All">All difficulties</option>
            {DIFFICULTIES.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </label>
        <span className="note">
          Showing {shown.length} of {PROBLEMS.length} problems
        </span>
      </div>

      {shown.length === 0 && (
        <p className="empty-note">No problems match these filters.</p>
      )}

      <div className="problems-list">
        {shown.map((problem) => (
          <div
            key={problem.id}
            className="problem-row"
            style={{
              border: '1px solid var(--border)',
              borderRadius: '6px',
              padding: '10px 12px',
              marginBottom: '8px',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                alignItems: 'center',
              }}
            >
              <strong>{problem.title}</strong>
              <span style={badgeStyle(problem.difficulty)}>
                {problem.difficulty}
              </span>
              <span className="note">{problem.pattern}</span>
            </div>
            <p style={{ margin: '6px 0' }}>{problem.approach}</p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="primary"
                onClick={() => onGoToModule && onGoToModule(problem.module)}
              >
                Open visualizer
              </button>
              {problem.quizBank && (
                <button
                  type="button"
                  onClick={() =>
                    onGoToQuizBank && onGoToQuizBank(problem.quizBank)
                  }
                >
                  Quiz: {problem.quizBank}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
