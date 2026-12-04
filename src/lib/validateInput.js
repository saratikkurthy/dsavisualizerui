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

// Phase 32 Matrices v4: the four grid-traversal modules.
// All take the matrix in "word" text, parsed with parseMatrix
// (2..6 rows x 2..6 cols — the backend parseMatrixField
// bounds), then each module's own cell rule.

// Number of Islands (Phase 32): binary grid only (values
// 0/1), 2..6 x 2..6.
export function validateIslands(matrixText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  if (parsed.grid.some((row) => row.some((v) => v !== 0 && v !== 1))) {
    return 'Number of Islands needs a binary grid — every cell must be 0 (water) or 1 (land), e.g. "1,1,0;0,1,0".';
  }
  return null;
}

// Flood Fill (Phase 32): any 2..6 x 2..6 grid, a start cell
// "r,c" inside the grid, and a whole-number new colour.
export function validateFloodFill(matrixText, startText, colorText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  const startRaw = String(startText || '').trim();
  const parts = startRaw.split(',').map((s) => s.trim());
  if (
    parts.length !== 2 ||
    parts.some((s) => !/^-?\d+$/.test(s))
  ) {
    return 'The start cell must look like "1,1" (row,column).';
  }
  const [sr, sc] = parts.map((s) => Number(s));
  if (sr < 0 || sr >= parsed.rows || sc < 0 || sc >= parsed.cols) {
    return `The start cell (${sr},${sc}) is outside the ${parsed.rows}×${parsed.cols} grid — rows 0–${parsed.rows - 1}, columns 0–${parsed.cols - 1}.`;
  }
  const color = Number(String(colorText || '').trim());
  if (!Number.isInteger(color)) {
    return 'The new colour must be a whole number, e.g. "2".';
  }
  if (Math.abs(color) > 999) {
    return 'The new colour must be between -999 and 999.';
  }
  return null;
}

// 01 Matrix (Phase 32): binary matrix with at least one 0
// (the BFS seeds), 2..6 x 2..6.
export function validateMatrix01(matrixText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  if (parsed.grid.some((row) => row.some((v) => v !== 0 && v !== 1))) {
    return '01 Matrix needs a binary matrix — every cell must be 0 or 1, e.g. "0,0,0;0,1,0;1,1,1".';
  }
  if (!parsed.grid.some((row) => row.some((v) => v === 0))) {
    return '01 Matrix needs at least one 0 cell — the distances are measured to the nearest 0.';
  }
  return null;
}

// Rotting Oranges (Phase 32): cells 0 (empty), 1 (fresh) or
// 2 (rotten), 2..6 x 2..6.
export function validateRotting(matrixText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  if (parsed.grid.some((row) => row.some((v) => v !== 0 && v !== 1 && v !== 2))) {
    return 'Rotting Oranges needs cells 0 (empty), 1 (fresh) or 2 (rotten), e.g. "2,1,1;1,1,0;0,1,1".';
  }
  return null;
}

// Push-Relabel max flow (Phase 32): the SAME rules as the
// backend validator (validateMaxFlow, mirrored by the design):
// 2..12 edges, capacity 1..99, node ids 0..9, source/sink
// present, distinct, and in the graph. Plus the frontend
// drawing limit (the Dinic precedent): at most 8 distinct
// nodes. Takes the PARSED edges (parseGraphEdges above);
// returns null when valid, or an error string naming the rule.
export function validatePushRelabel(edges, { source, sink } = {}) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1:10,0-2:10".';
  }
  if (edges.length < 2 || edges.length > 12) {
    return 'Push-Relabel needs between 2 and 12 edges.';
  }
  const nodes = new Set();
  for (const [u, v, c] of edges) {
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Push-Relabel node ids must be between 0 and 9.';
    }
    if (c < 1 || c > 99) {
      return 'Push-Relabel capacity must be between 1 and 99.';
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

// Edmonds' minimum spanning arborescence (Phase 32): directed
// edges, weights >= 1, node ids 0..9, the root present, and
// every non-root node reachable from the root (the design's
// rules). Plus the frontend drawing limit: at most 8 distinct
// nodes. Takes the PARSED edges; returns null when valid, or
// an error string naming the rule.
export function validateArborescence(edges, { root } = {}) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1:10,1-2:1".';
  }
  const nodes = new Set();
  for (const [u, v, w] of edges) {
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Arborescence node ids must be between 0 and 9.';
    }
    if (w === null || w === undefined || !Number.isFinite(w) || w < 1) {
      return 'Arborescence weights must be 1 or more.';
    }
    nodes.add(u);
    nodes.add(v);
  }
  if (nodes.size > 8) {
    return 'At most 8 nodes — the graph must stay drawable.';
  }
  if (!Number.isInteger(root)) {
    return 'Enter a numeric root node.';
  }
  if (!nodes.has(root)) {
    return `The root must be one of the graph nodes (${[...nodes].sort((a, b) => a - b).join(', ')}).`;
  }
  // Every node reachable from the root following edge direction.
  const adj = new Map();
  nodes.forEach((id) => adj.set(id, []));
  edges.forEach(([u, v]) => adj.get(u).push(v));
  const seen = new Set([root]);
  const queue = [root];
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
    return 'Every node must be reachable from the root — '
      + 'an arborescence spans the whole graph.';
  }
  return null;
}

// Gomory-Hu tree (Phase 32): undirected edges, weights >= 1,
// node ids 0..9, and the graph must be connected (the design's
// rules; no start node — the tree covers every pair). Plus the
// frontend drawing limit: at most 8 distinct nodes. Takes the
// PARSED edges; returns null when valid, or an error string
// naming the rule.
export function validateGomoryHu(edges) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1:3,0-2:2".';
  }
  const nodes = new Set();
  for (const [u, v, w] of edges) {
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Gomory-Hu node ids must be between 0 and 9.';
    }
    if (w === null || w === undefined || !Number.isFinite(w) || w < 1) {
      return 'Gomory-Hu weights must be 1 or more.';
    }
    nodes.add(u);
    nodes.add(v);
  }
  if (nodes.size > 8) {
    return 'At most 8 nodes — the graph must stay drawable.';
  }
  // Connected: BFS over the undirected edges from the smallest
  // node id must reach every node.
  const start = Math.min(...nodes);
  const adj = new Map();
  nodes.forEach((id) => adj.set(id, []));
  edges.forEach(([u, v]) => {
    adj.get(u).push(v);
    adj.get(v).push(u);
  });
  const seen = new Set([start]);
  const queue = [start];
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
    return 'Gomory-Hu needs a connected graph — every node '
      + 'must be reachable from the others.';
  }
  return null;
}

// Eulerian path (Phase 32): undirected, unweighted edges
// (a weight after a colon is ignored by the algorithm),
// node ids 0..9, the graph connected when isolated nodes are
// ignored, and 0 or 2 odd-degree nodes (the design's rules).
// Plus the frontend drawing limit: at most 8 distinct nodes.
// Takes the PARSED edges; returns null when valid, or an
// error string naming the rule.
export function validateEulerian(edges) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1,1-2".';
  }
  const nodes = new Set();
  const degree = new Map();
  for (const [u, v] of edges) {
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Eulerian node ids must be between 0 and 9.';
    }
    nodes.add(u);
    nodes.add(v);
    degree.set(u, (degree.get(u) || 0) + 1);
    degree.set(v, (degree.get(v) || 0) + 1);
  }
  if (nodes.size > 8) {
    return 'At most 8 nodes — the graph must stay drawable.';
  }
  const odd = [...degree.entries()].filter(([, d]) => d % 2 === 1);
  if (odd.length !== 0 && odd.length !== 2) {
    return 'No Eulerian trail: a trail that uses every edge '
      + 'once needs 0 or 2 odd-degree nodes (this graph has '
      + `${odd.length}).`;
  }
  // Connected (ignoring isolated nodes — every node here has
  // an edge, so BFS from the smallest id must reach all).
  const start = Math.min(...nodes);
  const adj = new Map();
  nodes.forEach((id) => adj.set(id, []));
  edges.forEach(([u, v]) => {
    adj.get(u).push(v);
    adj.get(v).push(u);
  });
  const seen = new Set([start]);
  const queue = [start];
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
    return 'No Eulerian trail: the graph must be connected '
      + '(ignoring isolated nodes).';
  }
  return null;
}

// Edmonds' blossom maximum matching (Phase 33): the SAME
// rules as the backend validator (the design's rules):
// undirected edges 1..12, node ids 0..9, no self-loops, at
// least 2 distinct nodes. Weights are ignored (a weight
// after a colon is accepted and dropped). Plus the frontend
// drawing limit (the Dinic precedent): at most 8 distinct
// nodes. Takes the PARSED edges (parseGraphEdges above);
// returns null when valid, or an error string naming the
// rule.
export function validateBlossom(edges) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1,1-2".';
  }
  if (edges.length > 12) {
    return 'Blossom needs between 1 and 12 edges.';
  }
  const nodes = new Set();
  for (const [u, v] of edges) {
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Blossom node ids must be between 0 and 9.';
    }
    if (u === v) {
      return 'Blossom edges must join two different nodes — no self-loops.';
    }
    nodes.add(u);
    nodes.add(v);
  }
  if (nodes.size < 2) {
    return 'Blossom needs at least 2 different nodes.';
  }
  if (nodes.size > 8) {
    return 'At most 8 nodes — the graph must stay drawable.';
  }
  return null;
}

// Maximum clique (Phase 33): the SAME rules as the backend
// validator (the design's rules): undirected edges 1..15,
// node ids 0..7 (at most 8 nodes — Bron-Kerbosch is
// exponential), no self-loops. Weights are ignored. Takes
// the PARSED edges; returns null when valid, or an error
// string naming the rule.
export function validateMaxClique(edges) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1,0-2".';
  }
  if (edges.length > 15) {
    return 'Maximum clique needs between 1 and 15 edges.';
  }
  const nodes = new Set();
  for (const [u, v] of edges) {
    if (u < 0 || u > 7 || v < 0 || v > 7) {
      return 'Maximum clique node ids must be between 0 and 7 '
        + '(at most 8 nodes — the search is exponential).';
    }
    if (u === v) {
      return 'Maximum clique edges must join two different nodes — no self-loops.';
    }
    nodes.add(u);
    nodes.add(v);
  }
  return null;
}

// Graph coloring, Welsh-Powell (Phase 33): the SAME rules
// as the backend validator (the design's rules): undirected
// edges 1..12, node ids 0..9, no self-loops. Weights are
// ignored. Plus the frontend drawing limit: at most 8
// distinct nodes. Takes the PARSED edges; returns null
// when valid, or an error string naming the rule.
export function validateGraphColoring(edges) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1,1-2".';
  }
  if (edges.length > 12) {
    return 'Graph coloring needs between 1 and 12 edges.';
  }
  const nodes = new Set();
  for (const [u, v] of edges) {
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Graph coloring node ids must be between 0 and 9.';
    }
    if (u === v) {
      return 'Graph coloring edges must join two different nodes — no self-loops.';
    }
    nodes.add(u);
    nodes.add(v);
  }
  if (nodes.size > 8) {
    return 'At most 8 nodes — the graph must stay drawable.';
  }
  return null;
}

// Minimum vertex cover, 2-approximation (Phase 33): the
// SAME rules as the backend validator (the design's rules):
// undirected edges 1..12, node ids 0..9, no self-loops.
// Weights are ignored. Plus the frontend drawing limit: at
// most 8 distinct nodes. Takes the PARSED edges; returns
// null when valid, or an error string naming the rule.
export function validateVertexCover(edges) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1,1-2".';
  }
  if (edges.length > 12) {
    return 'Vertex cover needs between 1 and 12 edges.';
  }
  const nodes = new Set();
  for (const [u, v] of edges) {
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Vertex cover node ids must be between 0 and 9.';
    }
    if (u === v) {
      return 'Vertex cover edges must join two different nodes — no self-loops.';
    }
    nodes.add(u);
    nodes.add(v);
  }
  if (nodes.size > 8) {
    return 'At most 8 nodes — the graph must stay drawable.';
  }
  return null;
}

// Phase 33 Matrices v5: the four value-search / simulation
// modules. All take the matrix in "word" text, parsed with
// parseMatrix (2..6 rows x 2..6 cols — the backend
// parseMatrixField bounds), then each module's own rule.

// Game of Life (Phase 33): binary grid only (values 0/1),
// 2..6 x 2..6.
export function validateGameOfLife(matrixText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  if (parsed.grid.some((row) => row.some((v) => v !== 0 && v !== 1))) {
    return 'Game of Life needs a binary grid — every cell must be 0 (dead) or 1 (alive), e.g. "0,1,0;0,1,0;0,1,0".';
  }
  return null;
}

// Shared sorted-matrix check (Phase 33): every row and every
// column ascending (non-decreasing) — the invariant the
// staircase search and the kth-smallest count rely on.
function rowsColsSortedError(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 1; c < cols; c += 1) {
      if (grid[r][c] < grid[r][c - 1]) {
        return 'The matrix must be sorted: every row and every column ascending.';
      }
    }
  }
  for (let c = 0; c < cols; c += 1) {
    for (let r = 1; r < rows; r += 1) {
      if (grid[r][c] < grid[r - 1][c]) {
        return 'The matrix must be sorted: every row and every column ascending.';
      }
    }
  }
  return null;
}

// Search a 2D Matrix II (Phase 33): rows and columns sorted
// ascending, plus exactly one target -999..999.
export function validateSearch2d2(matrixText, targetText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  const sortedError = rowsColsSortedError(parsed.grid);
  if (sortedError) return sortedError;
  const target = Number(String(targetText || '').trim());
  if (!Number.isInteger(target)) {
    return 'The target must be a whole number, e.g. "9".';
  }
  if (Math.abs(target) > 999) {
    return 'The target must be between -999 and 999.';
  }
  return null;
}

// Kth Smallest in a Sorted Matrix (Phase 33): rows and
// columns sorted ascending, plus k with 1 <= k <= R*C.
export function validateKthSmallest(matrixText, kText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  const sortedError = rowsColsSortedError(parsed.grid);
  if (sortedError) return sortedError;
  const k = Number(String(kText || '').trim());
  if (!Number.isInteger(k)) {
    return 'k must be a whole number, e.g. "8".';
  }
  const total = parsed.rows * parsed.cols;
  if (k < 1 || k > total) {
    return `k must be between 1 and ${total} (the number of cells in the ${parsed.rows}×${parsed.cols} matrix).`;
  }
  return null;
}

// Median in a Row-Wise Sorted Matrix (Phase 33): every row
// sorted ascending, and an odd number of cells (so the
// median is one cell's value).
export function validateRowMedian(matrixText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  for (let r = 0; r < parsed.rows; r += 1) {
    for (let c = 1; c < parsed.cols; c += 1) {
      if (parsed.grid[r][c] < parsed.grid[r][c - 1]) {
        return 'The matrix must be row-wise sorted: every row ascending.';
      }
    }
  }
  const total = parsed.rows * parsed.cols;
  if (total % 2 === 0) {
    return `The matrix must have an odd number of cells for a median (this ${parsed.rows}×${parsed.cols} matrix has ${total}).`;
  }
  return null;
}

// Egg Drop (Phase 33): eggs K 1..5, floors N 1..30 (the design's
// rules; the table stays drawable at 30 moves x 5 eggs).
export function validateEggDrop(eggsText, floorsText) {
  const eggs = Number(String(eggsText || '').trim());
  if (!Number.isInteger(eggs)) {
    return 'Eggs must be a whole number, e.g. "2".';
  }
  if (eggs < 1 || eggs > 5) {
    return 'Egg Drop needs between 1 and 5 eggs.';
  }
  const floors = Number(String(floorsText || '').trim());
  if (!Number.isInteger(floors)) {
    return 'Floors must be a whole number, e.g. "6".';
  }
  if (floors < 1 || floors > 30) {
    return 'Egg Drop needs between 1 and 30 floors.';
  }
  return null;
}

// Burst Balloons (Phase 33): 2..6 balloon values, each 1..99
// (the design's rules; the padded table is at most 8x8).
export function validateBurstBalloons(valuesText) {
  const values = parseNumberList(valuesText);
  if (values === null) {
    return 'Enter balloon values as whole numbers, e.g. "3,1,5,8".';
  }
  if (values.length < 2 || values.length > 6) {
    return 'Burst Balloons needs between 2 and 6 balloons.';
  }
  if (values.some((v) => v < 1 || v > 99)) {
    return 'Balloon values must be between 1 and 99.';
  }
  return null;
}

// Word Break (Phase 33): the string 1..15 lowercase letters and
// a dictionary of 1..10 words, each 1..15 lowercase (the design's
// rules). The dictionary input is comma-separated.
export function validateWordBreak(stringText, dictText) {
  const s = String(stringText || '').trim();
  if (s.length === 0) {
    return 'Enter a string (1–15 lowercase letters a–z).';
  }
  if (s.length > 15) {
    return 'The string must be at most 15 letters.';
  }
  if (/[^a-z]/.test(s)) {
    return 'The string must be lowercase letters a–z only.';
  }
  const words = String(dictText || '')
    .split(',')
    .map((w) => w.trim())
    .filter((w) => w.length > 0);
  if (words.length === 0) {
    return 'Enter at least one dictionary word, e.g. "cat,cats,and".';
  }
  if (words.length > 10) {
    return 'The dictionary holds at most 10 words.';
  }
  if (words.some((w) => w.length > 15 || /[^a-z]/.test(w))) {
    return 'Dictionary words must be 1–15 lowercase letters a–z each.';
  }
  return null;
}

// Decode Ways (Phase 33): a digit string of 1..15 digits (the
// design's rules).
export function validateDecodeWays(digitsText) {
  const s = String(digitsText || '').trim();
  if (s.length === 0) {
    return 'Enter a digit string (1–15 digits), e.g. "1226".';
  }
  if (s.length > 15) {
    return 'The digit string must be at most 15 digits.';
  }
  if (/[^0-9]/.test(s)) {
    return 'The string must be digits 0–9 only.';
  }
  return null;
}

// Phase 34 Matrices v6: matrix exponentiation, spiral
// generation, reshape, Toeplitz check. Matrix inputs ride the
// "word" text, parsed with parseMatrix (2..6 rows x 2..6 cols
// — the backend parseMatrixField bounds), then each module's
// own rule (the design's rules, PHASE34-DESIGN.md Track C).

// Strict whole-number parse for the Phase 34 numeric inputs:
// an empty or non-numeric string is NaN (Number('') is 0,
// which would slip past an integer check).
function parseWholeNumber(text) {
  const raw = String(text || '').trim();
  return /^-?\d+$/.test(raw) ? Number(raw) : NaN;
}

// Matrix Exponentiation (Phase 34): exactly 2x2, cells -9..9
// (so powers stay drawable), exponent 0..12.
export function validateMatExp(matrixText, expText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  if (parsed.rows !== 2 || parsed.cols !== 2) {
    return 'Matrix Exponentiation needs a 2×2 matrix, e.g. "1,1;1,0".';
  }
  if (parsed.grid.some((row) => row.some((v) => v < -9 || v > 9))) {
    return 'Matrix cells must be between -9 and 9.';
  }
  const exp = parseWholeNumber(expText);
  if (!Number.isInteger(exp)) {
    return 'The exponent must be a whole number, e.g. "10".';
  }
  if (exp < 0 || exp > 12) {
    return 'The exponent must be between 0 and 12.';
  }
  return null;
}

// Spiral Generation (Phase 34): the side length n, 2..6 (the
// grid stays drawable at 6x6 = 36 cells).
export function validateSpiralGen(nText) {
  const n = parseWholeNumber(nText);
  if (!Number.isInteger(n)) {
    return 'The size must be a whole number, e.g. "4".';
  }
  if (n < 2 || n > 6) {
    return 'Spiral Generation needs a size between 2 and 6.';
  }
  return null;
}

// Reshape (Phase 34): any 2..6 x 2..6 matrix, and new rows /
// new cols 1..6 whose product equals the element count.
export function validateReshape(matrixText, rowsText, colsText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  const newRows = parseWholeNumber(rowsText);
  if (!Number.isInteger(newRows)) {
    return 'The new row count must be a whole number, e.g. "2".';
  }
  if (newRows < 1 || newRows > 6) {
    return 'The new row count must be between 1 and 6.';
  }
  const newCols = parseWholeNumber(colsText);
  if (!Number.isInteger(newCols)) {
    return 'The new column count must be a whole number, e.g. "3".';
  }
  if (newCols < 1 || newCols > 6) {
    return 'The new column count must be between 1 and 6.';
  }
  const total = parsed.rows * parsed.cols;
  if (newRows * newCols !== total) {
    return `A ${parsed.rows}×${parsed.cols} matrix has ${total} cells — the new shape ${newRows}×${newCols} holds ${newRows * newCols}, so it cannot hold them all.`;
  }
  return null;
}

// Toeplitz Check (Phase 34): any 2..6 x 2..6 matrix.
export function validateToeplitz(matrixText) {
  const parsed = parseMatrix(matrixText);
  if (parsed.error) return parsed.error;
  return null;
}

// Regex Matching (Phase 34): the string 1..8 lowercase
// letters and a pattern of 1..8 chars over lowercase + '.'
// + '*', with no leading '*' and no '**' (the design's
// rules; the table is at most 9x9).
export function validateRegexMatch(stringText, patternText) {
  const s = String(stringText || '').trim();
  if (s.length === 0) {
    return 'Enter a string (1–8 lowercase letters a–z).';
  }
  if (s.length > 8) {
    return 'The string must be at most 8 letters.';
  }
  if (/[^a-z]/.test(s)) {
    return 'The string must be lowercase letters a–z only.';
  }
  const p = String(patternText || '').trim();
  if (p.length === 0) {
    return 'Enter a pattern (1–8 chars: letters, . and *), e.g. "c*a*b".';
  }
  if (p.length > 8) {
    return 'The pattern must be at most 8 characters.';
  }
  if (/[^a-z.*]/.test(p)) {
    return 'The pattern may use lowercase letters, . and * only.';
  }
  if (p.startsWith('*')) {
    return 'The pattern cannot start with * — a * repeats the element before it.';
  }
  if (p.includes('**')) {
    return 'The pattern cannot contain ** — each * needs an element before it.';
  }
  return null;
}

// Wildcard Matching (Phase 34): the string 1..8 lowercase
// letters and a pattern of 1..8 chars over lowercase + '?'
// + '*' (the design's rules).
export function validateWildcardMatch(stringText, patternText) {
  const s = String(stringText || '').trim();
  if (s.length === 0) {
    return 'Enter a string (1–8 lowercase letters a–z).';
  }
  if (s.length > 8) {
    return 'The string must be at most 8 letters.';
  }
  if (/[^a-z]/.test(s)) {
    return 'The string must be lowercase letters a–z only.';
  }
  const p = String(patternText || '').trim();
  if (p.length === 0) {
    return 'Enter a pattern (1–8 chars: letters, ? and *), e.g. "*a*b".';
  }
  if (p.length > 8) {
    return 'The pattern must be at most 8 characters.';
  }
  if (/[^a-z?*]/.test(p)) {
    return 'The pattern may use lowercase letters, ? and * only.';
  }
  return null;
}

// Palindrome Partitioning (Phase 34): a string of 1..6
// lowercase letters (the design's rules; the cut search is
// exponential, so the string stays short).
export function validatePalPartition(stringText) {
  const s = String(stringText || '').trim();
  if (s.length === 0) {
    return 'Enter a string (1–6 lowercase letters a–z).';
  }
  if (s.length > 6) {
    return 'The string must be at most 6 letters.';
  }
  if (/[^a-z]/.test(s)) {
    return 'The string must be lowercase letters a–z only.';
  }
  return null;
}

// Distinct Subsequences (Phase 34): the string 1..8
// lowercase letters and a target of 1..6 lowercase letters,
// no longer than the string (the design's rules).
export function validateDistinctSubseq(stringText, targetText) {
  const s = String(stringText || '').trim();
  if (s.length === 0) {
    return 'Enter a string (1–8 lowercase letters a–z).';
  }
  if (s.length > 8) {
    return 'The string must be at most 8 letters.';
  }
  if (/[^a-z]/.test(s)) {
    return 'The string must be lowercase letters a–z only.';
  }
  const t = String(targetText || '').trim();
  if (t.length === 0) {
    return 'Enter a target (1–6 lowercase letters a–z), e.g. "bag".';
  }
  if (t.length > 6) {
    return 'The target must be at most 6 letters.';
  }
  if (/[^a-z]/.test(t)) {
    return 'The target must be lowercase letters a–z only.';
  }
  if (t.length > s.length) {
    return 'The target cannot be longer than the string.';
  }
  return null;
}

// ----------------------------------------------------------------
// Phase 34 Graphs v6: 2-SAT (clause text), Hamiltonian cycle,
// maximum independent set on a tree, dominating set.

// 2-SAT clause text: "1,2;-1,3;..." — signed 1-based literals,
// pairs by ',', clauses by ';'. Returns [[a, b], ...] for the
// well-formed clauses (malformed entries are skipped, like
// parseGraphEdges) — the validator below rejects text whose
// parse comes back empty or short.
export function parseClauses(text) {
  const clauses = [];
  String(text || '')
    .split(';')
    .forEach((entry) => {
      const compact = entry.replace(/\s+/g, '');
      const m = compact.match(/^(-?\d+),(-?\d+)$/);
      if (!m) return;
      clauses.push([Number(m[1]), Number(m[2])]);
    });
  return clauses;
}

// 2-SAT (Phase 34): the SAME rules as the backend validator
// (the design's rules): 1..12 clauses, every literal nonzero
// with |literal| 1..5 (n = max |literal| must be 2..5 vars),
// and |a| != |b| within a clause (a clause naming one variable
// twice is not a 2-CNF clause). Takes the RAW clause text;
// returns null when valid, or an error string naming the rule.
export function validateTwoSat(clauseText) {
  const clauses = parseClauses(clauseText);
  if (clauses.length === 0) {
    return 'Enter at least one clause, e.g. "1,2;-1,3" — two signed literals per clause.';
  }
  if (clauses.length > 12) {
    return '2-SAT needs between 1 and 12 clauses.';
  }
  let maxVar = 0;
  for (const [a, b] of clauses) {
    if (a === 0 || b === 0) {
      return '2-SAT literals are 1-based — 0 is not a variable.';
    }
    if (Math.abs(a) > 5 || Math.abs(b) > 5) {
      return '2-SAT variables must be between 1 and 5.';
    }
    if (Math.abs(a) === Math.abs(b)) {
      return 'A 2-SAT clause must name two different variables (|a| != |b|).';
    }
    maxVar = Math.max(maxVar, Math.abs(a), Math.abs(b));
  }
  if (maxVar < 2) {
    return '2-SAT needs at least 2 variables.';
  }
  return null;
}

// Hamiltonian cycle (Phase 34): the SAME rules as the backend
// validator (the design's rules): undirected edges, node ids
// 0..6, no self-loops, and 3..7 distinct nodes (backtracking
// is exponential). At most 21 edges — every pair of 7 nodes.
// Weights are ignored. Takes the PARSED edges; returns null
// when valid, or an error string naming the rule.
export function validateHamiltonian(edges) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1,0-2".';
  }
  if (edges.length > 21) {
    return 'Hamiltonian cycle needs between 1 and 21 edges.';
  }
  const nodes = new Set();
  for (const [u, v] of edges) {
    if (u < 0 || u > 6 || v < 0 || v > 6) {
      return 'Hamiltonian cycle node ids must be between 0 and 6.';
    }
    if (u === v) {
      return 'Hamiltonian cycle edges must join two different nodes — no self-loops.';
    }
    nodes.add(u);
    nodes.add(v);
  }
  if (nodes.size < 3 || nodes.size > 7) {
    return 'Hamiltonian cycle needs between 3 and 7 nodes.';
  }
  return null;
}

// Maximum independent set on a tree (Phase 34): the SAME
// rules as the backend validator (the design's rules): the
// edges must form a TREE — connected with edges = nodes - 1 —
// over 2..8 nodes (ids 0..9, no self-loops), and node 0 must
// be present (it is the DP's root). Weights are ignored.
// Takes the PARSED edges; returns null when valid, or an
// error string naming the rule.
export function validateMis(edges) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1,0-2".';
  }
  const nodes = new Set();
  const adj = new Map();
  for (const [u, v] of edges) {
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Maximum independent set node ids must be between 0 and 9.';
    }
    if (u === v) {
      return 'Maximum independent set edges must join two different nodes — no self-loops.';
    }
    nodes.add(u);
    nodes.add(v);
    if (!adj.has(u)) adj.set(u, []);
    if (!adj.has(v)) adj.set(v, []);
    adj.get(u).push(v);
    adj.get(v).push(u);
  }
  if (nodes.size < 2 || nodes.size > 8) {
    return 'Maximum independent set needs between 2 and 8 nodes.';
  }
  if (!nodes.has(0)) {
    return 'The tree must contain node 0 — it is the root.';
  }
  if (edges.length !== nodes.size - 1) {
    return `A tree on ${nodes.size} nodes has exactly ${nodes.size - 1} edges — this input has ${edges.length}.`;
  }
  // Connected: a walk from the root reaches every node.
  const seen = new Set([0]);
  const stack = [0];
  while (stack.length > 0) {
    const v = stack.pop();
    for (const w of adj.get(v) || []) {
      if (!seen.has(w)) {
        seen.add(w);
        stack.push(w);
      }
    }
  }
  if (seen.size !== nodes.size) {
    return 'The edges must form one connected tree.';
  }
  return null;
}

// Dominating set, greedy (Phase 34): the SAME rules as the
// backend validator (the design's rules): undirected edges,
// node ids 0..9, no self-loops, and 2..8 distinct nodes. At
// most 28 edges — every pair of 8 nodes. Weights are
// ignored. Takes the PARSED edges; returns null when valid,
// or an error string naming the rule.
export function validateDominatingSet(edges) {
  if (!Array.isArray(edges) || edges.length === 0) {
    return 'Enter at least one edge, e.g. "0-1,1-2".';
  }
  if (edges.length > 28) {
    return 'Dominating set needs between 1 and 28 edges.';
  }
  const nodes = new Set();
  for (const [u, v] of edges) {
    if (u < 0 || u > 9 || v < 0 || v > 9) {
      return 'Dominating set node ids must be between 0 and 9.';
    }
    if (u === v) {
      return 'Dominating set edges must join two different nodes — no self-loops.';
    }
    nodes.add(u);
    nodes.add(v);
  }
  if (nodes.size < 2 || nodes.size > 8) {
    return 'Dominating set needs between 2 and 8 nodes.';
  }
  return null;
}
