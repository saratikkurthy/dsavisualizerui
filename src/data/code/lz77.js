// Code listings for the LZ77 Compression module (Phase 28) —
// scan left to right, replacing each position with the longest
// match in the window so far (offset, length, next char).
// Keys are the PSEUDOCODE subkeys in Lz77Visualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The demo (PHASE28-DESIGN.md §A) is word "abracadabra":
// tokens (0,0,'a'), (0,0,'b'), (0,0,'r'), (3,1,'c'), (2,1,'d'),
// (7,4,END). The longest match wins; ties go to the SMALLEST
// offset (the strict `>` keeps the first offset found) and
// overlap is allowed (the match may read into the region being
// emitted). Trace: 7 steps (6 token + 1 final).

export const CODE = {
  lz77: {
    java: [
      'List<int[]> lz77(String s) {',
      '  List<int[]> tokens = new ArrayList<>();',
      '  int i = 0;',
      '  while (i < s.length()) {',
      '    int bestLen = 0;',
      '    int bestOff = 0;',
      '    for (int off = 1; off <= i; off++) {',
      '      int len = 0;',
      '      while (i + len < s.length()',
      '          && s.charAt(i + len) == s.charAt(i - off + len)) {',
      '        len++;',
      '      }',
      '      if (len > bestLen) {',
      '        bestLen = len;',
      '        bestOff = off;',
      '      }',
      '    }',
      '    if (bestLen == 0) {',
      '      tokens.add(new int[]{0, 0, s.charAt(i)});',
      '      i++;',
      '    } else {',
      '      int next = i + bestLen < s.length() ? s.charAt(i + bestLen) : 0;',
      '      tokens.add(new int[]{bestOff, bestLen, next});',
      '      i += bestLen + 1;',
      '    }',
      '  }',
      '  return tokens;',
      '}',
    ],
    python: [
      'def lz77(s):',
      '    tokens = []',
      '    i = 0',
      '    while i < len(s):',
      '        best_len, best_off = 0, 0',
      '        for off in range(1, i + 1):',
      '            length = 0',
      '            while (i + length < len(s)',
      '                   and s[i + length] == s[i - off + length]):',
      '                length += 1',
      '            if length > best_len:',
      '                best_len, best_off = length, off',
      '        if best_len == 0:',
      "            tokens.append((0, 0, s[i]))",
      '            i += 1',
      '        else:',
      "            nxt = s[i + best_len] if i + best_len < len(s) else ''",
      '            tokens.append((best_off, best_len, nxt))',
      '            i += best_len + 1',
      '    return tokens',
    ],
    // PSEUDOCODE in Lz77Visualizer.jsx (3 lines, verbatim):
    //   1 '# LZ77: replace repeats with (offset, length, next char) tokens'
    //   2 'emit a token at each position: (0, 0, c) for a new character, (offset, length, next) for a match'
    //   3 'the longest match wins; ties go to the smallest offset; overlap is allowed'
    // Line 1 is the header comment -> 0. Line 2 -> the token
    // emission (the literal branch); line 3 -> the longest-match
    // search (the strict `>` keeps the smallest offset on ties).
    lineMapJava: [0, 19, 13],
    lineMapPython: [0, 14, 11],
  },
};
