import { Component } from 'react';

// Shared error boundary (Phase 28, Track C) — wraps every
// visualizer route in App.jsx. A render crash in any visualizer
// shows a friendly panel (message, Reload, Back to home) instead
// of a blank screen. Progress lives in localStorage and MUST
// survive the crash — this boundary never touches storage:
// no clear, no reset, no removeItem, only a console error for
// diagnosis. It is keyed by module in App.jsx, so switching
// modules remounts it and clears the error state.
export default class VisualizerErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message:
        error && error.message ? String(error.message) : String(error),
    };
  }

  componentDidCatch(error, info) {
    // Diagnosis only — never clear storage here.
    try {
      // eslint-disable-next-line no-console
      console.error('Visualizer crashed:', error, info);
    } catch {
      // Console unavailable — the panel still renders.
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <section className="visualizer">
        <h2>This visualizer hit a problem</h2>
        <p className="note">
          Something went wrong while rendering this module. Your
          progress is saved and safe — nothing was cleared.
        </p>
        {this.state.message && (
          <p className="note">{this.state.message}</p>
        )}
        <button
          type="button"
          className="primary"
          onClick={() => window.location.reload()}
        >
          Reload
        </button>{' '}
        <button
          type="button"
          onClick={() => {
            if (typeof this.props.onGoHome === 'function') {
              this.props.onGoHome();
            }
          }}
        >
          Back to home
        </button>
      </section>
    );
  }
}
