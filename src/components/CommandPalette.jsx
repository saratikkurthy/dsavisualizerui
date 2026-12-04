import { useEffect, useRef, useState } from 'react';
import { LESSONS } from '../data/lessonsData.js';

// Ctrl+K command palette (Phase 35) — fuzzy search over guided
// lessons, visualizer modules and interview problems. Problems
// load lazily on first open (problemsData is ~2.9k lines; the
// same lazy-index pattern as the Phase 18 header search).
// Keyboard: ↑/↓ move, Enter selects, Esc closes. Selecting a
// problem opens the visualizer that teaches it.

function fuzzyScore(query, text) {
  const q = query.toLowerCase();
  const t = (text || '').toLowerCase();
  if (!q) return 0;
  const idx = t.indexOf(q);
  if (idx === 0) return 100;
  if (idx > 0) return 80 - Math.min(20, idx);
  // Subsequence match with a small bonus for consecutive hits.
  let qi = 0;
  let score = 0;
  let last = -2;
  for (let i = 0; i < t.length && qi < q.length; i += 1) {
    if (t[i] === q[qi]) {
      score += last === i - 1 ? 3 : 1;
      last = i;
      qi += 1;
    }
  }
  return qi === q.length ? 30 + score : -1;
}

function bestScore(query, fields) {
  let best = -1;
  for (const f of fields) {
    const s = fuzzyScore(query, f);
    if (s > best) best = s;
  }
  return best;
}

export default function CommandPalette({
  open,
  onClose,
  modules,
  onSelectModule,
  onOpenLesson,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [problems, setProblems] = useState(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Lazy-load the problems index on first open.
  useEffect(() => {
    if (!open || problems) return undefined;
    let cancelled = false;
    import('../data/problemsData.js')
      .then((mod) => {
        if (!cancelled) setProblems(mod.PROBLEMS || []);
      })
      .catch(() => {
        if (!cancelled) setProblems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [open, problems]);

  // Reset + focus on open.
  useEffect(() => {
    if (!open) return undefined;
    setQuery('');
    setActiveIndex(0);
    const t = setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 0);
    return () => clearTimeout(t);
  }, [open]);

  if (!open) return null;

  const q = query.trim();
  const lessonHits = LESSONS.map((l) => ({
    kind: 'lesson',
    id: l.id,
    title: l.title,
    detail: l.summary,
    score: q ? bestScore(q, [l.title, l.concept, l.summary]) : 1,
  }))
    .filter((r) => r.score >= 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  const moduleHits = (modules || [])
    .map((m) => ({
      kind: 'module',
      id: m.key,
      title: m.label,
      detail: 'Visualizer',
      score: q ? bestScore(q, [m.label, m.key]) : -1,
    }))
    .filter((r) => r.score >= 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
  const problemHits = (problems || [])
    .map((p) => ({
      kind: 'problem',
      id: p.id,
      title: p.title,
      detail: `${p.pattern} · ${p.difficulty}`,
      module: p.module,
      score: q ? bestScore(q, [p.title, p.pattern]) : -1,
    }))
    .filter((r) => r.score >= 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const groups = [
    { label: 'Lessons', items: lessonHits },
    { label: 'Visualizers', items: moduleHits },
    { label: 'Interview Problems', items: problemHits },
  ].filter((g) => g.items.length > 0);
  const flat = groups.flatMap((g) => g.items);
  const clampedActive = Math.max(0, Math.min(activeIndex, flat.length - 1));

  function select(item) {
    if (!item) return;
    onClose();
    if (item.kind === 'lesson') onOpenLesson(item.id);
    else if (item.kind === 'module') onSelectModule(item.id);
    else if (item.kind === 'problem') onSelectModule(item.module);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, flat.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      select(flat[clampedActive]);
    }
  }

  let flatPos = -1;

  return (
    <div
      className="palette-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Search lessons, visualizers and problems"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="palette-card">
        <input
          ref={inputRef}
          type="text"
          className="palette-input"
          placeholder="Search lessons, visualizers, problems…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={onKeyDown}
          aria-label="Search"
        />
        <div className="palette-results" ref={listRef}>
          {flat.length === 0 ? (
            <p className="note palette-empty">
              {problems === null && q
                ? 'Loading problems…'
                : `No matches for “${q}”.`}
            </p>
          ) : (
            groups.map((g) => (
              <div key={g.label}>
                <p className="palette-group-label">{g.label}</p>
                {g.items.map((item) => {
                  flatPos += 1;
                  const pos = flatPos;
                  return (
                    <button
                      key={`${item.kind}-${item.id}`}
                      type="button"
                      className={
                        pos === clampedActive
                          ? 'palette-item active'
                          : 'palette-item'
                      }
                      onMouseEnter={() => setActiveIndex(pos)}
                      onClick={() => select(item)}
                    >
                      <span className="palette-item-title">{item.title}</span>
                      <span className="palette-item-detail">{item.detail}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
        <p className="palette-hint">↑↓ navigate · Enter open · Esc close</p>
      </div>
    </div>
  );
}
