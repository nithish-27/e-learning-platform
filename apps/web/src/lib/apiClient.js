// The only place that calls fetch. Holds the access token in memory and refreshes it once on 401.
export class ApiError extends Error {
  constructor(status, { code, message, details = [] } = {}) {
    super(message ?? 'Request failed');
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// These never trigger a refresh of their own.
const NO_REFRESH = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

let accessToken = null;
let refreshing = null;
let onSessionLost = () => {};

export const setAccessToken = (token) => {
  accessToken = token;
};
export const setSessionLostHandler = (handler) => {
  onSessionLost = handler;
};

// One refresh or logout at a time across tabs, so a rotated cookie is never reused.
export const withSessionLock = (task) =>
  navigator.locks ? navigator.locks.request('elearn-refresh', task) : task();

async function send(path, { method = 'GET', body, query, signal, base = '/api/v1' }) {
  const url = new URL(base + path, window.location.origin);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== '') url.searchParams.set(key, value);
  }
  const isForm = body instanceof FormData;
  const headers = {};
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  const response = await fetch(url, {
    method,
    signal,
    credentials: 'same-origin',
    headers,
    body: body && !isForm ? JSON.stringify(body) : body,
  });
  if (response.status === 204) return null;
  // A proxy or crash can answer with something that is not JSON.
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) throw new ApiError(response.status, payload?.error);
  return { data: payload.data, meta: payload.meta };
}

// Concurrent callers in this tab share one request.
export function refreshSession() {
  refreshing ??= withSessionLock(async () => {
    const { data } = await send('/auth/refresh', { method: 'POST' });
    accessToken = data.accessToken;
    return data;
  }).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

export async function apiFetch(path, options = {}) {
  try {
    return await send(path, options);
  } catch (error) {
    if (error.status !== 401 || NO_REFRESH.includes(path)) throw error;
    try {
      await refreshSession();
    } catch (refreshError) {
      // A refused refresh ends the session. A network failure does not.
      if (refreshError.status === 401 || refreshError.status === 403) {
        accessToken = null;
        onSessionLost();
        throw error;
      }
      throw refreshError;
    }
    return send(path, options);
  }
}
