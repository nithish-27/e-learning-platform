import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const api = 'http://127.0.0.1:4000';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // The mock service worker lives apart so a production build never ships it.
  publicDir: mode === 'mock' ? 'mock-public' : 'public',
  server: {
    port: 5173,
    // APP_ORIGIN names this port, so fail instead of moving to another one.
    strictPort: true,
    proxy: { '/api': api, '/uploads': api },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
}));
