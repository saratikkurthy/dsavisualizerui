// Code listings for the 2D Fenwick Tree module (Phase 28) —
// a BIT of BITs: a point update walks i += i&-i, j += j&-j; a
// rectangle sum is four prefix sums by inclusion-exclusion.
// Keys are the PSEUDOCODE subkeys in Bit2dVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The demo (PHASE28-DESIGN.md §A) is the 4x4 matrix 1..16
// (1-indexed BIT): query rect (0,0)-(2,2) = 54, update +5 at
// (1,1), query rect (1,1)-(3,3) = 104. Pinned BIT state after
// build (row-major): [1,3,3,10], [6,14,10,36], [9,19,11,42],
// [28,60,36,136] — BIT[4][4] = 136 is the total sum. Trace:
// 5 steps (1 build + 1 update + 2 queries + 1 final).

export const CODE = {
  bit2d: {
    java: [
      'class Fenwick2D {',
      '  int n, m;',
      '  int[][] bit;',
      '  Fenwick2D(int n, int m) {',
      '    this.n = n;',
      '    this.m = m;',
      '    bit = new int[n + 1][m + 1];',
      '  }',
      '  void add(int x, int y, int delta) {',
      '    for (int i = x + 1; i <= n; i += i & -i) {',
      '      for (int j = y + 1; j <= m; j += j & -j) {',
      '        bit[i][j] += delta;',
      '      }',
      '    }',
      '  }',
      '  int sum(int x, int y) {',
      '    int res = 0;',
      '    for (int i = x + 1; i > 0; i -= i & -i) {',
      '      for (int j = y + 1; j > 0; j -= j & -j) {',
      '        res += bit[i][j];',
      '      }',
      '    }',
      '    return res;',
      '  }',
      '  int rect(int x1, int y1, int x2, int y2) {',
      '    return sum(x2, y2) - sum(x1 - 1, y2)',
      '        - sum(x2, y1 - 1) + sum(x1 - 1, y1 - 1);',
      '  }',
      '}',
    ],
    python: [
      'class Fenwick2D:',
      '    def __init__(self, n, m):',
      '        self.n, self.m = n, m',
      '        self.bit = [[0] * (m + 1) for _ in range(n + 1)]',
      '',
      '    def add(self, x, y, delta):',
      '        i = x + 1',
      '        while i <= self.n:',
      '            j = y + 1',
      '            while j <= self.m:',
      '                self.bit[i][j] += delta',
      '                j += j & -j',
      '            i += i & -i',
      '',
      '    def sum(self, x, y):',
      '        res = 0',
      '        i = x + 1',
      '        while i > 0:',
      '            j = y + 1',
      '            while j > 0:',
      '                res += self.bit[i][j]',
      '                j -= j & -j',
      '            i -= i & -i',
      '        return res',
      '',
      '    def rect(self, x1, y1, x2, y2):',
      '        return (self.sum(x2, y2) - self.sum(x1 - 1, y2)',
      '                - self.sum(x2, y1 - 1) + self.sum(x1 - 1, y1 - 1))',
    ],
    // PSEUDOCODE in Bit2dVisualizer.jsx (4 lines, verbatim):
    //   1 '2D BIT: BIT[i][j] (1-indexed) stores the sum of a rectangle of the matrix'
    //   2 'build: add every matrix cell into the BIT (i += i&-i, j += j&-j)'
    //   3 'rect(x1,y1,x2,y2) = sum(x2,y2) − sum(x1−1,y2) − sum(x2,y1−1) + sum(x1−1,y1−1); sum walks i −= i&-i, j −= j&-j'
    //   4 'add(x, y, delta): walk i = x+1, j = y+1 upward (i += i&-i, j += j&-j), adding delta to BIT[i][j]'
    // Line 1 -> 0 (overview comment); line 2 -> the add walk
    // (the build adds every cell through it); line 3 -> the rect
    // inclusion-exclusion (the return statement); line 4 -> the
    // same add walk.
    lineMapJava: [0, 12, 26, 12],
    lineMapPython: [0, 11, 27, 11],
  },
};
