// Rate limits from the contract (requests per 15 minutes per IP): login 10, register 10,
// all API routes 300. This file has a server of its own so the counters start at zero.
import { describe, expect, it } from 'vitest';
import {
  ADMIN,
  baseUrl,
  expectError,
  get,
  ORIGIN,
  post,
  STUDENT_PASSWORD,
  useServer,
} from './harness.js';

useServer();

describe('Rate limits', () => {
  it('[security] E02 login allows 10 attempts, then answers 429 even with the right password', async () => {
    for (let i = 0; i < 10; i += 1) {
      const res = await post('/api/v1/auth/login', {
        body: { email: ADMIN.email, password: 'wrong-password' },
      });
      expect(res.status).toBe(401);
    }
    const blocked = await post('/api/v1/auth/login', { body: ADMIN });
    expectError(blocked, 429, 'RATE_LIMITED');
    expect(blocked.headers.get('ratelimit-policy')).toMatch(/q=10/);
    // The OpenAPI document promises Retry-After on 429.
    expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThan(0);
  });

  it('[security] E01 register allows 10 accounts, then answers 429', async () => {
    for (let i = 0; i < 10; i += 1) {
      await post('/api/v1/auth/register', {
        body: {
          name: `Limit ${i}`,
          email: `limit${i}@api-test.example`,
          password: STUDENT_PASSWORD,
        },
        expect: 201,
      });
    }
    expectError(
      await post('/api/v1/auth/register', {
        body: { name: 'Eleventh', email: 'limit10@api-test.example', password: STUDENT_PASSWORD },
      }),
      429,
      'RATE_LIMITED',
    );
  });

  it('[security] E03 refresh allows 60 requests, then answers 429', async () => {
    // The limiter runs before the session check, so refreshes without a cookie count too.
    for (let i = 0; i < 60; i += 1) {
      const res = await post('/api/v1/auth/refresh', { origin: ORIGIN });
      expect(res.status).toBe(401);
    }
    expectError(await post('/api/v1/auth/refresh', { origin: ORIGIN }), 429, 'RATE_LIMITED');
  });

  it('[security] all API routes share a limit of 300 requests', async () => {
    // The server reports what is left (draft-8 RateLimit header); spend exactly that.
    const first = await get('/api/health', { expect: 200 });
    expect(first.headers.get('ratelimit-policy')).toMatch(/q=300/);
    const remaining = Number(first.headers.get('ratelimit').match(/r=(\d+)/)[1]);
    expect(remaining).toBeGreaterThan(0);
    for (let i = 0; i < remaining; i += 1) expect(await healthStatus()).toBe(200);
    expectError(await get('/api/health'), 429, 'RATE_LIMITED');
  });
});

// Not recorded one by one: a few hundred identical calls would flood the call log.
const healthStatus = async () => (await fetch(`${baseUrl()}/api/health`)).status;
