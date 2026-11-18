import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite dev server runs on port 5173 (see DESIGN.md local run).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
