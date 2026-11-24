// Grouped navigation (Phase 30) — tabs + icon tiles.
//
// The old nav was one flat row of 97 buttons. The 97 MODULES keys
// (App.jsx, order unchanged) now live in 12 tabs; each tab shows a
// tile grid for its group, and a tile click runs the module through
// the same goToModule path the old buttons used.
//
// GROUPING TABLE — every MODULES key in exactly one group (97 total).
// Audit: sorting 1, searching 1, stacks 4, trees 7, graphs 16,
// dp 1, strings 19, matrices 6, range 13, hashing 3, spatial 7,
// study 19. 1+1+4+7+16+1+19+6+13+3+7+19 = 97.
//   sorting:    sorting
//   searching:  search
//   stacks:     stack, queue, list, skiplist
//   trees:      bst, btree, heap, avl, rbt, trie, suffixtrie
//   graphs:     graph, prim, kruskal, boruvka, bidijkstra, ch, yen,
//               traffic, tsp, scc, bridges, maxflow, hopcroftkarp,
//               mincostflow, hungarian, pathfinding
//   dp:         dp
//   strings:    string, huffman, suffixarray, sam, samlcs, eertree,
//               lcpkasai, ahocorasick, ahocorasick2, manacher, bwt,
//               lz77, bitap, invertedindex, tfidf, pagerank, geohash,
//               backtracking, sudoku
//   matrices:   rotatematrix, spiralorder, matrixmult, search2d,
//               setzeroes, wordsearch
//   range:      segmenttree, lazyseg, sqrtdecomp, sqrtdecomp2, mos,
//               sparsetable, hld, centroid, persistentseg, pstkth,
//               bit2d, implicittreap, cartesiantree
//   hashing:    hash, lru, lfu
//   spatial:    quadtree, kdtree, rtree, convexhull, closestpair,
//               linesweep, voronoi
//   study:      quiz, focus, challenge, exam, review, learningpath,
//               analytics, complexity, systemdesign, googlemaps,
//               mapsscale, lectures, flashcards, problems, notes,
//               progress, cheatsheet, interviewpacks, studydashboard
//
// Descriptors come from existing data, never invented: algorithm
// modules show their complexity entry ("Time … · Space …") or,
// when the module is itself a complexity group, the leaf count
// ("11 algorithms"); study modules show a short functional line
// describing what the module already does, with counts only where
// they are verified totals (exam 85/68, lectures 460/83,
// problems 220, learning path 17 steps).
//
// Icons are inline SVG only (no icon library — npm install is
// proxy-blocked here), one per group, reused across its tiles.
// Tile accents are theme variables (--group-<id>, defined per
// theme in App.css :root and product.css) — no hard-coded
// colours on tiles or tabs.

import { COMPLEXITY_DATA } from '../data/complexityData.js';

export const TOPIC_GROUPS = [
  { id: 'sorting', label: 'Sorting', keys: ['sorting'] },
  { id: 'searching', label: 'Searching', keys: ['search'] },
  {
    id: 'stacks',
    label: 'Stacks & Lists',
    keys: ['stack', 'queue', 'list', 'skiplist'],
  },
  {
    id: 'trees',
    label: 'Trees',
    keys: ['bst', 'btree', 'heap', 'avl', 'rbt', 'trie', 'suffixtrie'],
  },
  {
    id: 'graphs',
    label: 'Graphs',
    keys: [
      'graph',
      'prim',
      'kruskal',
      'boruvka',
      'bidijkstra',
      'ch',
      'yen',
      'traffic',
      'tsp',
      'scc',
      'bridges',
      'maxflow',
      'hopcroftkarp',
      'mincostflow',
      'hungarian',
      'pathfinding',
    ],
  },
  { id: 'dp', label: 'DP', keys: ['dp'] },
  {
    id: 'strings',
    label: 'Strings',
    keys: [
      'string',
      'huffman',
      'suffixarray',
      'sam',
      'samlcs',
      'eertree',
      'lcpkasai',
      'ahocorasick',
      'ahocorasick2',
      'manacher',
      'bwt',
      'lz77',
      'bitap',
      'invertedindex',
      'tfidf',
      'pagerank',
      'geohash',
      'backtracking',
      'sudoku',
    ],
  },
  {
    id: 'matrices',
    label: 'Matrices',
    keys: [
      'rotatematrix',
      'spiralorder',
      'matrixmult',
      'search2d',
      'setzeroes',
      'wordsearch',
    ],
  },
  {
    id: 'range',
    label: 'Range Queries',
    keys: [
      'segmenttree',
      'lazyseg',
      'sqrtdecomp',
      'sqrtdecomp2',
      'mos',
      'sparsetable',
      'hld',
      'centroid',
      'persistentseg',
      'pstkth',
      'bit2d',
      'implicittreap',
      'cartesiantree',
    ],
  },
  { id: 'hashing', label: 'Hashing & Caching', keys: ['hash', 'lru', 'lfu'] },
  {
    id: 'spatial',
    label: 'Spatial & Geometry',
    keys: [
      'quadtree',
      'kdtree',
      'rtree',
      'convexhull',
      'closestpair',
      'linesweep',
      'voronoi',
    ],
  },
  {
    id: 'study',
    label: 'Study',
    keys: [
      'quiz',
      'focus',
      'challenge',
      'exam',
      'review',
      'learningpath',
      'analytics',
      'complexity',
      'systemdesign',
      'googlemaps',
      'mapsscale',
      'lectures',
      'flashcards',
      'problems',
      'notes',
      'progress',
      'cheatsheet',
      'interviewpacks',
      'studydashboard',
    ],
  },
];

export function groupOfModule(key) {
  const found = TOPIC_GROUPS.find((g) => g.keys.includes(key));
  // Every MODULES key is in the table; 'study' is only a guard so
  // a future module can never vanish from the nav silently.
  return found ? found.id : 'study';
}

// One-line descriptor for a module tile, from existing data.
const STUDY_DESCRIPTORS = {
  quiz: 'Practice rounds across every topic',
  focus: 'Quiz rounds on your weakest banks',
  challenge: 'Sprint and mock-interview challenges',
  exam: '85 questions · pass mark 68',
  review: 'Revisit your missed questions',
  learningpath: 'A guided path through 17 modules in order',
  analytics: 'Your usage trends and totals',
  complexity: 'Time and space for every algorithm',
  systemdesign: 'System design primer lectures',
  googlemaps: 'How Google Maps works · lectures',
  mapsscale: 'How Google Maps scales · lectures',
  lectures: '460 slides · 83 topics',
  flashcards: 'Flip cards for key concepts',
  problems: '220 interview problems',
  notes: 'Your per-module notes',
  progress: 'Scores, streaks and mastery',
  cheatsheet: 'Printable one-page reference',
  interviewpacks: 'Timed Google, Amazon and Meta packs',
  studydashboard: 'Weak-module drill plans and backup',
};

function formatTime(time) {
  if (typeof time === 'string') return time;
  if (time && typeof time === 'object') {
    // The headline figure: average when the entry has one, else
    // best, else worst (e.g. Bubble Sort O(n²), Quick Sort
    // O(n log n)).
    return time.average || time.best || time.worst || '';
  }
  return '';
}

export function descriptorFor(key) {
  for (const group of Object.values(COMPLEXITY_DATA)) {
    const entry = group[key];
    if (entry) {
      const time = formatTime(entry.time);
      return time
        ? `Time ${time} · Space ${entry.space}`
        : `Space ${entry.space}`;
    }
  }
  const group = COMPLEXITY_DATA[key];
  if (group) {
    const n = Object.keys(group).length;
    return `${n} algorithm${n === 1 ? '' : 's'}`;
  }
  return STUDY_DESCRIPTORS[key] || '';
}

// One inline SVG per group (stroke = currentColor, so the icon
// follows the tab/tile text colour in every theme).
function GroupIcon({ id }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  switch (id) {
    case 'sorting':
      return (
        <svg {...common}>
          <path d="M4 20V11M9 20V4M14 20v-6M19 20V8" />
        </svg>
      );
    case 'searching':
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
      );
    case 'stacks':
      return (
        <svg {...common}>
          <path d="M12 3l9 5-9 5-9-5 9-5z" />
          <path d="M3 13l9 5 9-5" />
        </svg>
      );
    case 'trees':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="2.2" />
          <circle cx="5" cy="19" r="2.2" />
          <circle cx="19" cy="19" r="2.2" />
          <path d="M11 7l-4.6 9.8M13 7l4.6 9.8" />
        </svg>
      );
    case 'graphs':
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="2.2" />
          <circle cx="18" cy="7" r="2.2" />
          <circle cx="12" cy="18" r="2.2" />
          <path d="M8.2 6.4l7.6.5M7 8l3.8 8M16.8 9l-3.6 7" />
        </svg>
      );
    case 'dp':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" />
        </svg>
      );
    case 'strings':
      return (
        <svg {...common}>
          <text
            x="12"
            y="17"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="currentColor"
            stroke="none"
          >
            Aa
          </text>
        </svg>
      );
    case 'matrices':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M12 4v16M4 12h16" />
        </svg>
      );
    case 'range':
      return (
        <svg {...common}>
          <path d="M4 6v12M4 6h4M4 18h4M20 6v12M20 6h-4M20 18h-4" />
          <path d="M8 12h8" />
        </svg>
      );
    case 'hashing':
      return (
        <svg {...common}>
          <path d="M9 4L7 20M17 4l-2 16M4 9h17M3 15h17" />
        </svg>
      );
    case 'spatial':
      return (
        <svg {...common}>
          <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case 'study':
    default:
      return (
        <svg {...common}>
          <path d="M2 9l10-5 10 5-10 5L2 9z" />
          <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9v5" />
        </svg>
      );
  }
}

// The tab bar: one tab per group, always visible so switching
// groups is one tap. A tab click opens that group's tiles.
export function TopicTabs({ groups, activeGroup, onSelectGroup }) {
  return (
    <nav className="topic-tabs" aria-label="Topic groups" role="tablist">
      {groups.map((g) => (
        <button
          key={g.id}
          type="button"
          role="tab"
          aria-selected={activeGroup === g.id}
          className={activeGroup === g.id ? 'active' : ''}
          onClick={() => onSelectGroup(g.id)}
        >
          <GroupIcon id={g.id} />
          {g.label}
        </button>
      ))}
    </nav>
  );
}

// The tile grid for the active group: one card per module with
// the group icon, the module title and a one-line descriptor.
// `modules` is already filtered (group + Favorites) by App.
export function TopicTiles({
  modules,
  activeGroup,
  activeModule,
  onSelectModule,
  favoritesOnly,
  favorites,
}) {
  const group = TOPIC_GROUPS.find((g) => g.id === activeGroup);
  // Favorites shows every favourited module at once (across
  // groups), so the heading and each tile's icon follow the
  // favourite's own group, not the active tab. (Integration
  // fix 2026-11-24: the old behaviour scoped Favorites to
  // the active tab and hid favourites in other groups.)
  const heading = favoritesOnly
    ? 'Favorites'
    : group
      ? group.label
      : 'Topics';
  if (modules.length === 0) {
    // Only reachable with Favorites on and nothing favourited
    // — every group has modules.
    return (
      <p className="note">
        No favorites yet — tap ★ on any visualizer.
      </p>
    );
  }
  return (
    <section aria-label={`${heading} modules`}>
      <h2 className="topic-group-heading">
        {heading}{' '}
        <span>
          ({modules.length} module{modules.length === 1 ? '' : 's'})
        </span>
      </h2>
      <div className="topic-tiles">
        {modules.map((m) => {
          const desc = descriptorFor(m.key);
          const tileGroup = favoritesOnly
            ? groupOfModule(m.key)
            : activeGroup;
          return (
            <button
              key={m.key}
              type="button"
              className={
                activeModule === m.key ? 'topic-tile active' : 'topic-tile'
              }
              data-group={tileGroup}
              aria-current={activeModule === m.key ? 'true' : undefined}
              onClick={() => onSelectModule(m.key)}
            >
              <span className="topic-tile-icon" aria-hidden="true">
                <GroupIcon id={tileGroup} />
              </span>
              <h3>{m.label}</h3>
              <p title={desc}>{desc}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
