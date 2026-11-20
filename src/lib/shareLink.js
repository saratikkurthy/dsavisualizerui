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

// Share link that carries the visualizer's current input (Phase 19).
// The link carries ?module=<key> as today plus
// &input=<encodeURIComponent(input)> when an input is given, so
// App.jsx can hand it to the module as its initialInput on load
// (the same flow a lecture "Try it live" click uses). With no
// input it is exactly the module-only link from buildShareUrl.
export function buildShareLink(module, input) {
  const params = {};
  if (typeof input === 'string' && input.length > 0) {
    params.input = input;
  }
  return buildShareUrl(module, params);
}

// --- Shared progress (Phase 12) ---
//
// buildSharedStats(progress) turns a progress object into a
// compact stats payload for a ?shared=<encoded> URL. Only
// non-zero entries are included, so the link stays short. Keys
// are compact: q = per-module quiz bests, l = lectures
// completed, s = streak {c, b, d}, ch = challenge {s, st, m}.
// The payload is ONLY learning stats — no display name, no
// email, no account data — so the shared view is anonymous.
//
// encodeSharedProgress(stats) turns the payload into a base64url
// string; decodeSharedProgress turns it back, or returns null
// when it cannot be parsed (a bad link falls back to the normal
// My Progress — never a crash).

export function buildSharedStats(progress) {
  const p = progress && typeof progress === 'object' ? progress : {};
  const q = {};
  if (p.quiz && typeof p.quiz === 'object') {
    for (const [key, entry] of Object.entries(p.quiz)) {
      if (entry && Number.isFinite(entry.best) && entry.best > 0) {
        q[key] = Math.floor(entry.best);
      }
    }
  }
  const l = {};
  if (p.lectures && typeof p.lectures === 'object') {
    for (const [key, entry] of Object.entries(p.lectures)) {
      if (entry && entry.completed) l[key] = true;
    }
  }
  const streak = p.streak && typeof p.streak === 'object' ? p.streak : {};
  const challenge =
    p.challenge && typeof p.challenge === 'object' ? p.challenge : {};
  return {
    v: 1,
    q,
    l,
    s: {
      c: Number.isFinite(streak.current)
        ? Math.max(0, Math.floor(streak.current))
        : 0,
      b: Number.isFinite(streak.best)
        ? Math.max(0, Math.floor(streak.best))
        : 0,
      d: typeof streak.lastDate === 'string' ? streak.lastDate : null,
    },
    ch: {
      s: Number.isFinite(challenge.bestSprint)
        ? Math.max(0, Math.floor(challenge.bestSprint))
        : 0,
      st: Number.isFinite(challenge.bestStreak)
        ? Math.max(0, Math.floor(challenge.bestStreak))
        : 0,
      m: Number.isFinite(challenge.mocksDone)
        ? Math.max(0, Math.floor(challenge.mocksDone))
        : 0,
    },
  };
}

export function encodeSharedProgress(stats) {
  if (!stats || typeof stats !== 'object') return '';
  try {
    return btoa(JSON.stringify(stats))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeSharedProgress(encoded) {
  if (typeof encoded !== 'string' || encoded.length === 0) return null;
  try {
    const base64 = encoded.replaceAll('-', '+').replaceAll('_', '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const parsed = JSON.parse(atob(padded));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    if (parsed.v !== 1) return null;
    if (parsed.q && typeof parsed.q !== 'object') return null;
    if (parsed.l && typeof parsed.l !== 'object') return null;
    if (parsed.s && typeof parsed.s !== 'object') return null;
    if (parsed.ch && typeof parsed.ch !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}
