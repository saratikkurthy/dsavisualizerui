import { useEffect, useRef, useState } from 'react';
import { buildShareUrl } from '../lib/shareLink.js';

// "Copy link" button (Phase 11, shareable links). Props:
// { getParams, label } — a function the visualizer passes that
// returns its current { module, ...params }, and an optional
// button label (defaults to "Copy link"; Phase 12's "Share my
// progress" button reuses this component with its own label).
// On click it builds the URL and copies it with
// navigator.clipboard.writeText; when the clipboard API fails
// (non-secure context, denied permission) it shows a plain
// fallback message instead of failing silently. Shows
// "Link copied!" for 2 seconds after a successful copy.

export default function ShareButton({ getParams, label = 'Copy link' }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleCopy() {
    const { module, ...params } = getParams();
    const url = buildShareUrl(module, params);
    setFailed(false);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setFailed(true);
    }
  }

  return (
    <span className="share-button-wrap">
      <button type="button" onClick={handleCopy} title="Copy a link to this visualization">
        {copied ? 'Link copied!' : label}
      </button>
      {failed && (
        <span className="share-failed">
          Copy failed — copy the URL from the address bar instead.
        </span>
      )}
    </span>
  );
}
