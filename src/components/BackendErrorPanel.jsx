import { getLastTraceError } from '../services/api.js';

// Backend-error panel (Phase 28, Track C) — shown when a trace
// request fails (4xx / 5xx / network): the backend's error
// message plus a Retry button, instead of a blank or half-drawn
// screen. The last failure (endpoint + status + time, one entry
// in localStorage `dsa-visualizer-last-error`, recorded by
// services/api.js) is shown underneath for diagnosis.
export default function BackendErrorPanel({ message, onRetry }) {
  const last = getLastTraceError();
  return (
    <div className="error-panel" role="alert">
      <p className="error">{message}</p>
      <button type="button" className="primary" onClick={onRetry}>
        Retry
      </button>
      {last && (
        <p className="note">
          Last failure: {last.endpoint} — status{' '}
          {last.status === 0 ? 'network error' : last.status} at{' '}
          {last.time}
        </p>
      )}
    </div>
  );
}
