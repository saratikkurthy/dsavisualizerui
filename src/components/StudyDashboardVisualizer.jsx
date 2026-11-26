import { useMemo, useRef, useState } from 'react';
import { QUIZ_DATA } from '../data/quizData.js';
import { LECTURE_DATA } from '../data/lectureData.js';
import {
  PROGRESS_MODULES,
  loadProgress,
  recordQuizScore,
  recordMissedQuestions,
  exportProgressData,
  importProgressData,
  todayString,
  addDays,
  isValidTargetDate,
  setStudyTarget,
  masterySummary,
} from '../lib/progress.js';
import { pickWeakestModules } from './ChallengeVisualizer.jsx';
import { TOPIC_GROUPS } from './TopicNav.jsx';

// Study Dashboard (Phase 26, Track C) — the spaced-repetition
// overview. It reads ONLY the existing progress + SRS state
// (lib/progress.js): `quiz` (best + attempts per app module),
// `srs` (bankKey -> index -> { due, step }), `missed`,
// `streak`, `activity` and `goals`. No new store, no new quiz /
// lecture / progress row. The drill plan re-computes from live
// progress on every visit (the component remounts on each nav
// visit, and returning from a drill round re-picks too).
//
// Phase 27 (Study v3) adds three sections, still from stored
// state only: an SRS schedule (7-day forward counts + overdue
// + per-bank next review), a weekly review report ("This
// week", Monday–Sunday, from `activity` + `exam.history` +
// the drill-plan picker), and goal-based study plans (an
// optional `goals.targetDate`, set by setStudyTarget in
// lib/progress.js). Nothing here invents a history store:
// per-bank activity is not recorded per day, so weekly
// per-bank figures cannot be derived — the weekly report
// shows overall daily activity and the current weakest
// modules, and says so where it matters.

// Fisher-Yates shuffle of a copy (same helper as QuizVisualizer).
function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Pure: one row per module that has quiz attempts or SRS
// entries (unattempted modules with nothing scheduled are
// omitted — otherwise this would be 60+ rows). dueToday counts
// SRS entries due on or before today; nextDue is the earliest
// due date for the module (null when nothing is scheduled);
// retention is the quiz best score out of 5 (best is null when
// the module was never attempted). Quiz rounds are 5 questions
// (QUIZ_COUNT in QuizVisualizer) and recordQuizScore stores the
// correct count for one round, so the denominator is 5 — the
// same convention pickWeakestModules() uses for accuracy
// (best / 5). It is NOT the bank size: the Graph bank holds 14
// questions but a round is still 5, so best=1 means 1/5, not
// 1/14.
// Exported for headless testing.
export function dueSummary(progress) {
  const today = todayString();
  const rows = [];
  for (const row of PROGRESS_MODULES) {
    if (!row.quizKey || !QUIZ_DATA[row.quizKey]) continue;
    const srs = progress?.srs?.[row.quizKey] || {};
    const entries = Object.values(srs).filter(
      (e) => e && typeof e.due === 'string',
    );
    const entry = progress?.quiz?.[row.key];
    const attempted = !!entry && (entry.attempts || 0) >= 1;
    if (entries.length === 0 && !attempted) continue;
    const dueToday = entries.filter((e) => e.due <= today).length;
    const nextDue =
      entries.length > 0
        ? entries.map((e) => e.due).sort()[0]
        : null;
    rows.push({
      appKey: row.key,
      bankKey: row.quizKey,
      label: row.label,
      dueToday,
      nextDue,
      best: attempted ? entry.best ?? 0 : null,
      attempts: entry ? entry.attempts || 0 : 0,
      total: 5,
    });
  }
  rows.sort((a, b) => {
    if (b.dueToday !== a.dueToday) return b.dueToday - a.dueToday;
    const na = a.nextDue || '9999';
    const nb = b.nextDue || '9999';
    if (na !== nb) return na < nb ? -1 : 1;
    return a.bankKey.localeCompare(b.bankKey);
  });
  return rows;
}

// Pure: the streak summary — current/best streak, last active
// day, today's quiz questions answered vs the daily goal.
// Exported for headless testing.
export function streakSummary(progress) {
  const streak = progress?.streak || { current: 0, best: 0, lastDate: null };
  const today = todayString();
  const day = progress?.activity?.[today] || { quiz: 0, lectures: 0 };
  return {
    current: streak.current || 0,
    best: streak.best || 0,
    lastDate: streak.lastDate || null,
    todayQuiz: day.quiz || 0,
    dailyGoal: progress?.goals?.dailyQuiz || 5,
  };
}

// Pure: the drill plan — the 3 weakest modules by the adaptive
// mock's pickWeakestModules() (lowest quiz accuracy, then most
// missed, then most due, then fewest attempts, then bank name;
// unattempted modules fill the remaining slots
// alphabetically), each with its 5 bank questions (shuffled).
// A bank with no questions in QUIZ_DATA is dropped — the plan
// never offers an empty round. Exported for headless testing.
export function buildDrillPlan(progress) {
  return pickWeakestModules(progress)
    .slice(0, 3)
    .map((bank) => {
      const bankQuestions = QUIZ_DATA[bank.bankKey] || [];
      const questions = shuffled(
        bankQuestions.map((q, i) => ({
          ...q,
          bankIndex: i,
          bankKey: bank.bankKey,
          appKey: bank.appKey,
        })),
      ).slice(0, 5);
      return { ...bank, questions };
    })
    .filter((bank) => bank.questions.length > 0);
}

// Pure: the drill round's questions — round-robin across the
// plan's banks (the Focus Quiz pattern), 15 questions when
// every bank contributes 5. Exported for headless testing.
export function buildDrillRoundQuestions(plan) {
  const pools = plan.map((bank) => bank.questions);
  const questions = [];
  let round = 0;
  let added = true;
  while (questions.length < 15 && added) {
    added = false;
    for (const pool of pools) {
      if (questions.length >= 15) break;
      if (pool[round]) {
        questions.push(pool[round]);
        added = true;
      }
    }
    round += 1;
  }
  return questions;
}

// Pure: parse + validate a progress backup file's text — the
// import path the file input calls. Returns { ok: true } or
// { ok: false, error } (the progress.js importProgressData
// shape). Exported for headless testing.
export function parseAndImportProgress(text) {
  let obj;
  try {
    obj = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Not valid JSON.' };
  }
  return importProgressData(obj);
}

// Pure (Phase 27, Study v3): the 7-day SRS schedule, computed
// from the existing `srs` due dates. `days` is today plus the
// next 6 days with the count due each day; `overdue` is every
// entry with due < today (due date, bank, question index);
// `perBank` is one row per bank with any SRS entries (next
// review date, due today, overdue count). Entries due beyond
// the 7-day window are not in `days` — their bank's nextDue
// still covers them. Exported for headless testing.
export function srsSchedule(progress) {
  const today = todayString();
  const days = [];
  for (let i = 0; i < 7; i += 1) {
    days.push({ date: addDays(today, i), due: 0 });
  }
  const overdue = [];
  const perBank = [];
  for (const row of PROGRESS_MODULES) {
    if (!row.quizKey || !QUIZ_DATA[row.quizKey]) continue;
    const srs = progress?.srs?.[row.quizKey] || {};
    const entries = Object.entries(srs).filter(
      ([, e]) => e && typeof e.due === 'string',
    );
    if (entries.length === 0) continue;
    const bank = {
      bankKey: row.quizKey,
      label: row.label,
      nextDue: entries.map(([, e]) => e.due).sort()[0],
      dueToday: 0,
      overdue: 0,
      dueNext7: 0,
    };
    for (const [index, e] of entries) {
      if (e.due < today) {
        overdue.push({
          bankKey: row.quizKey,
          label: row.label,
          index: Number(index),
          due: e.due,
        });
        bank.overdue += 1;
      } else {
        const offset = days.findIndex((d) => d.date === e.due);
        if (offset >= 0) {
          days[offset].due += 1;
          bank.dueNext7 += 1;
          if (offset === 0) bank.dueToday += 1;
        }
      }
    }
    perBank.push(bank);
  }
  overdue.sort((a, b) => {
    if (a.due !== b.due) return a.due < b.due ? -1 : 1;
    return a.bankKey.localeCompare(b.bankKey);
  });
  perBank.sort((a, b) => {
    const na = a.nextDue || '9999';
    const nb = b.nextDue || '9999';
    if (na !== nb) return na < nb ? -1 : 1;
    return a.bankKey.localeCompare(b.bankKey);
  });
  return {
    days,
    overdue,
    perBank,
    totalDue7: days.reduce((n, d) => n + d.due, 0),
    totalOverdue: overdue.length,
  };
}

// Pure (Phase 27, Study v3): the weekly review report — "This
// week" is Monday–Sunday of the current week (local dates).
// `days` is per-day activity (quiz questions + lectures
// completed, from `activity`); `examsThisWeek` is the exam
// attempts in `exam.history` dated this week; `focus` is the
// drill plan (the 3 weakest modules, reusing the drill-plan
// picker) as next week's focus. Per-bank weekly figures are
// NOT derivable — activity is recorded per day, not per bank —
// so the report shows overall daily activity and the current
// weakest modules, never a weekly per-bank number. Exported
// for headless testing.
export function weeklyReport(progress) {
  const today = todayString();
  const dow = (new Date(`${today}T12:00:00`).getDay() + 6) % 7; // 0 = Mon
  const weekStart = addDays(today, -dow);
  const days = [];
  let weekQuiz = 0;
  let weekLectures = 0;
  let activeDays = 0;
  for (let i = 0; i < 7; i += 1) {
    const date = addDays(weekStart, i);
    const a = progress?.activity?.[date] || { quiz: 0, lectures: 0 };
    const quiz = a.quiz || 0;
    const lectures = a.lectures || 0;
    if (quiz > 0 || lectures > 0) activeDays += 1;
    weekQuiz += quiz;
    weekLectures += lectures;
    days.push({ date, quiz, lectures });
  }
  const history = Array.isArray(progress?.exam?.history)
    ? progress.exam.history
    : [];
  const examsThisWeek = history.filter(
    (h) => h && typeof h.date === 'string' && h.date >= weekStart,
  );
  return {
    weekStart,
    weekEnd: addDays(weekStart, 6),
    days,
    weekQuiz,
    weekLectures,
    activeDays,
    examsThisWeek,
    focus: buildDrillPlan(progress),
    streak: streakSummary(progress),
  };
}

// Pure (Phase 27, Study v3): the goal-based study plan for an
// optional `goals.targetDate` (local YYYY-MM-DD). Returns null
// when no target is set. Remaining work = quiz modules with no
// attempt or a best below 4/5 (each worth one 5-question round)
// plus lecture modules not yet completed. `daysLeft` is
// targetDate − today (0 or negative when the target is today
// or past — then the whole load is due today). `percent` is
// the share of work items done (quiz modules at 4/5 or better
// + completed lectures, over all 69 quiz banks + all lecture
// modules). The plan re-computes from live progress on every
// visit. Exported for headless testing.
export function buildGoalPlan(progress) {
  const targetDate = progress?.goals?.targetDate || null;
  if (!targetDate || !isValidTargetDate(targetDate)) return null;
  const today = todayString();
  const daysLeft = Math.round(
    (new Date(`${targetDate}T12:00:00`) - new Date(`${today}T12:00:00`)) /
      86400000,
  );
  const quizRemaining = [];
  let totalQuizModules = 0;
  for (const row of PROGRESS_MODULES) {
    if (!row.quizKey || !QUIZ_DATA[row.quizKey]) continue;
    totalQuizModules += 1;
    const entry = progress?.quiz?.[row.key];
    const attempted = !!entry && (entry.attempts || 0) >= 1;
    const best = attempted ? entry.best ?? 0 : 0;
    if (!attempted || best < 4) {
      quizRemaining.push({
        appKey: row.key,
        bankKey: row.quizKey,
        label: row.label,
        best: attempted ? best : null,
      });
    }
  }
  const lectureKeys = Object.keys(LECTURE_DATA);
  const lectureRemaining = lectureKeys.filter((key) => {
    const entry = progress?.lectures?.[key];
    return !entry || !entry.completed;
  });
  const remainingQuestions = quizRemaining.length * 5;
  const remainingLectures = lectureRemaining.length;
  const doneItems =
    totalQuizModules -
    quizRemaining.length +
    (lectureKeys.length - remainingLectures);
  const totalItems = totalQuizModules + lectureKeys.length;
  const percent =
    totalItems === 0 ? 100 : Math.round((doneItems / totalItems) * 100);
  return {
    targetDate,
    today,
    daysLeft,
    quizRemaining,
    lectureRemaining,
    remainingQuestions,
    remainingLectures,
    perDayQuestions:
      daysLeft > 0
        ? Math.ceil(remainingQuestions / daysLeft)
        : remainingQuestions,
    perDayLectures:
      daysLeft > 0
        ? Math.ceil(remainingLectures / daysLeft)
        : remainingLectures,
    doneItems,
    totalItems,
    percent,
  };
}

// Pure (Phase 28, Study v4): exam trends from `exam.history`.
// `attempts` is the history oldest-first (date, score/total,
// banks when present — null for old entries, which predate bank
// detail, and the UI shows "—" for them, never crashing).
// `bestPerBank` is one row per quiz bank: the best correct count
// in a single attempt (from perQuestion where present) with the
// total asked in that attempt and the number of attempts that
// included the bank; banks with no perQuestion history show
// best null ("no attempt"). Exported for headless testing.
export function examTrends(progress) {
  const history = Array.isArray(progress?.exam?.history)
    ? progress.exam.history
    : [];
  const attempts = history.map((h) => ({
    date: h.date,
    score: h.score,
    total: h.total,
    banks:
      Array.isArray(h.banks) && h.banks.length > 0 ? h.banks : null,
  }));
  const bestByBank = {};
  for (const h of history) {
    if (!Array.isArray(h.perQuestion)) continue;
    const byBank = {};
    for (const q of h.perQuestion) {
      if (!byBank[q.bank]) byBank[q.bank] = { correct: 0, total: 0 };
      byBank[q.bank].total += 1;
      if (q.correct) byBank[q.bank].correct += 1;
    }
    for (const [bank, row] of Object.entries(byBank)) {
      const prev = bestByBank[bank];
      if (!prev || row.correct > prev.best) {
        bestByBank[bank] = {
          best: row.correct,
          total: row.total,
          attempts: (prev ? prev.attempts : 0) + 1,
        };
      } else {
        bestByBank[bank] = { ...prev, attempts: prev.attempts + 1 };
      }
    }
  }
  const bestPerBank = [];
  for (const row of PROGRESS_MODULES) {
    if (!row.quizKey || !QUIZ_DATA[row.quizKey]) continue;
    const found = bestByBank[row.quizKey];
    bestPerBank.push({
      bankKey: row.quizKey,
      label: row.label,
      best: found ? found.best : null,
      total: found ? found.total : null,
      attempts: found ? found.attempts : 0,
    });
  }
  return { attempts, bestPerBank };
}

// Pure (Phase 31, Study v6): mastery counts per topic
// group, from the same masterySummary rows Study v5 uses.
// One entry per TOPIC_GROUPS group: { id, label, total,
// counts }. A module with no quiz bank counts as New (the
// Study v5 rule — masterySummary already applies it).
// Modules with no PROGRESS row (the study pages — Quiz,
// Focus Quiz, Exam, Review and the rest) have no mastery
// level and are not counted; `total` is the number of
// counted modules in the group. Exported for headless
// testing.
export function groupMasterySummary(progress, bankLengths) {
  const { rows } = masterySummary(progress, bankLengths);
  const byKey = Object.fromEntries(rows.map((r) => [r.appKey, r.level]));
  return TOPIC_GROUPS.map((g) => {
    const counts = { Mastered: 0, Practiced: 0, Learning: 0, New: 0 };
    let total = 0;
    for (const key of g.keys) {
      const level = byKey[key];
      if (!level) continue;
      counts[level] += 1;
      total += 1;
    }
    return { id: g.id, label: g.label, total, counts };
  });
}

export default function StudyDashboardVisualizer({ onGoToModule }) {
  // Refresh key: bumped when returning from a drill round or an
  // import, so the plan and the due table re-compute from the
  // just-saved progress (the component also remounts on every
  // nav visit, so a fresh visit always re-picks).
  const [refreshKey, setRefreshKey] = useState(0);
  const progress = useMemo(() => loadProgress(), [refreshKey]);
  const summary = useMemo(() => dueSummary(progress), [progress]);
  const streak = useMemo(() => streakSummary(progress), [progress]);
  const plan = useMemo(() => buildDrillPlan(progress), [progress]);
  const schedule = useMemo(() => srsSchedule(progress), [progress]);
  const report = useMemo(() => weeklyReport(progress), [progress]);
  const goalPlan = useMemo(() => buildGoalPlan(progress), [progress]);
  const trends = useMemo(() => examTrends(progress), [progress]);
  // Mastery levels (Phase 29, Study v5): a pure function over
  // the live progress + SRS state (see masterySummary in
  // lib/progress.js) — nothing stored, so it updates the moment
  // a quiz round, a review graduation or a lecture read lands.
  // Bank lengths come from QUIZ_DATA here, never from progress.
  // Phase 31, Study v6: the same bank lengths feed the
  // per-group mastery counts (groupMasterySummary below).
  const bankLengths = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(QUIZ_DATA).map(([key, bank]) => [key, bank.length]),
      ),
    [],
  );
  const mastery = useMemo(
    () => masterySummary(progress, bankLengths),
    [progress, bankLengths],
  );
  const groupMastery = useMemo(
    () => groupMasterySummary(progress, bankLengths),
    [progress, bankLengths],
  );
  const totalDue = summary.reduce((n, row) => n + row.dueToday, 0);

  const [phase, setPhase] = useState('idle'); // 'idle' | 'playing' | 'done'
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState({});
  const missedRef = useRef({}); // bankKey -> [bankIndex]
  const [backupStatus, setBackupStatus] = useState('');

  const question = phase === 'playing' ? questions[index] : null;
  const answered = pickedOption !== null;
  const isLast = phase === 'playing' && index >= questions.length - 1;

  function startDrill() {
    const round = buildDrillRoundQuestions(plan);
    if (round.length === 0) return;
    setQuestions(round);
    setIndex(0);
    setPickedOption(null);
    setScore(0);
    setResults({});
    missedRef.current = {};
    setPhase('playing');
  }

  function backToDashboard() {
    setRefreshKey((k) => k + 1);
    setPhase('idle');
  }

  function pickOption(optionIndex) {
    if (answered || !question) return;
    setPickedOption(optionIndex);
    if (optionIndex === question.answer) {
      setScore((s) => s + 1);
    } else if (Number.isInteger(question.bankIndex)) {
      const bank = missedRef.current[question.bankKey] || [];
      bank.push(question.bankIndex);
      missedRef.current[question.bankKey] = bank;
    }
  }

  function nextQuestion() {
    if (isLast) {
      // The round is finished — record the results per bank so
      // weak banks improve as the user practices, and send the
      // wrong answers to Review (the Quiz / Focus Quiz pattern).
      const perBank = {};
      for (const q of questions) {
        if (!perBank[q.bankKey]) {
          perBank[q.bankKey] = { correct: 0, total: 0, appKey: q.appKey };
        }
        perBank[q.bankKey].total += 1;
      }
      for (const [bankKey, entry] of Object.entries(perBank)) {
        const missed = missedRef.current[bankKey] || [];
        entry.correct = entry.total - missed.length;
        if (entry.appKey) {
          recordQuizScore(entry.appKey, entry.correct, entry.total);
        }
        if (missed.length > 0) {
          recordMissedQuestions(bankKey, missed);
        }
      }
      setResults(perBank);
      setPhase('done');
    } else {
      setIndex((i) => i + 1);
      setPickedOption(null);
    }
  }

  function optionClass(optionIndex) {
    if (!answered) return 'quiz-option';
    if (optionIndex === question.answer) return 'quiz-option correct';
    if (optionIndex === pickedOption) return 'quiz-option wrong';
    return 'quiz-option disabled';
  }

  // Progress backup: Export downloads the versioned snapshot
  // progress.js already builds (sanitized progress + saved
  // inputs); Import validates through the same importProgressData
  // the Phase 19 export/import uses, so a bad file is rejected
  // with a clear error and stored progress is never replaced by
  // it. Notes are NOT in the file — they live in the account,
  // not in local progress.
  function handleExport() {
    const data = exportProgressData();
    const text = JSON.stringify(data, null, 2);
    try {
      const blob = new Blob([text], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'dsa-visualizer-progress.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupStatus(
        `Exported progress (${text.length} bytes) as dsa-visualizer-progress.json. Notes are not included — they live in your account, not in local progress.`,
      );
    } catch {
      setBackupStatus('Export failed in this browser.');
    }
  }

  function handleImportFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = parseAndImportProgress(String(reader.result || ''));
      if (result.ok) {
        setBackupStatus(`Imported progress from ${file.name}.`);
        setRefreshKey((k) => k + 1);
      } else {
        setBackupStatus(`Import failed: ${result.error}`);
      }
    };
    reader.onerror = () =>
      setBackupStatus('Import failed: could not read the file.');
    reader.readAsText(file);
    e.target.value = ''; // allow re-selecting the same file
  }

  function handleTargetChange(e) {
    const value = e.target.value || null;
    setStudyTarget(value);
    setRefreshKey((k) => k + 1);
  }

  function clearTarget() {
    setStudyTarget(null);
    setRefreshKey((k) => k + 1);
  }

  if (phase === 'done') {
    return (
      <section className="visualizer quiz">
        <h2>Study Dashboard — drill results</h2>
        <p>
          You scored <strong>{score}</strong> out of {questions.length}.
        </p>
        {Object.entries(results).map(([bankKey, entry]) => (
          <p key={bankKey}>
            {bankKey}: <strong>{entry.correct}</strong> / {entry.total}
          </p>
        ))}
        {Object.values(results).some(
          (entry) => entry.correct < entry.total,
        ) && (
          <p className="note">
            Wrong answers were added to Review for spaced repetition.
          </p>
        )}
        <button type="button" className="primary" onClick={backToDashboard}>
          Back to dashboard (re-pick weakest modules)
        </button>
      </section>
    );
  }

  if (phase === 'playing') {
    return (
      <section className="visualizer quiz">
        <h2>Study Dashboard — drill</h2>
        <p className="quiz-progress">
          Question {index + 1} of {questions.length} — {question.bankKey}
        </p>
        <div className="quiz-card">
          <h3 className="quiz-question">{question.question}</h3>
          <div className="quiz-options">
            {question.options.map((option, i) => (
              <button
                key={i}
                type="button"
                className={optionClass(i)}
                onClick={() => pickOption(i)}
                disabled={answered}
              >
                {option}
              </button>
            ))}
          </div>
          {answered && (
            <div className="quiz-feedback">
              <p>
                {pickedOption === question.answer
                  ? 'Correct.'
                  : `Wrong — the answer is: ${question.options[question.answer]}.`}
              </p>
              {question.explanation && <p>{question.explanation}</p>}
              <button
                type="button"
                className="primary"
                onClick={nextQuestion}
              >
                {isLast ? 'See results' : 'Next question'}
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="visualizer">
      <h2>Study Dashboard</h2>
      <p className="note">
        Your spaced-repetition overview — what is due, how each
        module is holding up, and a drill plan for your weakest
        areas. Everything here reads your saved progress; nothing
        here is a new quiz, lecture, or progress row.
      </p>

      <h3>Streak</h3>
      <p>
        Streak: <strong>{streak.current} days</strong> (best{' '}
        {streak.best}) · Today: <strong>{streak.todayQuiz}</strong> /{' '}
        {streak.dailyGoal} questions · Last active:{' '}
        {streak.lastDate || '—'}
      </p>

      <h3>Due today</h3>
      {summary.length === 0 ? (
        <p className="note">
          Nothing scheduled yet — answer a quiz and miss a question
          to start spaced repetition, or take a quiz first.
        </p>
      ) : (
        <>
          <p>
            <strong>{totalDue}</strong> review
            {totalDue === 1 ? '' : 's'} due today.
          </p>
          <table className="study-table">
            <thead>
              <tr>
                <th>Module</th>
                <th>Due today</th>
                <th>Next review</th>
                <th>Retention</th>
              </tr>
            </thead>
            <tbody>
              {summary.map((row) => (
                <tr key={row.bankKey}>
                  <td>{row.label}</td>
                  <td>{row.dueToday}</td>
                  <td>{row.nextDue || '—'}</td>
                  <td>
                    {row.best === null
                      ? 'no attempts yet'
                      : `${row.best}/${row.total} (${Math.round(
                          (row.best / row.total) * 100,
                        )}%)`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <h3>Mastery</h3>
      <p className="note">
        One level per module, from your saved quiz bests, missed
        questions, spaced-repetition entries and lecture
        completion. Mastered is a perfect quiz round with nothing
        left in Review and the lecture finished; Practiced is
        60% or better; Learning is attempted but below 60%; New
        is untouched. It updates as soon as you finish a quiz,
        graduate a review question, or complete a lecture.
      </p>
      <p>
        <strong>{mastery.counts.Mastered}</strong> Mastered ·{' '}
        <strong>{mastery.counts.Practiced}</strong> Practiced ·{' '}
        <strong>{mastery.counts.Learning}</strong> Learning ·{' '}
        <strong>{mastery.counts.New}</strong> New
      </p>
      <table className="study-table">
        <thead>
          <tr>
            <th>Module</th>
            <th>Mastery</th>
          </tr>
        </thead>
        <tbody>
          {mastery.rows.map((row) => (
            <tr key={row.appKey}>
              <td>{row.label}</td>
              <td>{row.level}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Mastery by group</h3>
      <p className="note">
        The same mastery levels, counted per topic group — the
        weakest group is the one with the most New and Learning
        modules. Study pages (Quiz, Exam, Review and the rest)
        have no mastery level and are not counted.
      </p>
      <table className="study-table">
        <thead>
          <tr>
            <th>Group</th>
            <th>Mastered</th>
            <th>Practiced</th>
            <th>Learning</th>
            <th>New</th>
          </tr>
        </thead>
        <tbody>
          {groupMastery.map((g) => (
            <tr key={g.id}>
              <td>
                {g.label} ({g.total})
              </td>
              <td>{g.counts.Mastered}</td>
              <td>{g.counts.Practiced}</td>
              <td>{g.counts.Learning}</td>
              <td>{g.counts.New}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Review schedule — next 7 days</h3>
      <p className="note">
        Spaced-repetition reviews coming up, from your saved due
        dates. Overdue items are listed first — “Review now”
        opens the Review flow.
      </p>
      {schedule.totalDue7 === 0 && schedule.totalOverdue === 0 ? (
        <p className="note">
          Nothing scheduled in the next 7 days.
        </p>
      ) : (
        <>
          <p>
            <strong>{schedule.totalDue7}</strong> review
            {schedule.totalDue7 === 1 ? '' : 's'} due in the next 7
            days
            {schedule.totalOverdue > 0 && (
              <>
                {' '}· <strong>{schedule.totalOverdue}</strong>{' '}
                overdue
              </>
            )}
            .
          </p>
          <table className="study-table">
            <thead>
              <tr>
                <th>Day</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody>
              {schedule.days.map((day, i) => (
                <tr key={day.date}>
                  <td>
                    {i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : day.date}
                  </td>
                  <td>{day.due}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {schedule.overdue.length > 0 && (
            <>
              <h4>Overdue</h4>
              <ul>
                {schedule.overdue.map((item) => (
                  <li key={`${item.bankKey}-${item.index}`}>
                    {item.label} — question {item.index + 1}, due{' '}
                    {item.due}{' '}
                    {onGoToModule && (
                      <button
                        type="button"
                        onClick={() => onGoToModule('review')}
                      >
                        Review now
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
          {schedule.perBank.length > 0 && (
            <>
              <h4>Next review per module</h4>
              <table className="study-table">
                <thead>
                  <tr>
                    <th>Module</th>
                    <th>Next review</th>
                    <th>Due today</th>
                    <th>Overdue</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.perBank.map((bank) => (
                    <tr key={bank.bankKey}>
                      <td>{bank.label}</td>
                      <td>{bank.nextDue || '—'}</td>
                      <td>{bank.dueToday}</td>
                      <td>{bank.overdue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </>
      )}

      <h3>This week</h3>
      <p className="note">
        {report.weekStart} – {report.weekEnd} · {report.activeDays}{' '}
        active day{report.activeDays === 1 ? '' : 's'} ·{' '}
        <strong>{report.weekQuiz}</strong> quiz questions ·{' '}
        <strong>{report.weekLectures}</strong> lecture
        {report.weekLectures === 1 ? '' : 's'} completed ·{' '}
        <strong>{report.examsThisWeek.length}</strong> exam
        {report.examsThisWeek.length === 1 ? '' : 's'} taken.
        Per-bank figures are not recorded per day, so the
        weekly numbers are overall — the weakest modules below
        are your current weakest, and double as next week’s
        focus.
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
          {report.days.map((day) => (
            <tr key={day.date}>
              <td>{day.date}</td>
              <td>{day.quiz}</td>
              <td>{day.lectures}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {report.examsThisWeek.length > 0 && (
        <p>
          Exams this week:{' '}
          {report.examsThisWeek
            .map((h) => `${h.score}/${h.total} (${h.date})`)
            .join(', ')}
          .
        </p>
      )}
      <h4>Next week focus</h4>
      {report.focus.length === 0 ? (
        <p className="note">No quiz banks available for a focus.</p>
      ) : (
        <ul>
          {report.focus.map((bank) => (
            <li key={bank.bankKey}>
              <strong>{bank.label}</strong>{' '}
              {bank.accuracy === null
                ? '(no attempts yet)'
                : `${Math.round(bank.accuracy * 100)}% accuracy`}
              {` — ${bank.missed} missed, ${bank.due} due`}
            </li>
          ))}
        </ul>
      )}

      <h3>Exam trends</h3>
      <p className="note">
        Your exam attempts over time, from the saved exam history.
        Old attempts (before bank detail was recorded) show “—”
        for banks. Best per bank comes from the per-question
        results of each attempt; banks with no exam attempt show
        “no attempt”.
      </p>
      {trends.attempts.length === 0 ? (
        <p className="note">No exam attempts yet.</p>
      ) : (
        <>
          <table className="study-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Score</th>
                <th>Banks</th>
              </tr>
            </thead>
            <tbody>
              {trends.attempts.map((attempt, i) => (
                <tr key={`${attempt.date}-${i}`}>
                  <td>{attempt.date}</td>
                  <td>
                    {attempt.score}/{attempt.total} (
                    {Math.round((attempt.score / attempt.total) * 100)}
                    %)
                  </td>
                  <td>
                    {attempt.banks
                      ? `${attempt.banks.length} bank${attempt.banks.length === 1 ? '' : 's'}`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <h4>Best score per bank</h4>
          <table className="study-table">
            <thead>
              <tr>
                <th>Module</th>
                <th>Best</th>
                <th>Attempts</th>
              </tr>
            </thead>
            <tbody>
              {trends.bestPerBank.map((row) => (
                <tr key={row.bankKey}>
                  <td>{row.label}</td>
                  <td>
                    {row.best === null
                      ? 'no attempt'
                      : `${row.best}/${row.total}`}
                  </td>
                  <td>{row.attempts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <h3>Study goal</h3>
      <p className="note">
        Pick a “Finish by” date and the dashboard works out the
        daily load to get every quiz module to 4/5 and finish
        every lecture by then. The plan re-computes from your
        live progress on every visit.
      </p>
      <label>
        Finish by{' '}
        <input
          type="date"
          value={progress.goals?.targetDate || ''}
          onChange={handleTargetChange}
        />
      </label>{' '}
      {progress.goals?.targetDate && (
        <button type="button" onClick={clearTarget}>
          Clear target
        </button>
      )}
      {goalPlan && (
        <>
          <p>
            <strong>{goalPlan.daysLeft}</strong>{' '}
            {goalPlan.daysLeft === 1 ? 'day' : 'days'} left until{' '}
            {goalPlan.targetDate}
            {goalPlan.daysLeft < 0 &&
              ' — the target date has passed, so the whole load is due today'}
            {goalPlan.daysLeft === 0 &&
              ' — today is the target date, so the whole load is due today'}
            .
          </p>
          <p>
            Remaining: <strong>{goalPlan.remainingQuestions}</strong>{' '}
            quiz questions ({goalPlan.quizRemaining.length} modules
            below 4/5) and{' '}
            <strong>{goalPlan.remainingLectures}</strong> lectures.
            That is <strong>{goalPlan.perDayQuestions}</strong>{' '}
            questions and{' '}
            <strong>{goalPlan.perDayLectures}</strong> lecture
            {goalPlan.perDayLectures === 1 ? '' : 's'} per day.
          </p>
          <p>
            Progress toward the goal: {goalPlan.doneItems} /{' '}
            {goalPlan.totalItems} work items done (
            {goalPlan.percent}%).
          </p>
          <div
            role="progressbar"
            aria-valuenow={goalPlan.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            style={{
              height: 12,
              border: '1px solid var(--hatch-widget-border)',
              borderRadius: 6,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${goalPlan.percent}%`,
                height: '100%',
                background: 'var(--hatch-widget-accent)',
              }}
            />
          </div>
        </>
      )}

      <h3>Weak-module drill plan</h3>
      <p className="note">
        Your 3 weakest modules (lowest quiz accuracy, then most
        missed, then most due) — 5 questions each, 15 in total,
        untimed, with feedback after each question. Results are
        recorded per bank, so the plan changes as you improve.
      </p>
      {plan.length === 0 ? (
        <p className="note">No quiz banks available for a drill.</p>
      ) : (
        <>
          <ul>
            {plan.map((bank) => (
              <li key={bank.bankKey}>
                <strong>{bank.label}</strong>{' '}
                {bank.accuracy === null
                  ? '(no attempts yet)'
                  : `${Math.round(bank.accuracy * 100)}% accuracy`}
                {` — ${bank.missed} missed, ${bank.due} due, ${bank.questions.length} questions`}
              </li>
            ))}
          </ul>
          <button type="button" className="primary" onClick={startDrill}>
            Start drill
          </button>
        </>
      )}

      <h3>Progress backup</h3>
      <p className="note">
        Export downloads your progress as a JSON file (quiz scores,
        lectures, streak, spaced repetition, exam history). Import
        restores it — a bad file is rejected and your saved
        progress is left alone.
      </p>
      <button type="button" onClick={handleExport}>
        Export progress
      </button>{' '}
      <label>
        Import progress{' '}
        <input type="file" accept=".json,application/json" onChange={handleImportFile} />
      </label>
      {backupStatus && <p className="note">{backupStatus}</p>}
      {onGoToModule && (
        <p>
          <button type="button" onClick={() => onGoToModule('quiz')}>
            Go to Quiz
          </button>
        </p>
      )}
    </section>
  );
}
