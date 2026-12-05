// Starts the mock API as a service worker (`npm run dev:mock`).
import { setupWorker } from 'msw/browser';
import { mockHandlers } from './mockApi.js';

export const startMockApi = () =>
  setupWorker(...mockHandlers).start({ onUnhandledRequest: 'bypass', quiet: true });
