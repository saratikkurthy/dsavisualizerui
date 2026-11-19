// Shareable links (Phase 11) — encode a visualizer's current state
// in the URL so the link opens the same module with the same inputs
// and runs it automatically (autorun=1).
//
// parseShareParams() reads window.location.search once and returns
// an object of the params, or {} when there are none. Values are
// plain strings — each visualizer validates its own params and
// ignores ones that fail to parse.
//
// buildShareUrl(module, params) returns the full URL for the
// current origin + pathname with the module + params as query
// strings, plus autorun=1. Empty / null / undefined params are
// skipped so the link stays short.

export function parseShareParams() {
  if (typeof window === 'undefined' || !window.location) return {};
  const out = {};
  for (const [key, value] of new URLSearchParams(
    window.location.search,
  ).entries()) {
    out[key] = value;
  }
  return out;
}

export function buildShareUrl(module, params = {}) {
  const search = new URLSearchParams();
  search.set('module', module);
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  search.set('autorun', '1');
  const base =
    typeof window !== 'undefined'
      ? window.location.origin + window.location.pathname
      : '';
  return `${base}?${search.toString()}`;
}
