import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Vite dev server runs on port 5173 (see DESIGN.md local run).
//
// PWA (Phase 12): the plugin generates the service worker
// (Workbox) that precaches the app shell (HTML / JS / CSS) so the
// app loads offline. API calls are NEVER cached — no runtime
// caching is configured — so the visualizers show their existing
// error when offline, and Quiz, Lectures and Challenge (all
// client-side) keep working after the first load.
// registerType 'prompt' means a new build waits until the user
// clicks Reload in the update banner (App.jsx); injectRegister
// is false because main.jsx registers the worker itself
// (src/lib/pwa.js). The manifest is our own public/manifest.json,
// so the plugin does not generate one.

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,json,svg,png,ico}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
  server: {
    port: 5173,
  },
});
