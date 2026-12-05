// Starts the real API in a child process for each test file, records every HTTP call, and
// builds test data through the API itself.
import { spawn } from 'node:child_process';
import { appendFileSync, mkdirSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { SignJWT } from 'jose';
import mongoose from 'mongoose';
import { afterAll, beforeAll, expect } from 'vitest';
import {
  ADMIN,
  API_DIR,
  CALL_LOG,
  DB_NAME,
  DB_URI,
  JWT_SECRET,
  ORIGIN,
  OUT_DIR,
  ROOT,
  STUDENT_PASSWORD,
  UPLOAD_DIR,
} from './config.js';
import { endpointOf, readContract } from './contract.js';

const contract = readContract();
const state = { base: null, child: null, db: null, stderr: '' };

const freePort = () =>
  new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

// Empties the test database, creates the indexes and seeds the admin the documented way
// (the same function npm run db:seed uses).
async function resetDatabase() {
  const db = await mongoose.createConnection(DB_URI).asPromise();
  if (db.name !== DB_NAME || !db.name.endsWith('_test'))
    throw new Error('Refusing a non-test database');
  await db.dropDatabase();
  await db.close();
  await mongoose.connect(DB_URI);
  await import('../src/db/models.js');
  for (const name of mongoose.modelNames()) await mongoose.model(name).createIndexes();
  const { seedAdmin } = await import('../src/db/seed.js');
  await seedAdmin(ADMIN);
  state.db = mongoose.connection;
}

async function startServer() {
  const port = await freePort();
  state.stderr = '';
  // Only what the server needs: no .env file and nothing else from this shell.
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: API_DIR,
    env: {
      PATH: process.env.PATH,
      NODE_ENV: 'test',
      PORT: String(port),
      APP_ORIGIN: ORIGIN,
      MONGODB_URI: DB_URI,
      JWT_ACCESS_SECRET: JWT_SECRET,
      LOG_LEVEL: 'error',
      UPLOAD_DIR,
    },
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  child.stderr.on('data', (chunk) => {
    state.stderr += chunk;
  });
  state.child = child;
  state.base = `http://127.0.0.1:${port}`;
  const until = Date.now() + 20_000;
  while (Date.now() < until) {
    if (child.exitCode !== null) break;
    try {
      const res = await fetch(`${state.base}/api/health`);
      if (res.ok) return;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`The API did not start.\n${state.stderr}`);
}

async function stopServer() {
  const { child } = state;
  if (child && child.exitCode === null) {
    const exited = new Promise((resolve) => child.once('exit', resolve));
    child.kill('SIGTERM');
    await Promise.race([exited, new Promise((resolve) => setTimeout(resolve, 5000))]);
    if (child.exitCode === null) child.kill('SIGKILL');
  }
  await mongoose.disconnect();
}

// Call once per file: a fresh database and a fresh server process (and so fresh rate limits).
export function useServer() {
  beforeAll(async () => {
    mkdirSync(OUT_DIR, { recursive: true });
    await resetDatabase();
    await startServer();
  });
  afterAll(stopServer);
}

export const db = () => state.db;
export const baseUrl = () => state.base;

const SECRET_KEYS = /password|accessToken|refreshToken/i;
function redact(value) {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, v]) =>
        SECRET_KEYS.test(key) && typeof v === 'string' ? [key, `<${key}>`] : [key, redact(v)],
      ),
    );
  }
  return value;
}

const excerpt = (value) => {
  const json = JSON.stringify(value);
  return json && json.length > 4000 ? `${json.slice(0, 4000)}... (truncated)` : value;
};

/**
 * One HTTP call to the running API, recorded in reports/api-testing/calls.jsonl.
 * options: token, body (JSON), raw (string body sent as JSON), form (FormData), cookie, origin,
 * headers, expect (expected status, asserted here).
 */
export async function call(method, url, options = {}) {
  const { token, body, raw, form, cookie, origin, headers: extra = {}, expect: expected } = options;
  const headers = { ...extra };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined || raw !== undefined) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;
  if (origin) headers.Origin = origin;
  const started = performance.now();
  const res = await fetch(state.base + url, {
    method,
    headers,
    body: form ?? raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  const text = await res.text();
  const durationMs = Math.round((performance.now() - started) * 10) / 10;
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  const { currentTestName, testPath } = expect.getState();
  const loggedHeaders = { ...headers };
  if (loggedHeaders.Authorization) loggedHeaders.Authorization = 'Bearer <access token>';
  if (loggedHeaders.Cookie) loggedHeaders.Cookie = 'refreshToken=<refresh token>';
  appendFileSync(
    CALL_LOG,
    `${JSON.stringify({
      file: path.relative(ROOT, testPath ?? ''),
      test: currentTestName,
      endpoint: endpointOf(contract, method, url),
      method,
      path: url,
      request: {
        headers: loggedHeaders,
        body: form
          ? '<multipart/form-data: thumbnail>'
          : raw !== undefined
            ? raw.slice(0, 500)
            : redact(body),
      },
      expectedStatus: expected ?? null,
      status: res.status,
      response: {
        contentType: res.headers.get('content-type'),
        setCookie: res.headers.get('set-cookie') ? '<refresh cookie attributes recorded>' : null,
        body: json === null ? (text ? text.slice(0, 300) : null) : excerpt(redact(json)),
      },
      durationMs,
      at: new Date().toISOString(),
    })}\n`,
  );
  if (expected !== undefined) {
    expect(res.status, `${method} ${url} answered ${res.status}: ${text.slice(0, 300)}`).toBe(
      expected,
    );
  }
  return { status: res.status, body: json, text, headers: res.headers };
}

export const get = (url, options) => call('GET', url, options);
export const post = (url, options) => call('POST', url, options);
export const patch = (url, options) => call('PATCH', url, options);
export const put = (url, options) => call('PUT', url, options);
export const del = (url, options) => call('DELETE', url, options);

export const cookieOf = (res) => res.headers.get('set-cookie')?.split(';')[0] ?? null;

// Error envelope check used by every negative case.
export function expectError(res, status, code) {
  expect(res.status).toBe(status);
  expect(res.body).toMatchObject({ error: { code, message: expect.any(String) } });
}

// ---- Test data, made through the API ----

let counter = 0;
const unique = () => `${Date.now().toString(36)}${(counter += 1)}`;

export async function login(email, password) {
  const res = await post('/api/v1/auth/login', { body: { email, password }, expect: 200 });
  return { token: res.body.data.accessToken, user: res.body.data.user, cookie: cookieOf(res) };
}

export const loginAdmin = () => login(ADMIN.email, ADMIN.password);

export async function registerStudent(name = 'Test Student') {
  const email = `student-${unique()}@api-test.example`;
  await post('/api/v1/auth/register', {
    body: { name, email, password: STUDENT_PASSWORD },
    expect: 201,
  });
  return { email, password: STUDENT_PASSWORD };
}

export async function newStudent(name) {
  const { email, password } = await registerStudent(name);
  return { ...(await login(email, password)), email };
}

export async function createCourse(admin, overrides = {}) {
  const res = await post('/api/v1/admin/courses', {
    token: admin.token,
    body: {
      title: `Course ${unique()}`,
      description: 'A course created by the API tests.',
      status: 'enabled',
      ...overrides,
    },
    expect: 201,
  });
  return res.body.data;
}

export const question = (n, correct = 0, size = 3) => ({
  text: `Question ${n}`,
  options: Array.from({ length: size }, (_, i) => ({
    text: `Option ${n}.${i}`,
    isCorrect: i === correct,
  })),
});

// A test with questions; active unless active: false.
export async function createTest(admin, courseId, { questions, active = true, ...fields } = {}) {
  const created = await post('/api/v1/admin/tests', {
    token: admin.token,
    body: { courseId, title: `Test ${unique()}`, durationMinutes: 10, ...fields },
    expect: 201,
  });
  const id = created.body.data.id;
  const qs = questions ?? [question(1, 0), question(2, 1), question(3, 2)];
  let test = created.body.data;
  if (qs.length) {
    test = (
      await put(`/api/v1/admin/tests/${id}/questions`, {
        token: admin.token,
        body: { questions: qs },
        expect: 200,
      })
    ).body.data;
  }
  if (active && qs.length) {
    test = (
      await patch(`/api/v1/admin/tests/${id}`, {
        token: admin.token,
        body: { status: 'active' },
        expect: 200,
      })
    ).body.data;
  }
  return test;
}

export const enroll = (student, courseId) =>
  post(`/api/v1/courses/${courseId}/enrollments`, { token: student.token, body: {}, expect: 201 });

// Answers picking the correct option for the first `correct` questions and a wrong one after.
export function answersFor(adminTest, attempt, correct = adminTest.questions.length) {
  return attempt.questions.map((q, i) => {
    const source = adminTest.questions.find((aq) => aq.id === q.id);
    const right = source.options.find((o) => o.isCorrect);
    const wrong = source.options.find((o) => !o.isCorrect);
    return { questionId: q.id, optionId: (i < correct ? right : wrong).id };
  });
}

// Tokens signed with the test secret, for expiry and tampering cases.
export async function signedToken({
  sub,
  role,
  expiresIn = '15m',
  secret = JWT_SECRET,
  issuer = 'elearn-api',
  audience = 'elearn-web',
}) {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(sub)
    .setIssuedAt()
    .setIssuer(issuer)
    .setAudience(audience)
    .setExpirationTime(expiresIn)
    .sign(new TextEncoder().encode(secret));
}

export const MISSING_ID = '0123456789abcdef01234567';
export { ADMIN, ORIGIN, STUDENT_PASSWORD };
