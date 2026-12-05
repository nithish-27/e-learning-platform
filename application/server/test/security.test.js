// Role matrix over every endpoint (T-087) and security checks (T-092).
import { Writable } from 'node:stream';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createLogger } from '../src/lib/logger.js';
import { bearer, env, makeApp, makeUser, PASSWORD, useDatabase } from './helpers.js';

useDatabase();
const app = makeApp();
const ID = '6750a1000000000000000099';

const ADMIN_ROUTES = [
  ['get', '/admin/courses'],
  ['post', '/admin/courses'],
  ['get', `/admin/courses/${ID}`],
  ['patch', `/admin/courses/${ID}`],
  ['delete', `/admin/courses/${ID}`],
  ['put', `/admin/courses/${ID}/thumbnail`],
  ['get', `/admin/courses/${ID}/students`],
  ['get', '/admin/tests'],
  ['post', '/admin/tests'],
  ['get', `/admin/tests/${ID}`],
  ['patch', `/admin/tests/${ID}`],
  ['delete', `/admin/tests/${ID}`],
  ['put', `/admin/tests/${ID}/questions`],
  ['get', '/admin/stats'],
];
const STUDENT_ROUTES = [
  ['get', '/courses'],
  ['get', `/courses/${ID}`],
  ['post', `/courses/${ID}/enrollments`],
  ['get', '/me/courses'],
  ['get', '/me/dashboard'],
  ['get', '/me/tests'],
  ['get', `/tests/${ID}`],
  ['post', `/tests/${ID}/attempts`],
  ['post', `/attempts/${ID}/submit`],
  ['get', '/me/attempts'],
  ['get', `/me/attempts/${ID}`],
];

const call = (method, path, headers = {}) => request(app)[method](`/api/v1${path}`).set(headers);

describe('role matrix', () => {
  let admin;
  let student;
  beforeEach(async () => {
    admin = await bearer(await makeUser({ role: 'admin' }));
    student = await bearer(await makeUser());
  });

  it.each([...ADMIN_ROUTES, ...STUDENT_ROUTES, ['get', '/auth/me']])(
    '%s %s needs a token',
    async (method, path) => {
      const res = await call(method, path);
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHENTICATED');
    },
  );

  it.each([...ADMIN_ROUTES, ...STUDENT_ROUTES])(
    '%s %s rejects a forged token',
    async (method, path) => {
      const res = await call(method, path, { Authorization: 'Bearer abc.def.ghi' });
      expect(res.status).toBe(401);
    },
  );

  it.each(ADMIN_ROUTES)('%s %s: student 403, admin allowed', async (method, path) => {
    expect((await call(method, path, student)).status).toBe(403);
    expect([401, 403]).not.toContain((await call(method, path, admin)).status);
  });

  it.each(STUDENT_ROUTES)('%s %s: admin 403, student allowed', async (method, path) => {
    expect((await call(method, path, admin)).status).toBe(403);
    expect([401, 403]).not.toContain((await call(method, path, student)).status);
  });

  it('GET /auth/me serves both roles', async () => {
    expect((await call('get', '/auth/me', admin)).status).toBe(200);
    expect((await call('get', '/auth/me', student)).status).toBe(200);
  });

  it('public auth routes need no token', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({});
    expect(res.status).toBe(400);
  });
});

describe('security checks', () => {
  it('sends security headers and hides the framework', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    expect(res.headers['strict-transport-security']).toBeDefined();
    expect(res.headers['x-frame-options']).toBeDefined();
  });

  it('does not allow other origins', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'https://evil.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('rejects operator objects in login and filters (TC-PLT-03)', async () => {
    await makeUser({ email: 'victim@example.test' });
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: { $ne: null }, password: { $ne: null } });
    expect(res.status).toBe(400);
    const list = await request(app)
      .get('/api/v1/admin/tests?courseId[$ne]=x')
      .set(await bearer(await makeUser({ role: 'admin' })));
    expect(list.status).toBe(400);
  });

  it('never logs passwords, tokens or cookies', async () => {
    let output = '';
    const sink = new Writable({
      write(chunk, _enc, done) {
        output += chunk;
        done();
      },
    });
    const logged = createApp({
      env,
      logger: createLogger({ ...env, LOG_LEVEL: 'debug' }, sink),
      rateLimits: { general: 1000, auth: 1000, register: 1000, refresh: 1000 },
    });
    const user = await makeUser({ email: 'logs@example.test' });
    const login = await request(logged)
      .post('/api/v1/auth/login')
      .send({ email: 'logs@example.test', password: PASSWORD });
    const cookie = login.headers['set-cookie'][0].split(';')[0];
    await request(logged)
      .post('/api/v1/auth/refresh')
      .set('Origin', env.APP_ORIGIN)
      .set('Cookie', cookie);
    await request(logged)
      .post('/api/v1/auth/login')
      .send({ email: 'logs@example.test', password: 'wrong-password-1' });
    await request(logged)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);

    expect(output.length).toBeGreaterThan(0);
    expect(output).not.toContain(PASSWORD);
    expect(output).not.toContain('wrong-password-1');
    expect(output).not.toContain(login.body.data.accessToken);
    expect(output).not.toContain(cookie.split('=')[1]);
    expect(output).not.toContain(env.JWT_ACCESS_SECRET);
    expect(user).toBeDefined();
  });
});
