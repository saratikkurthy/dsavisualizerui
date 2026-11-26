// Client-side input validation (Phase 28, Track C) — the SAME
// rules as the backend validators (PHASE28-DESIGN.md), so a bad
// input is caught before sending. Each function returns null
// when the input is valid, or an error string naming the rule.
// Pure (no DOM, no storage) — exported for headless testing.
// The demo inputs in the design all pass these validators.
//
// Shared by the 9 new visualizers; each visualizer calls the
// validator for its own inputs at the top of runSolve, before
// postTrace.

// "1,2,3" -> [1, 2, 3]; null when any part is not a whole number.
export function parseNumberList(text) {
  const parts = String(text || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (parts.length === 0) return null;
  const nums = parts.map((s) => Number(s));
  if (nums.some((n) => !Number.isInteger(n))) return null;
  return nums;
}

// Word endpoints (bwt, lz77): 1..12 lowercase letters a–z.
export function validateWord(word) {
  const w = String(word || '').trim();
  if (w.length === 0) return 'Enter a word (1–12 lowercase letters a–z).';
  if (w.length > 12) return 'The word must be at most 12 letters.';
  if (/[^a-z]/.test(w)) return 'The word must be lowercase letters a–z only.';
  return null;
}

// Bitap: text 1..12 lowercase letters, pattern 1..8 lowercase.
export function validateBitap(text, pattern) {
  const textError = validateWord(text);
  if (textError) return textError;
  const p = String(pattern || '').trim();
  if (p.length === 0) return 'Enter a pattern (1–8 lowercase letters a–z).';
  if (p.length > 8) return 'The pattern must be at most 8 letters.';
  if (/[^a-z]/.test(p)) return 'The pattern must be lowercase letters a–z only.';
  return null;
}

// "a,b,c;d,e,f" -> { rows, cols, grid } or { error }.
// Matrix endpoints: 2..6 rows, 2..6 cols, cells -999..999,
// rows all the same length.
export function parseMatrix(text) {
  const raw = String(text || '').trim();
  if (raw.length === 0) {
    return { error: 'Enter a matrix like "1,2,3;4,5,6" (rows separated by ";").' };
  }
  const rowTexts = raw.split(';').map((s) => s.trim());
  if (rowTexts.some((s) => s.length === 0)) {
    return { error: 'The matrix must look like "1,2,3;4,5,6" — no empty rows.' };
  }
  const grid = [];
  for (const rowText of rowTexts) {
    const cells = rowText.split(',').map((s) => s.trim());
    if (cells.some((s) => s.length === 0 || !/^-?\d+$/.test(s))) {
      return { error: 'Matrix cells must be whole numbers, e.g. "1,2,3;4,5,6".' };
    }
    grid.push(cells.map((s) => Number(s)));
  }
  const rows = grid.length;
  const cols = grid[0].length;
  if (rows < 2 || rows > 6) {
    return { error: 'The matrix must have 2–6 rows.' };
  }
  if (cols < 2 || cols > 6) {
    return { error: 'The matrix must have 2–6 columns.' };
  }
  if (grid.some((row) => row.length !== cols)) {
    return { error: 'Every row of the matrix must have the same number of columns.' };
  }
  if (grid.some((row) => row.some((v) => Math.abs(v) > 999))) {
    return { error: 'Matrix cells must be between -999 and 999.' };
  }
  return { rows, cols, grid };
}

// Matrix endpoints (rotatematrix, spiralorder): the matrix
// rules above; rotatematrix additionally requires square.
export function validateMatrix(text, { square = false } = {}) {
  const parsed = parseMatrix(text);
  if (parsed.error) return parsed.error;
  if (square && parsed.rows !== parsed.cols) {
    return 'The matrix must be square (same number of rows and columns) to rotate.';
  }
  return null;
}

// Matrix multiplication: A and B each 2..4 in every dimension,
// and A columns must equal B rows.
export function validateMatrixMult(aText, bText) {
  const a = parseMatrix(aText);
  if (a.error) return a.error;
  const b = parseMatrix(bText);
  if (b.error) return b.error;
  if (a.rows < 2 || a.rows > 4 || a.cols < 2 || a.cols > 4) {
    return 'Matrix A must be 2–4 rows and 2–4 columns.';
  }
  if (b.rows < 2 || b.rows > 4 || b.cols < 2 || b.cols > 4) {
    return 'Matrix B must be 2–4 rows and 2–4 columns.';
  }
  if (a.cols !== b.rows) {
    return 'The number of columns in A must equal the number of rows in B.';
  }
  return null;
}

// 2D BIT: the matrix rules above, plus `values` exactly 11
// numbers [ux, uy, delta, q1x1, q1y1, q1x2, q1y2, q2x1, q2y1,
// q2x2, q2y2]: update coords in range, delta -99..99, query
// rects in range with x1 <= x2 and y1 <= y2. Coords are
// 0-indexed against the matrix (rows × cols).
export function validateBit2d(matrixText, values) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  const { rows, cols } = parsed;
  if (!Array.isArray(values) || values.length !== 11) {
    return 'The 2D BIT needs exactly 11 numbers: update (x, y, delta) and two query rectangles.';
  }
  if (values.some((v) => !Number.isInteger(v))) {
    return 'The 2D BIT numbers must be whole numbers.';
  }
  const [ux, uy, delta, q1x1, q1y1, q1x2, q1y2, q2x1, q2y1, q2x2, q2y2] =
    values;
  if (ux < 0 || ux >= rows || uy < 0 || uy >= cols) {
    return `The update position (${ux}, ${uy}) must stay inside the ${rows}×${cols} matrix.`;
  }
  if (delta < -99 || delta > 99) {
    return 'The update delta must be between -99 and 99.';
  }
  for (const [x1, y1, x2, y2, what] of [
    [q1x1, q1y1, q1x2, q1y2, 'first query'],
    [q2x1, q2y1, q2x2, q2y2, 'second query'],
  ]) {
    if (x1 < 0 || x1 >= rows || x2 < 0 || x2 >= rows || y1 < 0 || y1 >= cols || y2 < 0 || y2 >= cols) {
      return `The ${what} rectangle must stay inside the ${rows}×${cols} matrix.`;
    }
    if (x1 > x2 || y1 > y2) {
      return `The ${what} rectangle needs x1 <= x2 and y1 <= y2.`;
    }
  }
  return null;
}

// Implicit treap: array 1..16 ints -999..999, values distinct
// (the backend rejects duplicates: node ids ARE the values);
// values exactly [splitPos, l-1, r] with 0 <= splitPos <= n and
// 1 <= l <= r <= n (l = values[1] + 1).
export function validateImplicitTreap(arrayText, values) {
  const arr = parseNumberList(arrayText);
  if (!arr) return 'Enter the array as whole numbers separated by commas, e.g. "1,2,3,4,5,6,7,8".';
  if (arr.length < 1 || arr.length > 16) {
    return 'The array must have 1–16 values.';
  }
  if (arr.some((v) => Math.abs(v) > 999)) {
    return 'Array values must be between -999 and 999.';
  }
  if (new Set(arr).size !== arr.length) {
    return 'Array values must be distinct — each value is a node id in the treap.';
  }
  if (!Array.isArray(values) || values.length !== 3) {
    return 'The implicit treap needs exactly 3 numbers: split position, range start, range end.';
  }
  if (values.some((v) => !Number.isInteger(v))) {
    return 'The split position and range bounds must be whole numbers.';
  }
  const [splitPos, lMinus1, r] = values;
  const n = arr.length;
  if (splitPos < 0 || splitPos > n) {
    return `The split position must be between 0 and ${n} (the array length).`;
  }
  const l = lMinus1 + 1;
  if (l < 1 || l > n || r < 1 || r > n || l > r) {
    return `The reverse range must satisfy 1 <= l <= r <= ${n} (the array length).`;
  }
  return null;
}

// Cartesian tree: array 2..12 ints, each cell -999..999 (the
// backend's parseArrayField rejects out-of-range cells).
export function validateCartesianTree(arrayText) {
  const arr = parseNumberList(arrayText);
  if (!arr) return 'Enter the array as whole numbers separated by commas, e.g. "3,1,4,1,5,9,2,6".';
  if (arr.length < 2 || arr.length > 12) {
    return 'The array must have 2–12 values.';
  }
  if (arr.some((v) => Math.abs(v) > 999)) {
    return 'Array values must be between -999 and 999.';
  }
  return null;
}

// --- Phase 29: matrices v2 ---
//
// Search 2D Matrix: matrix 2..6 x 2..6, cells -999..999, rows
// all the same length, PLUS the sorted invariant the backend
// requires (each row ascending, each row's first element greater
// than the previous row's last — the flattened binary search
// depends on it) and exactly one target -999..999.
// Set Matrix Zeroes: the matrix rules above, no extra rule.
// Word Search: board 2..6 x 2..6 of single UPPERCASE letters
// A-Z, word 1..12 uppercase letters A-Z.

// "A,B,C,E;S,F,C,S" -> { rows, cols, grid } of single letters,
// or { error }. Mirrors parseMatrix but for letter boards.
export function parseLetterBoard(text) {
  const raw = String(text || '').trim();
  if (raw.length === 0) {
    return { error: 'Enter a board like "A,B,C,E;S,F,C,S" (rows separated by ";").' };
  }
  const rowTexts = raw.split(';').map((s) => s.trim());
  if (rowTexts.some((s) => s.length === 0)) {
    return { error: 'The board must look like "A,B,C,E;S,F,C,S" — no empty rows.' };
  }
  const grid = [];
  for (const rowText of rowTexts) {
    const cells = rowText.split(',').map((s) => s.trim());
    if (cells.some((s) => s.length !== 1 || /[^A-Z]/.test(s))) {
      return { error: 'Board cells must be single uppercase letters A–Z, e.g. "A,B,C,E;S,F,C,S".' };
    }
    grid.push(cells);
  }
  const rows = grid.length;
  const cols = grid[0].length;
  if (rows < 2 || rows > 6) {
    return { error: 'The board must have 2–6 rows.' };
  }
  if (cols < 2 || cols > 6) {
    return { error: 'The board must have 2–6 columns.' };
  }
  if (grid.some((row) => row.length !== cols)) {
    return { error: 'Every row of the board must have the same number of columns.' };
  }
  return { rows, cols, grid };
}

export function validateSearch2d(matrixText, targetText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  const { grid } = parsed;
  const flat = grid.flat();
  for (let i = 1; i < flat.length; i += 1) {
    if (flat[i] <= flat[i - 1]) {
      return 'The matrix must be sorted: each row ascending, and each row must start after the previous row ends (the flattened binary search needs one sorted list).';
    }
  }
  const target = Number(String(targetText || '').trim());
  if (!Number.isInteger(target)) {
    return 'The target must be a whole number, e.g. "3".';
  }
  if (Math.abs(target) > 999) {
    return 'The target must be between -999 and 999.';
  }
  return null;
}

export function validateSetZeroes(matrixText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  return null;
}

// Phase 31 Matrices v3: the same matrix text as parseMatrix,
// but 1..6 rows and columns (a single row or column is legal
// — parseMatrix's 2..6 bounds reject it) and values -99..99
// (the backend validators' bounds). Mirrors parseMatrix's
// messages where the rule is the same.
export function parseMatrixSmall(text) {
  const raw = String(text || '').trim();
  if (raw.length === 0) {
    return { error: 'Enter a matrix like "1,2,3;4,5,6" (rows separated by ";").' };
  }
  const rowTexts = raw.split(';').map((s) => s.trim());
  if (rowTexts.some((s) => s.length === 0)) {
    return { error: 'The matrix must look like "1,2,3;4,5,6" — no empty rows.' };
  }
  const grid = [];
  for (const rowText of rowTexts) {
    const cells = rowText.split(',').map((s) => s.trim());
    if (cells.some((s) => s.length === 0 || !/^-?\d+$/.test(s))) {
      return { error: 'Matrix cells must be whole numbers, e.g. "1,2,3;4,5,6".' };
    }
    grid.push(cells.map((s) => Number(s)));
  }
  const rows = grid.length;
  const cols = grid[0].length;
  if (rows < 1 || rows > 6) {
    return { error: 'The matrix must have 1–6 rows.' };
  }
  if (cols < 1 || cols > 6) {
    return { error: 'The matrix must have 1–6 columns.' };
  }
  if (grid.some((row) => row.length !== cols)) {
    return { error: 'Every row of the matrix must have the same number of columns.' };
  }
  if (grid.some((row) => row.some((v) => Math.abs(v) > 99))) {
    return { error: 'Matrix cells must be between -99 and 99.' };
  }
  return { rows, cols, grid };
}

// Transpose (Phase 31): non-square is the point — any
// 1..6 x 1..6 matrix, values -99..99.
export function validateTranspose(matrixText) {
  const parsed = parseMatrixSmall(matrixText);
  if (parsed.error) return parsed.error;
  return null;
}

// Diagonal Traverse (Phase 31): any 1..6 x 1..6 matrix,
// values -99..99.
export function validateDiagonalTraverse(matrixText) {
  const parsed = parseMatrixSmall(matrixText);
  if (parsed.error) return parsed.error;
  return null;
}

// Maximal Square (Phase 31): binary matrix only (values
// 0/1), 1..6 x 1..6.
export function validateMaximalSquare(matrixText) {
  const parsed = parseMatrixSmall(matrixText);
  if (parsed.error) return parsed.error;
  if (parsed.grid.some((row) => row.some((v) => v !== 0 && v !== 1))) {
    return 'Maximal Square needs a binary matrix — every cell must be 0 or 1, e.g. "1,0,1;1,1,1".';
  }
  return null;
}

export function validateWordSearch(boardText, word) {
  const parsed = parseLetterBoard(boardText);
  if (parsed.error) return parsed.error;
  const w = String(word || '').trim();
  if (w.length === 0) return 'Enter a word (1–12 uppercase letters A–Z).';
  if (w.length > 12) return 'The word must be at most 12 letters.';
  if (/[^A-Z]/.test(w)) return 'The word must be uppercase letters A–Z only.';
  return null;
}

// Graph edges (prim, kruskal, boruvka): "0-1:4,0-2, ..." ->
// [[0,1,4],[0,2,1],...]; a weight after a colon is kept, a
// plain "a-b" defaults to weight 1. Negative weights are kept
// here (the validator below rejects them for MST algorithms —
// the backend does the same). Malformed entries are ignored.
// (Same parser as GraphVisualizer's parseEdges.)
export function parseGraphEdges(text) {
  const pairs = [];
  String(text || '')
    .split(',')
    .forEach((entry) => {
      const compact = entry.replace(/\s+/g, '');
      const m = compact.match(/^(\d+)-(\d+)(?::(-?\d+))?$/);
      if (!m) return;
      const from = Number(m[1]);
      const to = Number(m[2]);
      const weight = m[3] !== undefined ? Number(m[3]) : 1;
      if (!Number.isFinite(weight)) return;
      pairs.push([from, to, weight]);
    });
  return pairs;
}

// MST endpoints (prim, kruskal, boruvka): the SAME rules as the
// backend validators (validatePrim / validateKruskal): the edge
// list must not be empty and every weight must be > 0. Plus the
// frontend drawing limit (GraphVisualizer's MAX_ELEMENTS
// precedent): at most 8 distinct nodes, or the circular layout
// crowds. Prim's additionally needs a start node that is one of
// the graph nodes (pass start; omit it for kruskal/boruvka).
// Takes the PARSED edges (parseGraphEdges above); returns null
// when valid, or an error string naming the rule.
export function validateGraphEdges(edges, { algo = "Prim's", start } = {}) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1:4,0-2:2".';
  }
  if (edges.some((e) => e[2] <= 0)) {
    return `${algo} needs positive edge weights — every weight must be greater than 0.`;
  }
  const nodes = new Set();
  edges.forEach(([u, v]) => {
    nodes.add(u);
    nodes.add(v);
  });
  if (nodes.size > 8) {
    return 'At most 8 nodes — the graph must stay drawable.';
  }
  if (start !== undefined) {
    if (!Number.isInteger(start)) {
      return 'Enter a numeric start node.';
    }
    if (!nodes.has(start)) {
      return `The start node must be one of the graph nodes (${[...nodes].sort((a, b) => a - b).join(', ')}).`;
    }
  }
  return null;
}

// Dinic's max flow (Phase 31): the SAME rules as the backend
// validator (validateMaxFlow): 2..12 edges, capacity 1..99,
// node ids 0..9, source/sink present, distinct, and in the
// graph. Plus the frontend drawing limit (the MST precedent):
// at most 8 distinct nodes, or the circular layout crowds.
// Takes the PARSED edges (parseGraphEdges above); returns null
// when valid, or an error string naming the rule.
export function validateDinic(edges, { source, sink } = {}) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1:10,0-2:10".';
  }
  if (edges.length < 2 || edges.length > 12) {
    return 'Dinic\u2019s needs between 2 and 12 edges.';
  }
  const nodes = new Set();
  for (const [u, v, c] of edges) {
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Dinic\u2019s node ids must be between 0 and 9.';
    }
    if (c < 1 || c > 99) {
      return 'Dinic\u2019s capacity must be between 1 and 99.';
    }
    nodes.add(u);
    nodes.add(v);
  }
  if (nodes.size > 8) {
    return 'At most 8 nodes — the graph must stay drawable.';
  }
  if (!Number.isInteger(source) || !Number.isInteger(sink)) {
    return 'Enter a numeric source and sink.';
  }
  if (source === sink) {
    return 'Source and sink must be different.';
  }
  if (!nodes.has(source) || !nodes.has(sink)) {
    return 'Source and sink must be nodes in the graph.';
  }
  return null;
}

// Johnson's all-pairs shortest paths (Phase 31): the SAME
// rules as the backend validator (validateFloydWarshall):
// the edge list must not be empty, every edge is [from, to]
// or [from, to, weight], and node ids are 0..9. Weights may
// be negative (that is the point — Dijkstra alone cannot run
// here); no weight range is enforced, and no source or sink
// is needed (all pairs). Plus the frontend drawing limit:
// at most 8 distinct nodes. Takes the PARSED edges; returns
// null when valid, or an error string naming the rule.
export function validateJohnson(edges) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1:1,1-2:-2".';
  }
  const nodes = new Set();
  for (const [u, v, w] of edges) {
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Johnson\u2019s node ids must be between 0 and 9.';
    }
    if (w === null || w === undefined || !Number.isFinite(w)) {
      return 'Every edge needs a weight.';
    }
    nodes.add(u);
    nodes.add(v);
  }
  if (nodes.size > 8) {
    return 'At most 8 nodes — the graph must stay drawable.';
  }
  return null;
}

// Stoer-Wagner global min cut (Phase 31): undirected edges,
// weights 1..99, 2..12 edges, node ids 0..9, and the graph
// must be connected (a disconnected graph has a trivial
// cut of 0). The algorithm starts at vertex 0, so 0 must be
// one of the graph nodes; self-loops carry no cut weight and
// are rejected. Plus the frontend drawing limit: at most 8
// distinct nodes. Takes the PARSED edges; returns null when
// valid, or an error string naming the rule.
export function validateStoerWagner(edges) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1:3,0-2:2".';
  }
  if (edges.length < 2 || edges.length > 12) {
    return 'Stoer-Wagner needs between 2 and 12 edges.';
  }
  const nodes = new Set();
  for (const [u, v, w] of edges) {
    if (u === v) {
      return 'Stoer-Wagner needs no self-loops — drop the '
        + `${u}-${v} edge.`;
    }
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Stoer-Wagner node ids must be between 0 and 9.';
    }
    if (w < 1 || w > 99) {
      return 'Stoer-Wagner weights must be between 1 and 99.';
    }
    nodes.add(u);
    nodes.add(v);
  }
  if (nodes.size > 8) {
    return 'At most 8 nodes — the graph must stay drawable.';
  }
  if (!nodes.has(0)) {
    return 'Stoer-Wagner starts at vertex 0, so 0 must be one '
      + 'of the graph nodes.';
  }
  // Connected: BFS over the undirected edges from 0 must
  // reach every node.
  const adj = new Map();
  nodes.forEach((id) => adj.set(id, []));
  edges.forEach(([u, v]) => {
    adj.get(u).push(v);
    adj.get(v).push(u);
  });
  const seen = new Set([0]);
  const queue = [0];
  while (queue.length > 0) {
    const u = queue.shift();
    for (const v of adj.get(u) || []) {
      if (!seen.has(v)) {
        seen.add(v);
        queue.push(v);
      }
    }
  }
  if (seen.size !== nodes.size) {
    return 'Stoer-Wagner needs a connected graph — every node '
      + 'must be reachable from 0.';
  }
  return null;
}
