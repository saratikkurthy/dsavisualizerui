// API client for the Spring Boot backend.
// Base URL comes from VITE_API_URL (see .env.example); falls back to
// the local backend so `npm run dev` works with no env file.
export const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8080';

// POST a JSON body to `path` (e.g. "/api/sort/bubble") and return the
// parsed JSON. Throws a readable Error on a non-OK response.
export async function postTrace(path, body) {
  let res;
  try {
    res = await fetch(API_URL + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (err) {
    // Network failure (backend down, wrong URL, CORS, ...).
    recordLastTraceError(path, 0);
    throw new Error(`Could not reach the backend at ${API_URL} — ${err.message}`);
  }
  if (!res.ok) {
    recordLastTraceError(path, res.status);
    let detail = '';
    try {
      detail = await res.text();
    } catch {
      // Ignore body-read failures; the status is enough.
    }
    throw new Error(
      `Backend returned ${res.status} ${res.statusText}${detail ? `: ${detail}` : ''}`,
    );
  }
  return res.json();
}

// Phase 28, Track C: the last trace failure (endpoint + status +
// time, ONE entry) is recorded in localStorage for diagnosis —
// the backend-error panel reads it. Only one entry is kept; a
// successful trace does not clear it (the last failure stays
// until the next one). Recording never throws.
export const LAST_ERROR_KEY = 'dsa-visualizer-last-error';

export function recordLastTraceError(path, status) {
  try {
    localStorage.setItem(
      LAST_ERROR_KEY,
      JSON.stringify({
        endpoint: path,
        status,
        time: new Date().toISOString(),
      }),
    );
  } catch {
    // Storage unavailable — diagnosis only.
  }
}

export function getLastTraceError() {
  try {
    const raw = localStorage.getItem(LAST_ERROR_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.endpoint === 'string' &&
      typeof parsed.time === 'string'
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

// Health check: GET /api/health -> { status: "ok" }.
export async function getHealth() {
  const res = await fetch(API_URL + '/api/health');
  if (!res.ok) {
    throw new Error(`Health check failed: ${res.status} ${res.statusText}`);
  }
  return res.json();
}
