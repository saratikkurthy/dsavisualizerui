// Code listings for the Burrows-Wheeler Transform module
// (Phase 28) — append '$', sort the rotations, read the last
// column. Keys are the PSEUDOCODE subkeys in BwtVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The demo (PHASE28-DESIGN.md §A) is word "banana":
// rotations sorted by start index [6,5,3,1,0,4,2], BWT
// "annb$aa". '$' (36) sorts before 'a' (97), so "$banana" is
// first. Trace: 9 steps (1 build + 7 placements + 1 final).

export const CODE = {
  bwt: {
    java: [
      'String bwt(String w) {',
      "  String s = w + '$';",
      '  int n = s.length();',
      '  String[] rotations = new String[n];',
      '  for (int i = 0; i < n; i++) {',
      '    rotations[i] = s.substring(i) + s.substring(0, i);',
      '  }',
      '  Arrays.sort(rotations);',
      '  StringBuilder out = new StringBuilder();',
      '  for (String r : rotations) {',
      '    out.append(r.charAt(n - 1));',
      '  }',
      '  return out.toString();',
      '}',
    ],
    python: [
      'def bwt(w):',
      "    s = w + '$'",
      '    n = len(s)',
      '    rotations = [s[i:] + s[:i] for i in range(n)]',
      '    rotations.sort()',
      "    return ''.join(r[-1] for r in rotations)",
    ],
    // PSEUDOCODE in BwtVisualizer.jsx (4 lines, verbatim):
    //   1 '# BWT: sort the rotations of w$, read the last column'
    //   2 "list every rotation of w$ — the sentinel $ sorts before 'a'"
    //   3 'place the rotations in sorted order, one per step'
    //   4 'BWT = the last character of each sorted rotation'
    // Line 1 is the header comment -> 0. Line 2 -> the
    // rotations loop; line 3 -> the sort; line 4 -> the
    // last-character append.
    lineMapJava: [0, 6, 8, 11],
    lineMapPython: [0, 4, 5, 6],
  },
};
