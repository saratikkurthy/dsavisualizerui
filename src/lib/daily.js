// Daily Challenge (Phase 13) — one seeded question per day.
//
// getDailyQuestion(dateStr) picks deterministically from the static
// question bank: seed = djb2 hash of the 'YYYY-MM-DD' string,
// bank = seed % number of banks, question = (seed // number of
// banks) % bank length. The same date always gives the same
// question; different dates (almost always) give different ones.
// The pick may change when banks are added or reordered —
// acceptable, it is "today's question" under the current content.
//
// Phase 22: QUIZ_DATA is loaded LAZILY (dynamic import) so this
// module never pulls the quiz bank into the initial chunk —
// ChallengeVisualizer is lazy-loaded, but the daily picker must
// not reintroduce a static quizData edge either. getDailyQuestion
// is therefore async; its only caller (ChallengeVisualizer's
// buildDailyQuestion / startRound) awaits it.

// djb2, unsigned 32-bit.
function djb2(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i += 1) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export async function getDailyQuestion(dateStr) {
  const { QUIZ_DATA } = await import('../data/quizData.js');
  const banks = Object.keys(QUIZ_DATA);
  if (banks.length === 0) return null;
  const seed = djb2(typeof dateStr === 'string' ? dateStr : '');
  const bankKey = banks[seed % banks.length];
  const bank = QUIZ_DATA[bankKey] || [];
  if (bank.length === 0) return null;
  const index = Math.floor(seed / banks.length) % bank.length;
  return { bankKey, index, question: bank[index] };
}
