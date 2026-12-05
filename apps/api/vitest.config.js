import os from 'node:os';
import path from 'node:path';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Test-only values. The database name must end in _test.
    env: {
      NODE_ENV: 'test',
      APP_ORIGIN: 'http://localhost:5173',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/elearn_test?directConnection=true',
      JWT_ACCESS_SECRET: 'test-only-value-not-a-real-secret-0123',
      LOG_LEVEL: 'silent',
      UPLOAD_DIR: path.join(os.tmpdir(), 'elearn-test-uploads'),
    },
    fileParallelism: false,
    // The HTTP suite has its own config (api-tests/vitest.config.js) and starts real servers.
    exclude: [...configDefaults.exclude, 'api-tests/**'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      // Entry points that only wire things together and start a process.
      exclude: ['src/**/*.test.js', 'src/server.js', 'src/docs/export.js', 'src/db/syncIndexes.js'],
      reportsDirectory: '../../reports/api/coverage',
      reporter: ['text', 'html', 'json-summary', 'lcov'],
      thresholds: { statements: 88, branches: 80, functions: 90, lines: 88 },
    },
  },
});
