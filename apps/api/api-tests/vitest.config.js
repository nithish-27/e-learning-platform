// The API suite: each file starts the real server (node src/server.js) on a free port against
// the elearn_api_test database and calls it over HTTP.
import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: path.resolve(import.meta.dirname, '..'),
  test: {
    include: ['api-tests/**/*.api.test.js'],
    globalSetup: ['api-tests/globalSetup.js'],
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 60_000,
  },
});
