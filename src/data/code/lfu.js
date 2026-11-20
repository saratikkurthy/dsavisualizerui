// Code listings for the LFU Cache module (Phase 20).
// The subkey is the module key 'lfu' — the pseudocode is the
// verbatim block from PHASE20-DESIGN.md §A2 (the algorithms agent
// builds LfuCacheVisualizer in parallel; this file does not wait
// for it). lineMap[i] maps pseudocode line i+1 to the code line
// that performs that action (1-based), or 0 for a comment-only
// line. Standard LFU: evict the lowest frequency, ties broken by
// least recently used within that frequency; a get on a missing
// key returns -1 and changes nothing; a put on an existing key
// updates the value and bumps its frequency.

export const CODE = {
  lfu: {
    java: [
      'int get(int k) {',
      '  if (!values.containsKey(k)) return -1;',
      '  int f = freq.get(k);',
      '  freqLists.get(f).remove(k);',
      '  freq.put(k, f + 1);',
      '  freqLists.computeIfAbsent(f + 1, x -> new LinkedHashSet<>()).add(k);',
      '  if (f == minFreq && freqLists.get(f).isEmpty()) minFreq++;',
      '  return values.get(k);',
      '}',
      '',
      'void put(int k, int v) {',
      '  if (values.containsKey(k)) { values.put(k, v); get(k); return; }',
      '  if (values.size() == capacity) {',
      '    int evict = freqLists.get(minFreq).iterator().next();',
      '    freqLists.get(minFreq).remove(evict);',
      '    values.remove(evict); freq.remove(evict);',
      '  }',
      '  values.put(k, v);',
      '  freq.put(k, 1);',
      '  freqLists.computeIfAbsent(1, x -> new LinkedHashSet<>()).add(k);',
      '  minFreq = 1;',
      '}',
    ],
    python: [
      'def get(k):',
      '    global min_freq',
      '    if k not in values: return -1',
      '    f = freq[k]',
      '    freq_lists[f].discard(k)',
      '    freq[k] = f + 1',
      '    freq_lists.setdefault(f + 1, set()).add(k)',
      '    if f == min_freq and not freq_lists[f]: min_freq = f + 1',
      '    return values[k]',
      '',
      'def put(k, v):',
      '    global min_freq',
      '    if k in values: values[k] = v; get(k); return',
      '    if len(values) == capacity:',
      '        evict = next(iter(freq_lists[min_freq]))',
      '        freq_lists[min_freq].discard(evict)',
      '        del values[evict]; del freq[evict]',
      '    values[k] = v',
      '    freq[k] = 1',
      '    freq_lists.setdefault(1, set()).add(k)',
      '    min_freq = 1',
    ],
    lineMapJava: [0, 2, 5, 14, 19, 8],
    lineMapPython: [0, 3, 6, 15, 19, 9],
  },
};
