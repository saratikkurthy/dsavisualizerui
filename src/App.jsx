import { useEffect, useState } from 'react';
import SortingVisualizer from './components/SortingVisualizer.jsx';
import StackVisualizer from './components/StackVisualizer.jsx';
import QueueVisualizer from './components/QueueVisualizer.jsx';
import LinkedListVisualizer from './components/LinkedListVisualizer.jsx';
import BstVisualizer from './components/BstVisualizer.jsx';
import HeapVisualizer from './components/HeapVisualizer.jsx';
import SegmentTreeVisualizer from './components/SegmentTreeVisualizer.jsx';
import HashTableVisualizer from './components/HashTableVisualizer.jsx';
import GraphVisualizer from './components/GraphVisualizer.jsx';
import PathfindingVisualizer from './components/PathfindingVisualizer.jsx';
import AvlVisualizer from './components/AvlVisualizer.jsx';
import RedBlackVisualizer from './components/RedBlackVisualizer.jsx';
import TrieVisualizer from './components/TrieVisualizer.jsx';
import StringMatchingVisualizer from './components/StringMatchingVisualizer.jsx';
import DPVisualizer from './components/DPVisualizer.jsx';
import BacktrackingVisualizer from './components/BacktrackingVisualizer.jsx';
import ArrayVisualizer from './components/ArrayVisualizer.jsx';
import QuizVisualizer from './components/QuizVisualizer.jsx';
import ChallengeVisualizer from './components/ChallengeVisualizer.jsx';
import ExamVisualizer from './components/ExamVisualizer.jsx';
import ReviewVisualizer from './components/ReviewVisualizer.jsx';
import LearningPathVisualizer from './components/LearningPathVisualizer.jsx';
import AnalyticsVisualizer from './components/AnalyticsVisualizer.jsx';
import ComplexityVisualizer from './components/ComplexityVisualizer.jsx';
import LectureVisualizer from './components/LectureVisualizer.jsx';
import ProgressVisualizer from './components/ProgressVisualizer.jsx';
import { getLastModule, setLastModule } from './lib/progress.js';
import { parseShareParams, decodeSharedProgress } from './lib/shareLink.js';

const MODULES = [
  { key: 'sorting', label: 'Sorting', Component: SortingVisualizer },
  { key: 'stack', label: 'Stack', Component: StackVisualizer },
  { key: 'queue', label: 'Queue', Component: QueueVisualizer },
  { key: 'list', label: 'Linked List', Component: LinkedListVisualizer },
  { key: 'bst', label: 'BST', Component: BstVisualizer },
  { key: 'heap', label: 'Heap', Component: HeapVisualizer },
  { key: 'segmenttree', label: 'Segment Tree', Component: SegmentTreeVisualizer },
  { key: 'hash', label: 'Hash Table', Component: HashTableVisualizer },
  { key: 'graph', label: 'Graph', Component: GraphVisualizer },
  { key: 'pathfinding', label: 'Pathfinding', Component: PathfindingVisualizer },
  { key: 'avl', label: 'AVL', Component: AvlVisualizer },
  { key: 'rbt', label: 'Red-Black', Component: RedBlackVisualizer },
  { key: 'trie', label: 'Trie', Component: TrieVisualizer },
  { key: 'string', label: 'String Matching', Component: StringMatchingVisualizer },
  { key: 'dp', label: 'DP', Component: DPVisualizer },
  { key: 'backtracking', label: 'Backtracking', Component: BacktrackingVisualizer },
  { key: 'search', label: 'Search', Component: ArrayVisualizer },
  { key: 'quiz', label: 'Quiz', Component: QuizVisualizer },
  { key: 'challenge', label: 'Challenge', Component: ChallengeVisualizer },
  { key: 'exam', label: 'Exam', Component: ExamVisualizer },
  { key: 'review', label: 'Review', Component: ReviewVisualizer },
  { key: 'learningpath', label: 'Learning Path', Component: LearningPathVisualizer },
  { key: 'analytics', label: 'Analytics', Component: AnalyticsVisualizer },
  { key: 'complexity', label: 'Complexity', Component: ComplexityVisualizer },
  { key: 'lectures', label: 'Lectures', Component: LectureVisualizer },
  { key: 'progress', label: 'My Progress', Component: ProgressVisualizer },
];

// Modules that take a comma-separated input (and therefore accept
// initialInput). Quiz and Lectures take none.
const INPUT_MODULES = new Set([
  'sorting',
  'stack',
  'queue',
  'list',
  'bst',
  'heap',
  'segmenttree',
  'hash',
  'graph',
  'pathfinding',
  'avl',
  'rbt',
  'trie',
  'string',
  'dp',
  'backtracking',
  'search',
]);

export default function App() {
  // Theme (Phase 11, auto-detect Phase 13, 4-theme cycle Phase 15):
  // stored in localStorage ('dsa-theme') when the user picks one;
  // otherwise the OS preference (prefers-color-scheme) decides the
  // first load, and OS changes are followed until the user picks a
  // theme. Applied via a data-theme attribute on the root element.
  // The stored choice is written ONLY by the toggle — an OS-derived
  // theme is never persisted, so it keeps following the OS.
  // Cycle: dark → light → solarized → highcontrast → dark.
  const THEMES = ['dark', 'light', 'solarized', 'highcontrast'];
  const THEME_LABELS = {
    dark: 'Dark',
    light: 'Light',
    solarized: 'Solarized',
    highcontrast: 'High contrast',
  };
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('dsa-theme');
      if (THEMES.includes(saved)) return saved;
    } catch {
      // Storage unavailable — fall through to the OS preference.
    }
    try {
      if (
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: light)').matches
      ) {
        return 'light';
      }
    } catch {
      // matchMedia unavailable — fall through to dark.
    }
    return 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Follow OS theme changes, but only while the user has no stored
  // preference — once they pick a theme with the toggle, the OS
  // stops overriding it.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    function onChange(e) {
      try {
        const saved = localStorage.getItem('dsa-theme');
        // Any stored theme (all four) means the user has picked —
        // only an absent value keeps following the OS.
        if (THEMES.includes(saved)) return;
      } catch {
        // Storage unavailable — follow the OS.
      }
      setTheme(e.matches ? 'light' : 'dark');
    }
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  function toggleTheme() {
    const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    setTheme(next);
    try {
      localStorage.setItem('dsa-theme', next);
    } catch {
      // Storage unavailable — the theme just does not persist.
    }
  }

  // The theme the toggle switches TO (the button shows the target,
  // Phase 11 convention) and its label.
  const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  const nextThemeLabel = THEME_LABELS[nextTheme];

  // Help overlay (Phase 15): '?' opens it, Esc closes it. The
  // keypress is ignored while focus is in an input, textarea,
  // select or contentEditable element, so typing '?' in a field
  // never opens the overlay. The header "?" button opens it too.
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setHelpOpen(false);
        return;
      }
      if (e.key !== '?') return;
      const target = e.target;
      const tag = target && target.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        (target && target.isContentEditable)
      ) {
        return;
      }
      setHelpOpen(true);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Shared progress (Phase 12): a ?shared= link opens My Progress
  // in a read-only, anonymous view (rendered from the URL, not
  // from local progress). A bad / unparseable param decodes to
  // null and is ignored — the normal view loads instead.
  const [sharedProgress] = useState(() => {
    try {
      const params = parseShareParams();
      return params.shared ? decodeSharedProgress(params.shared) : null;
    } catch {
      return null;
    }
  });

  // A share link (?module=graph&...) opens that module; a shared
  // progress link (?shared=...) opens My Progress; otherwise
  // reopen the last-visited module (saved progress); fall back to
  // Sorting when nothing was saved or the saved key is not a module.
  const [module, setModule] = useState(() => {
    if (sharedProgress) return 'progress';
    const shared = parseShareParams().module;
    if (shared && MODULES.some((m) => m.key === shared)) return shared;
    const last = getLastModule();
    return MODULES.some((m) => m.key === last) ? last : 'sorting';
  });
  // PWA update banner (Phase 12): src/lib/pwa.js dispatches a
  // 'pwa-update-available' event when the service worker finds a
  // new build; the banner offers a Reload that activates it.
  // The Reload handler must NOT reload the page itself — the
  // library reloads once the new worker takes control (see the
  // handler below); an immediate reload races the activation
  // and the old worker serves the old bundle again.
  const [pwaUpdate, setPwaUpdate] = useState(null);

  useEffect(() => {
    function onPwaUpdate(e) {
      setPwaUpdate(e.detail || {});
    }
    window.addEventListener('pwa-update-available', onPwaUpdate);
    return () =>
      window.removeEventListener('pwa-update-available', onPwaUpdate);
  }, []);

  // Preset input from a lecture "Try it live" click. `key` is a
  // counter that increments on every Try-it click; passing it as
  // the visualizer's React key forces a remount, which is what
  // makes the new initialInput take effect (no useEffect needed).
  const [preset, setPreset] = useState({ module: null, input: null, key: 0 });

  const active =
    MODULES.find((m) => m.key === module) ?? MODULES[0];
  const ActiveComponent = active.Component;

  function goToModule(key) {
    setModule(key);
    setLastModule(key);
  }

  function handleTryIt(targetModule, input) {
    setPreset((p) => ({ module: targetModule, input, key: p.key + 1 }));
    goToModule(targetModule);
  }

  // Only hand the preset input to the module it was meant for;
  // every other module falls back to its own default.
  const initialInput =
    preset.module === module && INPUT_MODULES.has(module)
      ? preset.input
      : undefined;

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-top">
          <h1>DSA Visualizer</h1>
          <div className="app-header-actions">
            {/* Help button (Phase 15): opens the shortcuts overlay.
                '?' on the keyboard does the same; Esc closes it. */}
            <button
              type="button"
              className="help-button"
              onClick={() => setHelpOpen(true)}
              aria-label="Keyboard shortcuts"
              title="Keyboard shortcuts (?)"
            >
              ?
            </button>
            {/* Theme toggle (Phase 11): shows the theme it switches
                TO — sun + "Light" while dark, moon + "Dark" while
                light; text label only for the Solarized and
                High contrast steps (Phase 15). */}
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${nextThemeLabel.toLowerCase()} theme`}
              title={`Switch to ${nextThemeLabel.toLowerCase()} theme`}
            >
              {nextTheme === 'light' ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
              ) : nextTheme === 'dark' ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" />
                </svg>
              ) : null}
              {nextThemeLabel}
            </button>
          </div>
        </div>
        <nav className="tabs" aria-label="Topics">
          {MODULES.map((m) => (
            <button
              key={m.key}
              type="button"
              className={module === m.key ? 'active' : ''}
              onClick={() => goToModule(m.key)}
            >
              {m.label}
            </button>
          ))}
        </nav>
        {pwaUpdate && (
          <div className="pwa-banner" role="status">
            <span>New version available.</span>
            <button
              type="button"
              className="primary"
              onClick={async () => {
                // Activate the new service worker. updateSW(true)
                // reloads the page ITSELF once the new worker takes
                // control (the library listens for the 'controlling'
                // event) — do NOT reload here: an immediate reload
                // races the activation, the old worker serves the
                // old bundle again, and the banner (and the old
                // build) never go away. That race is what kept My
                // Progress crashing after Phase 15 deployed — the
                // browser kept running the Phase 14 bundle.
                try {
                  if (typeof pwaUpdate.updateSW === 'function') {
                    await pwaUpdate.updateSW(true);
                    return;
                  }
                } catch {
                  // Fall through to the reload.
                }
                window.location.reload();
              }}
            >
              Reload
            </button>
            <button type="button" onClick={() => setPwaUpdate(null)}>
              Dismiss
            </button>
          </div>
        )}
      </header>

      <main className="app-main">
        <ActiveComponent
          key={preset.key}
          initialInput={initialInput}
          onTryIt={handleTryIt}
          onGoToModule={goToModule}
          sharedProgress={sharedProgress}
        />
      </main>

      <footer className="app-footer">
        Learn data structures visually — backend: Spring Boot, frontend:
        React.
      </footer>

      {/* Keyboard shortcuts overlay (Phase 15). Clicking the dimmed
          backdrop or pressing Esc closes it. */}
      {helpOpen && (
        <div
          className="help-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Keyboard shortcuts"
          onClick={(e) => {
            if (e.target === e.currentTarget) setHelpOpen(false);
          }}
        >
          <div className="help-card">
            <h2>Keyboard shortcuts</h2>
            <ul className="help-list">
              <li>
                <kbd>Space</kbd> — play / pause the trace
              </li>
              <li>
                <kbd>←</kbd> / <kbd>→</kbd> — step back / forward
              </li>
              <li>
                <kbd>?</kbd> — this help
              </li>
              <li>
                <kbd>Esc</kbd> — close
              </li>
            </ul>
            <button
              type="button"
              className="primary"
              onClick={() => setHelpOpen(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
