import { useEffect, useRef, useState } from 'react';
import { LECTURE_DATA, LECTURE_MODULES } from '../data/lectureData.js';
import { PROGRESS_MODULES } from '../lib/progress.js';
import { loadNotes, saveNote } from '../lib/notes.js';
import { getCurrentUser, onAuthChange } from '../lib/sync.js';

// Notes (Phase 18) — one note per lecture module plus a general
// note. The module picker lists the lecture modules (in lecture
// order) with "General" first. Typing auto-saves (debounced cloud
// write when signed in, immediate local write otherwise); the
// indicator shows "Saving…" while a save is in flight and
// "Saved HH:MM" once it has landed. When signed out the notes
// live on this device only.

function moduleLabel(key) {
  const row = PROGRESS_MODULES.find((m) => m.lectureKey === key);
  if (row) return row.label;
  return LECTURE_DATA[key]?.title || key;
}

function formatSavedTime(date) {
  try {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function NotesVisualizer() {
  const [notes, setNotes] = useState({ modules: {}, general: '' });
  const [moduleKey, setModuleKey] = useState('general');
  const [status, setStatus] = useState('loading'); // 'loading' | 'idle' | 'saving' | 'saved'
  const [savedAt, setSavedAt] = useState(null);
  const [signedIn, setSignedIn] = useState(() => !!getCurrentUser());
  // Guards the "Saved" indicator: only the latest save may flip
  // it, so an older debounced write resolving late cannot stamp
  // a time over a newer edit still in flight.
  const saveSeq = useRef(0);

  useEffect(() => {
    let cancelled = false;
    loadNotes().then((loaded) => {
      if (cancelled) return;
      setNotes(loaded);
      setStatus('idle');
    });
    const unsubscribe = onAuthChange((user) => {
      setSignedIn(!!user);
      // The account changed — reload so the view shows this
      // account's notes (loadNotes merges cloud + local).
      loadNotes().then((loaded) => {
        if (cancelled) return;
        setNotes(loaded);
        setStatus('idle');
      });
    });
    return () => {
      cancelled = true;
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const text =
    moduleKey === 'general'
      ? notes.general || ''
      : notes.modules?.[moduleKey] || '';

  function handleChange(value) {
    // Keep the textarea responsive: update state first, then save.
    setNotes((prev) =>
      moduleKey === 'general'
        ? { ...prev, general: value }
        : {
            ...prev,
            modules: { ...(prev.modules || {}), [moduleKey]: value },
          },
    );
    setStatus('saving');
    const seq = saveSeq.current + 1;
    saveSeq.current = seq;
    saveNote(moduleKey, value).then(() => {
      if (saveSeq.current !== seq) return;
      setSavedAt(new Date());
      setStatus('saved');
    });
  }

  function selectModule(key) {
    // The current note is already saved on every keystroke, so
    // switching needs no flush — the new module's text comes
    // from state.
    setModuleKey(key);
  }

  const options = [
    { key: 'general', label: 'General' },
    ...LECTURE_MODULES.map((key) => ({ key, label: moduleLabel(key) })),
  ];

  return (
    <section className="visualizer notes">
      <h2>Notes</h2>
      <p className="note">
        Your own notes, one per lecture — saved automatically as you
        type.
      </p>
      {!signedIn && (
        <p className="note">
          Notes are saved on this device only — sign in to sync them.
        </p>
      )}

      {/* Module picker */}
      <div className="algo-picker" role="group" aria-label="Note module">
        {options.map((option) => (
          <button
            key={option.key}
            type="button"
            className={moduleKey === option.key ? 'chip active' : 'chip'}
            onClick={() => selectModule(option.key)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={
          moduleKey === 'general'
            ? 'General notes — anything that does not belong to one module…'
            : `Notes on ${moduleLabel(moduleKey)}…`
        }
        aria-label={`Notes on ${moduleLabel(moduleKey)}`}
        rows={12}
        style={{
          width: '100%',
          marginTop: '12px',
          padding: '10px',
          boxSizing: 'border-box',
          background: 'var(--surface-2)',
          color: 'var(--text)',
          border: '1px solid var(--border)',
          borderRadius: '6px',
          fontFamily: 'inherit',
          fontSize: '15px',
          lineHeight: '1.5',
          resize: 'vertical',
        }}
      />
      <p className="note" aria-live="polite">
        {status === 'loading' && 'Loading notes…'}
        {status === 'saving' && 'Saving…'}
        {status === 'saved' && savedAt && `Saved ${formatSavedTime(savedAt)}`}
        {status === 'idle' && 'Edits save automatically.'}
      </p>
    </section>
  );
}
