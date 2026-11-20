// Code panel (Phase 20) — shows the real Java / Python
// implementation of the algorithm on screen, with the current
// trace line highlighted in sync with the playback.
//
// Props: { moduleKey, subKey, currentLine }
//   moduleKey — the App.jsx nav key ('sorting', 'graph', ...)
//   subKey — the key in that module's PSEUDOCODE map (or the
//     module key when the visualizer has a single pseudocode
//     block); it selects the entry in data/code/<module>.js.
//   currentLine — the current step's pseudocode line (1-based);
//     0 highlights nothing.
// The panel is collapsed by default so it never rearranges the
// existing layout. The module file loads with a dynamic import()
// on first expand, so each data/code file is its own lazy chunk
// and none of it joins the initial chunk. The Java/Python choice
// persists in localStorage ('dsa-code-lang').

import { useEffect, useRef, useState } from 'react';

const LANG_KEY = 'dsa-code-lang';

function readStoredLang() {
  try {
    return typeof localStorage !== 'undefined' &&
      localStorage.getItem(LANG_KEY) === 'python'
      ? 'python'
      : 'java';
  } catch {
    return 'java';
  }
}

export default function CodePanel({ moduleKey, subKey, currentLine }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState(readStoredLang);
  // null = not loaded yet; 'missing' = no file / no entry for
  // this subkey; otherwise the CODE object for the module.
  const [code, setCode] = useState(null);
  const loadedFor = useRef(null);
  const activeLineRef = useRef(null);
  // Copy feedback (Phase 21): "Copied" for ~2s after a copy.
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(null);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  useEffect(() => {
    if (!open) return;
    if (loadedFor.current === moduleKey) return;
    loadedFor.current = moduleKey;
    setCode(null);
    import(`../data/code/${moduleKey}.js`)
      .then((mod) => setCode(mod.CODE || 'missing'))
      .catch(() => setCode('missing'));
  }, [open, moduleKey]);

  // Scroll the highlighted line into view when it changes.
  const entry =
    code && code !== 'missing' ? code[subKey] || 'missing' : code;
  const map =
    entry && entry !== 'missing'
      ? entry.lineMap ||
        (lang === 'java' ? entry.lineMapJava : entry.lineMapPython) ||
        []
      : [];
  const activeCodeLine =
    currentLine >= 1 && map[currentLine - 1] > 0 ? map[currentLine - 1] : 0;

  useEffect(() => {
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [activeCodeLine, open, lang]);

  function switchLang(next) {
    setLang(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // Private mode / unavailable storage: the tab still works
      // for this session.
    }
  }

  const lines = entry && entry !== 'missing' ? entry[lang] || [] : [];

  // Copy the currently shown listing (Phase 21). Clipboard API
  // first; a hidden textarea + execCommand fallback for
  // non-secure contexts, where navigator.clipboard is undefined.
  async function copyListing() {
    if (lines.length === 0) return;
    const text = lines.join('\n');
    let ok = false;
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        navigator.clipboard.writeText
      ) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch {
        ok = false;
      }
    }
    if (!ok) return;
    setCopied(true);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="code-section" aria-label="Code">
      <div className="code-section-header">
        <h3>Code</h3>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
        >
          {open ? 'Hide code' : 'Show code'}
        </button>
      </div>
      {open && (
        <>
          <div className="code-tabs" role="tablist" aria-label="Language">
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'java'}
              className={lang === 'java' ? 'active' : ''}
              onClick={() => switchLang('java')}
            >
              Java
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'python'}
              className={lang === 'python' ? 'active' : ''}
              onClick={() => switchLang('python')}
            >
              Python
            </button>
            {entry !== 'missing' && code !== null && (
              <button
                type="button"
                className="code-copy-btn"
                onClick={copyListing}
                title="Copy this listing to the clipboard"
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>
          {code === null ? (
            <p className="code-note">Loading code…</p>
          ) : entry === 'missing' ? (
            <p className="code-note">
              Code not available for this algorithm.
            </p>
          ) : (
            <ol className="code-lines">
              {lines.map((line, i) => (
                <li
                  key={i}
                  ref={activeCodeLine === i + 1 ? activeLineRef : null}
                  className={activeCodeLine === i + 1 ? 'active' : ''}
                >
                  <code>{line === '' ? ' ' : line}</code>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}
