// E25 to E30.
import { apiFetch } from '../../../lib/apiClient.js';

export const listMyTests = (params, signal) => apiFetch('/me/tests', { query: params, signal });
export const getTestSummary = (id, signal) => apiFetch(`/tests/${id}`, { signal });
export const startAttempt = (testId) => apiFetch(`/tests/${testId}/attempts`, { method: 'POST' });
// No abort signal: a submission is never cancelled by navigation.
export const submitAttempt = (attemptId, answers) =>
  apiFetch(`/attempts/${attemptId}/submit`, { method: 'POST', body: { answers } });
export const listAttempts = (params, signal) => apiFetch('/me/attempts', { query: params, signal });
export const getResult = (id, signal) => apiFetch(`/me/attempts/${id}`, { signal });
