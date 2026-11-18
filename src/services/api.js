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
    throw new Error(`Could not reach the backend at ${API_URL} — ${err.message}`);
  }
  if (!res.ok) {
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

// Health check: GET /api/health -> { status: "ok" }.
export async function getHealth() {
  const res = await fetch(API_URL + '/api/health');
  if (!res.ok) {
    throw new Error(`Health check failed: ${res.status} ${res.statusText}`);
  }
  return res.json();
}
