// In-browser stand-in for the REST API in system-architecture.md section 7. Used by
// `npm run dev:mock` and by tests; the app itself only ever sees HTTP.
import {
  courseSchema,
  ERROR_CODES as E,
  LIMITS,
  loginSchema,
  questionsSchema,
  registerSchema,
  submitSchema,
  testCreateSchema,
  testUpdateSchema,
} from '@elearn/shared';
import { http, HttpResponse } from 'msw';
import { mockId, seed } from './mockData.js';

const DB_KEY = 'elearn-mock-db';
// Stands in for the HttpOnly refresh cookie.
const SESSION_KEY = 'elearn-mock-session';

let db = JSON.parse(localStorage.getItem(DB_KEY) ?? 'null') ?? seed();

export function resetMockDb() {
  db = seed();
  localStorage.removeItem(DB_KEY);
  localStorage.removeItem(SESSION_KEY);
}

const save = () => {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // Storage full (large thumbnails): keep working from memory.
  }
};

class Fail extends Error {
  constructor(status, code, message, details = []) {
    super(message);
    Object.assign(this, { status, code, details });
  }
}
const notFound = () => new Fail(404, E.NOT_FOUND, 'We could not find that item.');

const newId = () => mockId(db.nextId++);
const now = () => new Date().toISOString();
const live = (list) => list.filter((item) => !item.deletedAt);
const find = (list, id) => live(list).find((item) => item.id === id) ?? null;
const must = (value) => {
  if (!value) throw notFound();
  return value;
};

function parse(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;
  throw new Fail(
    400,
    E.VALIDATION_ERROR,
    'Check the highlighted fields.',
    result.error.issues.map(({ path, message }) => ({ path: path.join('.'), message })),
  );
}

function paginate(items, url) {
  const page = Number(url.searchParams.get('page')) || 1;
  const pageSize = Math.min(
    Number(url.searchParams.get('pageSize')) || LIMITS.PAGE_SIZE,
    LIMITS.MAX_PAGE_SIZE,
  );
  return {
    data: items.slice((page - 1) * pageSize, page * pageSize),
    meta: { page, pageSize, total: items.length },
  };
}

const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });

// ---- serializers and rules ----
const adminCourse = (c) => ({
  id: c.id,
  title: c.title,
  description: c.description,
  status: c.status,
  thumbnailUrl: c.thumbnailUrl,
  enrolledCount: db.enrollments.filter((e) => e.courseId === c.id).length,
  createdAt: c.createdAt,
  updatedAt: c.updatedAt,
});

const courseOf = (test) => db.courses.find((c) => c.id === test.courseId);

const testRow = (t) => {
  const course = courseOf(t);
  return {
    id: t.id,
    courseId: t.courseId,
    courseTitle: course.title,
    courseStatus: course.status,
    courseDeleted: Boolean(course.deletedAt),
    title: t.title,
    durationMinutes: t.durationMinutes,
    status: t.status,
    hasAttempts: t.hasAttempts,
    questionCount: t.questions.length,
    isComplete: t.questions.length > 0,
  };
};
const adminTest = (t) => ({ ...testRow(t), questions: t.questions });

const enrollmentOf = (studentId, courseId) =>
  db.enrollments.find((e) => e.studentId === studentId && e.courseId === courseId);
const attemptOf = (studentId, testId) =>
  db.attempts.find((a) => a.studentId === studentId && a.testId === testId);

const graceEnd = (attempt) => Date.parse(attempt.deadlineAt) + LIMITS.SUBMIT_GRACE_SECONDS * 1000;

function expireOverdue() {
  for (const attempt of db.attempts) {
    if (attempt.status === 'in_progress' && Date.now() > graceEnd(attempt)) {
      Object.assign(attempt, { status: 'expired', score: 0 });
    }
  }
}

const available = (test) => {
  const course = courseOf(test);
  return (
    test.status === 'active' && !test.deletedAt && course.status === 'enabled' && !course.deletedAt
  );
};

function testSummary(test, studentId) {
  const attempt = attemptOf(studentId, test.id);
  return {
    id: test.id,
    title: test.title,
    courseId: test.courseId,
    courseTitle: courseOf(test).title,
    durationMinutes: test.durationMinutes,
    questionCount: test.questions.length,
    myStatus: attempt?.status ?? 'not_started',
    attemptId: attempt?.id ?? null,
    deadlineAt: attempt?.deadlineAt ?? null,
  };
}

function progress(courseId, studentId) {
  const tests = db.tests.filter((t) => t.courseId === courseId);
  const finished = (t) => {
    const attempt = attemptOf(studentId, t.id);
    return attempt && attempt.status !== 'in_progress';
  };
  const counted = tests.filter((t) => finished(t) || available(t));
  const completed = counted.filter(finished).length;
  return {
    completed,
    total: counted.length,
    percent: counted.length ? Math.round((completed / counted.length) * 100) : null,
  };
}

const myCourses = (studentId) =>
  db.enrollments
    .filter((e) => e.studentId === studentId)
    .sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt))
    .flatMap((e) => {
      const c = find(db.courses, e.courseId);
      if (!c) return [];
      return {
        id: c.id,
        title: c.title,
        thumbnailUrl: c.thumbnailUrl,
        available: c.status === 'enabled',
        enrolledAt: e.enrolledAt,
        progress: progress(c.id, studentId),
      };
    });

const finishedAt = (a) => a.submittedAt ?? a.deadlineAt;

function attemptRow(attempt) {
  const test = db.tests.find((t) => t.id === attempt.testId);
  return {
    attemptId: attempt.id,
    testTitle: test.title,
    courseTitle: courseOf(test).title,
    status: attempt.status,
    score: attempt.score,
    totalQuestions: attempt.totalQuestions,
    percent: Math.round((attempt.score / attempt.totalQuestions) * 100),
    finishedAt: finishedAt(attempt),
  };
}

const finishedAttempts = (studentId) =>
  db.attempts
    .filter((a) => a.studentId === studentId && a.status !== 'in_progress')
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));

function result(attempt) {
  if (attempt.status === 'in_progress') {
    const { id, testId, status, deadlineAt } = attempt;
    return { attemptId: id, testId, status, deadlineAt };
  }
  const test = db.tests.find((t) => t.id === attempt.testId);
  return {
    ...attemptRow(attempt),
    testId: attempt.testId,
    questions: test.questions.map((q) => ({
      id: q.id,
      text: q.text,
      selectedOptionId: attempt.answers.find((a) => a.questionId === q.id)?.optionId ?? null,
      options: q.options,
    })),
  };
}

const activeAttempt = (attempt, test) => ({
  attemptId: attempt.id,
  testId: test.id,
  title: test.title,
  startedAt: attempt.startedAt,
  deadlineAt: attempt.deadlineAt,
  serverTime: now(),
  questions: test.questions.map((q) => ({
    id: q.id,
    text: q.text,
    options: q.options.map(({ id, text }) => ({ id, text })),
  })),
});

// ---- plumbing ----
function currentUser(request) {
  const [, userId, expires] = (request.headers.get('Authorization') ?? '').split('.');
  const user = Number(expires) > Date.now() && db.users.find((u) => u.id === userId);
  if (!user) throw new Fail(401, E.UNAUTHENTICATED, 'Please log in again.');
  return user;
}

const session = (user) => ({
  data: {
    accessToken: `mock.${user.id}.${Date.now() + 15 * 60_000}`,
    user: publicUser(user),
  },
});

// handler returns the response body ({ data, meta }), or null for 204.
const route = (method, path, role, handler, status = 200) =>
  http[method](`*/api/v1${path}`, async ({ request, params }) => {
    try {
      let user = null;
      if (role) {
        user = currentUser(request);
        if (role !== 'any' && user.role !== role) {
          throw new Fail(403, E.FORBIDDEN, 'You do not have access to this action.');
        }
      }
      const type = request.headers.get('Content-Type') ?? '';
      const body = type.includes('json') ? await request.json() : undefined;
      const output = await handler({
        user,
        params,
        body,
        request,
        url: new URL(request.url),
      });
      save();
      if (output === null) return new HttpResponse(null, { status: 204 });
      const { status: override, ...payload } = output;
      return HttpResponse.json(payload, { status: override ?? status });
    } catch (error) {
      if (!(error instanceof Fail)) throw error;
      save();
      const { code, message, details } = error;
      return HttpResponse.json({ error: { code, message, details } }, { status: error.status });
    }
  });

// ---- routes ----
const ADMIN = 'admin';
const STUDENT = 'student';
const newest = (a, b) => b.createdAt.localeCompare(a.createdAt);

function updateTest(id, changes) {
  const test = must(find(db.tests, id));
  if (changes.durationMinutes !== undefined && test.hasAttempts) {
    if (changes.durationMinutes !== test.durationMinutes) {
      throw new Fail(409, E.TEST_LOCKED, 'This test has attempts, so duration cannot change.');
    }
  }
  if (changes.status === 'active' && !test.questions.length) {
    throw new Fail(409, E.TEST_INCOMPLETE, 'Add at least one question before activating.');
  }
  return Object.assign(test, changes);
}

export const mockHandlers = [
  http.get('*/api/health', () => HttpResponse.json({ data: { status: 'ok' } })),

  route(
    'post',
    '/auth/register',
    null,
    ({ body }) => {
      const input = parse(registerSchema, body);
      if (db.users.some((u) => u.email === input.email)) {
        throw new Fail(409, E.EMAIL_TAKEN, 'An account with this email exists.', [
          { path: 'email', message: 'An account with this email exists.' },
        ]);
      }
      const user = { id: newId(), role: STUDENT, ...input };
      db.users.push(user);
      return { data: publicUser(user) };
    },
    201,
  ),
  route('post', '/auth/login', null, ({ body }) => {
    const { email, password } = parse(loginSchema, body);
    const user = db.users.find((u) => u.email === email && u.password === password);
    if (!user) throw new Fail(401, E.INVALID_CREDENTIALS, 'Email or password is incorrect.');
    localStorage.setItem(SESSION_KEY, user.id);
    return session(user);
  }),
  route('post', '/auth/refresh', null, () => {
    const user = db.users.find((u) => u.id === localStorage.getItem(SESSION_KEY));
    if (!user) throw new Fail(401, E.UNAUTHENTICATED, 'Please log in again.');
    return session(user);
  }),
  route('post', '/auth/logout', null, () => {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }),
  route('get', '/auth/me', 'any', ({ user }) => ({ data: publicUser(user) })),

  route('get', '/admin/courses', ADMIN, ({ url }) => {
    const { data, meta } = paginate(live(db.courses).sort(newest), url);
    return { data: data.map(adminCourse), meta };
  }),
  route(
    'post',
    '/admin/courses',
    ADMIN,
    ({ body }) => {
      const course = {
        id: newId(),
        ...parse(courseSchema, body),
        thumbnailUrl: null,
        createdAt: now(),
        updatedAt: now(),
        deletedAt: null,
      };
      db.courses.push(course);
      return { data: adminCourse(course) };
    },
    201,
  ),
  route('get', '/admin/courses/:id', ADMIN, ({ params }) => ({
    data: adminCourse(must(find(db.courses, params.id))),
  })),
  route('patch', '/admin/courses/:id', ADMIN, ({ params, body }) => {
    const course = must(find(db.courses, params.id));
    // The create default must not apply to a partial update.
    const changes = parse(courseSchema.partial(), body);
    if (!('status' in body)) delete changes.status;
    Object.assign(course, changes, { updatedAt: now() });
    return { data: adminCourse(course) };
  }),
  route('delete', '/admin/courses/:id', ADMIN, ({ params }) => {
    must(find(db.courses, params.id)).deletedAt = now();
    return null;
  }),
  route('put', '/admin/courses/:id/thumbnail', ADMIN, async ({ params, request }) => {
    const course = must(find(db.courses, params.id));
    const file = (await request.formData()).get('thumbnail');
    if (!file?.type || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      throw new Fail(400, E.INVALID_FILE, 'Use a JPEG, PNG or WebP image.');
    }
    if (file.size > LIMITS.MAX_UPLOAD_BYTES) {
      throw new Fail(413, E.PAYLOAD_TOO_LARGE, 'The image is larger than 2 MB.');
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    course.thumbnailUrl = `data:${file.type};base64,${btoa(binary)}`;
    course.updatedAt = now();
    return { data: adminCourse(course) };
  }),
  route('get', '/admin/courses/:id/students', ADMIN, ({ params, url }) => {
    must(find(db.courses, params.id));
    const students = db.enrollments
      .filter((e) => e.courseId === params.id)
      .sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt))
      .map((e) => {
        const { id, name, email } = db.users.find((u) => u.id === e.studentId);
        return { studentId: id, name, email, enrolledAt: e.enrolledAt };
      });
    return paginate(students, url);
  }),

  route('get', '/admin/tests', ADMIN, ({ url }) => {
    const courseId = url.searchParams.get('courseId');
    const tests = live(db.tests)
      .filter((t) => !courseId || t.courseId === courseId)
      .sort(newest);
    const { data, meta } = paginate(tests, url);
    return { data: data.map(testRow), meta };
  }),
  route(
    'post',
    '/admin/tests',
    ADMIN,
    ({ body }) => {
      const input = parse(testCreateSchema, body);
      must(find(db.courses, input.courseId));
      const test = {
        id: newId(),
        ...input,
        status: 'inactive',
        questions: [],
        hasAttempts: false,
        createdAt: now(),
        deletedAt: null,
      };
      db.tests.push(test);
      return { data: adminTest(test) };
    },
    201,
  ),
  route('get', '/admin/tests/:id', ADMIN, ({ params }) => ({
    data: adminTest(must(find(db.tests, params.id))),
  })),
  route('patch', '/admin/tests/:id', ADMIN, ({ params, body }) => ({
    data: adminTest(updateTest(params.id, parse(testUpdateSchema, body))),
  })),
  route('delete', '/admin/tests/:id', ADMIN, ({ params }) => {
    must(find(db.tests, params.id)).deletedAt = now();
    return null;
  }),
  route('put', '/admin/tests/:id/questions', ADMIN, ({ params, body }) => {
    const test = must(find(db.tests, params.id));
    const { questions } = parse(questionsSchema, body);
    if (test.hasAttempts) {
      throw new Fail(409, E.TEST_LOCKED, 'This test has attempts, so questions cannot change.');
    }
    if (!questions.length && test.status === 'active') {
      throw new Fail(409, E.TEST_INCOMPLETE, 'An active test needs at least one question.');
    }
    test.questions = questions.map((q) => ({
      ...q,
      id: q.id ?? newId(),
      options: q.options.map((o) => ({ ...o, id: o.id ?? newId() })),
    }));
    return { data: adminTest(test) };
  }),

  route('get', '/admin/stats', ADMIN, () => {
    expireOverdue();
    const user = (id) => db.users.find((u) => u.id === id).name;
    return {
      data: {
        totals: {
          students: db.users.filter((u) => u.role === STUDENT).length,
          courses: live(db.courses).length,
          tests: live(db.tests).length,
          attempts: db.attempts.length,
        },
        recentEnrollments: [...db.enrollments]
          .sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt))
          .slice(0, 5)
          .map((e) => ({
            studentName: user(e.studentId),
            courseTitle: db.courses.find((c) => c.id === e.courseId).title,
            enrolledAt: e.enrolledAt,
          })),
        recentSubmissions: db.attempts
          .filter((a) => a.status === 'submitted')
          .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
          .slice(0, 5)
          .map((a) => ({
            studentName: user(a.studentId),
            testTitle: db.tests.find((t) => t.id === a.testId).title,
            score: a.score,
            totalQuestions: a.totalQuestions,
            submittedAt: a.submittedAt,
          })),
      },
    };
  }),

  route('get', '/courses', STUDENT, ({ user, url }) => {
    const courses = live(db.courses)
      .filter((c) => c.status === 'enabled')
      .sort(newest);
    const { data, meta } = paginate(courses, url);
    return {
      data: data.map(({ id, title, description, thumbnailUrl }) => ({
        id,
        title,
        description,
        thumbnailUrl,
        enrolled: Boolean(enrollmentOf(user.id, id)),
      })),
      meta,
    };
  }),
  route('get', '/courses/:id', STUDENT, ({ user, params }) => {
    const course = must(find(db.courses, params.id));
    const enrolled = Boolean(enrollmentOf(user.id, course.id));
    if (course.status !== 'enabled' && !enrolled) throw notFound();
    const { id, title, description, thumbnailUrl, status } = course;
    return {
      data: {
        id,
        title,
        description,
        thumbnailUrl,
        available: status === 'enabled',
        enrolled,
        progress: enrolled ? progress(id, user.id) : null,
      },
    };
  }),
  route(
    'post',
    '/courses/:id/enrollments',
    STUDENT,
    ({ user, params }) => {
      const course = must(find(db.courses, params.id));
      if (enrollmentOf(user.id, course.id)) {
        throw new Fail(409, E.ALREADY_ENROLLED, 'You are already enrolled in this course.');
      }
      if (course.status !== 'enabled') throw notFound();
      const enrollment = { studentId: user.id, courseId: course.id, enrolledAt: now() };
      db.enrollments.push(enrollment);
      return { data: { courseId: course.id, enrolledAt: enrollment.enrolledAt } };
    },
    201,
  ),
  route('get', '/me/courses', STUDENT, ({ user, url }) => {
    expireOverdue();
    return paginate(myCourses(user.id), url);
  }),
  route('get', '/me/dashboard', STUDENT, ({ user }) => {
    expireOverdue();
    const courses = myCourses(user.id);
    const finished = finishedAttempts(user.id);
    return {
      data: {
        enrolledCount: courses.length,
        completedTests: finished.length,
        courses: courses.slice(0, 100),
        latestResults: finished.slice(0, 5).map(attemptRow),
      },
    };
  }),
  route('get', '/me/tests', STUDENT, ({ user, url }) => {
    expireOverdue();
    const tests = db.tests
      .filter(
        (t) =>
          (available(t) && enrollmentOf(user.id, t.courseId)) ||
          attemptOf(user.id, t.id)?.status === 'in_progress',
      )
      .sort(newest);
    const { data, meta } = paginate(tests, url);
    return { data: data.map((t) => testSummary(t, user.id)), meta };
  }),
  route('get', '/tests/:id', STUDENT, ({ user, params }) => {
    expireOverdue();
    const test = must(db.tests.find((t) => t.id === params.id));
    const attempt = attemptOf(user.id, test.id);
    if (!attempt && !available(test)) throw notFound();
    if (!enrollmentOf(user.id, test.courseId)) {
      throw new Fail(403, E.NOT_ENROLLED, 'You must enroll in this course first.');
    }
    return { data: testSummary(test, user.id) };
  }),
  route('post', '/tests/:id/attempts', STUDENT, ({ user, params }) => {
    expireOverdue();
    const test = must(db.tests.find((t) => t.id === params.id));
    if (!enrollmentOf(user.id, test.courseId)) {
      throw new Fail(403, E.NOT_ENROLLED, 'You must enroll in this course first.');
    }
    let attempt = attemptOf(user.id, test.id);
    if (attempt) {
      if (attempt.status !== 'in_progress') {
        throw new Fail(409, E.ATTEMPT_ALREADY_COMPLETED, 'You have already completed this test.');
      }
      return { status: 200, data: activeAttempt(attempt, test) };
    }
    if (!available(test)) throw notFound();
    test.hasAttempts = true;
    attempt = {
      id: newId(),
      testId: test.id,
      studentId: user.id,
      status: 'in_progress',
      startedAt: now(),
      deadlineAt: new Date(Date.now() + test.durationMinutes * 60_000).toISOString(),
      submittedAt: null,
      score: null,
      totalQuestions: test.questions.length,
      answers: [],
    };
    db.attempts.push(attempt);
    return { status: 201, data: activeAttempt(attempt, test) };
  }),
  route('post', '/attempts/:id/submit', STUDENT, ({ user, params, body }) => {
    const attempt = must(db.attempts.find((a) => a.id === params.id && a.studentId === user.id));
    const { answers } = parse(submitSchema, body);
    if (attempt.status === 'submitted') {
      throw new Fail(409, E.ATTEMPT_ALREADY_COMPLETED, 'You have already completed this test.');
    }
    if (attempt.status === 'expired' || Date.now() > graceEnd(attempt)) {
      Object.assign(attempt, { status: 'expired', score: 0 });
      throw new Fail(409, E.ATTEMPT_EXPIRED, 'Time expired. Your score is 0.');
    }
    const test = db.tests.find((t) => t.id === attempt.testId);
    let score = 0;
    for (const { questionId, optionId } of answers) {
      const option = test.questions
        .find((q) => q.id === questionId)
        ?.options.find((o) => o.id === optionId);
      if (!option) {
        throw new Fail(400, E.VALIDATION_ERROR, 'An answer does not belong to this test.');
      }
      if (option.isCorrect) score += 1;
    }
    Object.assign(attempt, { status: 'submitted', submittedAt: now(), score, answers });
    return { data: result(attempt) };
  }),
  route('get', '/me/attempts', STUDENT, ({ user, url }) => {
    expireOverdue();
    const { data, meta } = paginate(finishedAttempts(user.id), url);
    return { data: data.map(attemptRow), meta };
  }),
  route('get', '/me/attempts/:id', STUDENT, ({ user, params }) => {
    expireOverdue();
    const attempt = must(db.attempts.find((a) => a.id === params.id && a.studentId === user.id));
    return { data: result(attempt) };
  }),
];
