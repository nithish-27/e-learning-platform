// E31 and behaviour every endpoint shares: envelopes, unknown routes, bad bodies, headers.
import { describe, expect, it } from 'vitest';
import { call, expectError, get, loginAdmin, post, useServer } from './harness.js';

useServer();

describe('E31 GET /api/health', () => {
  it('[success] answers 200 with status ok while the database is up', async () => {
    const res = await get('/api/health', { expect: 200 });
    expect(res.body).toEqual({ data: { status: 'ok' } });
    expect(res.headers.get('content-type')).toMatch(/application\/json/);
  });

  it('[auth] needs no token', async () => {
    await get('/api/health', { token: 'not-a-token', expect: 200 });
  });

  it('[edge] answers 404 for a method the contract does not list', async () => {
    expectError(await post('/api/health', { body: {} }), 404, 'NOT_FOUND');
  });
});

describe('Shared behaviour', () => {
  it('[error] unknown API routes answer 404 in the error envelope', async () => {
    const res = await get('/api/v1/does-not-exist');
    expectError(res, 404, 'NOT_FOUND');
    expect(res.body.error).toHaveProperty('details');
  });

  it('[error] a body that is not JSON answers 400 INVALID_JSON', async () => {
    expectError(await post('/api/v1/auth/login', { raw: '{"email": ' }), 400, 'INVALID_JSON');
  });

  it('[error] a JSON body over 100 kB answers 413 PAYLOAD_TOO_LARGE', async () => {
    const res = await post('/api/v1/auth/register', {
      body: { name: 'x'.repeat(110_000), email: 'big@api-test.example', password: 'long-enough-1' },
    });
    expectError(res, 413, 'PAYLOAD_TOO_LARGE');
  });

  it('[security] sends security headers, a request id and hides the framework', async () => {
    const res = await get('/api/health');
    expect(res.headers.get('x-powered-by')).toBeNull();
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('content-security-policy')).toBeTruthy();
    expect(res.headers.get('x-request-id')).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('[security] does not send CORS headers to other origins', async () => {
    const res = await call('OPTIONS', '/api/v1/auth/login', { origin: 'https://evil.example' });
    expect(res.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('[edge] list endpoints reject page 0 and a page size over the maximum', async () => {
    const admin = await loginAdmin();
    for (const query of ['page=0', 'pageSize=101', 'page=abc']) {
      expectError(
        await get(`/api/v1/admin/courses?${query}`, { token: admin.token }),
        400,
        'VALIDATION_ERROR',
      );
    }
    const unknown = await get('/api/v1/admin/courses?sort=title', { token: admin.token });
    expectError(unknown, 400, 'VALIDATION_ERROR');
  });
});
