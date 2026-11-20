// Code listings for the Geohash module (Phase 22).
// The subkey is the module key 'geohash' — the pseudocode is the
// verbatim block from PHASE22-DESIGN.md §A3. lineMap[i] maps
// pseudocode line i+1 to the code line that performs that action
// (1-based), or 0 for a comment-only line. Variant: interleaved
// bits, longitude first; base32 alphabet
// 0123456789bcdefghjkmnpqrstuvwxyz (no a, i, l, o). A bit is 1
// when the point lies in the upper half of the current range.

export const CODE = {
  geohash: {
    java: [
      'String geohash(double lat, double lon, int precision) {',
      '  double[] latRange = { -90.0, 90.0 }, lonRange = { -180.0, 180.0 };',
      '  String base32 = "0123456789bcdefghjkmnpqrstuvwxyz";',
      '  List<Integer> bits = new ArrayList<>();',
      '  StringBuilder out = new StringBuilder();',
      '  for (int i = 0; i < precision * 5; i++) {',
      '    if (i % 2 == 0) {',
      '      double mid = (lonRange[0] + lonRange[1]) / 2;',
      '      if (lon >= mid) { bits.add(1); lonRange[0] = mid; } else { bits.add(0); lonRange[1] = mid; }',
      '    } else {',
      '      double mid = (latRange[0] + latRange[1]) / 2;',
      '      if (lat >= mid) { bits.add(1); latRange[0] = mid; } else { bits.add(0); latRange[1] = mid; }',
      '    }',
      '    if (bits.size() == 5) {',
      '      int value = 0;',
      '      for (int b : bits) value = value * 2 + b;',
      '      out.append(base32.charAt(value));',
      '      bits.clear();',
      '    }',
      '  }',
      '  return out.toString();',
      '}',
    ],
    python: [
      'BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz"',
      '',
      'def geohash(lat, lon, precision=6):',
      '    lat_range = [-90.0, 90.0]; lon_range = [-180.0, 180.0]',
      '    bits = []',
      '    out = []',
      '    for i in range(precision * 5):',
      '        if i % 2 == 0:',
      '            mid = (lon_range[0] + lon_range[1]) / 2',
      '            if lon >= mid:',
      '                bits.append(1)',
      '                lon_range[0] = mid',
      '            else:',
      '                bits.append(0)',
      '                lon_range[1] = mid',
      '        else:',
      '            mid = (lat_range[0] + lat_range[1]) / 2',
      '            if lat >= mid:',
      '                bits.append(1)',
      '                lat_range[0] = mid',
      '            else:',
      '                bits.append(0)',
      '                lat_range[1] = mid',
      '        if len(bits) == 5:',
      '            value = 0',
      '            for b in bits:',
      '                value = value * 2 + b',
      '            out.append(BASE32[value])',
      '            bits = []',
      '    return "".join(out)',
    ],
    lineMapJava: [2, 6, 7, 10, 14],
    lineMapPython: [4, 7, 8, 16, 24],
  },
};
