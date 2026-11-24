// Code listings for the Bitap (Shift-Or) module (Phase 28) —
// bit-parallel pattern matching: one mask per pattern
// character, then shift-and-or a state register per text
// character. Keys are the PSEUDOCODE subkeys in
// BitapVisualizer.jsx. lineMapJava / lineMapPython map
// pseudocode line i+1 to the code line that performs that action
// (1-based), or 0 for a comment-only line. The demo
// (PHASE28-DESIGN.md §A) is text "xabcy", pattern "abc" (m=3):
// masks a=110, b=101, c=011, other=111 (LSB = pattern position
// 0); S per char x=111, a=110, b=101, c=011 (MATCH), y=111.
// Match "abc" at [1,3], ends at index 3. Trace: 6 steps
// (1 build + 5 chars).

export const CODE = {
  bitap: {
    java: [
      'List<Integer> bitap(String text, String pattern) {',
      '  int m = pattern.length();',
      '  int[] mask = new int[128];',
      '  Arrays.fill(mask, (1 << m) - 1);',
      '  for (int j = 0; j < m; j++) {',
      '    mask[pattern.charAt(j)] &= ~(1 << j);',
      '  }',
      '  int s = (1 << m) - 1;',
      '  List<Integer> matches = new ArrayList<>();',
      '  for (int i = 0; i < text.length(); i++) {',
      '    s = ((s << 1) | mask[text.charAt(i)]) & ((1 << m) - 1);',
      '    if ((s & (1 << (m - 1))) == 0) {',
      '      matches.add(i - m + 1);',
      '    }',
      '  }',
      '  return matches;',
      '}',
    ],
    python: [
      'def bitap(text, pattern):',
      '    m = len(pattern)',
      '    all_ones = (1 << m) - 1',
      '    mask = {}',
      '    for j, ch in enumerate(pattern):',
      '        mask[ch] = mask.get(ch, all_ones) & ~(1 << j)',
      '    s = all_ones',
      '    matches = []',
      '    for i, ch in enumerate(text):',
      '        s = ((s << 1) | mask.get(ch, all_ones)) & all_ones',
      '        if s & (1 << (m - 1)) == 0:',
      '            matches.append(i - m + 1)',
      '    return matches',
    ],
    // PSEUDOCODE in BitapVisualizer.jsx (4 lines, verbatim):
    //   1 '# bitap (shift-or): find the pattern with bit-parallel masks'
    //   2 'build one mask per pattern character (bit i = 0 where the character matches position i)'
    //   3 'shift S left and OR the mask of the text character; a 0 in the top bit means a match ends here'
    //   4 'a match at [i−m+1, i] is reported when the top bit clears'
    // Line 1 is the header comment -> 0. Line 2 -> the mask
    // build; line 3 -> the shift-and-or; line 4 -> the match
    // test and report.
    lineMapJava: [0, 6, 11, 12],
    lineMapPython: [0, 6, 10, 11],
  },
};
