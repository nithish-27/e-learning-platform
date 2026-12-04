// E01, E02, E04.
import { apiFetch, withSessionLock } from '../../lib/apiClient.js';

export const register = (body) => apiFetch('/auth/register', { method: 'POST', body });
export const login = (body) => apiFetch('/auth/login', { method: 'POST', body });
export const logout = () => withSessionLock(() => apiFetch('/auth/logout', { method: 'POST' }));
