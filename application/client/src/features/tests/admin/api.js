// E13 to E18, plus the course list for the selector and filter.
import { apiFetch } from '../../../lib/apiClient.js';

export const listTests = (params, signal) => apiFetch('/admin/tests', { query: params, signal });
export const getTest = (id, signal) => apiFetch(`/admin/tests/${id}`, { signal });
export const createTest = (body) => apiFetch('/admin/tests', { method: 'POST', body });
export const updateTest = (id, body) => apiFetch(`/admin/tests/${id}`, { method: 'PATCH', body });
export const deleteTest = (id) => apiFetch(`/admin/tests/${id}`, { method: 'DELETE' });
export const saveQuestions = (id, questions) =>
  apiFetch(`/admin/tests/${id}/questions`, { method: 'PUT', body: { questions } });
// Up to 100 courses (G-05).
export const listAllCourses = (signal) =>
  apiFetch('/admin/courses', { query: { pageSize: 100 }, signal });
