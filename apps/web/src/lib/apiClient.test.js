import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '../test/setup.js';
import { apiFetch, setAccessToken, setSessionLostHandler } from './apiClient.js';

describe('apiFetch', () => {
  it('throws the error envelope as ApiError', async () => {
    const error = { code: 'NOT_FOUND', message: 'We could not find that item.', details: [] };
    server.use(http.get('*/api/v1/x', () => HttpResponse.json({ error }, { status: 404 })));
    await expect(apiFetch('/x')).rejects.toMatchObject({ status: 404, ...error });
  });

  it('returns data and meta, skipping empty query values', async () => {
    server.use(
      http.get('*/api/v1/x', ({ request }) =>
        HttpResponse.json({ data: new URL(request.url).search, meta: { page: 2 } }),
      ),
    );
    await expect(apiFetch('/x', { query: { page: 2, courseId: '' } })).resolves.toEqual({
      data: '?page=2',
      meta: { page: 2 },
    });
  });
});

describe('apiFetch refresh on 401', () => {
  const unauthorized = () =>
    HttpResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Log in.' } }, { status: 401 });

  it('refreshes once and retries with the new token', async () => {
    const seen = [];
    let refreshes = 0;
    server.use(
      http.post('*/api/v1/auth/refresh', () => {
        refreshes += 1;
        return HttpResponse.json({ data: { accessToken: 'fresh', user: {} } });
      }),
      http.get('*/api/v1/y', ({ request }) => {
        const auth = request.headers.get('authorization');
        seen.push(auth);
        return auth === 'Bearer fresh' ? HttpResponse.json({ data: 'ok' }) : unauthorized();
      }),
    );
    setAccessToken('stale');
    await expect(apiFetch('/y')).resolves.toEqual({ data: 'ok', meta: undefined });
    expect(refreshes).toBe(1);
    expect(seen).toEqual(['Bearer stale', 'Bearer fresh']);
  });

  it('ends the session when the refresh is refused', async () => {
    const lost = vi.fn();
    setSessionLostHandler(lost);
    server.use(
      http.post('*/api/v1/auth/refresh', unauthorized),
      http.get('*/api/v1/y', unauthorized),
    );
    setAccessToken('stale');
    await expect(apiFetch('/y')).rejects.toMatchObject({ status: 401 });
    expect(lost).toHaveBeenCalledTimes(1);
    setSessionLostHandler(() => {});
  });

  it('keeps the session when the refresh fails on the network', async () => {
    const lost = vi.fn();
    setSessionLostHandler(lost);
    server.use(
      http.post('*/api/v1/auth/refresh', () => HttpResponse.error()),
      http.get('*/api/v1/y', unauthorized),
    );
    setAccessToken('stale');
    await expect(apiFetch('/y')).rejects.toBeInstanceOf(TypeError);
    expect(lost).not.toHaveBeenCalled();
    setSessionLostHandler(() => {});
  });

  it('never refreshes for a failed login', async () => {
    let refreshes = 0;
    server.use(
      http.post('*/api/v1/auth/refresh', () => {
        refreshes += 1;
        return HttpResponse.json({ data: { accessToken: 'x' } });
      }),
      http.post('*/api/v1/auth/login', unauthorized),
    );
    await expect(apiFetch('/auth/login', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 401,
    });
    expect(refreshes).toBe(0);
  });

  it('treats a non-JSON answer as an error', async () => {
    server.use(http.get('*/api/v1/y', () => new HttpResponse('<html>', { status: 502 })));
    await expect(apiFetch('/y')).rejects.toMatchObject({ status: 502, name: 'ApiError' });
  });
});
