import os from 'node:os';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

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
  },
});
