// E20 to E24.
import { apiFetch } from '../../lib/apiClient.js';

export const listCatalogue = (params, signal) => apiFetch('/courses', { query: params, signal });
export const getCourse = (id, signal) => apiFetch(`/courses/${id}`, { signal });
export const enroll = (id) => apiFetch(`/courses/${id}/enrollments`, { method: 'POST' });
export const listMyCourses = (params, signal) => apiFetch('/me/courses', { query: params, signal });
export const getDashboard = (signal) => apiFetch('/me/dashboard', { signal });
