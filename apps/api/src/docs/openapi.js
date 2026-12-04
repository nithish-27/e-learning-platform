// API reference, outside production only. Request bodies and queries reuse the shared Zod
// schemas the routes validate with; response schemas here describe the serializers.
import {
  ATTEMPT_STATUS,
  COURSE_STATUS,
  courseSchema,
  courseUpdateSchema,
  ERROR_CODES,
  idSchema,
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

const id = idSchema.meta({ example: '6750a1000000000000000010' });
const date = z.iso.datetime();
const nullableDate = date.nullable();
const progress = z
  .object({ completed: z.int(), total: z.int(), percent: z.int().nullable() })
  .meta({ id: 'Progress', description: '`percent` is null when the course has no tests yet.' });

const user = z
  .object({ id, name: z.string(), email: z.email(), role: z.enum(Object.values(ROLES)) })
  .meta({ id: 'User' });
const session = z.object({ accessToken: z.string(), user }).meta({ id: 'Session' });

const adminCourse = z
  .object({
    id,
    title: z.string(),
    description: z.string(),
    status: z.enum(Object.values(COURSE_STATUS)),
    thumbnailUrl: z.string().nullable(),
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
    available: z.boolean(),
    enrolled: z.boolean(),
    progress: progress.nullable(),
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
    hasAttempts: z.boolean(),
    questionCount: z.int(),
    isComplete: z.boolean(),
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
  .meta({ id: 'AdminTest' });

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
    serverTime: date,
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
  .meta({ id: 'AttemptRow', description: '`finishedAt` is `submittedAt`, or the deadline when expired.' });
const result = z
  .union([
    attemptRow.extend({
      testId: id,
      questions: z.array(
        z.object({
          id,
          text: z.string(),
          selectedOptionId: id.nullable(),
          options: z.array(z.object({ id, text: z.string(), isCorrect: z.boolean() })),
        }),
      ),
    }),
    z.object({ attemptId: id, testId: id, status: z.literal('in_progress'), deadlineAt: date }),
  ])
  .meta({ id: 'Result', description: 'The review with correct answers exists only once finished.' });

const stats = z
  .object({
    totals: z.object({
      students: z.int(),
      courses: z.int(),
      tests: z.int(),
      attempts: z.int(),
    }),
    recentEnrollments: z.array(
      z.object({ studentName: z.string(), courseTitle: z.string(), enrolledAt: date }),
    ),
    recentSubmissions: z.array(
      z.object({
        studentName: z.string(),
        testTitle: z.string(),
        score: z.int(),
        totalQuestions: z.int(),
        submittedAt: date,
      }),
    ),
  })
  .meta({ id: 'Stats', description: 'Names only; latest five of each, newest first.' });
const studentDashboard = z
  .object({
    enrolledCount: z.int(),
    completedTests: z.int(),
    courses: z.array(z.object({ id, title: z.string(), available: z.boolean(), progress })),
    latestResults: z.array(attemptRow),
  })
  .meta({ id: 'StudentDashboard' });

const health = z.object({ data: z.object({ status: z.enum(['ok', 'unavailable']) }) });
const error = z
  .object({
    error: z.object({
      code: z.enum(Object.values(ERROR_CODES)),
      message: z.string(),
      details: z.array(z.object({ path: z.string(), message: z.string() })),
    }),
  })
  .meta({ id: 'Error' });
const meta = z
  .object({ page: z.int(), pageSize: z.int(), total: z.int() })
  .meta({ id: 'PageMeta' });

const json = (description, schema) => ({ description, content: { 'application/json': { schema } } });
const one = (schema) => z.object({ data: schema });
const list = (schema) => z.object({ data: z.array(schema), meta });

const ERRORS = {
  400: 'Validation failed (`VALIDATION_ERROR`, `INVALID_JSON`, `INVALID_FILE`)',
  401: 'Missing, invalid or expired token (`UNAUTHENTICATED`, `INVALID_CREDENTIALS`)',
  403: 'Wrong role or origin (`FORBIDDEN`, `NOT_ENROLLED`, `ORIGIN_NOT_ALLOWED`)',
  404: 'Not found or not visible (`NOT_FOUND`)',
  409: 'State conflict (see the endpoint description)',
  413: 'Body or file too large (`PAYLOAD_TOO_LARGE`)',
};

// One operation. `errors` lists the status codes the endpoint can answer besides 429 and 500.
function op({ tag, summary, description, auth = 'bearer', params, query, body, ok, errors = [] }) {
  const [status, text, schema] = ok;
  // The JSON parser rejects bodies over its limit on every route that takes one.
  const codes = body && !body.multipart && !errors.includes(413) ? [...errors, 413] : errors;
  const responses = {
    [status]: schema ? json(text, schema) : { description: text },
    ...Object.fromEntries(codes.map((code) => [code, json(ERRORS[code], error)])),
    429: json('Rate limited (`RATE_LIMITED`, with `Retry-After`)', error),
    500: json('Unexpected error (`INTERNAL_ERROR`); no internal detail', error),
  };
  return {
    tags: [tag],
    summary,
    description,
    security: auth === 'bearer' ? [{ bearer: [] }] : auth === 'cookie' ? [{ refreshCookie: [] }] : [],
    requestParams: {
      ...(params && { path: z.object({ id }) }),
      ...(query && { query }),
    },
    ...(body && {
      requestBody: {
        required: true,
        content: body.multipart
          ? { 'multipart/form-data': { schema: body.multipart } }
          : { 'application/json': { schema: body } },
      },
    }),
    responses,
  };
}

const empty = z.strictObject({});
const thumbnail = z.object({
  thumbnail: z.string().meta({ format: 'binary', description: 'JPEG, PNG or WebP, at most 2 MB' }),
});

export const buildDocument = () =>
  createDocument({
    openapi: '3.1.0',
    info: {
      title: 'E-Learning API',
      version: '1.0.0',
      description:
        'All endpoints except health live under `/api/v1`. Success bodies are `{ data }` or `{ data, meta }`; errors are `{ error: { code, message, details } }`. Access tokens go in `Authorization: Bearer`; the refresh token is an HttpOnly cookie scoped to `/api/v1/auth`.',
    },
    servers: [{ url: '/' }],
    tags: [
      { name: 'Health' },
      { name: 'Auth' },
      { name: 'Admin courses' },
      { name: 'Admin tests' },
      { name: 'Admin dashboard' },
      { name: 'Student courses' },
      { name: 'Student tests' },
      { name: 'Student dashboard' },
    ],
    components: {
      securitySchemes: {
        bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        refreshCookie: { type: 'apiKey', in: 'cookie', name: 'refreshToken' },
      },
    },
    paths: {
      '/api/health': {
        get: {
          tags: ['Health'],
          summary: 'E31 Liveness and database status',
          responses: {
            200: json('Database connected', health),
            503: json('Database unavailable', health),
          },
        },
      },
      '/api/v1/auth/register': {
        post: op({
          tag: 'Auth',
          summary: 'E01 Register a student',
          description: 'Always creates a student. `409 EMAIL_TAKEN` when the email exists.',
          auth: 'none',
          body: registerSchema,
          ok: [201, 'Account created', one(user)],
          errors: [400, 409],
        }),
      },
      '/api/v1/auth/login': {
        post: op({
          tag: 'Auth',
          summary: 'E02 Log in',
          description: 'Sets the `refreshToken` cookie. One generic 401 for any wrong email or password.',
          auth: 'none',
          body: loginSchema,
          ok: [200, 'Logged in; refresh cookie set', one(session)],
          errors: [400, 401],
        }),
      },
      '/api/v1/auth/refresh': {
        post: op({
          tag: 'Auth',
          summary: 'E03 Rotate the refresh token',
          description:
            'Needs an allowed `Origin`. Reusing a rotated token revokes the whole session family.',
          auth: 'cookie',
          ok: [200, 'New access token; cookie rotated', one(session)],
          errors: [401, 403],
        }),
      },
      '/api/v1/auth/logout': {
        post: op({
          tag: 'Auth',
          summary: 'E04 Log out',
          description: 'Revokes the session and clears the cookie. Needs an allowed `Origin`.',
          auth: 'cookie',
          ok: [204, 'Logged out'],
          errors: [403],
        }),
      },
      '/api/v1/auth/me': {
        get: op({
          tag: 'Auth',
          summary: 'E05 Current user',
          ok: [200, 'The user', one(user)],
          errors: [401],
        }),
      },

      '/api/v1/admin/courses': {
        get: op({
          tag: 'Admin courses',
          summary: 'E06 List courses',
          description: 'Non-deleted courses, newest first.',
          query: paginationSchema,
          ok: [200, 'Courses', list(adminCourse)],
          errors: [400, 401, 403],
        }),
        post: op({
          tag: 'Admin courses',
          summary: 'E07 Create a course',
          body: courseSchema,
          ok: [201, 'Created', one(adminCourse)],
          errors: [400, 401, 403],
        }),
      },
      '/api/v1/admin/courses/{id}': {
        get: op({
          tag: 'Admin courses',
          summary: 'E08 Get a course',
          params: true,
          ok: [200, 'The course', one(adminCourse)],
          errors: [400, 401, 403, 404],
        }),
        patch: op({
          tag: 'Admin courses',
          summary: 'E09 Update a course or its status',
          params: true,
          body: courseUpdateSchema,
          ok: [200, 'Updated', one(adminCourse)],
          errors: [400, 401, 403, 404],
        }),
        delete: op({
          tag: 'Admin courses',
          summary: 'E10 Delete a course (soft)',
          description: 'History and running attempts are kept.',
          params: true,
          ok: [204, 'Deleted'],
          errors: [400, 401, 403, 404],
        }),
      },
      '/api/v1/admin/courses/{id}/thumbnail': {
        put: op({
          tag: 'Admin courses',
          summary: 'E11 Replace the thumbnail',
          description: 'Re-encoded to an 800 × 450 WebP. The old file is removed.',
          params: true,
          body: { multipart: thumbnail },
          ok: [200, 'Updated', one(adminCourse)],
          errors: [400, 401, 403, 404, 413],
        }),
      },
      '/api/v1/admin/courses/{id}/students': {
        get: op({
          tag: 'Admin courses',
          summary: 'E12 Enrolled students',
          params: true,
          query: paginationSchema,
          ok: [200, 'Roster, newest first', list(rosterRow)],
          errors: [400, 401, 403, 404],
        }),
      },

      '/api/v1/admin/tests': {
        get: op({
          tag: 'Admin tests',
          summary: 'E13 List tests',
          query: testListQuerySchema,
          ok: [200, 'Tests, newest first', list(testRow)],
          errors: [400, 401, 403],
        }),
        post: op({
          tag: 'Admin tests',
          summary: 'E14 Create a test',
          description: 'Created inactive with no questions.',
          body: testCreateSchema,
          ok: [201, 'Created', one(adminTest)],
          errors: [400, 401, 403, 404],
        }),
      },
      '/api/v1/admin/tests/{id}': {
        get: op({
          tag: 'Admin tests',
          summary: 'E15 Get a test with questions',
          params: true,
          ok: [200, 'The test', one(adminTest)],
          errors: [400, 401, 403, 404],
        }),
        patch: op({
          tag: 'Admin tests',
          summary: 'E16 Update title, duration or status',
          description:
            '`409 TEST_LOCKED` when changing the duration after attempts; `409 TEST_INCOMPLETE` when activating a test without questions.',
          params: true,
          body: testUpdateSchema,
          ok: [200, 'Updated', one(adminTest)],
          errors: [400, 401, 403, 404, 409],
        }),
        delete: op({
          tag: 'Admin tests',
          summary: 'E17 Delete a test (soft)',
          params: true,
          ok: [204, 'Deleted'],
          errors: [400, 401, 403, 404],
        }),
      },
      '/api/v1/admin/tests/{id}/questions': {
        put: op({
          tag: 'Admin tests',
          summary: 'E18 Replace all questions',
          description:
            'Up to 100 questions, 2 to 6 options, exactly one correct. Body limit 1 MB. `409 TEST_LOCKED` after attempts; `409 TEST_INCOMPLETE` when emptying an active test.',
          params: true,
          body: questionsSchema,
          ok: [200, 'Saved', one(adminTest)],
          errors: [400, 401, 403, 404, 409, 413],
        }),
      },
      '/api/v1/admin/stats': {
        get: op({
          tag: 'Admin dashboard',
          summary: 'E19 Platform statistics',
          description: 'Expires overdue attempts first. Deleted courses and tests are not counted.',
          ok: [200, 'Statistics', one(stats)],
          errors: [401, 403],
        }),
      },

      '/api/v1/courses': {
        get: op({
          tag: 'Student courses',
          summary: 'E20 Course catalogue',
          description: 'Enabled, non-deleted courses.',
          query: paginationSchema,
          ok: [200, 'Courses', list(courseCard)],
          errors: [400, 401, 403],
        }),
      },
      '/api/v1/courses/{id}': {
        get: op({
          tag: 'Student courses',
          summary: 'E21 Course details',
          description: 'A disabled course is visible only to enrolled students. Progress only when enrolled.',
          params: true,
          ok: [200, 'The course', one(courseDetail)],
          errors: [400, 401, 403, 404],
        }),
      },
      '/api/v1/courses/{id}/enrollments': {
        post: op({
          tag: 'Student courses',
          summary: 'E22 Enroll',
          description: 'Empty body. `409 ALREADY_ENROLLED` on a second enrollment.',
          params: true,
          body: empty,
          ok: [201, 'Enrolled', one(enrollment)],
          errors: [400, 401, 403, 404, 409],
        }),
      },
      '/api/v1/me/courses': {
        get: op({
          tag: 'Student courses',
          summary: 'E23 My courses with progress',
          query: paginationSchema,
          ok: [200, 'Enrolled courses, newest enrollment first', list(myCourse)],
          errors: [400, 401, 403],
        }),
      },
      '/api/v1/me/dashboard': {
        get: op({
          tag: 'Student dashboard',
          summary: 'E24 Student dashboard',
          description: 'At most 100 courses and the latest 5 results.',
          ok: [200, 'Dashboard', one(studentDashboard)],
          errors: [401, 403],
        }),
      },
      '/api/v1/me/tests': {
        get: op({
          tag: 'Student tests',
          summary: 'E25 Available tests',
          description: 'Active tests of enrolled, enabled courses, plus every running attempt.',
          query: paginationSchema,
          ok: [200, 'Tests', list(testSummary)],
          errors: [400, 401, 403],
        }),
      },
      '/api/v1/tests/{id}': {
        get: op({
          tag: 'Student tests',
          summary: 'E26 Test summary before starting',
          params: true,
          ok: [200, 'Summary', one(testSummary)],
          errors: [400, 401, 403, 404],
        }),
      },
      '/api/v1/tests/{id}/attempts': {
        post: op({
          tag: 'Student tests',
          summary: 'E27 Start or resume',
          description:
            '201 when started, 200 when resuming the running attempt. `409 ATTEMPT_ALREADY_COMPLETED` or `ATTEMPT_EXPIRED` when finished.',
          params: true,
          body: empty,
          ok: [201, 'Started (200 when resumed)', one(activeAttempt)],
          errors: [400, 401, 403, 404, 409],
        }),
      },
      '/api/v1/attempts/{id}/submit': {
        post: op({
          tag: 'Student tests',
          summary: 'E28 Submit answers',
          description:
            'Scored on the server. Accepted until 30 s after the deadline. Unanswered questions score 0.',
          params: true,
          body: submitSchema,
          ok: [200, 'Submitted; the result', one(result)],
          errors: [400, 401, 403, 404, 409],
        }),
      },
      '/api/v1/me/attempts': {
        get: op({
          tag: 'Student tests',
          summary: 'E29 History',
          description: 'Finished attempts, newest first.',
          query: paginationSchema,
          ok: [200, 'Attempts', list(attemptRow)],
          errors: [400, 401, 403],
        }),
      },
      '/api/v1/me/attempts/{id}': {
        get: op({
          tag: 'Student tests',
          summary: 'E30 Result',
          params: true,
          ok: [200, 'The result', one(result)],
          errors: [400, 401, 403, 404],
        }),
      },
    },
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
