import { useEffect, useRef, useState } from 'react';
import {
  PROGRESS_MODULES,
  loadProgress,
  setName,
  resetProgress,
} from '../lib/progress.js';

// My Progress — the saved-progress view (localStorage, no backend).
// Shows the display name (editable inline), overall stats, and one
// row per module with its quiz best score and lecture progress.
// Progress is saved in this browser on this device only — the view
// says so in one line.

const QUIZ_TOTAL = 5;

export default function ProgressVisualizer() {
  const [progress, setProgress] = useState(() => loadProgress());
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [resetArmed, setResetArmed] = useState(false);
  const resetTimer = useRef(null);

  // Disarm the reset confirmation if the user does not click again.
  useEffect(() => () => clearTimeout(resetTimer.current), []);

  function saveName() {
    const updated = setName(nameDraft.trim());
    setProgress(updated);
    setEditingName(false);
  }

  function handleResetClick() {
    if (!resetArmed) {
      setResetArmed(true);
      resetTimer.current = setTimeout(() => setResetArmed(false), 3000);
      return;
    }
    clearTimeout(resetTimer.current);
    setResetArmed(false);
    setProgress(resetProgress());
  }

  const quizEntries = Object.values(progress.quiz);
  const modulesWithScore = quizEntries.length;
  const lecturesDone = Object.values(progress.lectures).filter(
    (entry) => entry.completed,
  ).length;
  const totalRounds = quizEntries.reduce(
    (sum, entry) => sum + (entry.attempts || 0),
    0,
  );
  const displayName = progress.name || 'Learner';

  return (
    <section className="visualizer progress-view">
      <h2>My Progress</h2>
      <p className="note">
        Progress is saved in this browser on this device — it does not
        sync to other devices or browsers.
      </p>

      {/* Display name (inline edit) */}
      <div className="quiz-card progress-name-card">
        {editingName ? (
          <div className="input-row progress-name-row">
            <label>
              Display name:
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="Your name"
                maxLength={40}
              />
            </label>
            <button type="button" className="primary" onClick={saveName}>
              Save
            </button>
            <button type="button" onClick={() => setEditingName(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <p className="progress-name">
            Hello, <strong>{displayName}</strong>{' '}
            <button
              type="button"
              onClick={() => {
                setNameDraft(progress.name || '');
                setEditingName(true);
              }}
            >
              Edit name
            </button>
          </p>
        )}
      </div>

      {/* Overall stats */}
      <div className="progress-stats" role="group" aria-label="Overall stats">
        <div className="progress-stat">
          <span className="progress-stat-value">{modulesWithScore}</span>
          <span className="progress-stat-label">
            module{modulesWithScore === 1 ? '' : 's'} with a quiz best score
          </span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">{lecturesDone}</span>
          <span className="progress-stat-label">
            lecture{lecturesDone === 1 ? '' : 's'} completed
          </span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">{totalRounds}</span>
          <span className="progress-stat-label">
            quiz round{totalRounds === 1 ? '' : 's'} played
          </span>
        </div>
      </div>

      {/* One row per module */}
      <div className="progress-rows">
        {PROGRESS_MODULES.map((mod) => {
          const quiz = progress.quiz[mod.key];
          const lecture = progress.lectures[mod.key];
          return (
            <div className="progress-row" key={mod.key}>
              <span className="progress-row-label">{mod.label}</span>
              <span className="progress-row-quiz">
                {quiz
                  ? `Quiz best: ${quiz.best} / ${QUIZ_TOTAL} (${quiz.attempts} round${quiz.attempts === 1 ? '' : 's'})`
                  : 'Quiz best: —'}
              </span>
              <span className="progress-row-lecture">
                {lecture
                  ? `Lecture: ${lecture.seen}/${lecture.total} slides${lecture.completed ? ' ✓ Complete' : ''}`
                  : mod.lectureKey
                    ? 'Lecture: —'
                    : 'Lecture: —'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Reset (two-click confirm) */}
      <div className="progress-reset">
        <button type="button" onClick={handleResetClick}>
          {resetArmed ? 'Click again to confirm reset' : 'Reset progress'}
        </button>
        {resetArmed && (
          <span className="progress-reset-hint">
            This clears your name, quiz scores and lecture progress.
          </span>
        )}
      </div>
    </section>
  );
}
