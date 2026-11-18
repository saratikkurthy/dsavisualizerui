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
import ArrayVisualizer from './components/ArrayVisualizer.jsx';
import QuizVisualizer from './components/QuizVisualizer.jsx';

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
  { key: 'search', label: 'Search', Component: ArrayVisualizer },
  { key: 'quiz', label: 'Quiz', Component: QuizVisualizer },
];

export default function App() {
  const [module, setModule] = useState('sorting');

  const active =
    MODULES.find((m) => m.key === module) ?? MODULES[0];
  const ActiveComponent = active.Component;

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
              onClick={() => setModule(m.key)}
            >
              {m.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="app-main">
        <ActiveComponent />
      </main>

      <footer className="app-footer">
        Learn data structures visually — backend: Spring Boot, frontend:
        React.
      </footer>
    </div>
  );
}
