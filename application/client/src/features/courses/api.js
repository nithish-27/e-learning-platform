// E06 to E12.
import { apiFetch } from '../../lib/apiClient.js';

export const listCourses = (params, signal) =>
  apiFetch('/admin/courses', { query: params, signal });
export const getCourse = (id, signal) => apiFetch(`/admin/courses/${id}`, { signal });
export const createCourse = (body) => apiFetch('/admin/courses', { method: 'POST', body });
export const updateCourse = (id, body) =>
  apiFetch(`/admin/courses/${id}`, { method: 'PATCH', body });
export const deleteCourse = (id) => apiFetch(`/admin/courses/${id}`, { method: 'DELETE' });

export const uploadThumbnail = (id, file) => {
  const body = new FormData();
  body.set('thumbnail', file);
  return apiFetch(`/admin/courses/${id}/thumbnail`, { method: 'PUT', body });
};

export const listStudents = (id, params, signal) =>
  apiFetch(`/admin/courses/${id}/students`, { query: params, signal });
