import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../test/setup.js';
import { apiFetch } from './apiClient.js';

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
