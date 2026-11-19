import { useState } from 'react';

// Small shared button: copies the current trace as plain text, one line per step.
// Used next to PlayerControls in every algorithm visualizer (Phase 15).
// Props: steps — the trace array; each step needs a `message` string.
export default function CopyTraceButton({ steps }) {
  const [copied, setCopied] = useState(false);
  if (!steps || steps.length === 0) return null;
  const copy = async () => {
    const text = steps.map((s, i) => `Step ${i + 1}: ${s.message || ''}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button type="button" className="copy-trace-btn" onClick={copy}>
      {copied ? 'Copied!' : 'Copy trace'}
    </button>
  );
}
