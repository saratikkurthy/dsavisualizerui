// Trace-generated quiz — pure question-generation logic (no React,
// no DOM). The component (TraceQuizVisualizer.jsx) passes in a
// fetchTrace function; this module is deliberately plain JS so the
// generation + distractor logic can be run headlessly in Node.
//
// fetchTrace signature: async (algoKey, values, target) => steps[]
// where steps are Step JSON objects {data, highlight, swapped,
// sorted, message, line, ...} and target is only set for search.

// Algorithms the trace quiz can draw from (sorting + search only —
// their traces are array-based; heap/hash/graph/AVL traces are
// tree/table based and out of scope for v1).
export const TRACE_ALGORITHMS = [
  { key: 'bubble', label: 'Bubble sort', endpoint: '/api/sort/bubble', kind: 'sort' },
  { key: 'selection', label: 'Selection sort', endpoint: '/api/sort/selection', kind: 'sort' },
  { key: 'insertion', label: 'Insertion sort', endpoint: '/api/sort/insertion', kind: 'sort' },
  { key: 'merge', label: 'Merge sort', endpoint: '/api/sort/merge', kind: 'sort' },
  { key: 'quick', label: 'Quick sort', endpoint: '/api/sort/quick', kind: 'sort' },
  { key: 'counting', label: 'Counting sort', endpoint: '/api/sort/counting', kind: 'sort' },
  { key: 'radix', label: 'Radix sort', endpoint: '/api/sort/radix', kind: 'sort' },
  { key: 'heapsort', label: 'Heap sort', endpoint: '/api/sort/heapsort', kind: 'sort' },
  { key: 'shell', label: 'Shell sort', endpoint: '/api/sort/shell', kind: 'sort' },
  { key: 'linear', label: 'Linear search', endpoint: '/api/search/linear', kind: 'search' },
  { key: 'binary', label: 'Binary search', endpoint: '/api/search/binary', kind: 'search' },
];

export const QUESTIONS_PER_ROUND = 5;
const MAX_ATTEMPTS_PER_ALGO = 3;
const MAX_ALGOS_PER_QUESTION = 4;

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Render an array for display. Counting/radix placement steps leave
// not-yet-filled slots as null — show those as a middle dot so the
// option still reads as an array.
export function formatArray(arr) {
  return `[${arr.map((v) => (v === null || v === undefined ? '·' : v)).join(', ')}]`;
}

function sameArray(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

// Small random input: 4-6 elements, values 1-20 (counting 1-9 so
// the count array stays small; radix 1-99 so it stays to 2 passes).
// Binary search needs sorted input (the backend assumes it).
export function randomInput(algoKey) {
  const n = randInt(4, 6);
  const max = algoKey === 'counting' ? 9 : algoKey === 'radix' ? 99 : 20;
  const values = Array.from({ length: n }, () => randInt(1, max));
  if (algoKey === 'binary') values.sort((a, b) => a - b);
  return values;
}

// Search target: in the array half the time, absent the other half.
export function randomTarget(values) {
  if (Math.random() < 0.5) {
    return values[randInt(0, values.length - 1)];
  }
  let t = randInt(1, 20);
  while (values.includes(t)) t = randInt(1, 20);
  return t;
}

// --- Distractor builders (pure, given a trace) ---

// Type A distractors: data arrays from other steps in the same
// trace; if fewer than 3 distinct ones exist, mutate the correct
// array (swap two elements) and dedupe. Returns up to 3 arrays.
export function typeADistractors(steps, stepIndex, correct) {
  const seen = new Set([JSON.stringify(correct)]);
  const out = [];
  const others = shuffled(
    steps
      .map((s, i) => ({ s, i }))
      .filter(({ i }) => i !== stepIndex)
      .map(({ s }) => s.data)
      .filter((d) => Array.isArray(d)),
  );
  for (const d of others) {
    const key = JSON.stringify(d);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(d);
      if (out.length >= 3) return out;
    }
  }
  // Fallback: mutate the correct array by swapping two elements
  // whose values differ (so the result is a genuinely different
  // array even when the trace is short or repetitive).
  for (let attempt = 0; attempt < 50 && out.length < 3; attempt += 1) {
    const copy = [...correct];
    const i = randInt(0, copy.length - 1);
    const j = randInt(0, copy.length - 1);
    if (i === j || copy[i] === copy[j]) continue;
    [copy[i], copy[j]] = [copy[j], copy[i]];
    const key = JSON.stringify(copy);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(copy);
    }
  }
  // Last resort: reverse the array.
  if (out.length < 3) {
    const reversed = [...correct].reverse();
    const key = JSON.stringify(reversed);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(reversed);
    }
  }
  return out;
}

// Type B distractors: pairs of values from other steps' highlight
// fields; fall back to random pairs drawn from the input values.
export function typeBDistractors(steps, stepIndex, correctPairStr, values) {
  const seen = new Set([correctPairStr]);
  const out = [];
  const others = shuffled(
    steps
      .map((s, i) => ({ s, i }))
      .filter(({ i }) => i !== stepIndex)
      .filter(
        ({ s }) =>
          Array.isArray(s.highlight) &&
          s.highlight.length === 2 &&
          Array.isArray(s.data),
      ),
  );
  for (const { s } of others) {
    const [h0, h1] = s.highlight;
    const v0 = s.data[h0];
    const v1 = s.data[h1];
    if (v0 === null || v0 === undefined || v1 === null || v1 === undefined) {
      continue;
    }
    const str = `${v0} and ${v1}`;
    if (!seen.has(str)) {
      seen.add(str);
      out.push(str);
      if (out.length >= 3) return out;
    }
  }
  // Fallback: random pairs of distinct values from the input.
  const distinctValues = [...new Set(values)];
  for (let attempt = 0; attempt < 50 && out.length < 3; attempt += 1) {
    if (distinctValues.length < 2) break;
    const a = distinctValues[randInt(0, distinctValues.length - 1)];
    let b = distinctValues[randInt(0, distinctValues.length - 1)];
    if (a === b) continue;
    const str = `${a} and ${b}`;
    if (!seen.has(str)) {
      seen.add(str);
      out.push(str);
    }
  }
  return out;
}

// Build one question from a trace. Returns null when this trace
// cannot yield a valid question (too few usable steps, or not
// enough distinct distractors). Step numbers shown to the user
// are 1-based.
export function buildQuestionFromTrace(steps, algo, values) {
  if (!Array.isArray(steps) || steps.length < 3) return null;
  // Candidate steps exclude step 0 and the final step. Prefer
  // steps where the array actually changed vs the previous step —
  // counting/radix count/bucket phases leave `data` unchanged and
  // would otherwise produce many identical answers.
  const candidates = [];
  for (let i = 1; i <= steps.length - 2; i += 1) {
    candidates.push(i);
  }
  const changed = candidates.filter(
    (i) => !sameArray(steps[i].data, steps[i - 1].data),
  );
  const pool = changed.length > 0 ? changed : candidates;
  if (pool.length < 4) return null;

  for (const stepIndex of shuffled(pool)) {
    const step = steps[stepIndex];
    const stepNum = stepIndex + 1; // 1-based for display
    const canB =
      Array.isArray(step.highlight) && step.highlight.length === 2;
    const type = canB && Math.random() < 0.5 ? 'B' : 'A';

    if (type === 'B') {
      const [h0, h1] = step.highlight;
      const v0 = step.data[h0];
      const v1 = step.data[h1];
      if (v0 === null || v0 === undefined || v1 === null || v1 === undefined) {
        continue;
      }
      const correct = `${v0} and ${v1}`;
      const distractors = typeBDistractors(steps, stepIndex, correct, values);
      if (distractors.length < 3) continue;
      const options = shuffled([correct, ...distractors]);
      return {
        question: `${algo.label} on ${formatArray(values)} — at step ${stepNum}, which two elements are compared?`,
        options,
        answer: options.indexOf(correct),
        explanation: `Step ${stepNum}: ${step.message} The compared values are ${correct}. The array at that point is ${formatArray(step.data)}.`,
      };
    }

    // Type A.
    const correct = step.data;
    const distractors = typeADistractors(steps, stepIndex, correct);
    if (distractors.length < 3) continue;
    const optionArrays = shuffled([correct, ...distractors]);
    const options = optionArrays.map((a) => formatArray(a));
    return {
      question: `${algo.label} on ${formatArray(values)} — after step ${stepNum}, what does the array look like?`,
      options,
      answer: optionArrays.findIndex((a) => sameArray(a, correct)),
      explanation: `Step ${stepNum}: ${step.message} The array after this step is ${formatArray(correct)}.`,
    };
  }
  return null;
}

// One question from one algorithm: up to MAX_ATTEMPTS_PER_ALGO
// fresh random inputs, then give up (the caller switches algo).
export async function generateQuestion(fetchTrace, algo) {
  for (let attempt = 0; attempt < MAX_ATTEMPTS_PER_ALGO; attempt += 1) {
    const values = randomInput(algo.key);
    const target = algo.kind === 'search' ? randomTarget(values) : undefined;
    let steps;
    try {
      steps = await fetchTrace(algo.key, values, target);
    } catch {
      // Backend error — treat as a failed attempt, not a crash.
      continue;
    }
    const question = buildQuestionFromTrace(steps, algo, values);
    if (question) return question;
  }
  return null;
}

// A full round: 5 questions. Tries algorithms in random order
// (up to MAX_ALGOS_PER_QUESTION per question); throws when a
// round cannot be built (the UI shows an error + retry).
export async function generateRound(fetchTrace) {
  const questions = [];
  const algoByKey = Object.fromEntries(
    TRACE_ALGORITHMS.map((a) => [a.key, a]),
  );
  let guard = 0;
  while (questions.length < QUESTIONS_PER_ROUND && guard < 40) {
    guard += 1;
    const algos = shuffled(TRACE_ALGORITHMS).slice(0, MAX_ALGOS_PER_QUESTION);
    let question = null;
    for (const algo of algos) {
      question = await generateQuestion(fetchTrace, algoByKey[algo.key]);
      if (question) break;
    }
    if (question) questions.push(question);
  }
  if (questions.length < QUESTIONS_PER_ROUND) {
    throw new Error(
      'Could not generate a full round — the backend may be unreachable or the traces too short. Try again.',
    );
  }
  return questions;
}
