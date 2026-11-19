import { useState } from 'react';
import SortingVisualizer from './components/SortingVisualizer.jsx';
import StackVisualizer from './components/StackVisualizer.jsx';
import QueueVisualizer from './components/QueueVisualizer.jsx';
import LinkedListVisualizer from './components/LinkedListVisualizer.jsx';
import BstVisualizer from './components/BstVisualizer.jsx';
import HeapVisualizer from './components/HeapVisualizer.jsx';
import HashTableVisualizer from './components/HashTableVisualizer.jsx';
import GraphVisualizer from './components/GraphVisualizer.jsx';
import AvlVisualizer from './components/AvlVisualizer.jsx';
import TrieVisualizer from './components/TrieVisualizer.jsx';
import DPVisualizer from './components/DPVisualizer.jsx';
import ArrayVisualizer from './components/ArrayVisualizer.jsx';
import QuizVisualizer from './components/QuizVisualizer.jsx';
import LectureVisualizer from './components/LectureVisualizer.jsx';
import ProgressVisualizer from './components/ProgressVisualizer.jsx';
import { getLastModule, setLastModule } from './lib/progress.js';

const MODULES = [
  { key: 'sorting', label: 'Sorting', Component: SortingVisualizer },
  { key: 'stack', label: 'Stack', Component: StackVisualizer },
  { key: 'queue', label: 'Queue', Component: QueueVisualizer },
  { key: 'list', label: 'Linked List', Component: LinkedListVisualizer },
  { key: 'bst', label: 'BST', Component: BstVisualizer },
  { key: 'heap', label: 'Heap', Component: HeapVisualizer },
  { key: 'hash', label: 'Hash Table', Component: HashTableVisualizer },
  { key: 'graph', label: 'Graph', Component: GraphVisualizer },
  { key: 'avl', label: 'AVL', Component: AvlVisualizer },
  { key: 'trie', label: 'Trie', Component: TrieVisualizer },
  { key: 'dp', label: 'DP', Component: DPVisualizer },
  { key: 'search', label: 'Search', Component: ArrayVisualizer },
  { key: 'quiz', label: 'Quiz', Component: QuizVisualizer },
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
  'hash',
  'graph',
  'avl',
  'trie',
  'dp',
  'search',
]);

export default function App() {
  // Reopen the last-visited module (saved progress); fall back to
  // Sorting when nothing was saved or the saved key is not a module.
  const [module, setModule] = useState(() => {
    const last = getLastModule();
    return MODULES.some((m) => m.key === last) ? last : 'sorting';
  });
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
        <h1>DSA Visualizer</h1>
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
      </header>

      <main className="app-main">
        <ActiveComponent
          key={preset.key}
          initialInput={initialInput}
          onTryIt={handleTryIt}
        />
      </main>

      <footer className="app-footer">
        Learn data structures visually — backend: Spring Boot, frontend:
        React.
      </footer>
    </div>
  );
}
