import { useState } from 'react';
import SortingVisualizer from './components/SortingVisualizer.jsx';
import ArrayVisualizer from './components/ArrayVisualizer.jsx';

const TABS = [
  { key: 'sorting', label: 'Sorting' },
  { key: 'search', label: 'Search' },
];

export default function App() {
  const [tab, setTab] = useState('sorting');

  return (
    <div className="app">
      <header className="app-header">
        <h1>DSA Visualizer</h1>
        <nav className="tabs" aria-label="Topics">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={tab === t.key ? 'active' : ''}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="app-main">
        {tab === 'sorting' ? <SortingVisualizer /> : <ArrayVisualizer />}
      </main>

      <footer className="app-footer">
        Learn data structures visually — backend: Spring Boot, frontend:
        React.
      </footer>
    </div>
  );
}
