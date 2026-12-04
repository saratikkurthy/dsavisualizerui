import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './App.css';
import './product.css';
import './shell.css';
import { registerServiceWorker } from './lib/pwa.js';

// PWA (Phase 12): register the service worker (precaches the app
// shell for offline use). Registration only; the update banner
// lives in App.jsx.
registerServiceWorker();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
