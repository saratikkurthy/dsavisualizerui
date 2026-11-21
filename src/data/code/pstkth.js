// Code listings for the Persistent K-th Smallest module
// (Phase 27) — one segment-tree version per prefix over the
// compressed values; a k-th query walks two versions down.
// Keys are the PSEUDOCODE subkeys in PstKthVisualizer.jsx.
// lineMapJava / lineMapPython map pseudocode line i+1 to the code
// line that performs that action (1-based), or 0 for a comment-only
// line. The lineMaps are filled in once the visualizer's real
// PSEUDOCODE lands (Phase 26 lesson: the A/B pseudocode line
// counts differ from first drafts) — see the coordinator note.
// The demo (PHASE27-DESIGN.md §A1) is array [3,1,4,1,5,9,2,6],
// queries ([1,5], k=3) and ([0,7], k=6). Compressed values
// [1,2,3,4,5,6,9]. 32 persistent nodes; version roots
// [0,1,5,9,13,17,21,24,28]. Query 1 -> 4 (walk (0,6,left=3)
// -> (0,3,left=2) -> (2,3,left=0)). Query 2 -> 5 (walk
// (0,6,left=5) -> (4,6,left=2) -> (4,5,left=1)). Trace: 8 steps.
// Node 0 is the shared null node (count 0, children 0) —
// versions are built by updates from it, never by building a
// full empty tree: each update creates exactly the nodes on
// its path (4 per element, 3 for the value 9 whose path is
// [0,6] -> [4,6] -> [6,6]), which is what makes the roots
// [0,1,5,9,13,17,21,24,28] and the total 32.

export const CODE = {
  pstkth: {
    java: [
      'int[] left, right, cnt;',
      'int nodeCount = 1;',
      'int[] roots;',
      'int[] vals;',
      '',
      'int update(int prev, int l, int r, int pos) {',
      '  int v = nodeCount++;',
      '  left[v] = left[prev];',
      '  right[v] = right[prev];',
      '  cnt[v] = cnt[prev] + 1;',
      '  if (l != r) {',
      '    int mid = (l + r) / 2;',
      '    if (pos <= mid) left[v] = update(left[prev], l, mid, pos);',
      '    else right[v] = update(right[prev], mid + 1, r, pos);',
      '  }',
      '  return v;',
      '}',
      '',
      'void buildVersions(int[] a) {',
      '  vals = Arrays.stream(a).distinct().sorted().toArray();',
      '  roots = new int[a.length + 1];',
      '  roots[0] = 0;',
      '  for (int i = 0; i < a.length; i++) {',
      '    int pos = Arrays.binarySearch(vals, a[i]);',
      '    roots[i + 1] = update(roots[i], 0, vals.length - 1, pos);',
      '  }',
      '}',
      '',
      'int kth(int u, int v, int l, int r, int k) {',
      '  if (l == r) return vals[l];',
      '  int mid = (l + r) / 2;',
      '  int leftCount = cnt[left[v]] - cnt[left[u]];',
      '  if (k <= leftCount) return kth(left[u], left[v], l, mid, k);',
      '  return kth(right[u], right[v], mid + 1, r, k - leftCount);',
      '}',
      '',
      'int query(int l, int r, int k) {',
      '  return kth(roots[l], roots[r + 1], 0, vals.length - 1, k);',
      '}',
    ],
    python: [
      'left, right, cnt = [0], [0], [0]',
      'roots, vals = [0], []',
      '',
      'def update(prev, l, r, pos):',
      '    v = len(cnt)',
      '    left.append(left[prev])',
      '    right.append(right[prev])',
      '    cnt.append(cnt[prev] + 1)',
      '    if l != r:',
      '        mid = (l + r) // 2',
      '        if pos <= mid:',
      '            left[v] = update(left[prev], l, mid, pos)',
      '        else:',
      '            right[v] = update(right[prev], mid + 1, r, pos)',
      '    return v',
      '',
      'def build_versions(a):',
      '    global vals',
      '    vals = sorted(set(a))',
      '    comp = {x: i for i, x in enumerate(vals)}',
      '    roots.clear()',
      '    roots.append(0)',
      '    for x in a:',
      '        roots.append(update(roots[-1], 0, len(vals) - 1, comp[x]))',
      '    return roots',
      '',
      'def kth(u, v, l, r, k):',
      '    if l == r:',
      '        return vals[l]',
      '    mid = (l + r) // 2',
      '    left_count = cnt[left[v]] - cnt[left[u]]',
      '    if k <= left_count:',
      '        return kth(left[u], left[v], l, mid, k)',
      '    return kth(right[u], right[v], mid + 1, r, k - left_count)',
      '',
      'def query(l, r, k):',
      '    return kth(roots[l], roots[r + 1], 0, len(vals) - 1, k)',
    ],
    // PSEUDOCODE in PstKthVisualizer.jsx (2 lines, verbatim):
    //   1 'build versions: root[i] = update(root[i−1], a[i]) — copy O(log n) nodes on the path, share the rest'
    //   2 'kth(u, v, k): leftCount = count(left[v]) − count(left[u]); k ≤ leftCount → go left, else go right with k − leftCount'
    // Line 1 -> the roots[i+1] = update(...) assignment;
    // line 2 -> the leftCount computation.
    lineMapJava: [25, 32],
    lineMapPython: [24, 31],
  },
};
