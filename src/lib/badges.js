// Achievement badges (Phase 15) — five definitions, each with a
// pure check(progress) rule. evaluateBadges returns the ids newly
// earned (not already in progress.badges.earned); progress.js
// stamps those with today's date after any mutation.
// `check` reads only the stored progress shape — quiz bests,
// streak, Learning Path steps, quiz attempts, challenge counts —
// so the rules can be tested headlessly against fixtures.

import { LEARNING_PATH_MODULES, isStepDone } from './learningPath.js';

export const BADGES = [
  {
    id: 'first-perfect',
    title: 'First Perfect',
    description: 'Score 5/5 on any quiz bank.',
    check: (progress) =>
      Object.values(progress?.quiz || {}).some(
        (entry) => (entry?.best ?? 0) >= 5,
      ),
  },
  {
    id: 'streak-7',
    title: 'Week of Practice',
    description: 'Reach a 7-day practice streak.',
    check: (progress) => (progress?.streak?.current ?? 0) >= 7,
  },
  {
    id: 'path-complete',
    title: 'Pathfinder',
    description: 'Complete all 17 steps of the Learning Path.',
    check: (progress) =>
      LEARNING_PATH_MODULES.every((m) => isStepDone(progress, m.key)),
  },
  {
    id: 'century',
    title: 'Century',
    description: 'Answer 100 quiz questions (20 rounds of 5).',
    check: (progress) =>
      Object.values(progress?.quiz || {}).reduce(
        (sum, entry) => sum + (entry?.attempts ?? 0),
        0,
      ) *
        5 >=
      100,
  },
  {
    id: 'mock-finisher',
    title: 'Mock Ready',
    description: 'Complete a mock interview.',
    check: (progress) => (progress?.challenge?.mocksDone ?? 0) >= 1,
  },
];

// Ids of badges whose check passes but which are not yet recorded
// as earned. Returns [] when nothing new was earned.
export function evaluateBadges(progress) {
  const earned =
    progress?.badges?.earned && typeof progress.badges.earned === 'object'
      ? progress.badges.earned
      : {};
  return BADGES.filter((badge) => !earned[badge.id] && badge.check(progress)).map(
    (badge) => badge.id,
  );
}
