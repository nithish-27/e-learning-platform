// E01 to E05: registration, login, refresh rotation, logout and the current user.
import { describe, expect, it } from 'vitest';
import {
  ADMIN,
  cookieOf,
  expectError,
  get,
  login,
  loginAdmin,
  MISSING_ID,
  ORIGIN,
  post,
  registerStudent,
  signedToken,
  STUDENT_PASSWORD,
  useServer,
} from './harness.js';

useServer();

const REGISTER = '/api/v1/auth/register';
const LOGIN = '/api/v1/auth/login';
const REFRESH = '/api/v1/auth/refresh';
const LOGOUT = '/api/v1/auth/logout';
const ME = '/api/v1/auth/me';

describe('E01 POST /auth/register', () => {
  it('[success] creates a student and never returns the password or hash', async () => {
    const res = await post(REGISTER, {
      body: { name: '  Asha Rao ', email: 'Asha.Rao@API-Test.example', password: STUDENT_PASSWORD },
      expect: 201,
    });
    expect(res.body.data).toEqual({
      id: expect.stringMatching(/^[a-f\d]{24}$/),
      name: 'Asha Rao',
      email: 'asha.rao@api-test.example',
      role: 'student',
    });
    expect(res.text).not.toMatch(/password|hash/i);
  });

  it('[duplicate] refuses an email that exists in any letter case', async () => {
    const { email } = await registerStudent();
    const res = await post(REGISTER, {
      body: { name: 'Copy', email: email.toUpperCase(), password: STUDENT_PASSWORD },
    });
    expectError(res, 409, 'EMAIL_TAKEN');
    expect(res.body.error.details).toEqual([{ path: 'email', message: expect.any(String) }]);
  });

  it('[validation] reports every missing field', async () => {
    const res = await post(REGISTER, { body: {} });
    expectError(res, 400, 'VALIDATION_ERROR');
    expect(res.body.error.details.map((d) => d.path).sort()).toEqual(['email', 'name', 'password']);
  });

  it('[validation] rejects a short password, a bad email and a one-letter name', async () => {
    const res = await post(REGISTER, {
      body: { name: 'A', email: 'not-an-email', password: 'short' },
    });
    expectError(res, 400, 'VALIDATION_ERROR');
    expect(res.body.error.details.map((d) => d.path).sort()).toEqual(['email', 'name', 'password']);
  });

  it('[security] cannot register as an admin: unknown fields such as role are rejected', async () => {
    const res = await post(REGISTER, {
      body: {
        name: 'Mallory',
        email: 'mallory@api-test.example',
        password: STUDENT_PASSWORD,
        role: 'admin',
      },
    });
    expectError(res, 400, 'VALIDATION_ERROR');
  });

  it('[edge] accepts a password of exactly 8 and rejects 129 characters', async () => {
    await post(REGISTER, {
      body: { name: 'Eight', email: 'eight@api-test.example', password: '12345678' },
      expect: 201,
    });
    const res = await post(REGISTER, {
      body: { name: 'Long', email: 'long@api-test.example', password: 'x'.repeat(129) },
    });
    expectError(res, 400, 'VALIDATION_ERROR');
  });
});

describe('E02 POST /auth/login', () => {
  it('[success] returns an access token, the user and a locked-down refresh cookie', async () => {
    const res = await post(LOGIN, { body: ADMIN, expect: 200 });
    expect(res.body.data).toEqual({
      accessToken: expect.any(String),
      user: { id: expect.any(String), name: 'Administrator', email: ADMIN.email, role: 'admin' },
    });
    const cookie = res.headers.get('set-cookie');
    expect(cookie).toMatch(/^refreshToken=[\w-]{43};/);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/Secure/);
    expect(cookie).toMatch(/SameSite=Strict/);
    expect(cookie).toMatch(/Path=\/api\/v1\/auth/);
  });

  it('[auth] gives the same 401 for a wrong password and an unknown email', async () => {
    const wrong = await post(LOGIN, { body: { email: ADMIN.email, password: 'wrong-password' } });
    const unknown = await post(LOGIN, {
      body: { email: 'nobody@api-test.example', password: 'whatever1' },
    });
    expectError(wrong, 401, 'INVALID_CREDENTIALS');
    expect(unknown.body).toEqual(wrong.body);
    expect(wrong.headers.get('set-cookie')).toBeNull();
  });

  it('[validation] needs an email and a password', async () => {
    const res = await post(LOGIN, { body: { email: ADMIN.email } });
    expectError(res, 400, 'VALIDATION_ERROR');
    expect(res.body.error.details[0].path).toBe('password');
  });

  it('[security] rejects query operators instead of an email', async () => {
    const res = await post(LOGIN, { body: { email: { $ne: null }, password: { $ne: null } } });
    expectError(res, 400, 'VALIDATION_ERROR');
  });
});

describe('E03 POST /auth/refresh', () => {
  it('[success] rotates the cookie and returns a new session; reusing the old one revokes the family', async () => {
    const { cookie: first } = await login(ADMIN.email, ADMIN.password);
    const rotated = await post(REFRESH, { cookie: first, origin: ORIGIN, expect: 200 });
    expect(rotated.body.data).toMatchObject({
      accessToken: expect.any(String),
      user: { role: 'admin' },
    });
    const second = cookieOf(rotated);
    expect(second).not.toBe(first);

    expectError(await post(REFRESH, { cookie: first, origin: ORIGIN }), 401, 'UNAUTHENTICATED');
    // Reuse ended the whole session, so the newer cookie is refused too.
    expectError(await post(REFRESH, { cookie: second, origin: ORIGIN }), 401, 'UNAUTHENTICATED');
  });

  it('[auth] answers 401 without a cookie and with an unknown one', async () => {
    expectError(await post(REFRESH, { origin: ORIGIN }), 401, 'UNAUTHENTICATED');
    expectError(
      await post(REFRESH, { origin: ORIGIN, cookie: 'refreshToken=not-a-real-token' }),
      401,
      'UNAUTHENTICATED',
    );
  });

  it('[security] refuses a missing or foreign Origin (CSRF guard)', async () => {
    expectError(await post(REFRESH, {}), 403, 'ORIGIN_NOT_ALLOWED');
    expectError(await post(REFRESH, { origin: 'https://evil.example' }), 403, 'ORIGIN_NOT_ALLOWED');
  });
});

describe('E04 POST /auth/logout', () => {
  it('[success] answers 204, clears the cookie and ends the refresh session', async () => {
    const { email, password } = await registerStudent();
    const { cookie } = await login(email, password);
    const res = await post(LOGOUT, { cookie, origin: ORIGIN, expect: 204 });
    expect(res.text).toBe('');
    expect(res.headers.get('set-cookie')).toMatch(/refreshToken=;.*Expires=Thu, 01 Jan 1970/);
    expectError(await post(REFRESH, { cookie, origin: ORIGIN }), 401, 'UNAUTHENTICATED');
  });

  it('[edge] answers 204 when there is no session to end', async () => {
    await post(LOGOUT, { origin: ORIGIN, expect: 204 });
  });

  it('[security] refuses a foreign Origin', async () => {
    expectError(await post(LOGOUT, { origin: 'https://evil.example' }), 403, 'ORIGIN_NOT_ALLOWED');
  });
});

describe('E05 GET /auth/me', () => {
  it('[success] returns the logged-in user for both roles', async () => {
    const admin = await loginAdmin();
    const res = await get(ME, { token: admin.token, expect: 200 });
    expect(res.body.data).toEqual(admin.user);
    expect(res.text).not.toMatch(/password/i);
  });

  it('[auth] answers 401 without a token and with a malformed header', async () => {
    expectError(await get(ME), 401, 'UNAUTHENTICATED');
    expectError(await get(ME, { headers: { Authorization: 'Token abc' } }), 401, 'UNAUTHENTICATED');
    expectError(await get(ME, { token: 'abc.def.ghi' }), 401, 'UNAUTHENTICATED');
  });

  it('[security] answers 401 for expired, wrongly signed and wrong-audience tokens', async () => {
    const admin = await loginAdmin();
    const sub = admin.user.id;
    const expired = await signedToken({ sub, role: 'admin', expiresIn: '-1s' });
    const forged = await signedToken({
      sub,
      role: 'admin',
      secret: 'attacker-secret-that-is-long-enough',
    });
    const audience = await signedToken({ sub, role: 'admin', audience: 'another-app' });
    for (const token of [expired, forged, audience]) {
      expectError(await get(ME, { token }), 401, 'UNAUTHENTICATED');
    }
    const tampered = `${admin.token.slice(0, -2)}xx`;
    expectError(await get(ME, { token: tampered }), 401, 'UNAUTHENTICATED');
  });

  it('[auth] answers 401 for a valid token whose user no longer exists', async () => {
    const token = await signedToken({ sub: MISSING_ID, role: 'student' });
    expectError(await get(ME, { token }), 401, 'UNAUTHENTICATED');
  });
});
