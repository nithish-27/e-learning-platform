import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const api = 'http://127.0.0.1:4000';

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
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
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      // The test harness and mock API, and the entry file that only mounts the app.
      exclude: ['src/**/*.test.{js,jsx}', 'src/test/**', 'src/main.jsx'],
      reportsDirectory: '../../reports/web/coverage',
      reporter: ['text', 'html', 'json-summary', 'lcov'],
      thresholds: { statements: 88, branches: 80, functions: 88, lines: 88 },
    },
  },
}));
