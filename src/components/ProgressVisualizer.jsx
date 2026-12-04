import { useEffect, useRef, useState } from 'react';
import {
  PROGRESS_MODULES,
  loadProgress,
  setName,
  getName,
  resetProgress,
  todayString,
  setDailyGoal,
  addDays,
  exportProgressData,
  importProgressData,
  masteryLevelForModule,
} from '../lib/progress.js';
import { BADGES } from '../lib/badges.js';
import { QUIZ_DATA } from '../data/quizData.js';
// Phase 35: guided-lesson progress card (lesson list + status).
import { LESSONS } from '../data/lessonsData.js';
import { openLesson } from '../lib/lessonLink.js';
import ShareButton from './ShareButton.jsx';
import StreakCalendar from './StreakCalendar.jsx';
import {
  buildSharedStats,
  encodeSharedProgress,
} from '../lib/shareLink.js';
import { firebaseReady } from '../lib/firebase.js';
import {
  LEARNING_PATH_MODULES,
  isStepDone,
} from '../lib/learningPath.js';
import {
  signUp,
  signIn,
  signInWithGoogle,
  sendPasswordReset,
  signOutUser,
  onAuthChange,
  onSyncStatusChange,
  getCurrentUser,
  friendlyAuthError,
  startTotpEnrollment,
  completeTotpEnrollment,
  listTotpFactors,
  unenrollTotp,
  resolveMfaSignIn,
} from '../lib/sync.js';

// My Progress — the saved-progress view (localStorage, no backend).
// Shows the display name (editable inline), overall stats, and one
// row per module with its quiz best score and lecture progress.
// Progress is saved in this browser on this device only — the view
// says so in one line.

const QUIZ_TOTAL = 5;

// Exam total (Phase 17, §C2): derived from QUIZ_DATA the same way
// the exam derives it — number of banks + 1. Stored bests keep
// their score; only the denominator changes when a bank is added.
const EXAM_TOTAL = Object.keys(QUIZ_DATA).length + 1;

// Completion certificate (Phase 13) — draws a 1200x850 PNG on a
// 2D canvas and downloads it as dsa-visualizer-certificate.png.
// No dependency; plain canvas API. Dark page colour, cyan border
// and the three-bars motif from the app icon.
function downloadCertificate(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 850;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, 1200, 850);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 1152, 802);
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 1120, 770);
  // Three bars of different heights, centred.
  ctx.fillStyle = '#38bdf8';
  const barBase = 230;
  const bars = [
    { x: 528, h: 50 },
    { x: 568, h: 90 },
    { x: 608, h: 130 },
  ];
  for (const bar of bars) {
    ctx.fillRect(bar.x, barBase - bar.h, 32, bar.h);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e6edf3';
  ctx.font = '32px Georgia, serif';
  ctx.fillText('DSA Visualizer', 600, 300);
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Certificate of Completion', 600, 400);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '48px Georgia, serif';
  ctx.fillText(name, 600, 500);
  ctx.fillStyle = '#8b949e';
  ctx.font = '28px Georgia, serif';
  ctx.fillText('has completed all 17 steps of the Learning Path', 600, 560);
  const date = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  ctx.font = '24px Georgia, serif';
  ctx.fillText(date, 600, 640);
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dsa-visualizer-certificate.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// "2026-11-19" -> "19 Nov 2026". Parsed at noon so the local
// timezone cannot shift it by a day.
function formatEarnedDate(dateStr) {
  try {
    return new Date(`${dateStr}T12:00:00`).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export default function ProgressVisualizer({ sharedProgress, onGoToModule }) {
  const [progress, setProgress] = useState(() => loadProgress());
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [resetArmed, setResetArmed] = useState(false);
  const resetTimer = useRef(null);
  // Progress export / import (Phase 19): the import message and
  // the hidden file input the "Import progress" button opens.
  const [importMessage, setImportMessage] = useState('');
  const importFileRef = useRef(null);
  // Daily goal (Phase 16): the draft for the goal input.
  const [goalDraft, setGoalDraft] = useState('');

  // Account state (Phase 8, Firebase). The user starts from the
  // restored session (if any) so a returning signed-in user sees
  // their account immediately; the subscriptions keep it live.
  const [user, setUser] = useState(() => getCurrentUser());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [syncStatus, setSyncStatus] = useState('local');
  const [syncError, setSyncError] = useState('');

  // Password reset (Phase 10). showReset toggles the reset view;
  // resetMessage is the confirmation shown after the link is sent.
  const [showReset, setShowReset] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [resetBusy, setResetBusy] = useState(false);

  // MFA state (Phase 9, TOTP). mfaFactors holds the enrolled TOTP
  // factors (at most one). mfaSetup is the in-progress enrollment
  // (QR data URL + secret key text); the TotpSecret object itself
  // lives in mfaSecretRef — it must be passed back to
  // completeTotpEnrollment unchanged, and it is never rendered or
  // logged. mfaStep is 'signin' (normal form) or 'verify' (the
  // second-factor prompt after a sign-in that needs MFA).
  const [mfaFactors, setMfaFactors] = useState([]);
  const [mfaSetup, setMfaSetup] = useState(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaError, setMfaError] = useState('');
  const [mfaMessage, setMfaMessage] = useState('');
  const [mfaBusy, setMfaBusy] = useState(false);
  const [mfaResolver, setMfaResolver] = useState(null);
  const [mfaStep, setMfaStep] = useState('signin');
  const mfaSecretRef = useRef(null);

  useEffect(() => {
    const unsubAuth = onAuthChange((nextUser) => {
      setUser(nextUser);
      if (nextUser) setAuthError('');
    });
    const unsubSync = onSyncStatusChange(({ status, error }) => {
      setSyncStatus(status);
      setSyncError(error ? friendlyAuthError(error) : '');
    });
    return () => {
      unsubAuth();
      unsubSync();
    };
  }, []);

  // Load the enrolled TOTP factors whenever the signed-in user
  // changes; clear all MFA and reset state on sign-out.
  // (Phase 10: listTotpFactors is async — the Firebase SDK loads
  // lazily — so this awaits it, with a guard against a stale
  // response if the user changes again before it resolves.)
  useEffect(() => {
    if (user) {
      let cancelled = false;
      listTotpFactors().then((factors) => {
        if (!cancelled) setMfaFactors(factors);
      });
      return () => {
        cancelled = true;
      };
    } else {
      setMfaFactors([]);
      setMfaSetup(null);
      mfaSecretRef.current = null;
      setMfaCode('');
      setMfaError('');
      setMfaMessage('');
      setMfaResolver(null);
      setMfaStep('signin');
      setShowReset(false);
      setResetMessage('');
    }
  }, [user]);

  // Disarm the reset confirmation if the user does not click again.
  useEffect(() => () => clearTimeout(resetTimer.current), []);

  function saveName() {
    const updated = setName(nameDraft.trim());
    setProgress(updated);
    setEditingName(false);
  }

  // Daily goal (Phase 16): save the goal from the input; a
  // non-numeric value leaves the goal unchanged.
  function saveGoal() {
    const n = parseInt(goalDraft, 10);
    if (Number.isFinite(n)) {
      setProgress(setDailyGoal(n));
    }
    setGoalDraft('');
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

  // Progress export / import (Phase 19). Export downloads a
  // versioned JSON snapshot (progress + saved inputs). Import
  // reads the picked file, validates it through
  // importProgressData, and replaces the current progress on
  // success — the file picker is the only confirmation, per the
  // design (no extra dialog).
  function handleExportClick() {
    setImportMessage('');
    try {
      const data = exportProgressData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'dsa-visualizer-progress.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setImportMessage('Progress exported.');
    } catch {
      setImportMessage('Export failed — your browser blocked the download.');
    }
  }

  async function handleImportFile(file) {
    if (!file) return;
    setImportMessage('');
    let parsed;
    try {
      parsed = JSON.parse(await file.text());
    } catch {
      setImportMessage('Import failed — that file is not valid JSON.');
      return;
    }
    const result = importProgressData(parsed);
    if (!result.ok) {
      setImportMessage(`Import failed — ${result.error}`);
      return;
    }
    setProgress(loadProgress());
    setImportMessage('Progress imported — it replaced your previous progress.');
  }

  // --- Account (Phase 8) ---

  function validateCredentials() {
    if (!email.trim() || !email.includes('@')) {
      return 'Enter a valid email address.';
    }
    if (password.length < 6) {
      return 'The password needs at least 6 characters.';
    }
    return '';
  }

  async function handleSignUp() {
    const problem = validateCredentials();
    if (problem) {
      setAuthError(problem);
      return;
    }
    setAuthError('');
    setAuthBusy(true);
    try {
      await signUp(email.trim(), password);
      setPassword('');
    } catch (err) {
      setAuthError(friendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignIn() {
    const problem = validateCredentials();
    if (problem) {
      setAuthError(problem);
      return;
    }
    setAuthError('');
    setAuthBusy(true);
    try {
      const result = await signIn(email.trim(), password);
      setPassword('');
      // MFA enrolled on this account: the password was right, but a
      // second-factor code is still needed — show the code prompt.
      if (result && result.mfaRequired) {
        setMfaResolver(result.resolver);
        setMfaCode('');
        setMfaError('');
        setMfaStep('verify');
      }
    } catch (err) {
      setAuthError(friendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }

  // --- Google sign-in + password reset (Phase 10) ---

  async function handleGoogleSignIn() {
    setAuthError('');
    setAuthBusy(true);
    try {
      const result = await signInWithGoogle();
      // MFA enrolled on this account: same second-factor prompt as
      // the email sign-in.
      if (result && result.mfaRequired) {
        setMfaResolver(result.resolver);
        setMfaCode('');
        setMfaError('');
        setMfaStep('verify');
        return;
      }
      // Google sign-in succeeded: adopt the Google display name when
      // no local name is set yet (never overwrite an existing name).
      // This lives here, not in sync.js, so sync.js never imports
      // progress.js (the two modules would form a cycle).
      if (result && result.displayName && !getName()) {
        setProgress(setName(result.displayName));
      }
    } catch (err) {
      setAuthError(friendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSendReset() {
    if (!email.trim() || !email.includes('@')) {
      setAuthError('Enter a valid email address.');
      return;
    }
    setAuthError('');
    setResetMessage('');
    setResetBusy(true);
    try {
      await sendPasswordReset(email.trim());
      // The same confirmation for every address — Firebase does not
      // reveal whether the email has an account.
      setResetMessage('Reset link sent — check your inbox.');
    } catch (err) {
      setAuthError(friendlyAuthError(err));
    } finally {
      setResetBusy(false);
    }
  }

  // --- MFA (Phase 9, TOTP) ---

  function codeIsValid() {
    return /^\d{6}$/.test(mfaCode);
  }

  function handleMfaCodeChange(value) {
    setMfaCode(value.replace(/\D/g, '').slice(0, 6));
  }

  async function handleStartTotpSetup() {
    setMfaError('');
    setMfaMessage('');
    setMfaBusy(true);
    try {
      const { secretKey, qrCodeUrl, secret } = await startTotpEnrollment();
      // Keep the TotpSecret object for the verify step — it must be
      // passed back unchanged (do not re-generate it).
      mfaSecretRef.current = secret;
      // The QR code is rendered locally by the `qrcode` package; the
      // secret never leaves the browser. Phase 10: the package loads
      // lazily here, only when the user starts MFA enrollment, so it
      // is not part of the initial JS chunk.
      const QRCode = (await import('qrcode')).default;
      const qrDataUrl = await QRCode.toDataURL(qrCodeUrl, {
        width: 180,
        margin: 1,
      });
      setMfaSetup({ secretKey, qrDataUrl });
      setMfaCode('');
    } catch (err) {
      setMfaError(friendlyAuthError(err));
    } finally {
      setMfaBusy(false);
    }
  }

  async function handleCompleteTotpSetup() {
    if (!codeIsValid()) {
      setMfaError('Enter the 6-digit code from your authenticator app.');
      return;
    }
    setMfaError('');
    setMfaBusy(true);
    try {
      await completeTotpEnrollment(mfaSecretRef.current, mfaCode);
      mfaSecretRef.current = null;
      setMfaSetup(null);
      setMfaCode('');
      setMfaFactors(await listTotpFactors());
      setMfaMessage('Authenticator app is on.');
    } catch (err) {
      setMfaError(friendlyAuthError(err));
    } finally {
      setMfaBusy(false);
    }
  }

  async function handleRemoveTotp() {
    if (
      !window.confirm(
        'Remove the authenticator app from this account? You will no longer be asked for a code at sign-in.',
      )
    ) {
      return;
    }
    setMfaError('');
    setMfaMessage('');
    try {
      const removed = await unenrollTotp();
      if (typeof removed === 'string') {
        setMfaMessage(removed);
      } else {
        setMfaMessage('Authenticator app removed.');
      }
      setMfaFactors(await listTotpFactors());
    } catch (err) {
      setMfaError(friendlyAuthError(err));
    }
  }

  async function handleMfaVerify() {
    if (!codeIsValid()) {
      setMfaError('Enter the 6-digit code from your authenticator app.');
      return;
    }
    setMfaError('');
    setAuthBusy(true);
    try {
      await resolveMfaSignIn(mfaResolver, mfaCode);
      setMfaCode('');
      setMfaResolver(null);
      setMfaStep('signin');
      setPassword('');
    } catch (err) {
      // Wrong code: keep the prompt open with the error shown.
      setMfaError(friendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }

  function handleMfaBack() {
    setMfaResolver(null);
    setMfaStep('signin');
    setMfaCode('');
    setMfaError('');
  }

  async function handleSignOut() {
    setAuthError('');
    try {
      await signOutUser();
    } catch (err) {
      setAuthError(friendlyAuthError(err));
    }
  }

  // Sync status line for the signed-in state. While signed in,
  // 'local' means nothing is pending (the last save already synced),
  // so it reads as Synced.
  function syncStatusText() {
    if (syncStatus === 'saving') return 'Saving…';
    if (syncStatus === 'error') return `Sync failed — ${syncError || 'please try again.'}`;
    return 'Synced';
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
  // Challenge mode (Phase 11): a stored value from before Phase 11
  // has no challenge section, so default to zeros.
  // Speed Drill (Phase 15): best score per quiz bank, also default
  // to an empty map.
  const challenge = progress.challenge || {
    bestSprint: 0,
    bestStreak: 0,
    mocksDone: 0,
    bestDrill: {},
  };
  // Best Speed Drill across banks (Phase 15): the highest per-bank
  // best, with the module label for the stats card. Null when no
  // drill has been recorded yet.
  const bestDrillEntry = Object.entries(challenge.bestDrill || {}).reduce(
    (best, [bankKey, value]) =>
      !best || value > best.score ? { bankKey, score: value } : best,
    null,
  );
  const bestDrillLabel = bestDrillEntry
    ? PROGRESS_MODULES.find(
        (m) => m.quizKey === bestDrillEntry.bankKey,
      )?.label || bestDrillEntry.bankKey
    : null;
  // Daily streak (Phase 12): a stored value from before Phase 12
  // has no streak section, so default to zeros.
  const streak = progress.streak || { current: 0, best: 0, lastDate: null };
  // Shared view (Phase 12): when App.jsx passes sharedProgress
  // (from a ?shared= link), this view renders the stats from the
  // URL and hides everything interactive — the account section,
  // the name editor, the share button and the reset. A bad link
  // decodes to null in App.jsx, so this component never sees it.
  // Declared here, BEFORE certificateReady below: the certificate
  // check reads `shared`, and reading it before its const
  // declaration threw a ReferenceError (temporal dead zone) that
  // crashed the whole My Progress tab (Phase 15 fix).
  const shared = sharedProgress || null;
  // Completion certificate (Phase 13): the card appears only when
  // all 17 Learning Path steps are done. Never in the shared view
  // (a shared link carries stats, not the full progress object).
  const certificateReady =
    !shared &&
    LEARNING_PATH_MODULES.every((m) => isStepDone(progress, m.key));
  const sharedQuiz = shared?.q || {};
  const sharedLectures = shared?.l || {};
  const sharedStreak = shared?.s || { c: 0, b: 0, d: null };
  const sharedChallenge = shared?.ch || { s: 0, st: 0, m: 0 };
  const shownModulesWithScore = shared
    ? Object.keys(sharedQuiz).length
    : modulesWithScore;
  const shownLecturesDone = shared
    ? Object.keys(sharedLectures).length
    : lecturesDone;
  const shownChallenge = shared
    ? {
        bestSprint: sharedChallenge.s || 0,
        bestStreak: sharedChallenge.st || 0,
        mocksDone: sharedChallenge.m || 0,
      }
    : challenge;
  const shownStreak = shared
    ? {
        current: sharedStreak.c || 0,
        best: sharedStreak.b || 0,
        lastDate: sharedStreak.d || null,
      }
    : streak;

  // Daily goal + weekly summary (Phase 16): read `activity` only.
  const today = todayString();
  const todayActivity = progress.activity?.[today] || {
    quiz: 0,
    lectures: 0,
  };
  const todayQuiz = todayActivity.quiz || 0;
  const goalTarget = progress.goals?.dailyQuiz ?? 5;
  const goalFraction =
    goalTarget > 0 ? Math.min(1, todayQuiz / goalTarget) : 0;
  const goalRingC = 2 * Math.PI * 26;
  // This week: last 7 days (today + previous 6); previous week:
  // the 7 days before that. Best day = highest total in the week.
  let weekQuiz = 0;
  let weekLectures = 0;
  let bestDay = null;
  let bestDayCount = -1;
  for (let d = 6; d >= 0; d -= 1) {
    const date = addDays(today, -d);
    const entry = progress.activity?.[date];
    const q = entry?.quiz || 0;
    const l = entry?.lectures || 0;
    weekQuiz += q;
    weekLectures += l;
    if (q + l > bestDayCount) {
      bestDayCount = q + l;
      bestDay = date;
    }
  }
  let prevWeekTotal = 0;
  for (let d = 13; d >= 7; d -= 1) {
    const entry = progress.activity?.[addDays(today, -d)];
    prevWeekTotal += (entry?.quiz || 0) + (entry?.lectures || 0);
  }
  const weekTotal = weekQuiz + weekLectures;
  const weekDelta = weekTotal - prevWeekTotal;
  const weekCompare =
    weekDelta > 0
      ? `+${weekDelta} vs last week`
      : weekDelta < 0
        ? `${weekDelta} vs last week`
        : 'same as last week';

  return (
    <section className="visualizer progress-view">
      <h2>My Progress</h2>

      {/* Account (Phase 8, Firebase) — hidden in the shared view */}
      {!shared && (
      <div className="quiz-card account-card">
        {!firebaseReady ? (
          <p className="note account-note">
            Cloud sync isn&apos;t set up yet — progress is saved in this
            browser.
          </p>
        ) : !user ? (
          mfaStep === 'verify' ? (
            <>
              <p className="mfa-status">
                Enter the 6-digit code from your authenticator app.
              </p>
              <div className="input-row account-row">
                <label>
                  Code:
                  <input
                    type="text"
                    className="mfa-code-input"
                    value={mfaCode}
                    onChange={(e) => handleMfaCodeChange(e.target.value)}
                    placeholder="123456"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                  />
                </label>
                <button
                  type="button"
                  className="primary"
                  onClick={handleMfaVerify}
                  disabled={authBusy}
                >
                  Verify
                </button>
                <button type="button" onClick={handleMfaBack}>
                  Back
                </button>
              </div>
              {mfaError && <p className="error">{mfaError}</p>}
            </>
          ) : (
            <>
              {/* Google sign-in (Phase 10) */}
              <button
                type="button"
                className="google-button"
                onClick={handleGoogleSignIn}
                disabled={authBusy}
              >
                Sign in with Google
              </button>
              <p className="account-status">or sign in with email:</p>
              <div className="input-row account-row">
                <label>
                  Email:
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </label>
                <label>
                  Password:
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    autoComplete="current-password"
                  />
                </label>
                <button
                  type="button"
                  className="primary"
                  onClick={handleSignUp}
                  disabled={authBusy}
                >
                  Sign up
                </button>
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={authBusy}
                >
                  Sign in
                </button>
              </div>
              {authError && <p className="error">{authError}</p>}
              {/* Password reset (Phase 10) */}
              {!showReset ? (
                <p className="account-status">
                  <button
                    type="button"
                    className="link-button"
                    onClick={() => {
                      setShowReset(true);
                      setResetMessage('');
                      setAuthError('');
                    }}
                  >
                    Forgot password?
                  </button>
                </p>
              ) : (
                <>
                  <div className="input-row account-row">
                    <label>
                      Email:
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                      />
                    </label>
                    <button
                      type="button"
                      className="primary"
                      onClick={handleSendReset}
                      disabled={resetBusy}
                    >
                      Send reset link
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowReset(false);
                        setResetMessage('');
                      }}
                    >
                      Back
                    </button>
                  </div>
                  {resetMessage && (
                    <p className="account-status synced">{resetMessage}</p>
                  )}
                </>
              )}
              <p className="account-status">
                Saved locally — sign in to sync
              </p>
            </>
          )
        ) : (
          <>
            <div className="account-signed-in">
              <p className="progress-name">
                Signed in as <strong>{user.email}</strong>
              </p>
              <button type="button" onClick={handleSignOut}>
                Sign out
              </button>
            </div>
            <p
              className={`account-status${syncStatus === 'synced' || syncStatus === 'local' ? ' synced' : ''}${syncStatus === 'error' ? ' error-text' : ''}`}
            >
              {syncStatusText()}
            </p>
            {syncStatus === 'error' && syncError && (
              <p className="error">{syncError}</p>
            )}

            {/* MFA (Phase 9, TOTP authenticator app) */}
            <div className="mfa-card">
              {mfaFactors.length > 0 ? (
                <>
                  <p className="mfa-status on">
                    Authenticator app is on.
                    {mfaFactors[0].displayName
                      ? ` (${mfaFactors[0].displayName})`
                      : ''}
                  </p>
                  <button type="button" onClick={handleRemoveTotp}>
                    Remove
                  </button>
                </>
              ) : mfaSetup ? (
                <>
                  <p className="mfa-status">
                    Scan this code with your authenticator app, then enter
                    the 6-digit code it shows.
                  </p>
                  <img
                    className="mfa-qr"
                    src={mfaSetup.qrDataUrl}
                    alt="QR code for your authenticator app"
                  />
                  <p className="mfa-status">
                    Or type this into your authenticator app:
                  </p>
                  <p className="mfa-secret">{mfaSetup.secretKey}</p>
                  <div className="input-row account-row">
                    <label>
                      Code:
                      <input
                        type="text"
                        className="mfa-code-input"
                        value={mfaCode}
                        onChange={(e) =>
                          handleMfaCodeChange(e.target.value)
                        }
                        placeholder="123456"
                        inputMode="numeric"
                        maxLength={6}
                        autoComplete="one-time-code"
                      />
                    </label>
                    <button
                      type="button"
                      className="primary"
                      onClick={handleCompleteTotpSetup}
                      disabled={mfaBusy}
                    >
                      Verify and enable
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        mfaSecretRef.current = null;
                        setMfaSetup(null);
                        setMfaCode('');
                        setMfaError('');
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="mfa-status">
                    Add a second step to sign-in with an authenticator app.
                  </p>
                  <button
                    type="button"
                    onClick={handleStartTotpSetup}
                    disabled={mfaBusy}
                  >
                    Set up authenticator app
                  </button>
                </>
              )}
              {mfaError && <p className="error">{mfaError}</p>}
              {mfaMessage && !mfaError && (
                <p className="mfa-status">{mfaMessage}</p>
              )}
            </div>
          </>
        )}
      </div>
      )}

      {shared ? (
        <p className="note shared-note">
          Shared progress — read-only and anonymous. These are
          learning stats only; no name, email or account data
          travels with the link.
        </p>
      ) : (
        <p className="note">
          {user
            ? 'Signed in — your progress syncs to your account across devices.'
            : 'Progress is saved in this browser on this device — it does not sync to other devices or browsers.'}
        </p>
      )}

      {/* Display name (inline edit) — hidden in the shared view */}
      {!shared && (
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
      )}

      {/* Overall stats */}
      <div className="progress-stats" role="group" aria-label="Overall stats">
        <div className="progress-stat">
          <span className="progress-stat-value">{shownModulesWithScore}</span>
          <span className="progress-stat-label">
            module{shownModulesWithScore === 1 ? '' : 's'} with a quiz best score
          </span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">{shownLecturesDone}</span>
          <span className="progress-stat-label">
            lecture{shownLecturesDone === 1 ? '' : 's'} completed
          </span>
        </div>
        {!shared && (
          <div className="progress-stat">
            <span className="progress-stat-value">{totalRounds}</span>
            <span className="progress-stat-label">
              quiz round{totalRounds === 1 ? '' : 's'} played
            </span>
          </div>
        )}
      </div>

      {/* Challenge stats (Phase 11) */}
      <div className="progress-stats" role="group" aria-label="Challenge stats">
        <div className="progress-stat">
          <span className="progress-stat-value">
            {shownChallenge.bestSprint} / 10
          </span>
          <span className="progress-stat-label">best sprint score</span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">{shownChallenge.bestStreak}</span>
          <span className="progress-stat-label">best streak</span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">{shownChallenge.mocksDone}</span>
          <span className="progress-stat-label">
            mock interview{shownChallenge.mocksDone === 1 ? '' : 's'} completed
          </span>
        </div>
        {/* Best Speed Drill (Phase 15) — only when a drill has been
            recorded. The shared payload carries no drill stats, so
            this never renders in the shared view. */}
        {!shared && bestDrillEntry && (
          <div className="progress-stat">
            <span className="progress-stat-value">
              {bestDrillEntry.score}
            </span>
            <span className="progress-stat-label">
              best Speed Drill ({bestDrillLabel})
            </span>
          </div>
        )}
        {/* Best exam (Phase 16) — only when an exam has been
            attempted. The shared payload carries no exam stats, so
            this never renders in the shared view. The total is
            derived from QUIZ_DATA (Phase 17): a best recorded
            under the old 20-question exam keeps its score. */}
        {!shared && progress.exam && progress.exam.attempts > 0 && (
          <div className="progress-stat">
            <span className="progress-stat-value">
              {progress.exam.best} / {EXAM_TOTAL}
            </span>
            <span className="progress-stat-label">best exam</span>
          </div>
        )}
      </div>

      {/* Guided lessons (Phase 35) — completion per lesson.
          Hidden in the shared view (the shared payload carries
          no lesson data, and showing the viewer's own lesson
          progress under someone else's stats would mislead). */}
      {!shared && (
        <div className="quiz-card">
          <h3>Guided Lessons</h3>
          <p className="note">
            {LESSONS.filter((l) => progress.lessons?.[l.id]?.completed).length}{' '}
            of {LESSONS.length} completed
          </p>
          <ul className="lessons-progress-list">
            {LESSONS.map((l) => {
              const entry = progress.lessons?.[l.id];
              const status = !entry
                ? 'Not started'
                : entry.completed
                  ? '✓ Completed'
                  : `In progress · step ${Math.min(entry.seen, l.steps.length)}/${l.steps.length}`;
              return (
                <li className="lessons-progress-row" key={l.id}>
                  <div className="lessons-progress-main">
                    <span className="lessons-progress-title">{l.title}</span>
                    <span className="lessons-progress-meta">
                      {l.concept} · {status}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      openLesson(
                        l.id,
                        entry && !entry.completed
                          ? Math.max(0, entry.seen - 1)
                          : 0,
                      );
                      if (onGoToModule) onGoToModule('lessons');
                    }}
                  >
                    {entry && !entry.completed ? 'Continue' : entry ? 'Review' : 'Start'}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Exam history (Phase 18) — one bar per attempt, oldest
          first. The shared payload carries no exam stats, so this
          never renders in the shared view. History starts empty
          for exams taken before Phase 18 (old records kept no
          per-attempt list). */}
      {!shared && (
        <div className="quiz-card">
          <h3>Exam history</h3>
          {progress.exam &&
          Array.isArray(progress.exam.history) &&
          progress.exam.history.length > 0 ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '6px',
                height: '120px',
              }}
              role="img"
              aria-label={`Exam history: ${progress.exam.history
                .map((a) => `${a.date} ${a.score} of ${a.total}`)
                .join(', ')}`}
            >
              {progress.exam.history.map((attempt, i) => (
                <div
                  key={`${attempt.date}-${attempt.score}-${i}`}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      maxWidth: '32px',
                      height: `${Math.max(
                        4,
                        Math.round(
                          (attempt.score / attempt.total) * 100,
                        ),
                      )}%`,
                      background: 'var(--accent)',
                      borderRadius: '3px 3px 0 0',
                    }}
                    title={`${formatEarnedDate(attempt.date)}: ${
                      attempt.score
                    }/${attempt.total}`}
                  />
                  <span style={{ fontSize: '11px', marginTop: '4px' }}>
                    {attempt.score}/{attempt.total}
                  </span>
                  <span
                    style={{
                      fontSize: '10px',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {formatEarnedDate(attempt.date)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="note">
              No exam attempts yet — history starts with your next
              exam.
            </p>
          )}
        </div>
      )}

      {/* Daily streak (Phase 12) */}
      <div className="progress-stats" role="group" aria-label="Daily streak">
        <div className="progress-stat">
          <span className="progress-stat-value">
            {shownStreak.current} day{shownStreak.current === 1 ? '' : 's'}
          </span>
          <span className="progress-stat-label">current streak</span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">
            {shownStreak.best} day{shownStreak.best === 1 ? '' : 's'}
          </span>
          <span className="progress-stat-label">best streak</span>
        </div>
        <div className="progress-stat">
          <span className="progress-stat-value">
            {shownStreak.lastDate || '—'}
          </span>
          <span className="progress-stat-label">last practiced</span>
        </div>
      </div>

      {/* Today's goal (Phase 16) — a ring showing today's quiz
          count vs the daily goal, with an inline input to change
          the goal (1..20). Never in the shared view. */}
      {!shared && (
        <div className="quiz-card goal-card">
          <h3>Today&apos;s goal</h3>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '16px' }}
          >
            <svg
              width="64"
              height="64"
              viewBox="0 0 64 64"
              role="img"
              aria-label={`${todayQuiz} of ${goalTarget} quiz questions today`}
            >
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                strokeWidth="6"
                style={{ stroke: 'var(--surface-2)' }}
              />
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={goalRingC.toFixed(1)}
                strokeDashoffset={(goalRingC * (1 - goalFraction)).toFixed(1)}
                transform="rotate(-90 32 32)"
                style={{ stroke: 'var(--accent)' }}
              />
              <text
                x="32"
                y="37"
                textAnchor="middle"
                style={{ fill: 'var(--text)', fontSize: 13, fontWeight: 700 }}
              >
                {todayQuiz}/{goalTarget}
              </text>
            </svg>
            <div>
              <p>
                {todayQuiz} / {goalTarget} quiz questions today
                {todayQuiz >= goalTarget && goalTarget > 0
                  ? ' — goal reached, nice work!'
                  : '.'}
              </p>
              <div className="input-row">
                <label>
                  Daily goal:
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={goalDraft}
                    onChange={(e) => setGoalDraft(e.target.value)}
                    placeholder={String(goalTarget)}
                    aria-label="Daily quiz goal"
                  />
                </label>
                <button type="button" className="primary" onClick={saveGoal}>
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* This week (Phase 16) — totals for the last 7 days and a
          comparison with the previous 7. Reads `activity` only.
          Never in the shared view. */}
      {!shared && (
        <div className="quiz-card">
          <h3>This week</h3>
          <div className="progress-stats" role="group" aria-label="This week">
            <div className="progress-stat">
              <span className="progress-stat-value">{weekQuiz}</span>
              <span className="progress-stat-label">
                quiz questions this week
              </span>
            </div>
            <div className="progress-stat">
              <span className="progress-stat-value">{weekLectures}</span>
              <span className="progress-stat-label">lectures this week</span>
            </div>
            <div className="progress-stat">
              <span className="progress-stat-value">
                {bestDayCount > 0 ? formatEarnedDate(bestDay) : '—'}
              </span>
              <span className="progress-stat-label">
                best day
                {bestDayCount > 0 ? ` (${bestDayCount} activities)` : ''}
              </span>
            </div>
            <div className="progress-stat">
              <span className="progress-stat-value">{weekCompare}</span>
              <span className="progress-stat-label">vs last week</span>
            </div>
          </div>
        </div>
      )}

      {/* Streak calendar (Phase 16) — 12-week activity grid.
          Never in the shared view (the shared payload carries no
          daily activity). */}
      {!shared && <StreakCalendar activity={progress.activity || {}} />}

      {/* Achievements (Phase 15) — earned badges highlighted with
          their date and a NEW tag when earned today; locked ones
          greyed with how to earn them. Never in the shared view. */}
      {!shared && (
        <div className="quiz-card achievements-card">
          <h3>Achievements</h3>
          <ul className="achievements-list">
            {BADGES.map((badge) => {
              const earnedDate = progress.badges?.earned?.[badge.id];
              const isNew = earnedDate === todayString();
              return (
                <li
                  key={badge.id}
                  className={
                    earnedDate
                      ? 'achievement achievement--earned'
                      : 'achievement achievement--locked'
                  }
                >
                  <span className="achievement-title">{badge.title}</span>
                  <span className="achievement-desc">
                    {badge.description}
                  </span>
                  {earnedDate ? (
                    <span className="achievement-earned">
                      Earned {formatEarnedDate(earnedDate)}
                      {isNew ? ' · NEW' : ''}
                    </span>
                  ) : (
                    <span className="achievement-locked">Locked</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Completion certificate (Phase 13) — only when all 17
          Learning Path steps are done */}
      {certificateReady && (
        <div className="quiz-card certificate-card">
          <h3>Your certificate</h3>
          <p>
            You completed all 17 steps of the Learning Path.
          </p>
          <button
            type="button"
            className="primary"
            onClick={() =>
              downloadCertificate(progress.name || 'DSA Learner')
            }
          >
            Download certificate
          </button>
          <p className="certificate-note">
            A 1200 × 850 PNG with your display name.
          </p>
        </div>
      )}

      {/* Share my progress (Phase 12) — hidden in the shared view */}
      {!shared && (
        <div className="progress-share">
          <ShareButton
            label="Share my progress"
            getParams={() => ({
              module: 'progress',
              shared: encodeSharedProgress(buildSharedStats(progress)),
            })}
          />
          <span className="progress-share-hint">
            Copies a link with your learning stats only — no name,
            email or account data.
          </span>
        </div>
      )}

      {/* One row per module */}
      <div className="progress-rows">
        {PROGRESS_MODULES.map((mod) => {
          // In the shared view the stats come from the URL payload:
          // quiz bests are numbers, lectures are completion
          // booleans. Attempts and slide counts are not shared.
          const quizBest = shared
            ? (sharedQuiz[mod.key] ?? null)
            : (progress.quiz[mod.key]?.best ?? null);
          const quizAttempts = shared
            ? null
            : (progress.quiz[mod.key]?.attempts ?? 0);
          const lectureSeen = shared
            ? null
            : progress.lectures[mod.key];
          const lectureCompleted = shared
            ? sharedLectures[mod.key] === true
            : !!lectureSeen?.completed;
          // Mastery level (Phase 29, Study v5): a pure function
          // over the live progress + SRS state, so the badge
          // updates the moment a quiz round, a review graduation
          // or a lecture read lands. Not shown in the shared view
          // — the shared payload carries no missed/SRS data, so
          // the level cannot be computed there.
          const masteryLevel = shared
            ? null
            : masteryLevelForModule(
                progress,
                mod,
                mod.quizKey ? QUIZ_DATA[mod.quizKey]?.length : null,
              );
          return (
            <div className="progress-row" key={mod.key}>
              <span className="progress-row-label">{mod.label}</span>
              <span className="progress-row-quiz">
                {quizBest !== null
                  ? `Quiz best: ${quizBest} / ${QUIZ_TOTAL}${quizAttempts !== null ? ` (${quizAttempts} round${quizAttempts === 1 ? '' : 's'})` : ''}`
                  : 'Quiz best: —'}
              </span>
              <span className="progress-row-lecture">
                {shared
                  ? lectureCompleted
                    ? 'Lecture: ✓ Complete'
                    : 'Lecture: —'
                  : lectureSeen
                    ? `Lecture: ${lectureSeen.seen}/${lectureSeen.total} slides${lectureSeen.completed ? ' ✓ Complete' : ''}`
                    : mod.lectureKey
                      ? 'Lecture: —'
                      : 'Lecture: —'}
              </span>
              {masteryLevel && (
                <span className="progress-row-mastery">
                  Mastery: {masteryLevel}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Reset (two-click confirm) — hidden in the shared view */}
      {!shared && (
        <div className="progress-reset">
          <button type="button" onClick={handleResetClick}>
            {resetArmed ? 'Click again to confirm reset' : 'Reset progress'}
          </button>
          {resetArmed && (
            <span className="progress-reset-hint">
              This clears your name, quiz scores, lecture progress,
              challenge results, achievements, your streak, daily
              activity, goals and exam results.
            </span>
          )}
        </div>
      )}

      {/* Progress export / import (Phase 19) — hidden in the
          shared view. Notes are not included in the file: they live
          in your account (Firestore) when signed in, not in local
          progress. Importing replaces the current progress. */}
      {!shared && (
        <div className="progress-reset">
          <button type="button" onClick={handleExportClick}>
            Export progress
          </button>
          <button
            type="button"
            onClick={() => {
              setImportMessage('');
              importFileRef.current?.click();
            }}
          >
            Import progress
          </button>
          <input
            ref={importFileRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={(e) => {
              handleImportFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <span className="progress-reset-hint">
            Downloads or restores a progress file (quiz scores,
            lectures, streak, exam history and saved inputs).
            Notes are not included — they sync with your account.
            Importing replaces your current progress.
          </span>
          {importMessage && (
            <span className="progress-reset-hint">{importMessage}</span>
          )}
        </div>
      )}
    </section>
  );
}
