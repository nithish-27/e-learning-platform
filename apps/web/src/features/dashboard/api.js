// E19.
import { apiFetch } from '../../lib/apiClient.js';

export const getStats = (signal) => apiFetch('/admin/stats', { signal });
