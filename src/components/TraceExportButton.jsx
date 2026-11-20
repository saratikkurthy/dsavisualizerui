import { useEffect, useRef, useState } from 'react';

// "Export trace" button (Phase 21). Props:
//   { moduleKey, algorithm, getParams, steps }
// — moduleKey is the App.jsx nav key (used in the filename),
// algorithm is the display label (e.g. 'Strongly Connected
// Components'), getParams is the SAME function the neighbouring
// ShareButton passes (it returns { module, ...params }), and
// steps is the current trace array. The download is the JSON
// { algorithm, input, generatedAt, steps } where `input` is the
// share params minus `module`, saved as
// dsa-trace-<moduleKey>-<yyyymmdd-hhmm>.json. Pure frontend —
// uses the trace already fetched. Hidden (like CopyTraceButton)
// until a trace exists. Shows "Exported!" for 2 seconds after
// a successful download.
export default function TraceExportButton({
  moduleKey,
  algorithm,
  getParams,
  steps,
}) {
  const [exported, setExported] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!steps || steps.length === 0) return null;

  function handleExport() {
    const params =
      typeof getParams === 'function' ? getParams() : {};
    const { module: _module, ...input } = params || {};
    const payload = {
      algorithm,
      input,
      generatedAt: new Date().toISOString(),
      steps,
    };
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(
      now.getDate(),
    )}-${pad(now.getHours())}${pad(now.getMinutes())}`;
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dsa-trace-${moduleKey}-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setExported(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setExported(false), 2000);
  }

  return (
    <span className="share-button-wrap">
      <button
        type="button"
        onClick={handleExport}
        title="Download this trace as JSON"
      >
        {exported ? 'Exported!' : 'Export trace'}
      </button>
    </span>
  );
}
