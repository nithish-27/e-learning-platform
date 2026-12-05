// TC-AUTH-01 to 12.
import { SignJWT } from 'jose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { seedAdmin } from '../src/db/seed.js';
import { RefreshToken } from '../src/modules/auth/refreshToken.model.js';
import { User } from '../src/modules/users/user.model.js';
import { bearer, env, makeApp, makeUser, PASSWORD, useDatabase } from './helpers.js';

useDatabase();
const app = makeApp();
const origin = { Origin: env.APP_ORIGIN };
const register = (body) => request(app).post('/api/v1/auth/register').send(body);
const login = (email, password = PASSWORD) =>
  request(app).post('/api/v1/auth/login').send({ email, password });
const cookieOf = (response) => response.headers['set-cookie']?.[0]?.split(';')[0];
const refresh = (cookie, headers = origin) =>
  request(app)
    .post('/api/v1/auth/refresh')
    .set(headers)
    .set('Cookie', cookie ?? '');

const valid = { name: 'Asha Rao', email: 'Asha@Example.test', password: 'password1' };

describe('registration', () => {
  it('creates a student and hides the hash (TC-AUTH-01, 09)', async () => {
    const response = await register(valid);
    expect(response.status).toBe(201);
    expect(response.body.data).toEqual({
      id: expect.any(String),
      name: 'Asha Rao',
      email: 'asha@example.test',
      role: 'student',
    });
    const stored = await User.findOne({ email: 'asha@example.test' }).select('+passwordHash');
    expect(stored.passwordHash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(JSON.stringify(response.body)).not.toContain('argon2');
  });

  it('rejects the same email in another letter case (TC-AUTH-02)', async () => {
    await register(valid);
    const response = await register({ ...valid, email: 'ASHA@EXAMPLE.TEST' });
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EMAIL_TAKEN');
    expect(response.body.error.details[0].path).toBe('email');
  });

  it('enforces password length and rejects a role (TC-AUTH-03)', async () => {
    const statusFor = async (password, n) =>
      (await register({ ...valid, email: `p${n}@example.test`, password })).status;
    expect(await statusFor('a'.repeat(7), 1)).toBe(400);
    expect(await statusFor('a'.repeat(8), 2)).toBe(201);
    expect(await statusFor('a'.repeat(128), 3)).toBe(201);
    expect(await statusFor('a'.repeat(129), 4)).toBe(400);
    const withRole = await register({ ...valid, role: 'admin' });
    expect(withRole.status).toBe(400);
    expect(await User.countDocuments({ role: 'admin' })).toBe(0);
  });
});

describe('login', () => {
  it('returns a token and a secure refresh cookie (TC-AUTH-04)', async () => {
    const user = await makeUser();
    const response = await login(user.email);
    expect(response.status).toBe(200);
    expect(response.body.data.accessToken).toEqual(expect.any(String));
    expect(response.body.data.user).toMatchObject({ email: user.email, role: 'student' });
    const cookie = response.headers['set-cookie'][0];
    expect(cookie).toMatch(/^refreshToken=/);
    for (const flag of [
      'HttpOnly',
      'Secure',
      'SameSite=Strict',
      'Path=/api/v1/auth',
      'Max-Age=604800',
    ]) {
      expect(cookie).toContain(flag);
    }
    const stored = await RefreshToken.findOne({ userId: user._id });
    expect(cookie).not.toContain(stored.tokenHash);
  });

  it('gives the same 401 for a wrong password and an unknown email (TC-AUTH-05)', async () => {
    const user = await makeUser();
    const wrong = await login(user.email, 'not-the-password');
    const unknown = await login('nobody@example.test');
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
    expect(wrong.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('rate limits the 11th attempt (TC-AUTH-06)', async () => {
    const limited = makeApp({ general: 1000 });
    for (let i = 0; i < 10; i += 1) {
      await request(limited)
        .post('/api/v1/auth/login')
        .send({ email: 'x@example.test', password: 'x' });
    }
    const response = await request(limited)
      .post('/api/v1/auth/login')
      .send({ email: 'x@example.test', password: 'x' });
    expect(response.status).toBe(429);
    expect(response.body.error.code).toBe('RATE_LIMITED');
  });
});

describe('refresh and logout', () => {
  it('rotates, revokes the family on reuse, and checks Origin (TC-AUTH-07)', async () => {
    const user = await makeUser();
    const first = cookieOf(await login(user.email));

    const rotated = await refresh(first);
    expect(rotated.status).toBe(200);
    expect(rotated.body.data.user.id).toBe(String(user._id));
    const second = cookieOf(rotated);
    expect(second).not.toBe(first);

    const reused = await refresh(first);
    expect(reused.status).toBe(401);
    expect(reused.body.error.code).toBe('UNAUTHENTICATED');
    // The whole family is gone, including the newest token.
    expect((await refresh(second)).status).toBe(401);
    expect(await RefreshToken.countDocuments({ revokedAt: null })).toBe(0);

    const fresh = cookieOf(await login(user.email));
    const foreign = await refresh(fresh, { Origin: 'https://evil.example' });
    expect(foreign.status).toBe(403);
    expect(foreign.body.error.code).toBe('ORIGIN_NOT_ALLOWED');
    expect((await refresh(fresh, {})).status).toBe(403);
    expect((await refresh(undefined)).status).toBe(401);
  });

  it('ends the session on logout (TC-AUTH-08)', async () => {
    const user = await makeUser();
    const cookie = cookieOf(await login(user.email));
    const out = await request(app).post('/api/v1/auth/logout').set(origin).set('Cookie', cookie);
    expect(out.status).toBe(204);
    expect(out.headers['set-cookie'][0]).toMatch(/^refreshToken=;/);
    expect((await refresh(cookie)).status).toBe(401);
    // Safe to repeat without a cookie.
    expect((await request(app).post('/api/v1/auth/logout').set(origin)).status).toBe(204);
  });
});

describe('seed', () => {
  it('creates one admin however often it runs (TC-AUTH-10)', async () => {
    expect(await seedAdmin({ email: 'Admin@Example.test', password: 'admin-password' })).toEqual({
      created: true,
    });
    expect(await seedAdmin({ email: 'admin@example.test', password: 'other-password' })).toEqual({
      created: false,
    });
    expect(await User.countDocuments({ role: 'admin' })).toBe(1);
    expect((await login('admin@example.test', 'admin-password')).body.data.user.role).toBe('admin');
  });
});

describe('access tokens and roles', () => {
  it('rejects missing, expired and tampered tokens (TC-AUTH-11)', async () => {
    const user = await makeUser();
    const me = (headers = {}) => request(app).get('/api/v1/auth/me').set(headers);
    const ok = await me(await bearer(user));
    expect(ok.status).toBe(200);
    expect(ok.body.data.email).toBe(user.email);

    const key = new TextEncoder().encode(env.JWT_ACCESS_SECRET);
    const expired = await new SignJWT({ role: 'student' })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(String(user._id))
      .setIssuer('elearn-api')
      .setAudience('elearn-web')
      .setIssuedAt(Math.floor(Date.now() / 1000) - 3600)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
      .sign(key);
    const { Authorization } = await bearer(user);
    const tampered = `${Authorization.slice(0, -2)}xx`;
    for (const headers of [
      {},
      { Authorization: `Bearer ${expired}` },
      { Authorization: tampered },
    ]) {
      const response = await me(headers);
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('UNAUTHENTICATED');
    }

    await User.deleteOne({ _id: user._id });
    expect((await me({ Authorization })).status).toBe(401);
  });

  it('keeps each role out of the other area (TC-AUTH-12)', async () => {
    const student = await makeUser();
    const admin = await makeUser({ role: 'admin' });
    const asStudent = await request(app)
      .get('/api/v1/admin/courses')
      .set(await bearer(student));
    expect(asStudent.status).toBe(403);
    expect(asStudent.body.error.code).toBe('FORBIDDEN');
    const asAdmin = await request(app)
      .get('/api/v1/me/courses')
      .set(await bearer(admin));
    expect(asAdmin.status).toBe(403);
    expect((await request(app).get('/api/v1/me/courses')).status).toBe(401);
  });
});
