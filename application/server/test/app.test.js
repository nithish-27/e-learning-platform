import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createApp } from '../src/app.js';
import { loadEnv, parseEnv } from '../src/config/env.js';
import { createDocsRouter } from '../src/docs/openapi.js';
import { createLogger } from '../src/lib/logger.js';
import { errorHandler } from '../src/middleware/error.js';
import { validate } from '../src/middleware/validate.js';

const env = loadEnv();
const logger = createLogger(env);
const app = createApp({ env, logger, docsRouter: createDocsRouter() });

describe('app foundation', () => {
  it('reports 503 while the database is not connected', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(503);
    expect(response.body).toEqual({ data: { status: 'unavailable' } });
    expect(response.headers['x-request-id']).toBeTruthy();
    expect(response.headers['content-security-policy']).toContain("img-src 'self' blob: data:");
  });

  it('answers unknown API routes with the error envelope', async () => {
    const response = await request(app).get('/api/v1/nothing');
    expect(response.status).toBe(404);
    expect(response.body.error).toMatchObject({ code: 'NOT_FOUND', details: [] });
  });

  it('rejects broken JSON and oversized bodies', async () => {
    const send = (body) =>
      request(app).post('/api/v1/nothing').set('Content-Type', 'application/json').send(body);
    expect((await send('{')).body.error.code).toBe('INVALID_JSON');
    const big = await send(JSON.stringify({ text: 'a'.repeat(101 * 1024) }));
    expect(big.status).toBe(413);
  });

  it('rate limits the API', async () => {
    const limited = createApp({ env, logger, rateLimits: { general: 1 } });
    await request(limited).get('/api/health');
    const response = await request(limited).get('/api/health');
    expect(response.status).toBe(429);
    expect(response.body.error.code).toBe('RATE_LIMITED');
    expect(response.headers['retry-after']).toBeTruthy();
  });

  it('serves the API description with every endpoint E01 to E31', async () => {
    const response = await request(app).get('/api/openapi.json');
    const summaries = Object.values(response.body.paths)
      .flatMap((ops) => Object.values(ops))
      .map((operation) => operation.summary.split(' ')[0]);
    expect(summaries.sort()).toEqual(
      Array.from({ length: 31 }, (_, i) => `E${String(i + 1).padStart(2, '0')}`),
    );
    expect((await request(app).get('/api/docs')).status).toBe(200);
  });

  it('validates input and hides unexpected errors', async () => {
    const probe = express();
    probe.use((req, res, next) => {
      req.log = logger;
      next();
    });
    probe.get(
      '/page',
      validate({ query: z.strictObject({ page: z.coerce.number() }) }),
      (req, res) => res.json(req.valid.query),
    );
    probe.get('/boom', () => {
      throw new Error('internal detail');
    });
    probe.use(errorHandler);

    expect((await request(probe).get('/page?page=2')).body).toEqual({ page: 2 });
    const invalid = await request(probe).get('/page?page=x');
    expect(invalid.body.error.details[0].path).toBe('page');
    const failed = await request(probe).get('/boom');
    expect(failed.status).toBe(500);
    expect(JSON.stringify(failed.body)).not.toContain('internal detail');
  });

  it('names invalid variables without printing values', () => {
    expect(() => parseEnv({ NODE_ENV: 'test', JWT_ACCESS_SECRET: 'short-secret' })).toThrow(
      'Invalid or missing environment variables: APP_ORIGIN, MONGODB_URI, JWT_ACCESS_SECRET',
    );
  });
});
