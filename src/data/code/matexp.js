// Code listings for the Matrix Exponentiation module
// (Phase 34) — binary exponentiation: result starts at
// the identity, the base is folded in on set bits and
// squared every step, bits processed LSB-first. Keys
// are the PSEUDOCODE subkeys in MatexpVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1
// to the code line that performs that action (1-based),
// or 0 for a comment-only line. The demo
// (PHASE34-DESIGN.md §C1) is M = "1,1;1,0", n = 10 →
// [[89,55],[55,34]]; bit steps (10,0), (5,1), (2,0),
// (1,1); 6 steps.
//
// PSEUDOCODE is verbatim from MatExpVisualizer.jsx (landed
// 2026-11-28 — the provisional draft from the design pins
// was replaced once the file landed):
//   1 'matrix exponentiation: M^n by squaring — read the exponent bit by bit, lowest bit first'
//   2 'build: result = identity, base = M'
//   3 'bit: if the lowest bit is 1, result = result × base; then base = base × base, exponent >>= 1'
//
export const CODE = {
  matexp: {
    java: [
      'long[][] matPow(long[][] m, int n) {',
      '  long[][] result = {{1, 0}, {0, 1}};',
      '  long[][] base = m;',
      '  int e = n;',
      '  while (e > 0) {',
      '    if ((e & 1) == 1) result = multiply(result, base);',
      '    base = multiply(base, base);',
      '    e >>= 1;',
      '  }',
      '  return result;',
      '}',
      'long[][] multiply(long[][] a, long[][] b) {',
      '  return new long[][] {',
      '    {a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]},',
      '    {a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]}};',
      '}',
    ],
    python: [
      'def mat_pow(m, n):',
      '    result = [[1, 0], [0, 1]]',
      '    base = [row[:] for row in m]',
      '    e = n',
      '    while e > 0:',
      '        if e & 1:',
      '            result = multiply(result, base)',
      '        base = multiply(base, base)',
      '        e >>= 1',
      '    return result',
      'def multiply(a, b):',
      '    return [[a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]],',
      '            [a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]]]',
    ],
    lineMapJava: [1, 2, 6],
    lineMapPython: [1, 2, 7],
  },
};
