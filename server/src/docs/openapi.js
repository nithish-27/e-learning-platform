// API reference (OpenAPI 3.1), served outside production only. Request bodies and queries
// reuse the shared Zod schemas the routes validate with; response schemas describe the
// serializers. Every example below is checked against its schema by test/openapi.test.js.
import {
  ATTEMPT_STATUS,
  COURSE_STATUS,
  courseSchema,
  courseUpdateSchema,
  ERROR_CODES,
  idSchema,
  LIMITS,
  loginSchema,
  paginationSchema,
  questionsSchema,
  registerSchema,
  ROLES,
  submitSchema,
  TEST_STATUS,
  testCreateSchema,
  testListQuerySchema,
  testUpdateSchema,
} from '@elearn/shared';
import { Scalar } from '@scalar/express-api-reference';
import express from 'express';
import helmet from 'helmet';
import { z } from 'zod';
import { createDocument } from 'zod-openapi';

// ---- Response schemas (one component each) ----

const id = idSchema.meta({
  description: '24-character hexadecimal id',
  example: '6750a1000000000000000010',
});
const date = z.iso.datetime().meta({ description: 'ISO 8601, UTC' });
const nullableDate = date.nullable();
const progress = z
  .object({ completed: z.int(), total: z.int(), percent: z.int().nullable() })
  .meta({
    id: 'Progress',
    description:
      'Finished tests over the tests that count: active tests of an enabled course, plus any test the student has attempted. `percent` is null when `total` is 0.',
  });

const user = z
  .object({ id, name: z.string(), email: z.email(), role: z.enum(Object.values(ROLES)) })
  .meta({ id: 'User' });
const session = z
  .object({ accessToken: z.string().meta({ description: 'JWT (HS256), 15 minutes by default' }), user })
  .meta({ id: 'Session' });

const adminCourse = z
  .object({
    id,
    title: z.string(),
    description: z.string(),
    status: z.enum(Object.values(COURSE_STATUS)),
    thumbnailUrl: z.string().nullable().meta({ description: 'Path under `/uploads`, or null' }),
    enrolledCount: z.int(),
    createdAt: date,
    updatedAt: date,
  })
  .meta({ id: 'AdminCourse' });
const rosterRow = z
  .object({ studentId: id, name: z.string(), email: z.email(), enrolledAt: date })
  .meta({ id: 'RosterRow' });
const courseCard = z
  .object({
    id,
    title: z.string(),
    description: z.string(),
    thumbnailUrl: z.string().nullable(),
    enrolled: z.boolean(),
  })
  .meta({ id: 'CourseCard' });
const courseDetail = z
  .object({
    id,
    title: z.string(),
    description: z.string(),
    thumbnailUrl: z.string().nullable(),
    available: z.boolean().meta({ description: 'false when the course is disabled' }),
    enrolled: z.boolean(),
    progress: progress.nullable().meta({ description: 'null when not enrolled' }),
  })
  .meta({ id: 'CourseDetail' });
const myCourse = z
  .object({
    id,
    title: z.string(),
    thumbnailUrl: z.string().nullable(),
    available: z.boolean(),
    enrolledAt: date,
    progress,
  })
  .meta({ id: 'MyCourse' });
const enrollment = z.object({ courseId: id, enrolledAt: date }).meta({ id: 'Enrollment' });

const testRow = z
  .object({
    id,
    courseId: id,
    courseTitle: z.string().nullable(),
    courseStatus: z.enum(Object.values(COURSE_STATUS)).nullable(),
    courseDeleted: z.boolean(),
    title: z.string(),
    durationMinutes: z.int(),
    status: z.enum(Object.values(TEST_STATUS)),
    hasAttempts: z.boolean().meta({
      description: 'Set when the first attempt starts; locks the duration and the questions',
    }),
    questionCount: z.int(),
    isComplete: z.boolean().meta({ description: '`questionCount > 0`' }),
  })
  .meta({ id: 'TestRow' });
const adminTest = testRow
  .extend({
    questions: z.array(
      z.object({
        id,
        text: z.string(),
        options: z.array(z.object({ id, text: z.string(), isCorrect: z.boolean() })),
      }),
    ),
  })
  .meta({ id: 'AdminTest', description: 'Includes the correct answers: admin only.' });

const attemptStatus = z.enum(Object.values(ATTEMPT_STATUS));
const testSummary = z
  .object({
    id,
    title: z.string(),
    courseId: id,
    courseTitle: z.string().nullable(),
    durationMinutes: z.int(),
    questionCount: z.int(),
    myStatus: z.enum(['not_started', ...Object.values(ATTEMPT_STATUS)]),
    attemptId: id.nullable(),
    deadlineAt: nullableDate,
  })
  .meta({ id: 'TestSummary', description: 'Never contains questions.' });
const activeAttempt = z
  .object({
    attemptId: id,
    testId: id,
    title: z.string(),
    startedAt: date,
    deadlineAt: date,
    serverTime: date.meta({ description: 'Server clock, so the client can correct its timer' }),
    questions: z.array(
      z.object({ id, text: z.string(), options: z.array(z.object({ id, text: z.string() })) }),
    ),
  })
  .meta({ id: 'ActiveAttempt', description: 'No correct answers while the attempt runs.' });
const attemptRow = z
  .object({
    attemptId: id,
    testTitle: z.string().nullable(),
    courseTitle: z.string().nullable(),
    status: attemptStatus,
    score: z.int(),
    totalQuestions: z.int(),
    percent: z.int(),
    finishedAt: date,
  })
  .meta({
    id: 'AttemptRow',
    description: '`finishedAt` is the submission time, or the deadline when expired.',
  });
const finishedResult = attemptRow
  .extend({
    testId: id,
    questions: z.array(
      z.object({
        id,
        text: z.string(),
        selectedOptionId: id.nullable(),
        options: z.array(z.object({ id, text: z.string(), isCorrect: z.boolean() })),
      }),
    ),
  })
  .meta({ id: 'FinishedResult' });
const runningResult = z
  .object({ attemptId: id, testId: id, status: z.literal('in_progress'), deadlineAt: date })
  .meta({ id: 'RunningResult' });
const result = z.union([finishedResult, runningResult]).meta({
  id: 'Result',
  description: 'The review with correct answers exists only once the attempt is finished.',
});

const stats = z
  .object({
    totals: z.object({
      students: z.int(),
      courses: z.int(),
      tests: z.int(),
      attempts: z.int(),
    }),
    recentEnrollments: z.array(
      z.object({
        studentName: z.string().nullable(),
        courseTitle: z.string().nullable(),
        enrolledAt: date,
      }),
    ),
    recentSubmissions: z.array(
      z.object({
        studentName: z.string().nullable(),
        testTitle: z.string().nullable(),
        score: z.int(),
        totalQuestions: z.int(),
        submittedAt: date,
      }),
    ),
  })
  .meta({ id: 'Stats', description: 'Names only, no emails; latest five of each, newest first.' });
const studentDashboard = z
  .object({
    enrolledCount: z.int(),
    completedTests: z.int(),
    courses: z.array(z.object({ id, title: z.string(), available: z.boolean(), progress })),
    latestResults: z.array(attemptRow),
  })
  .meta({ id: 'StudentDashboard' });

const health = z
  .object({ data: z.object({ status: z.enum(['ok', 'unavailable']) }) })
  .meta({ id: 'Health' });
const error = z
  .object({
    error: z.object({
      code: z.enum(Object.values(ERROR_CODES)),
      message: z.string(),
      details: z.array(z.object({ path: z.string(), message: z.string() })),
    }),
  })
  .meta({ id: 'Error', description: '`details` lists field errors; otherwise it is empty.' });
const meta = z
  .object({ page: z.int(), pageSize: z.int(), total: z.int() })
  .meta({ id: 'PageMeta' });

const one = (schema) => z.object({ data: schema });
const list = (schema) => z.object({ data: z.array(schema), meta });

// ---- Examples ----

const IDS = {
  student: '6750a1000000000000000001',
  course: '6750a1000000000000000010',
  test: '6750a1000000000000000030',
  question: '6750a1000000000000000031',
  right: '6750a1000000000000000032',
  wrong: '6750a1000000000000000033',
  attempt: '6750a1000000000000000040',
};
const PAGE = { page: 1, pageSize: 20, total: 1 };
const ex = {
  user: { id: IDS.student, name: 'Asha Rao', email: 'asha@example.test', role: 'student' },
  course: {
    id: IDS.course,
    title: 'JavaScript Basics',
    description: 'Variables, functions and arrays.',
    status: 'enabled',
    thumbnailUrl: '/uploads/courses/9f3c1a7e2b4d4c0e.webp',
    enrolledCount: 3,
    createdAt: '2026-12-04T09:00:00.000Z',
    updatedAt: '2026-12-04T09:05:00.000Z',
  },
  progress: { completed: 1, total: 2, percent: 50 },
  testRow: {
    id: IDS.test,
    courseId: IDS.course,
    courseTitle: 'JavaScript Basics',
    courseStatus: 'enabled',
    courseDeleted: false,
    title: 'Functions quiz',
    durationMinutes: 15,
    status: 'active',
    hasAttempts: false,
    questionCount: 1,
    isComplete: true,
  },
  question: { id: IDS.question, text: 'Which keyword declares a constant?' },
  options: [
    { id: IDS.right, text: 'const', isCorrect: true },
    { id: IDS.wrong, text: 'var', isCorrect: false },
  ],
};
ex.session = { accessToken: 'eyJhbGciOiJIUzI1NiJ9.<payload>.<signature>', user: ex.user };
ex.adminTest = { ...ex.testRow, questions: [{ ...ex.question, options: ex.options }] };
ex.newTest = {
  ...ex.testRow,
  status: 'inactive',
  questionCount: 0,
  isComplete: false,
  questions: [],
};
ex.summary = {
  id: IDS.test,
  title: 'Functions quiz',
  courseId: IDS.course,
  courseTitle: 'JavaScript Basics',
  durationMinutes: 15,
  questionCount: 1,
  myStatus: 'not_started',
  attemptId: null,
  deadlineAt: null,
};
ex.active = {
  attemptId: IDS.attempt,
  testId: IDS.test,
  title: 'Functions quiz',
  startedAt: '2026-12-04T09:20:00.000Z',
  deadlineAt: '2026-12-04T09:35:00.000Z',
  serverTime: '2026-12-04T09:20:00.000Z',
  questions: [{ ...ex.question, options: ex.options.map(({ id: optionId, text }) => ({ id: optionId, text })) }],
};
ex.row = {
  attemptId: IDS.attempt,
  testTitle: 'Functions quiz',
  courseTitle: 'JavaScript Basics',
  status: 'submitted',
  score: 1,
  totalQuestions: 1,
  percent: 100,
  finishedAt: '2026-12-04T09:28:00.000Z',
};
ex.result = {
  attemptId: IDS.attempt,
  testId: IDS.test,
  testTitle: 'Functions quiz',
  courseTitle: 'JavaScript Basics',
  status: 'submitted',
  score: 1,
  totalQuestions: 1,
  percent: 100,
  finishedAt: '2026-12-04T09:28:00.000Z',
  questions: [{ ...ex.question, selectedOptionId: IDS.right, options: ex.options }],
};

// Every error code an endpoint can answer, with the message the API sends.
const ERRORS = {
  VALIDATION_ERROR: [
    400,
    'Check the highlighted fields.',
    [{ path: 'title', message: 'Title must be at least 3 characters.' }],
  ],
  INVALID_JSON: [400, 'The request body is not valid JSON.'],
  INVALID_FILE: [400, 'Use a JPEG, PNG or WebP image up to 2 MB.'],
  UNAUTHENTICATED: [401, 'Please log in again.'],
  INVALID_CREDENTIALS: [401, 'Email or password is incorrect.'],
  FORBIDDEN: [403, 'You do not have access to this action.'],
  NOT_ENROLLED: [403, 'You must enroll in this course first.'],
  ORIGIN_NOT_ALLOWED: [403, 'This request origin is not allowed.'],
  NOT_FOUND: [404, 'We could not find that item.'],
  EMAIL_TAKEN: [
    409,
    'An account with this email exists.',
    [{ path: 'email', message: 'An account with this email exists.' }],
  ],
  ALREADY_ENROLLED: [409, 'You are already enrolled in this course.'],
  ATTEMPT_ALREADY_COMPLETED: [409, 'You have already completed this test.'],
  ATTEMPT_EXPIRED: [409, 'Time expired. Your score is 0.'],
  TEST_LOCKED: [409, 'This test has attempts, so the duration cannot change.'],
  TEST_INCOMPLETE: [409, 'Add at least one question before activating.'],
  PAYLOAD_TOO_LARGE: [413, 'The request is too large.'],
  RATE_LIMITED: [429, 'Too many requests. Try again later.'],
  INTERNAL_ERROR: [500, 'Something went wrong.'],
};
const errorBody = (code, message = ERRORS[code][1]) => ({
  error: { code, message, details: ERRORS[code][2] ?? [] },
});
const STATUS_TEXT = {
  400: 'Invalid input',
  401: 'Not authenticated',
  403: 'Not allowed',
  404: 'Not found or not visible to the caller',
  409: 'Conflict with the current state',
  413: 'Body or file too large',
  429: 'Rate limited',
  500: 'Unexpected error; no internal detail is returned',
};

// ---- Operations ----

const json = (description, schema, examples, headers) => ({
  description,
  ...(headers && { headers }),
  content: {
    'application/json': {
      schema,
      ...(examples && {
        examples: Object.fromEntries(
          Object.entries(examples).map(([name, value]) => [name, { value }]),
        ),
      }),
    },
  },
});

const RATE_HEADERS = {
  'Retry-After': { description: 'Seconds until the window resets', schema: { type: 'integer' } },
  RateLimit: { description: 'Remaining requests and reset time (IETF draft 8)', schema: { type: 'string' } },
};
const SET_COOKIE = {
  'Set-Cookie': {
    description:
      '`refreshToken=<opaque>; Path=/api/v1/auth; HttpOnly; Secure; SameSite=Strict; Max-Age=604800`',
    schema: { type: 'string' },
  },
};
const ORIGIN = z.object({
  Origin: z.string().meta({
    description: 'Must equal the `APP_ORIGIN` setting (CSRF guard)',
    example: 'http://localhost:5173',
  }),
});
const ACCESS = {
  admin: 'Bearer token with role `admin`.',
  student: 'Bearer token with role `student`.',
  user: 'Bearer token, any role.',
  cookie: 'Refresh cookie and an allowed `Origin` header.',
  public: 'Public.',
};

/**
 * One operation, from what the route really does.
 * access: admin | student | user (Bearer) | cookie | public.
 * ok: [status, description, schema, examples]; also: extra success responses, same shape.
 * codes: error codes beyond the ones implied by access and input.
 * Every operation also lists 429 (one limiter covers /api) and 500.
 */
function op({ tag, summary, description, access, params, query, body, bodyExample, optionalBody, ok, also = [], codes = [] }) {
  const implied = [];
  if (params || query || body) implied.push('VALIDATION_ERROR');
  if (body && !body.multipart) implied.push('INVALID_JSON', 'PAYLOAD_TOO_LARGE');
  if (['admin', 'student', 'user'].includes(access)) implied.push('UNAUTHENTICATED');
  if (access === 'admin' || access === 'student') implied.push('FORBIDDEN');
  const all = [...new Set([...implied, ...codes, 'RATE_LIMITED', 'INTERNAL_ERROR'])];
  const byStatus = new Map();
  for (const code of all) {
    const status = ERRORS[code][0];
    byStatus.set(status, [...(byStatus.get(status) ?? []), code]);
  }
  const errorResponses = Object.fromEntries(
    [...byStatus].map(([status, list]) => [
      status,
      json(
        `${STATUS_TEXT[status]}: ${list.map((code) => `\`${code}\``).join(', ')}`,
        error,
        Object.fromEntries(list.map((code) => [code, errorBody(code)])),
        status === 429 ? RATE_HEADERS : undefined,
      ),
    ]),
  );
  const success = Object.fromEntries(
    [ok, ...also].map(([status, text, schema, examples, headers]) => [
      status,
      schema ? json(text, schema, examples, headers) : { description: text, ...(headers && { headers }) },
    ]),
  );
  const bearer = ['admin', 'student', 'user'].includes(access);
  return {
    tags: [tag],
    summary,
    description: [`**Access:** ${ACCESS[access]}`, description].filter(Boolean).join('\n\n'),
    security: bearer ? [{ bearer: [] }] : access === 'cookie' ? [{ refreshCookie: [] }] : [],
    requestParams: {
      ...(params && { path: z.object({ id }) }),
      ...(query && { query }),
      ...(access === 'cookie' && { header: ORIGIN }),
    },
    ...(body && {
      requestBody: {
        required: !optionalBody,
        content: body.multipart
          ? { 'multipart/form-data': { schema: body.multipart } }
          : {
              'application/json': {
                schema: body,
                ...(bodyExample && { example: bodyExample }),
              },
            },
      },
    }),
    responses: { ...success, ...errorResponses },
  };
}

const empty = z.strictObject({}).meta({ description: 'Empty object, or no body' });
const thumbnail = z.object({
  thumbnail: z.string().meta({
    format: 'binary',
    description: 'One JPEG, PNG or WebP image, at most 2 MB; no other fields',
  }),
});

const TAGS = [
  { name: 'Authentication', description: 'Registration, login, session refresh and logout (E01 to E05).' },
  { name: 'Courses', description: 'Course management for admins and the catalogue for students (E06 to E12, E20, E21).' },
  { name: 'Enrollments', description: 'Enrolling in a course and the student’s own courses (E22, E23).' },
  { name: 'Tests', description: 'Test authoring for admins (E13 to E18).' },
  { name: 'Test attempts', description: 'Available tests, starting, submitting, history and results for students (E25 to E30).' },
  { name: 'Dashboard', description: 'Admin statistics and the student dashboard (E19, E24).' },
  { name: 'System', description: 'Health check (E31).' },
];

export const operations = {
  '/api/health': {
    get: {
      tags: ['System'],
      summary: 'E31 Liveness and database status',
      description: '**Access:** Public. No version or configuration details are returned.',
      responses: {
        200: json('Database connected', health, { ok: { data: { status: 'ok' } } }),
        503: json('Database unavailable', health, {
          unavailable: { data: { status: 'unavailable' } },
        }),
        429: json(
          `${STATUS_TEXT[429]}: \`RATE_LIMITED\``,
          error,
          { RATE_LIMITED: errorBody('RATE_LIMITED') },
          RATE_HEADERS,
        ),
      },
    },
  },

  '/api/v1/auth/register': {
    post: op({
      tag: 'Authentication',
      summary: 'E01 Register a student',
      description:
        'Always creates a `student`; the admin account comes from `npm run db:seed`. Rate limited to 10 requests per 15 minutes per IP.',
      access: 'public',
      body: registerSchema,
      bodyExample: { name: 'Asha Rao', email: 'asha@example.test', password: '<password>' },
      ok: [201, 'Account created', one(user), { created: { data: ex.user } }],
      codes: ['EMAIL_TAKEN'],
    }),
  },
  '/api/v1/auth/login': {
    post: op({
      tag: 'Authentication',
      summary: 'E02 Log in',
      description:
        'Returns an access token and sets the refresh cookie. A wrong email and a wrong password give the same 401. Rate limited to 10 requests per 15 minutes per IP.',
      access: 'public',
      body: loginSchema,
      bodyExample: { email: 'asha@example.test', password: '<password>' },
      ok: [200, 'Logged in; refresh cookie set', one(session), { session: { data: ex.session } }, SET_COOKIE],
      codes: ['INVALID_CREDENTIALS'],
    }),
  },
  '/api/v1/auth/refresh': {
    post: op({
      tag: 'Authentication',
      summary: 'E03 Rotate the refresh token',
      description:
        'No body. Revokes the presented refresh token and issues a new one (7 more days). Presenting an already rotated token revokes every token of that login. Rate limited to 60 requests per 15 minutes per IP.',
      access: 'cookie',
      ok: [200, 'New access token; cookie rotated', one(session), { session: { data: ex.session } }, SET_COOKIE],
      codes: ['UNAUTHENTICATED', 'ORIGIN_NOT_ALLOWED'],
    }),
  },
  '/api/v1/auth/logout': {
    post: op({
      tag: 'Authentication',
      summary: 'E04 Log out',
      description:
        'No body. Revokes every token of the session and clears the cookie; answers 204 even without a valid cookie.',
      access: 'cookie',
      ok: [204, 'Logged out; cookie cleared', null, null, SET_COOKIE],
      codes: ['ORIGIN_NOT_ALLOWED'],
    }),
  },
  '/api/v1/auth/me': {
    get: op({
      tag: 'Authentication',
      summary: 'E05 Current user',
      description: '401 also when the account no longer exists.',
      access: 'user',
      ok: [200, 'The user', one(user), { student: { data: ex.user } }],
    }),
  },

  '/api/v1/admin/courses': {
    get: op({
      tag: 'Courses',
      summary: 'E06 List courses',
      description: 'Non-deleted courses, newest first, with their enrollment count.',
      access: 'admin',
      query: paginationSchema,
      ok: [200, 'Courses', list(adminCourse), { page: { data: [ex.course], meta: PAGE } }],
    }),
    post: op({
      tag: 'Courses',
      summary: 'E07 Create a course',
      description: '`status` defaults to `disabled`. Titles may repeat.',
      access: 'admin',
      body: courseSchema,
      bodyExample: { title: 'JavaScript Basics', description: 'Variables, functions and arrays.', status: 'disabled' },
      ok: [
        201,
        'Created',
        one(adminCourse),
        { created: { data: { ...ex.course, status: 'disabled', thumbnailUrl: null, enrolledCount: 0, updatedAt: ex.course.createdAt } } },
      ],
    }),
  },
  '/api/v1/admin/courses/{id}': {
    get: op({
      tag: 'Courses',
      summary: 'E08 Get a course',
      description: '404 when unknown or deleted.',
      access: 'admin',
      params: true,
      ok: [200, 'The course', one(adminCourse), { course: { data: ex.course } }],
      codes: ['NOT_FOUND'],
    }),
    patch: op({
      tag: 'Courses',
      summary: 'E09 Update a course or its status',
      description:
        'At least one field. Disabling removes the course from the catalogue and blocks new enrollments and attempts; enrolled students still see it as unavailable.',
      access: 'admin',
      params: true,
      body: courseUpdateSchema,
      bodyExample: { status: 'enabled' },
      ok: [200, 'Updated', one(adminCourse), { updated: { data: ex.course } }],
      codes: ['NOT_FOUND'],
    }),
    delete: op({
      tag: 'Courses',
      summary: 'E10 Delete a course (soft)',
      description:
        'Sets `deletedAt`. The course disappears everywhere; enrollments, tests, attempts and results are kept, and running attempts can still be submitted.',
      access: 'admin',
      params: true,
      ok: [204, 'Deleted'],
      codes: ['NOT_FOUND'],
    }),
  },
  '/api/v1/admin/courses/{id}/thumbnail': {
    put: op({
      tag: 'Courses',
      summary: 'E11 Replace the thumbnail',
      description:
        'Re-encoded to an 800 × 450 WebP under a random name; the previous file is removed. Also `INVALID_FILE` ("Send one image in the \\"thumbnail\\" field.") when other fields or files are sent; `PAYLOAD_TOO_LARGE` says "The image is larger than 2 MB."',
      access: 'admin',
      params: true,
      body: { multipart: thumbnail },
      ok: [
        200,
        'Updated',
        one(adminCourse),
        { updated: { data: { ...ex.course, thumbnailUrl: '/uploads/courses/1b2c3d4e5f6a7b8c.webp', updatedAt: '2026-12-04T09:30:00.000Z' } } },
      ],
      codes: ['INVALID_FILE', 'NOT_FOUND', 'PAYLOAD_TOO_LARGE'],
    }),
  },
  '/api/v1/admin/courses/{id}/students': {
    get: op({
      tag: 'Courses',
      summary: 'E12 Enrolled students',
      description: 'Newest enrollment first. 404 when the course is unknown or deleted.',
      access: 'admin',
      params: true,
      query: paginationSchema,
      ok: [
        200,
        'Roster',
        list(rosterRow),
        {
          page: {
            data: [{ studentId: IDS.student, name: 'Asha Rao', email: 'asha@example.test', enrolledAt: '2026-12-04T09:10:00.000Z' }],
            meta: PAGE,
          },
        },
      ],
      codes: ['NOT_FOUND'],
    }),
  },

  '/api/v1/admin/tests': {
    get: op({
      tag: 'Tests',
      summary: 'E13 List tests',
      description: 'Non-deleted tests, newest first, optionally of one course. Questions are not included.',
      access: 'admin',
      query: testListQuerySchema,
      ok: [200, 'Tests', list(testRow), { page: { data: [ex.testRow], meta: PAGE } }],
    }),
    post: op({
      tag: 'Tests',
      summary: 'E14 Create a test',
      description: 'Created `inactive` with no questions. 404 when the course is unknown or deleted.',
      access: 'admin',
      body: testCreateSchema,
      bodyExample: { courseId: IDS.course, title: 'Functions quiz', durationMinutes: 15 },
      ok: [201, 'Created', one(adminTest), { created: { data: ex.newTest } }],
      codes: ['NOT_FOUND'],
    }),
  },
  '/api/v1/admin/tests/{id}': {
    get: op({
      tag: 'Tests',
      summary: 'E15 Get a test with questions',
      description: 'Includes the correct answers. 404 when unknown or deleted.',
      access: 'admin',
      params: true,
      ok: [200, 'The test', one(adminTest), { test: { data: ex.adminTest } }],
      codes: ['NOT_FOUND'],
    }),
    patch: op({
      tag: 'Tests',
      summary: 'E16 Update title, duration or status',
      description:
        'At least one field; `courseId` cannot change. All or nothing. `TEST_LOCKED` when the duration is sent after the first attempt started; `TEST_INCOMPLETE` when activating a test without questions. Deactivating does not stop running attempts.',
      access: 'admin',
      params: true,
      body: testUpdateSchema,
      bodyExample: { status: 'active' },
      ok: [200, 'Updated', one(adminTest), { updated: { data: ex.adminTest } }],
      codes: ['NOT_FOUND', 'TEST_LOCKED', 'TEST_INCOMPLETE'],
    }),
    delete: op({
      tag: 'Tests',
      summary: 'E17 Delete a test (soft)',
      description: 'Sets `deletedAt`. Results are kept; running attempts can still be submitted.',
      access: 'admin',
      params: true,
      ok: [204, 'Deleted'],
      codes: ['NOT_FOUND'],
    }),
  },
  '/api/v1/admin/tests/{id}/questions': {
    put: op({
      tag: 'Tests',
      summary: 'E18 Replace all questions',
      description: `The complete, ordered list replaces the stored one. Up to ${LIMITS.MAX_QUESTIONS_PER_TEST} questions, ${LIMITS.MIN_OPTIONS} to ${LIMITS.MAX_OPTIONS} options each, exactly one correct. Send an existing \`id\` to keep a question or option id; it must belong to this test and appear once. Body limit 1 MB. \`TEST_LOCKED\` once an attempt has started; \`TEST_INCOMPLETE\` when emptying an active test.`,
      access: 'admin',
      params: true,
      body: questionsSchema,
      bodyExample: {
        questions: [
          {
            text: 'Which keyword declares a constant?',
            options: [
              { text: 'const', isCorrect: true },
              { text: 'var', isCorrect: false },
            ],
          },
        ],
      },
      ok: [200, 'Saved', one(adminTest), { saved: { data: { ...ex.adminTest, status: 'inactive' } } }],
      codes: ['NOT_FOUND', 'TEST_LOCKED', 'TEST_INCOMPLETE'],
    }),
  },
  '/api/v1/admin/stats': {
    get: op({
      tag: 'Dashboard',
      summary: 'E19 Platform statistics',
      description:
        'Marks overdue attempts as expired first. Deleted courses and tests are not counted; every attempt is.',
      access: 'admin',
      ok: [
        200,
        'Statistics',
        one(stats),
        {
          stats: {
            data: {
              totals: { students: 12, courses: 3, tests: 4, attempts: 20 },
              recentEnrollments: [{ studentName: 'Asha Rao', courseTitle: 'JavaScript Basics', enrolledAt: '2026-12-04T09:10:00.000Z' }],
              recentSubmissions: [
                { studentName: 'Asha Rao', testTitle: 'Functions quiz', score: 1, totalQuestions: 1, submittedAt: '2026-12-04T09:28:00.000Z' },
              ],
            },
          },
        },
      ],
    }),
  },

  '/api/v1/courses': {
    get: op({
      tag: 'Courses',
      summary: 'E20 Course catalogue',
      description: 'Enabled, non-deleted courses, newest first, with `enrolled` for the caller.',
      access: 'student',
      query: paginationSchema,
      ok: [
        200,
        'Courses',
        list(courseCard),
        {
          page: {
            data: [{ id: IDS.course, title: 'JavaScript Basics', description: 'Variables, functions and arrays.', thumbnailUrl: null, enrolled: false }],
            meta: PAGE,
          },
        },
      ],
    }),
  },
  '/api/v1/courses/{id}': {
    get: op({
      tag: 'Courses',
      summary: 'E21 Course details',
      description:
        '404 when unknown, deleted, or disabled and the caller is not enrolled. An enrolled student sees a disabled course with `available: false`. `progress` only when enrolled.',
      access: 'student',
      params: true,
      ok: [
        200,
        'The course',
        one(courseDetail),
        {
          enrolled: {
            data: { id: IDS.course, title: 'JavaScript Basics', description: 'Variables, functions and arrays.', thumbnailUrl: null, available: true, enrolled: true, progress: ex.progress },
          },
          notEnrolled: {
            data: { id: IDS.course, title: 'JavaScript Basics', description: 'Variables, functions and arrays.', thumbnailUrl: null, available: true, enrolled: false, progress: null },
          },
        },
      ],
      codes: ['NOT_FOUND'],
    }),
  },
  '/api/v1/courses/{id}/enrollments': {
    post: op({
      tag: 'Enrollments',
      summary: 'E22 Enroll',
      description: 'Body empty or `{}`. 404 when the course is unknown, deleted or disabled.',
      access: 'student',
      params: true,
      body: empty,
      optionalBody: true,
      bodyExample: {},
      ok: [201, 'Enrolled', one(enrollment), { enrolled: { data: { courseId: IDS.course, enrolledAt: '2026-12-04T09:10:00.000Z' } } }],
      codes: ['NOT_FOUND', 'ALREADY_ENROLLED'],
    }),
  },
  '/api/v1/me/courses': {
    get: op({
      tag: 'Enrollments',
      summary: 'E23 My courses with progress',
      description: 'Enrolled, non-deleted courses, newest enrollment first. Disabled ones have `available: false`.',
      access: 'student',
      query: paginationSchema,
      ok: [
        200,
        'Enrolled courses',
        list(myCourse),
        {
          page: {
            data: [{ id: IDS.course, title: 'JavaScript Basics', thumbnailUrl: null, available: true, enrolledAt: '2026-12-04T09:10:00.000Z', progress: ex.progress }],
            meta: PAGE,
          },
        },
      ],
    }),
  },
  '/api/v1/me/dashboard': {
    get: op({
      tag: 'Dashboard',
      summary: 'E24 Student dashboard',
      description:
        '`enrolledCount` counts non-deleted courses; `completedTests` counts finished attempts; `courses` holds at most 100 and `latestResults` the latest 5.',
      access: 'student',
      ok: [
        200,
        'Dashboard',
        one(studentDashboard),
        {
          dashboard: {
            data: {
              enrolledCount: 1,
              completedTests: 1,
              courses: [{ id: IDS.course, title: 'JavaScript Basics', available: true, progress: ex.progress }],
              latestResults: [ex.row],
            },
          },
        },
      ],
    }),
  },
  '/api/v1/me/tests': {
    get: op({
      tag: 'Test attempts',
      summary: 'E25 Available tests',
      description:
        'Active, non-deleted tests of enrolled, enabled, non-deleted courses, plus every test with a running attempt; newest test first.',
      access: 'student',
      query: paginationSchema,
      ok: [
        200,
        'Tests',
        list(testSummary),
        {
          page: {
            data: [{ ...ex.summary, myStatus: 'in_progress', attemptId: IDS.attempt, deadlineAt: '2026-12-04T09:35:00.000Z' }],
            meta: PAGE,
          },
        },
      ],
    }),
  },
  '/api/v1/tests/{id}': {
    get: op({
      tag: 'Test attempts',
      summary: 'E26 Test summary before starting',
      description:
        '404 when unknown, or unavailable and the caller has no attempt; `NOT_ENROLLED` when the caller is not enrolled in its course.',
      access: 'student',
      params: true,
      ok: [200, 'Summary', one(testSummary), { notStarted: { data: ex.summary } }],
      codes: ['NOT_ENROLLED', 'NOT_FOUND'],
    }),
  },
  '/api/v1/tests/{id}/attempts': {
    post: op({
      tag: 'Test attempts',
      summary: 'E27 Start or resume',
      description:
        'Body empty or `{}`. Checks in order: the test exists (deleted included); the caller is enrolled; an existing attempt decides (running and in time: resumed with 200; finished or overdue: `ATTEMPT_ALREADY_COMPLETED`); the test is available (active, not deleted, course enabled and not deleted). A new attempt locks the test for edits. `deadlineAt` = start + duration.',
      access: 'student',
      params: true,
      body: empty,
      optionalBody: true,
      bodyExample: {},
      ok: [201, 'Started', one(activeAttempt), { started: { data: ex.active } }],
      also: [[200, 'Resumed the running attempt', one(activeAttempt), { resumed: { data: { ...ex.active, serverTime: '2026-12-04T09:24:10.000Z' } } }]],
      codes: ['NOT_ENROLLED', 'NOT_FOUND', 'ATTEMPT_ALREADY_COMPLETED'],
    }),
  },
  '/api/v1/attempts/{id}/submit': {
    post: op({
      tag: 'Test attempts',
      summary: 'E28 Submit answers',
      description: `Scored on the server; any other field, such as a score, is rejected. Each \`questionId\` at most once; unanswered questions score 0. An answer that does not belong to the test gives \`VALIDATION_ERROR\` and the attempt stays open. Accepted until ${LIMITS.SUBMIT_GRACE_SECONDS} s after the deadline; later the attempt is marked expired with score 0 (\`ATTEMPT_EXPIRED\`). 404 for another student's attempt.`,
      access: 'student',
      params: true,
      body: submitSchema,
      bodyExample: { answers: [{ questionId: IDS.question, optionId: IDS.right }] },
      ok: [200, 'Submitted; the result with correct answers', one(finishedResult), { submitted: { data: ex.result } }],
      codes: ['NOT_FOUND', 'ATTEMPT_ALREADY_COMPLETED', 'ATTEMPT_EXPIRED'],
    }),
  },
  '/api/v1/me/attempts': {
    get: op({
      tag: 'Test attempts',
      summary: 'E29 History',
      description:
        'Finished attempts (`submitted` or `expired`), newest start first, including those of deleted tests and courses.',
      access: 'student',
      query: paginationSchema,
      ok: [200, 'Attempts', list(attemptRow), { page: { data: [ex.row], meta: PAGE } }],
    }),
  },
  '/api/v1/me/attempts/{id}': {
    get: op({
      tag: 'Test attempts',
      summary: 'E30 Result',
      description:
        'The full review once finished. While the attempt runs, only `attemptId`, `testId`, `status` and `deadlineAt`. 404 for an unknown id or another student’s attempt.',
      access: 'student',
      params: true,
      ok: [
        200,
        'The result',
        one(result),
        {
          finished: { data: ex.result },
          running: { data: { attemptId: IDS.attempt, testId: IDS.test, status: 'in_progress', deadlineAt: '2026-12-04T09:35:00.000Z' } },
        },
      ],
      codes: ['NOT_FOUND'],
    }),
  },
};

export const buildDocument = () =>
  createDocument({
    openapi: '3.1.0',
    info: {
      title: 'E-Learning API',
      version: '1.0.0',
      description: [
        'REST API of the E-Learning Platform. Written guide: `docs/api-documentation.md`.',
        '',
        '- All endpoints except health live under `/api/v1`.',
        '- Success bodies are `{ data }`, or `{ data, meta }` for lists; 204 has no body. Errors are `{ error: { code, message, details } }`.',
        '- Lists take `page` (default 1) and `pageSize` (default 20, at most 100). Unknown body or query fields give 400.',
        '- Access tokens go in `Authorization: Bearer <token>`. Log in with E02, then use **Authorize** with the `accessToken`. The refresh token is an HttpOnly cookie scoped to `/api/v1/auth`.',
        '- Every response carries `X-Request-Id`. Rate limits per IP and 15 minutes: 300 for all `/api` routes, 10 for login, 10 for register, 60 for refresh.',
      ].join('\n'),
    },
    servers: [{ url: '/', description: 'This server' }],
    tags: TAGS,
    components: {
      securitySchemes: {
        bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', description: 'The `accessToken` from E02 or E03.' },
        refreshCookie: {
          type: 'apiKey',
          in: 'cookie',
          name: 'refreshToken',
          description: 'Set by E02 and E03; sent by the browser to `/api/v1/auth` only.',
        },
      },
    },
    paths: operations,
  });

export function createDocsRouter() {
  const router = express.Router();
  const document = buildDocument();
  router.get('/openapi.json', (req, res) => res.json(document));
  router.use(
    '/docs',
    // Scalar loads its script from a CDN, so this route alone has a looser policy.
    helmet.contentSecurityPolicy({
      directives: {
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https:'],
        imgSrc: ["'self'", 'data:', 'https:'],
        fontSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
      },
    }),
    // Switch off the vendor's hosted extras: a local reference needs none of them.
    Scalar({
      url: '/api/openapi.json',
      telemetry: false,
      showDeveloperTools: 'never',
      withDefaultFonts: false,
      mcp: { disabled: true },
      agent: { disabled: true },
    }),
  );
  return router;
}
