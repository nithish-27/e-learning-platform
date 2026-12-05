// Builds the Postman collection and environment in postman/ (npm run postman:build).
// Every request matches a route in application/server/src and an endpoint E01 to E31 of the contract.
// No credentials or tokens are written: the admin login comes from the environment, the
// student is registered with a generated email and password, and tokens are captured at run time.
import { writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'postman');

// ---- Script snippets ----

const js = (...lines) => lines.flat();
const status = (code) => `pm.test('Status is ${code}', () => pm.response.to.have.status(${code}));`;
const errorCode = (code) =>
  `pm.test('Error code is ${code}', () => pm.expect(pm.response.json().error.code).to.eql('${code}'));`;
const data = 'const data = pm.response.json().data;';
const env = (key, expr) => `pm.environment.set('${key}', ${expr});`;
const has = (fields, target = 'data') =>
  `pm.test('Has ${fields.join(', ')}', () => pm.expect(${target}).to.include.all.keys(${fields
    .map((f) => `'${f}'`)
    .join(', ')}));`;
const isList = js(
  "pm.test('List with paging meta', () => {",
  '  const body = pm.response.json();',
  "  pm.expect(body.data).to.be.an('array');",
  "  pm.expect(body.meta).to.include.all.keys('page', 'pageSize', 'total');",
  '});',
);
const noAnswers = (what) =>
  `pm.test('${what} does not expose correct answers', () => pm.expect(pm.response.text()).to.not.include('isCorrect'));`;
// The refresh token is an HttpOnly cookie. Postman keeps it in its cookie jar; it is also
// copied into {{refreshToken}} so E03 and E04 can send it explicitly.
const captureRefresh = js(
  "const cookie = pm.response.headers.get('Set-Cookie') || '';",
  'const match = cookie.match(/refreshToken=([^;]*)/);',
  "if (match) pm.environment.set('refreshToken', match[1]);",
  "pm.test('Refresh cookie is HttpOnly, Secure, SameSite=Strict and scoped to /api/v1/auth', () => {",
  "  pm.expect(cookie).to.include('HttpOnly');",
  "  pm.expect(cookie).to.include('Secure');",
  "  pm.expect(cookie).to.include('SameSite=Strict');",
  "  pm.expect(cookie).to.include('Path=/api/v1/auth');",
  '});',
);

// ---- Request builder ----

// Each script runs in its own block, so names such as `data` never clash between scripts.
const block = (lines) => ['{', ...lines.map((line) => `  ${line}`), '}'];

const ROLE_TOKEN = {
  admin: '{{adminToken}}',
  student: '{{studentToken}}',
  access: '{{accessToken}}',
};

/**
 * auth: 'admin' | 'student' | 'access' | 'none' | 'inherit' (folder default).
 * body: object or string (raw JSON). form: formdata array. cookie: send {{refreshToken}}.
 */
function request(name, method, url, options = {}) {
  const {
    auth = 'inherit',
    body,
    form,
    origin,
    cookie,
    headers = [],
    tests = [],
    pre = [],
    description,
  } = options;
  const [pathPart, query] = url.split('?');
  const event = [];
  if (pre.length)
    event.push({ listen: 'prerequest', script: { type: 'text/javascript', exec: block(pre) } });
  if (tests.length)
    event.push({ listen: 'test', script: { type: 'text/javascript', exec: block(tests) } });
  return {
    name,
    ...(event.length && { event }),
    request: {
      method,
      ...(description && { description }),
      header: [
        ...(body !== undefined ? [{ key: 'Content-Type', value: 'application/json' }] : []),
        ...(origin ? [{ key: 'Origin', value: '{{appOrigin}}' }] : []),
        ...(cookie ? [{ key: 'Cookie', value: 'refreshToken={{refreshToken}}' }] : []),
        ...headers,
      ],
      ...(auth === 'none' && { auth: { type: 'noauth' } }),
      ...(ROLE_TOKEN[auth] && {
        auth: {
          type: 'bearer',
          bearer: [{ key: 'token', value: ROLE_TOKEN[auth], type: 'string' }],
        },
      }),
      url: {
        raw: `{{baseUrl}}${url}`,
        host: ['{{baseUrl}}'],
        path: pathPart.split('/').filter(Boolean),
        ...(query && {
          query: query.split('&').map((pair) => {
            const [key, value] = pair.split('=');
            return { key, value };
          }),
        }),
      },
      ...(body !== undefined && {
        body: {
          mode: 'raw',
          raw: typeof body === 'string' ? body : JSON.stringify(body, null, 2),
          options: { raw: { language: 'json' } },
        },
      }),
      ...(form && { body: { mode: 'formdata', formdata: form } }),
    },
  };
}

const folder = (name, description, auth, items) => ({
  name,
  description,
  ...(auth && {
    auth: { type: 'bearer', bearer: [{ key: 'token', value: ROLE_TOKEN[auth], type: 'string' }] },
  }),
  item: items,
});

const MISSING_ID = '0123456789abcdef01234567';

// ---- Folders ----

const setup = folder(
  '00 Setup and health',
  'Checks the server is up and prepares a unique run id for course and test titles.',
  null,
  [
    request('E31 Health check', 'GET', '/api/health', {
      auth: 'none',
      pre: [
        "pm.collectionVariables.set('runId', String(Date.now()).slice(-6));",
        "pm.collectionVariables.set('courseTitle', `Postman Course ${pm.collectionVariables.get('runId')}`);",
        "pm.collectionVariables.set('testTitle', `Postman Quiz ${pm.collectionVariables.get('runId')}`);",
      ],
      tests: js(
        status(200),
        "pm.test('Database is connected', () => pm.expect(pm.response.json().data.status).to.eql('ok'));",
      ),
    }),
  ],
);

const authentication = folder(
  '01 Authentication',
  'E01 to E05. Logs in the admin from the environment, registers a new student with a generated email and password, and checks refresh, logout and the error cases. Tokens are saved to the environment for the following folders.',
  null,
  [
    request('E02 Login as admin', 'POST', '/api/v1/auth/login', {
      auth: 'none',
      body: { email: '{{adminEmail}}', password: '{{adminPassword}}' },
      pre: [
        "if (!pm.environment.get('adminEmail') || !pm.environment.get('adminPassword')) {",
        "  throw new Error('Set adminEmail and adminPassword in the environment (the account created by npm run db:seed).');",
        '}',
      ],
      tests: js(
        status(200),
        data,
        has(['accessToken', 'user']),
        "pm.test('User is the admin', () => pm.expect(data.user.role).to.eql('admin'));",
        "pm.test('Access token is a JWT', () => pm.expect(data.accessToken.split('.')).to.have.length(3));",
        env('adminToken', 'data.accessToken'),
        env('accessToken', 'data.accessToken'),
        captureRefresh,
      ),
    }),
    request('E05 Current user (admin)', 'GET', '/api/v1/auth/me', {
      auth: 'access',
      tests: js(
        status(200),
        data,
        has(['id', 'name', 'email', 'role']),
        "pm.test('Role is admin', () => pm.expect(data.role).to.eql('admin'));",
      ),
    }),
    request('E01 Register a student', 'POST', '/api/v1/auth/register', {
      auth: 'none',
      body: { name: 'Postman Student', email: '{{studentEmail}}', password: '{{studentPassword}}' },
      pre: [
        '// A new student for every run: a unique email and a random password, never stored in the files.',
        "pm.environment.set('studentEmail', `student.${Date.now()}@postman.example.test`);",
        "pm.environment.set('studentPassword', `pw-${Math.random().toString(36).slice(2)}-${Date.now()}`);",
      ],
      tests: js(
        status(201),
        data,
        has(['id', 'name', 'email', 'role']),
        "pm.test('Always a student', () => pm.expect(data.role).to.eql('student'));",
        "pm.test('Email stored lowercased', () => pm.expect(data.email).to.eql(pm.environment.get('studentEmail').toLowerCase()));",
        "pm.test('No password or hash returned', () => pm.expect(pm.response.text()).to.not.match(/password/i));",
      ),
    }),
    request('E01 Register with the same email (409)', 'POST', '/api/v1/auth/register', {
      auth: 'none',
      body: { name: 'Postman Student', email: '{{studentEmail}}', password: '{{studentPassword}}' },
      tests: js(
        status(409),
        errorCode('EMAIL_TAKEN'),
        "pm.test('details name the email field', () => pm.expect(pm.response.json().error.details[0].path).to.eql('email'));",
      ),
    }),
    request('E01 Register with invalid fields and a role (400)', 'POST', '/api/v1/auth/register', {
      auth: 'none',
      body: { name: 'A', email: 'not-an-email', password: 'short', role: 'admin' },
      tests: js(
        status(400),
        errorCode('VALIDATION_ERROR'),
        "pm.test('Each problem is listed in details', () => {",
        '  const paths = pm.response.json().error.details.map((d) => d.path);',
        "  pm.expect(paths).to.include.members(['name', 'email', 'password']);",
        '});',
      ),
    }),
    request('E02 Login with a wrong password (401)', 'POST', '/api/v1/auth/login', {
      auth: 'none',
      body: { email: '{{studentEmail}}', password: 'not-the-password' },
      tests: js(status(401), errorCode('INVALID_CREDENTIALS')),
    }),
    request('E02 Login with a missing password (400)', 'POST', '/api/v1/auth/login', {
      auth: 'none',
      body: { email: '{{studentEmail}}' },
      tests: js(status(400), errorCode('VALIDATION_ERROR')),
    }),
    request('E02 Login as the student', 'POST', '/api/v1/auth/login', {
      auth: 'none',
      body: { email: '{{studentEmail}}', password: '{{studentPassword}}' },
      tests: js(
        status(200),
        data,
        "pm.test('User is a student', () => pm.expect(data.user.role).to.eql('student'));",
        env('studentToken', 'data.accessToken'),
        env('accessToken', 'data.accessToken'),
        captureRefresh,
      ),
    }),
    request('E05 Current user (student)', 'GET', '/api/v1/auth/me', {
      auth: 'access',
      tests: js(
        status(200),
        "pm.test('Role is student', () => pm.expect(pm.response.json().data.role).to.eql('student'));",
      ),
    }),
    request('E05 Current user without a token (401)', 'GET', '/api/v1/auth/me', {
      auth: 'none',
      tests: js(status(401), errorCode('UNAUTHENTICATED')),
    }),
    request('E05 Current user with a tampered token (401)', 'GET', '/api/v1/auth/me', {
      auth: 'none',
      headers: [{ key: 'Authorization', value: 'Bearer {{tamperedToken}}' }],
      pre: [
        '// Change one character of the signature: the API must reject it.',
        "const token = pm.environment.get('studentToken');",
        'const at = token.length - 5;',
        "pm.collectionVariables.set('tamperedToken', token.slice(0, at) + (token[at] === 'A' ? 'B' : 'A') + token.slice(at + 1));",
      ],
      tests: js(status(401), errorCode('UNAUTHENTICATED')),
    }),
    request('E03 Refresh without an Origin header (403)', 'POST', '/api/v1/auth/refresh', {
      auth: 'none',
      cookie: true,
      tests: js(status(403), errorCode('ORIGIN_NOT_ALLOWED')),
    }),
    request('E03 Refresh the student session', 'POST', '/api/v1/auth/refresh', {
      auth: 'none',
      origin: true,
      cookie: true,
      pre: [
        "pm.collectionVariables.set('rotatedRefreshToken', pm.environment.get('refreshToken'));",
      ],
      tests: js(
        status(200),
        data,
        has(['accessToken', 'user']),
        env('studentToken', 'data.accessToken'),
        env('accessToken', 'data.accessToken'),
        captureRefresh,
        "pm.test('Refresh token rotated', () => pm.expect(pm.environment.get('refreshToken')).to.not.eql(pm.collectionVariables.get('rotatedRefreshToken')));",
      ),
    }),
    request('E04 Log out', 'POST', '/api/v1/auth/logout', {
      auth: 'none',
      origin: true,
      cookie: true,
      tests: js(
        status(204),
        "pm.test('Cookie cleared', () => pm.expect(pm.response.headers.get('Set-Cookie') || '').to.match(/refreshToken=;/));",
      ),
    }),
    request('E03 Refresh after logout (401)', 'POST', '/api/v1/auth/refresh', {
      auth: 'none',
      origin: true,
      cookie: true,
      description:
        'Logout revoked the session, so its refresh token no longer works. The access token keeps working until it expires (15 minutes).',
      tests: js(status(401), errorCode('UNAUTHENTICATED')),
    }),
  ],
);

const courses = folder(
  '02 Course management (admin)',
  'E06 to E12 with the admin token: create, list, view, edit, upload the thumbnail, roster, plus validation, id and role checks.',
  'admin',
  [
    request('E07 Create a course', 'POST', '/api/v1/admin/courses', {
      body: {
        title: '{{courseTitle}}',
        description: 'Variables, functions and arrays, created by the Postman collection.',
        status: 'enabled',
      },
      tests: js(
        status(201),
        data,
        has([
          'id',
          'title',
          'description',
          'status',
          'thumbnailUrl',
          'enrolledCount',
          'createdAt',
          'updatedAt',
        ]),
        "pm.test('New course has no students and no thumbnail', () => { pm.expect(data.enrolledCount).to.eql(0); pm.expect(data.thumbnailUrl).to.eql(null); });",
        env('courseId', 'data.id'),
      ),
    }),
    request('E07 Create a course with invalid fields (400)', 'POST', '/api/v1/admin/courses', {
      body: { title: 'JS', description: '', status: 'archived' },
      tests: js(
        status(400),
        errorCode('VALIDATION_ERROR'),
        "pm.test('details list title, description and status', () => pm.expect(pm.response.json().error.details.map((d) => d.path)).to.include.members(['title', 'description', 'status']));",
      ),
    }),
    request('E07 Create a course as a student (403)', 'POST', '/api/v1/admin/courses', {
      auth: 'student',
      body: { title: 'Not allowed', description: 'Students cannot create courses.' },
      tests: js(status(403), errorCode('FORBIDDEN')),
    }),
    request('E07 Create a course without a token (401)', 'POST', '/api/v1/admin/courses', {
      auth: 'none',
      body: { title: 'Not allowed', description: 'No token.' },
      tests: js(status(401), errorCode('UNAUTHENTICATED')),
    }),
    request('E06 List courses', 'GET', '/api/v1/admin/courses?page=1&pageSize=20', {
      tests: js(
        status(200),
        isList,
        "pm.test('Contains the new course', () => pm.expect(pm.response.json().data.map((c) => c.id)).to.include(pm.environment.get('courseId')));",
      ),
    }),
    request(
      'E06 List courses with pageSize over 100 (400)',
      'GET',
      '/api/v1/admin/courses?pageSize=101',
      {
        tests: js(status(400), errorCode('VALIDATION_ERROR')),
      },
    ),
    request('E08 Get the course', 'GET', '/api/v1/admin/courses/{{courseId}}', {
      tests: js(
        status(200),
        "pm.test('Same course', () => pm.expect(pm.response.json().data.title).to.eql(pm.collectionVariables.get('courseTitle')));",
      ),
    }),
    request(
      'E08 Get a course with a malformed id (400)',
      'GET',
      '/api/v1/admin/courses/not-an-id',
      {
        tests: js(status(400), errorCode('VALIDATION_ERROR')),
      },
    ),
    request('E08 Get an unknown course (404)', 'GET', `/api/v1/admin/courses/${MISSING_ID}`, {
      tests: js(status(404), errorCode('NOT_FOUND')),
    }),
    request('E09 Update the description', 'PATCH', '/api/v1/admin/courses/{{courseId}}', {
      body: { description: 'Variables, functions and arrays. Updated by the Postman collection.' },
      tests: js(
        status(200),
        "pm.test('Description changed', () => pm.expect(pm.response.json().data.description).to.include('Updated'));",
      ),
    }),
    request('E09 Update with an empty body (400)', 'PATCH', '/api/v1/admin/courses/{{courseId}}', {
      body: {},
      tests: js(status(400), errorCode('VALIDATION_ERROR')),
    }),
    request('E11 Upload the thumbnail', 'PUT', '/api/v1/admin/courses/{{courseId}}/thumbnail', {
      form: [{ key: 'thumbnail', type: 'file', src: 'fixtures/thumbnail.png' }],
      description:
        'Sends postman/fixtures/thumbnail.png. In the Postman app, set the working directory to the postman folder (Settings, General) or choose the file again in the Body tab.',
      tests: js(
        status(200),
        "pm.test('Stored as a WebP under /uploads/courses', () => pm.expect(pm.response.json().data.thumbnailUrl).to.match(/^\\/uploads\\/courses\\/[a-f0-9]{16}\\.webp$/));",
      ),
    }),
    request(
      'E11 Upload without a file (400)',
      'PUT',
      '/api/v1/admin/courses/{{courseId}}/thumbnail',
      {
        form: [],
        tests: js(status(400), errorCode('INVALID_FILE')),
      },
    ),
    request(
      'E12 Enrolled students (none yet)',
      'GET',
      '/api/v1/admin/courses/{{courseId}}/students',
      {
        tests: js(
          status(200),
          isList,
          "pm.test('No students yet', () => pm.expect(pm.response.json().meta.total).to.eql(0));",
        ),
      },
    ),
  ],
);

const QUESTIONS = {
  questions: [
    {
      text: 'Which keyword declares a constant?',
      options: [
        { text: 'const', isCorrect: true },
        { text: 'var', isCorrect: false },
        { text: 'let', isCorrect: false },
      ],
    },
    {
      text: 'Which method adds an item to the end of an array?',
      options: [
        { text: 'shift', isCorrect: false },
        { text: 'push', isCorrect: true },
      ],
    },
    {
      text: 'What does typeof null return?',
      options: [
        { text: '"null"', isCorrect: false },
        { text: '"undefined"', isCorrect: false },
        { text: '"object"', isCorrect: true },
      ],
    },
  ],
};

const tests = folder(
  '03 Test management (admin)',
  'E13 to E18 with the admin token: create a test, add questions, activate, deactivate, list, view, delete, and the rules that protect a test.',
  'admin',
  [
    request('E14 Create a test', 'POST', '/api/v1/admin/tests', {
      body: { courseId: '{{courseId}}', title: '{{testTitle}}', durationMinutes: 10 },
      tests: js(
        status(201),
        data,
        "pm.test('Created inactive with no questions', () => { pm.expect(data.status).to.eql('inactive'); pm.expect(data.questions).to.eql([]); pm.expect(data.isComplete).to.eql(false); });",
        env('testId', 'data.id'),
      ),
    }),
    request('E14 Create a test with duration 0 (400)', 'POST', '/api/v1/admin/tests', {
      body: { courseId: '{{courseId}}', title: 'Invalid duration', durationMinutes: 0 },
      tests: js(status(400), errorCode('VALIDATION_ERROR')),
    }),
    request('E14 Create a test for an unknown course (404)', 'POST', '/api/v1/admin/tests', {
      body: { courseId: MISSING_ID, title: 'No such course', durationMinutes: 5 },
      tests: js(status(404), errorCode('NOT_FOUND')),
    }),
    request(
      'E16 Activate a test without questions (409)',
      'PATCH',
      '/api/v1/admin/tests/{{testId}}',
      {
        body: { status: 'active' },
        tests: js(status(409), errorCode('TEST_INCOMPLETE')),
      },
    ),
    request(
      'E18 Save questions with two correct options (400)',
      'PUT',
      '/api/v1/admin/tests/{{testId}}/questions',
      {
        body: {
          questions: [
            {
              text: 'Broken question',
              options: [
                { text: 'a', isCorrect: true },
                { text: 'b', isCorrect: true },
              ],
            },
          ],
        },
        tests: js(status(400), errorCode('VALIDATION_ERROR')),
      },
    ),
    request('E18 Save three questions', 'PUT', '/api/v1/admin/tests/{{testId}}/questions', {
      body: QUESTIONS,
      tests: js(
        status(200),
        data,
        "pm.test('Three questions with ids', () => { pm.expect(data.questionCount).to.eql(3); data.questions.forEach((q) => pm.expect(q.id).to.match(/^[a-f0-9]{24}$/)); });",
        "pm.test('Admin view includes the correct answers', () => data.questions.forEach((q) => pm.expect(q.options.filter((o) => o.isCorrect)).to.have.length(1)));",
        '// The answer key, used later to submit two right answers and one wrong one.',
        'const key = data.questions.map((q) => ({ questionId: q.id, right: q.options.find((o) => o.isCorrect).id, wrong: q.options.find((o) => !o.isCorrect).id }));',
        "pm.collectionVariables.set('answerKey', JSON.stringify(key));",
      ),
    }),
    request('E16 Activate the test', 'PATCH', '/api/v1/admin/tests/{{testId}}', {
      body: { status: 'active' },
      tests: js(
        status(200),
        "pm.test('Active and complete', () => { const d = pm.response.json().data; pm.expect(d.status).to.eql('active'); pm.expect(d.isComplete).to.eql(true); });",
      ),
    }),
    request('E16 Deactivate the test', 'PATCH', '/api/v1/admin/tests/{{testId}}', {
      body: { status: 'inactive' },
      tests: js(
        status(200),
        "pm.test('Inactive', () => pm.expect(pm.response.json().data.status).to.eql('inactive'));",
      ),
    }),
    request('E16 Rename and reactivate', 'PATCH', '/api/v1/admin/tests/{{testId}}', {
      body: { title: '{{testTitle}}', status: 'active' },
      tests: js(
        status(200),
        "pm.test('Active again', () => pm.expect(pm.response.json().data.status).to.eql('active'));",
      ),
    }),
    request('E16 Change the course of a test (400)', 'PATCH', '/api/v1/admin/tests/{{testId}}', {
      body: { courseId: MISSING_ID },
      tests: js(status(400), errorCode('VALIDATION_ERROR')),
    }),
    request('E13 List tests of the course', 'GET', '/api/v1/admin/tests?courseId={{courseId}}', {
      tests: js(
        status(200),
        isList,
        "pm.test('One test, without questions', () => { const rows = pm.response.json().data; pm.expect(rows).to.have.length(1); pm.expect(rows[0]).to.not.have.property('questions'); pm.expect(rows[0].questionCount).to.eql(3); });",
      ),
    }),
    request('E15 Get the test', 'GET', '/api/v1/admin/tests/{{testId}}', {
      tests: js(
        status(200),
        "pm.test('Has the three questions', () => pm.expect(pm.response.json().data.questions).to.have.length(3));",
      ),
    }),
    request('E13 List tests as a student (403)', 'GET', '/api/v1/admin/tests', {
      auth: 'student',
      tests: js(status(403), errorCode('FORBIDDEN')),
    }),
    request('E14 Create a draft test to delete', 'POST', '/api/v1/admin/tests', {
      body: { courseId: '{{courseId}}', title: 'Draft to delete', durationMinutes: 5 },
      tests: js(status(201), env('draftTestId', 'pm.response.json().data.id')),
    }),
    request('E17 Delete the draft test', 'DELETE', '/api/v1/admin/tests/{{draftTestId}}', {
      tests: js(status(204), "pm.test('No body', () => pm.expect(pm.response.text()).to.eql(''));"),
    }),
    request('E15 Get the deleted test (404)', 'GET', '/api/v1/admin/tests/{{draftTestId}}', {
      tests: js(status(404), errorCode('NOT_FOUND')),
    }),
  ],
);

const enrollment = folder(
  '04 Student and enrollment',
  'E20 to E24 with the student token: browse, view details, enroll, my courses and progress, dashboard.',
  'student',
  [
    request('E20 Browse the catalogue', 'GET', '/api/v1/courses?pageSize=100', {
      tests: js(
        status(200),
        isList,
        "const card = pm.response.json().data.find((c) => c.id === pm.environment.get('courseId'));",
        "pm.test('The new course is listed, not enrolled', () => { pm.expect(card).to.be.an('object'); pm.expect(card.enrolled).to.eql(false); });",
        "pm.test('Catalogue cards have no admin fields', () => pm.expect(card).to.not.have.any.keys('enrolledCount', 'status'));",
      ),
    }),
    request('E21 Course details before enrolling', 'GET', '/api/v1/courses/{{courseId}}', {
      tests: js(
        status(200),
        "pm.test('Not enrolled, no progress', () => { const d = pm.response.json().data; pm.expect(d.enrolled).to.eql(false); pm.expect(d.progress).to.eql(null); });",
      ),
    }),
    request('E26 Open a test before enrolling (403)', 'GET', '/api/v1/tests/{{testId}}', {
      tests: js(status(403), errorCode('NOT_ENROLLED')),
    }),
    request('E22 Enroll in the course', 'POST', '/api/v1/courses/{{courseId}}/enrollments', {
      body: {},
      tests: js(
        status(201),
        data,
        has(['courseId', 'enrolledAt']),
        "pm.test('Enrolled in this course', () => pm.expect(data.courseId).to.eql(pm.environment.get('courseId')));",
      ),
    }),
    request('E22 Enroll again (409)', 'POST', '/api/v1/courses/{{courseId}}/enrollments', {
      body: {},
      tests: js(status(409), errorCode('ALREADY_ENROLLED')),
    }),
    request(
      'E22 Enroll in an unknown course (404)',
      'POST',
      `/api/v1/courses/${MISSING_ID}/enrollments`,
      {
        body: {},
        tests: js(status(404), errorCode('NOT_FOUND')),
      },
    ),
    request('E22 Enroll as the admin (403)', 'POST', '/api/v1/courses/{{courseId}}/enrollments', {
      auth: 'admin',
      body: {},
      tests: js(status(403), errorCode('FORBIDDEN')),
    }),
    request('E23 My courses with progress', 'GET', '/api/v1/me/courses', {
      tests: js(
        status(200),
        isList,
        "const mine = pm.response.json().data.find((c) => c.id === pm.environment.get('courseId'));",
        "pm.test('Progress 0 of 1 before the test', () => pm.expect(mine.progress).to.eql({ completed: 0, total: 1, percent: 0 }));",
      ),
    }),
    request('E21 Course details after enrolling', 'GET', '/api/v1/courses/{{courseId}}', {
      tests: js(
        status(200),
        "pm.test('Enrolled, available, with progress', () => { const d = pm.response.json().data; pm.expect(d.enrolled).to.eql(true); pm.expect(d.available).to.eql(true); pm.expect(d.progress.total).to.eql(1); });",
      ),
    }),
    request('E24 Student dashboard', 'GET', '/api/v1/me/dashboard', {
      tests: js(
        status(200),
        data,
        has(['enrolledCount', 'completedTests', 'courses', 'latestResults']),
        "pm.test('One course, no results yet', () => { pm.expect(data.enrolledCount).to.eql(1); pm.expect(data.completedTests).to.eql(0); });",
      ),
    }),
  ],
);

const attempts = folder(
  '05 Test attempts and results',
  'E25 to E30 with the student token: available tests, start, resume, the rules around submitting, scoring, results and history.',
  'student',
  [
    request('E25 Available tests', 'GET', '/api/v1/me/tests', {
      tests: js(
        status(200),
        isList,
        "const row = pm.response.json().data.find((t) => t.id === pm.environment.get('testId'));",
        "pm.test('The test is available and not started', () => { pm.expect(row.myStatus).to.eql('not_started'); pm.expect(row.attemptId).to.eql(null); });",
        noAnswers('The list'),
        "pm.test('No questions in the list', () => pm.expect(row).to.not.have.property('questions'));",
      ),
    }),
    request('E26 Test summary', 'GET', '/api/v1/tests/{{testId}}', {
      tests: js(
        status(200),
        "pm.test('10 minutes, 3 questions, not started', () => { const d = pm.response.json().data; pm.expect(d.durationMinutes).to.eql(10); pm.expect(d.questionCount).to.eql(3); pm.expect(d.myStatus).to.eql('not_started'); });",
      ),
    }),
    request('E27 Start the test', 'POST', '/api/v1/tests/{{testId}}/attempts', {
      body: {},
      tests: js(
        status(201),
        data,
        has(['attemptId', 'testId', 'title', 'startedAt', 'deadlineAt', 'serverTime', 'questions']),
        noAnswers('The running attempt'),
        "pm.test('Deadline is start plus 10 minutes', () => pm.expect(new Date(data.deadlineAt) - new Date(data.startedAt)).to.eql(10 * 60 * 1000));",
        env('attemptId', 'data.attemptId'),
      ),
    }),
    request(
      'E27 Start again resumes the same attempt',
      'POST',
      '/api/v1/tests/{{testId}}/attempts',
      {
        body: {},
        tests: js(
          status(200),
          noAnswers('The resumed attempt'),
          "pm.test('Same attempt', () => pm.expect(pm.response.json().data.attemptId).to.eql(pm.environment.get('attemptId')));",
        ),
      },
    ),
    request(
      'E16 Admin changes the duration of a started test (409)',
      'PATCH',
      '/api/v1/admin/tests/{{testId}}',
      {
        auth: 'admin',
        body: { durationMinutes: 30 },
        tests: js(status(409), errorCode('TEST_LOCKED')),
      },
    ),
    request('E30 Result while the attempt runs', 'GET', '/api/v1/me/attempts/{{attemptId}}', {
      tests: js(
        status(200),
        "pm.test('Only the status and deadline', () => pm.expect(Object.keys(pm.response.json().data).sort()).to.eql(['attemptId', 'deadlineAt', 'status', 'testId']));",
        noAnswers('The running result'),
      ),
    }),
    request(
      'E28 Submit with a score field (400)',
      'POST',
      '/api/v1/attempts/{{attemptId}}/submit',
      {
        body: { answers: [], score: 3 },
        tests: js(status(400), errorCode('VALIDATION_ERROR')),
      },
    ),
    request(
      'E28 Submit an answer from another test (400)',
      'POST',
      '/api/v1/attempts/{{attemptId}}/submit',
      {
        body: { answers: [{ questionId: MISSING_ID, optionId: MISSING_ID }] },
        description: 'The attempt stays open after this error.',
        tests: js(status(400), errorCode('VALIDATION_ERROR')),
      },
    ),
    request(
      'E28 Submit the same question twice (400)',
      'POST',
      '/api/v1/attempts/{{attemptId}}/submit',
      {
        body: '{{duplicateAnswers}}',
        pre: [
          "const key = JSON.parse(pm.collectionVariables.get('answerKey'));",
          "pm.collectionVariables.set('duplicateAnswers', JSON.stringify({ answers: [ { questionId: key[0].questionId, optionId: key[0].right }, { questionId: key[0].questionId, optionId: key[0].wrong } ] }));",
        ],
        tests: js(status(400), errorCode('VALIDATION_ERROR')),
      },
    ),
    request(
      'E28 Submit two right answers and one wrong',
      'POST',
      '/api/v1/attempts/{{attemptId}}/submit',
      {
        body: '{{submitBody}}',
        pre: [
          "const key = JSON.parse(pm.collectionVariables.get('answerKey'));",
          'const answers = key.map((k, i) => ({ questionId: k.questionId, optionId: i < 2 ? k.right : k.wrong }));',
          "pm.collectionVariables.set('submitBody', JSON.stringify({ answers }));",
        ],
        tests: js(
          status(200),
          data,
          "pm.test('Scored on the server: 2 of 3, 67%', () => { pm.expect(data.status).to.eql('submitted'); pm.expect(data.score).to.eql(2); pm.expect(data.totalQuestions).to.eql(3); pm.expect(data.percent).to.eql(67); });",
          "pm.test('Review shows the chosen and the correct options', () => {",
          "  const key = JSON.parse(pm.collectionVariables.get('answerKey'));",
          '  data.questions.forEach((q, i) => {',
          '    pm.expect(q.selectedOptionId).to.eql(i < 2 ? key[i].right : key[i].wrong);',
          '    pm.expect(q.options.find((o) => o.isCorrect).id).to.eql(key[i].right);',
          '  });',
          '});',
        ),
      },
    ),
    request('E28 Submit again (409)', 'POST', '/api/v1/attempts/{{attemptId}}/submit', {
      body: '{{submitBody}}',
      tests: js(status(409), errorCode('ATTEMPT_ALREADY_COMPLETED')),
    }),
    request(
      'E27 Start the finished test again (409)',
      'POST',
      '/api/v1/tests/{{testId}}/attempts',
      {
        body: {},
        tests: js(status(409), errorCode('ATTEMPT_ALREADY_COMPLETED')),
      },
    ),
    request('E30 Result with correct answers', 'GET', '/api/v1/me/attempts/{{attemptId}}', {
      tests: js(
        status(200),
        "pm.test('Finished result, 2 of 3', () => { const d = pm.response.json().data; pm.expect(d.score).to.eql(2); pm.expect(d.questions).to.have.length(3); });",
      ),
    }),
    request('E30 Result of an unknown attempt (404)', 'GET', `/api/v1/me/attempts/${MISSING_ID}`, {
      tests: js(status(404), errorCode('NOT_FOUND')),
    }),
    request('E30 Result read by the admin (403)', 'GET', '/api/v1/me/attempts/{{attemptId}}', {
      auth: 'admin',
      tests: js(status(403), errorCode('FORBIDDEN')),
    }),
    request('E29 History', 'GET', '/api/v1/me/attempts', {
      tests: js(
        status(200),
        isList,
        "pm.test('The submitted attempt is listed', () => { const row = pm.response.json().data.find((a) => a.attemptId === pm.environment.get('attemptId')); pm.expect(row.status).to.eql('submitted'); pm.expect(row.percent).to.eql(67); });",
      ),
    }),
    request('E23 Progress after the test', 'GET', '/api/v1/me/courses', {
      tests: js(
        status(200),
        "pm.test('Progress 1 of 1, 100%', () => { const mine = pm.response.json().data.find((c) => c.id === pm.environment.get('courseId')); pm.expect(mine.progress).to.eql({ completed: 1, total: 1, percent: 100 }); });",
      ),
    }),
    request('E24 Dashboard after the test', 'GET', '/api/v1/me/dashboard', {
      tests: js(
        status(200),
        "pm.test('One completed test in the latest results', () => { const d = pm.response.json().data; pm.expect(d.completedTests).to.eql(1); pm.expect(d.latestResults[0].attemptId).to.eql(pm.environment.get('attemptId')); });",
      ),
    }),
  ],
);

const dashboard = folder(
  '06 Admin dashboard',
  'E19 and E12 with the admin token: statistics, recent enrollments and submissions, and the roster.',
  'admin',
  [
    request('E19 Platform statistics', 'GET', '/api/v1/admin/stats', {
      tests: js(
        status(200),
        data,
        has(['totals', 'recentEnrollments', 'recentSubmissions']),
        "pm.test('Totals are counts', () => ['students', 'courses', 'tests', 'attempts'].forEach((k) => pm.expect(data.totals[k]).to.be.a('number')));",
        "pm.test('Latest enrollment is this student in this course', () => pm.expect(data.recentEnrollments[0]).to.include({ studentName: 'Postman Student', courseTitle: pm.collectionVariables.get('courseTitle') }));",
        "pm.test('Latest submission is this test, 2 of 3', () => pm.expect(data.recentSubmissions[0]).to.include({ studentName: 'Postman Student', testTitle: pm.collectionVariables.get('testTitle'), score: 2, totalQuestions: 3 }));",
        "pm.test('Names only, no emails', () => pm.expect(pm.response.text()).to.not.include('@'));",
      ),
    }),
    request('E12 Enrolled students', 'GET', '/api/v1/admin/courses/{{courseId}}/students', {
      tests: js(
        status(200),
        "pm.test('The student is enrolled', () => pm.expect(pm.response.json().data[0].email).to.eql(pm.environment.get('studentEmail').toLowerCase()));",
      ),
    }),
    request('E19 Statistics as a student (403)', 'GET', '/api/v1/admin/stats', {
      auth: 'student',
      tests: js(status(403), errorCode('FORBIDDEN')),
    }),
  ],
);

const cleanup = folder(
  '07 Disable and clean up',
  'E09, E17 and E10: disable the course, check the student view, then delete the test and the course (soft deletes; results stay readable).',
  'admin',
  [
    request('E09 Disable the course', 'PATCH', '/api/v1/admin/courses/{{courseId}}', {
      body: { status: 'disabled' },
      tests: js(
        status(200),
        "pm.test('Disabled', () => pm.expect(pm.response.json().data.status).to.eql('disabled'));",
      ),
    }),
    request('E20 Catalogue no longer lists it', 'GET', '/api/v1/courses?pageSize=100', {
      auth: 'student',
      tests: js(
        status(200),
        "pm.test('Not in the catalogue', () => pm.expect(pm.response.json().data.map((c) => c.id)).to.not.include(pm.environment.get('courseId')));",
      ),
    }),
    request(
      'E21 Enrolled student still sees it as unavailable',
      'GET',
      '/api/v1/courses/{{courseId}}',
      {
        auth: 'student',
        tests: js(
          status(200),
          "pm.test('available is false', () => pm.expect(pm.response.json().data.available).to.eql(false));",
        ),
      },
    ),
    request('E17 Delete the test', 'DELETE', '/api/v1/admin/tests/{{testId}}', {
      tests: js(status(204)),
    }),
    request('E10 Delete the course', 'DELETE', '/api/v1/admin/courses/{{courseId}}', {
      tests: js(status(204)),
    }),
    request('E08 Get the deleted course (404)', 'GET', '/api/v1/admin/courses/{{courseId}}', {
      tests: js(status(404), errorCode('NOT_FOUND')),
    }),
    request('E29 History keeps the result', 'GET', '/api/v1/me/attempts', {
      auth: 'student',
      tests: js(
        status(200),
        "pm.test('Result still listed with its titles', () => { const row = pm.response.json().data.find((a) => a.attemptId === pm.environment.get('attemptId')); pm.expect(row.testTitle).to.eql(pm.collectionVariables.get('testTitle')); });",
      ),
    }),
  ],
);

// Runs after every request: the response envelope the API promises.
const collectionTests = [
  "pm.test('Response has an X-Request-Id', () => pm.expect(pm.response.headers.has('X-Request-Id')).to.be.true);",
  'if (pm.response.code === 204) {',
  "  pm.test('204 has no body', () => pm.expect(pm.response.text()).to.eql(''));",
  '} else if (pm.response.code >= 400) {',
  "  pm.test('Error envelope: code, message, details', () => {",
  '    const { error } = pm.response.json();',
  "    pm.expect(error.code).to.be.a('string');",
  "    pm.expect(error.message).to.be.a('string');",
  "    pm.expect(error.details).to.be.an('array');",
  '    pm.expect(pm.response.text()).to.not.match(/stack|mongo|at \\w+ \\(/i);',
  '  });',
  '} else {',
  "  pm.test('Success envelope has data', () => pm.expect(pm.response.json()).to.have.property('data'));",
  '}',
];

const collectionPre = [
  "if (!pm.environment.get('baseUrl')) throw new Error('Select the E-Learning Platform environment and set baseUrl.');",
];

const collection = {
  info: {
    name: 'E-Learning Platform API',
    description: [
      'Every implemented endpoint (E01 to E31 of docs/system-architecture.md, section 7), with tests for status codes, response structure, validation, authentication, roles, ids, duplicates, scoring and answer secrecy.',
      '',
      'Run the folders in order against a local API (npm run dev, admin seeded with npm run db:seed). Select the "E-Learning Platform - Local" environment and set adminEmail and adminPassword. Tokens and ids are captured into the environment as the requests run.',
      '',
      'Guide: docs/postman-testing-guide.md. Endpoint reference: docs/api-documentation.md.',
    ].join('\n'),
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{accessToken}}', type: 'string' }] },
  event: [
    { listen: 'prerequest', script: { type: 'text/javascript', exec: collectionPre } },
    { listen: 'test', script: { type: 'text/javascript', exec: collectionTests } },
  ],
  variable: [
    'runId',
    'courseTitle',
    'testTitle',
    'answerKey',
    'submitBody',
    'duplicateAnswers',
    'tamperedToken',
    'rotatedRefreshToken',
  ].map((key) => ({ key, value: '' })),
  item: [setup, authentication, courses, tests, enrollment, attempts, dashboard, cleanup],
};

const secret = (key) => ({ key, value: '', type: 'secret', enabled: true });
const plain = (key, value = '') => ({ key, value, type: 'default', enabled: true });
const environment = {
  name: 'E-Learning Platform - Local',
  values: [
    plain('baseUrl', 'http://localhost:4000'),
    plain('appOrigin', 'http://localhost:5173'),
    plain('adminEmail'),
    secret('adminPassword'),
    secret('accessToken'),
    secret('refreshToken'),
    secret('adminToken'),
    secret('studentToken'),
    plain('studentEmail'),
    secret('studentPassword'),
    plain('courseId'),
    plain('testId'),
    plain('draftTestId'),
    plain('attemptId'),
  ],
  _postman_variable_scope: 'environment',
};

writeFileSync(
  path.join(outDir, 'E-Learning-Platform.postman_collection.json'),
  `${JSON.stringify(collection, null, 2)}\n`,
);
writeFileSync(
  path.join(outDir, 'E-Learning-Platform.postman_environment.json'),
  `${JSON.stringify(environment, null, 2)}\n`,
);
const count = (items) => items.reduce((n, item) => n + (item.item ? count(item.item) : 1), 0);
console.log(
  `Wrote postman/ with ${count(collection.item)} requests in ${collection.item.length} folders.`,
);
