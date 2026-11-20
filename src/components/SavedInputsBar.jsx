import { useEffect, useState } from 'react';
import { deleteSavedInput, getSavedInputs, saveInput } from '../lib/savedInputs';

// Shared saved-inputs bar for every visualizer with a free-text input.
// Contract (fixed for Phase 19 — both frontend agents use exactly this):
//   <SavedInputsBar moduleKey="hash" currentInput={valuesText} onLoad={setValuesText} />
// Props: moduleKey (nav key string), currentInput (the input string as typed),
// onLoad (called with the saved input string when the user picks one).
// The bar owns all storage through lib/savedInputs.js; the visualizer only
// passes its current input string and a setter. No colours are set here so
// it inherits the app theme (light/dark).
export default function SavedInputsBar({ moduleKey, currentInput, onLoad }) {
  const [saved, setSaved] = useState(() => getSavedInputs(moduleKey));
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setSaved(getSavedInputs(moduleKey));
  }, [moduleKey]);

  const handleSave = () => {
    const entry = saveInput(moduleKey, currentInput);
    if (!entry) return;
    setSaved(getSavedInputs(moduleKey));
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const handleLoad = (entry) => {
    if (onLoad) onLoad(entry.input);
  };

  const handleDelete = (index) => {
    deleteSavedInput(moduleKey, index);
    setSaved(getSavedInputs(moduleKey));
  };

  const snippet = (text) => (text.length > 28 ? `${text.slice(0, 28)}…` : text);

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 8 }}>
      <button type="button" onClick={handleSave} disabled={!(currentInput ?? '').trim()}>
        Save input
      </button>
      {justSaved && <span>Saved.</span>}
      {saved.length > 0 && <span>Saved inputs:</span>}
      {saved.map((entry, i) => (
        <span key={`${entry.date}-${i}`} style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
          <button type="button" onClick={() => handleLoad(entry)} title={entry.input}>
            {entry.name}: {snippet(entry.input)}
          </button>
          <button type="button" onClick={() => handleDelete(i)} title="Delete this saved input" aria-label="Delete saved input">
            ×
          </button>
        </span>
      ))}
    </div>
  );
}
