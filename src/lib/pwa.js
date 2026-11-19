// PWA registration (Phase 12, vite-plugin-pwa). The service
// worker precaches the app shell (HTML / JS / CSS) so the app
// loads offline; API calls are never cached (no runtime caching
// is configured), so the visualizers show their existing error
// when offline, and Quiz, Lectures and Challenge (all
// client-side) keep working after the first load.
//
// registerType is 'prompt': when a new build is deployed the
// service worker waits, onNeedRefresh fires, and App.jsx shows
// the "New version available — Reload" banner. The reload
// function is carried on the event detail; App.jsx calls it on
// click. In development the service worker is not registered
// (the plugin's default), so this is a no-op there.

import { registerSW } from 'virtual:pwa-register';

export function registerServiceWorker() {
  if (typeof window === 'undefined') return;
  registerSW({
    onNeedRefresh(updateSW) {
      window.dispatchEvent(
        new CustomEvent('pwa-update-available', {
          detail: { updateSW },
        }),
      );
    },
    onOfflineReady() {
      // The app shell is cached — the app now loads offline.
    },
  });
}
