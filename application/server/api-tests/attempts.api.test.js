// E25 to E30: available tests, starting, submitting with server-side scoring, history and results.
import { beforeAll, describe, expect, it } from 'vitest';
import {
  answersFor,
  createCourse,
  createTest,
  db,
  del,
  enroll,
  expectError,
  get,
  loginAdmin,
  MISSING_ID,
  newStudent,
  patch,
  post,
  useServer,
} from './harness.js';

useServer();

// The register limiter allows 10 per 15 minutes per server, so the file shares a few students.
// A student can take many tests, and each test below uses tests of its own.
let admin;
let course;
let taker;
let other;
let outsider;
let historian;
beforeAll(async () => {
  admin = await loginAdmin();
  course = await createCourse(admin, { title: 'Attempts course' });
  [taker, other, historian] = [
    await newStudent('Taker'),
    await newStudent('Other'),
    await newStudent('Historian'),
  ];
  for (const s of [taker, other, historian]) await enroll(s, course.id);
  outsider = await newStudent('Outsider');
});

const start = (student, testId, expectStatus = 201) =>
  post(`/api/v1/tests/${testId}/attempts`, {
    token: student.token,
    body: {},
    expect: expectStatus,
  });
const startAny = (student, testId) =>
  post(`/api/v1/tests/${testId}/attempts`, { token: student.token, body: {} });
const submit = (student, attemptId, answers, expectStatus) =>
  post(`/api/v1/attempts/${attemptId}/submit`, {
    token: student.token,
    body: { answers },
    expect: expectStatus,
  });

// Moves the deadline past the 30 second grace period, as if the time had run out.
const runOutOfTime = (attemptId) =>
  db()
    .collection('attempts')
    .updateOne(
      { _id: new (db().base.Types.ObjectId)(attemptId) },
      { $set: { deadlineAt: new Date(Date.now() - 60_000) } },
    );

describe('E25 GET /me/tests', () => {
  it('[success] lists active tests of enrolled, enabled courses only', async () => {
    const student = taker;
    const active = await createTest(admin, course.id, { title: 'Active one' });
    const inactive = await createTest(admin, course.id, { title: 'Inactive one', active: false });
    const elsewhere = await createTest(admin, (await createCourse(admin)).id, {
      title: 'Other course',
    });
    const res = await get('/api/v1/me/tests?pageSize=100', { token: student.token, expect: 200 });
    const ids = res.body.data.map((t) => t.id);
    expect(ids).toContain(active.id);
    expect(ids).not.toContain(inactive.id);
    expect(ids).not.toContain(elsewhere.id);
    expect(res.body.data.find((t) => t.id === active.id)).toEqual({
      id: active.id,
      title: 'Active one',
      courseId: course.id,
      courseTitle: 'Attempts course',
      durationMinutes: 10,
      questionCount: 3,
      myStatus: 'not_started',
      attemptId: null,
      deadlineAt: null,
    });
    expect(res.text).not.toMatch(/isCorrect|"questions"/);
  });

  it('[edge] a student with no enrollments sees no tests', async () => {
    const res = await get('/api/v1/me/tests', { token: outsider.token, expect: 200 });
    expect(res.body.data).toEqual([]);
  });
});

describe('E26 GET /tests/:id', () => {
  it('[success] returns the summary without questions or answers', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const res = await get(`/api/v1/tests/${test.id}`, { token: student.token, expect: 200 });
    expect(res.body.data).toMatchObject({ id: test.id, myStatus: 'not_started', questionCount: 3 });
    expect(res.text).not.toMatch(/isCorrect|Option 1/);
  });

  it('[business] answers 403 NOT_ENROLLED for a student outside the course', async () => {
    const test = await createTest(admin, course.id);
    expectError(
      await get(`/api/v1/tests/${test.id}`, { token: outsider.token }),
      403,
      'NOT_ENROLLED',
    );
  });

  it('[not-found] hides inactive, deleted and unknown tests', async () => {
    const student = taker;
    const inactive = await createTest(admin, course.id, { active: false });
    const deleted = await createTest(admin, course.id);
    await del(`/api/v1/admin/tests/${deleted.id}`, { token: admin.token, expect: 204 });
    for (const id of [inactive.id, deleted.id, MISSING_ID]) {
      expectError(await get(`/api/v1/tests/${id}`, { token: student.token }), 404, 'NOT_FOUND');
    }
    expectError(await get('/api/v1/tests/nope', { token: student.token }), 400, 'VALIDATION_ERROR');
  });
});

describe('E27 POST /tests/:id/attempts', () => {
  it('[success] starts the timer and sends questions without correct answers', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const res = await start(student, test.id);
    const data = res.body.data;
    expect(data).toMatchObject({
      attemptId: expect.any(String),
      testId: test.id,
      title: test.title,
    });
    const length = Date.parse(data.deadlineAt) - Date.parse(data.startedAt);
    expect(length).toBe(10 * 60_000);
    expect(Math.abs(Date.parse(data.serverTime) - Date.now())).toBeLessThan(5000);
    expect(data.questions).toHaveLength(3);
    for (const q of data.questions) {
      expect(Object.keys(q).sort()).toEqual(['id', 'options', 'text']);
      for (const o of q.options) expect(Object.keys(o).sort()).toEqual(['id', 'text']);
    }
    expect(res.text).not.toMatch(/isCorrect|correct/i);
  });

  it('[duplicate] starting again resumes the same attempt with 200 and the same deadline', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const first = await start(student, test.id, 201);
    const again = await start(student, test.id, 200);
    expect(again.body.data.attemptId).toBe(first.body.data.attemptId);
    expect(again.body.data.deadlineAt).toBe(first.body.data.deadlineAt);
  });

  it('[duplicate] simultaneous starts create one attempt', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const results = await Promise.all(
      Array.from({ length: 4 }, () =>
        post(`/api/v1/tests/${test.id}/attempts`, { token: student.token, body: {} }),
      ),
    );
    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(new Set(results.map((r) => r.body.data.attemptId)).size).toBe(1);
  });

  it('[duplicate] a finished test cannot be taken again', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const attempt = (await start(student, test.id)).body.data;
    await submit(student, attempt.attemptId, answersFor(test, attempt), 200);
    expectError(await startAny(student, test.id), 409, 'ATTEMPT_ALREADY_COMPLETED');
  });

  it('[business] needs an enrollment, an active test and an enabled course', async () => {
    const test = await createTest(admin, course.id);
    expectError(
      await post(`/api/v1/tests/${test.id}/attempts`, { token: outsider.token, body: {} }),
      403,
      'NOT_ENROLLED',
    );

    const student = taker;
    const inactive = await createTest(admin, course.id, { active: false });
    expectError(
      await post(`/api/v1/tests/${inactive.id}/attempts`, { token: student.token, body: {} }),
      404,
      'NOT_FOUND',
    );

    const closing = await createCourse(admin);
    const closingTest = await createTest(admin, closing.id);
    await enroll(student, closing.id);
    await patch(`/api/v1/admin/courses/${closing.id}`, {
      token: admin.token,
      body: { status: 'disabled' },
      expect: 200,
    });
    expectError(
      await post(`/api/v1/tests/${closingTest.id}/attempts`, { token: student.token, body: {} }),
      404,
      'NOT_FOUND',
    );
  });

  it('[validation] the body must be empty', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    expectError(
      await post(`/api/v1/tests/${test.id}/attempts`, {
        token: student.token,
        body: { durationMinutes: 999 },
      }),
      400,
      'VALIDATION_ERROR',
    );
  });
});

describe('E28 POST /attempts/:id/submit', () => {
  it('[success] scores on the server and returns the review with correct answers', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const attempt = (await start(student, test.id)).body.data;
    const res = await submit(student, attempt.attemptId, answersFor(test, attempt, 2), 200);
    expect(res.body.data).toMatchObject({
      attemptId: attempt.attemptId,
      status: 'submitted',
      score: 2,
      totalQuestions: 3,
      percent: 67,
    });
    expect(res.body.data.questions).toHaveLength(3);
    expect(res.body.data.questions[0].options.some((o) => o.isCorrect)).toBe(true);
    expect(res.body.data.questions[0].selectedOptionId).toBe(
      answersFor(test, attempt, 2)[0].optionId,
    );
  });

  it('[business] unanswered questions score zero; an empty submission scores 0', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const attempt = (await start(student, test.id)).body.data;
    const res = await submit(student, attempt.attemptId, [], 200);
    expect(res.body.data).toMatchObject({ score: 0, totalQuestions: 3, percent: 0 });
    expect(res.body.data.questions.every((q) => q.selectedOptionId === null)).toBe(true);
  });

  it('[security] a score sent by the client is rejected, not trusted', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const attempt = (await start(student, test.id)).body.data;
    const res = await post(`/api/v1/attempts/${attempt.attemptId}/submit`, {
      token: student.token,
      body: { answers: [], score: 3 },
    });
    expectError(res, 400, 'VALIDATION_ERROR');
  });

  it('[duplicate] a second submit answers 409 and keeps the first score', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const attempt = (await start(student, test.id)).body.data;
    await submit(student, attempt.attemptId, answersFor(test, attempt, 1), 200);
    expectError(
      await submit(student, attempt.attemptId, answersFor(test, attempt, 3)),
      409,
      'ATTEMPT_ALREADY_COMPLETED',
    );
    const result = await get(`/api/v1/me/attempts/${attempt.attemptId}`, {
      token: student.token,
      expect: 200,
    });
    expect(result.body.data.score).toBe(1);
  });

  it('[duplicate] simultaneous submits score exactly once', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const attempt = (await start(student, test.id)).body.data;
    const answers = answersFor(test, attempt);
    const results = await Promise.all(
      Array.from({ length: 4 }, () =>
        post(`/api/v1/attempts/${attempt.attemptId}/submit`, {
          token: student.token,
          body: { answers },
        }),
      ),
    );
    expect(results.map((r) => r.status).sort()).toEqual([200, 409, 409, 409]);
  });

  it('[validation] rejects answers from another test and the same question twice', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const other = await createTest(admin, course.id);
    const attempt = (await start(student, test.id)).body.data;
    const foreign = [
      { questionId: other.questions[0].id, optionId: other.questions[0].options[0].id },
    ];
    expectError(await submit(student, attempt.attemptId, foreign), 400, 'VALIDATION_ERROR');
    const [first] = answersFor(test, attempt);
    expectError(await submit(student, attempt.attemptId, [first, first]), 400, 'VALIDATION_ERROR');
    const mixed = [
      { questionId: attempt.questions[0].id, optionId: attempt.questions[1].options[0].id },
    ];
    expectError(await submit(student, attempt.attemptId, mixed), 400, 'VALIDATION_ERROR');
    expectError(
      await post(`/api/v1/attempts/${attempt.attemptId}/submit`, {
        token: student.token,
        body: {},
      }),
      400,
      'VALIDATION_ERROR',
    );
    // The attempt is still open after the rejected submissions.
    await submit(student, attempt.attemptId, answersFor(test, attempt), 200);
  });

  it('[business] after the deadline and grace period the attempt expires with score 0', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const attempt = (await start(student, test.id)).body.data;
    await runOutOfTime(attempt.attemptId);
    expectError(
      await submit(student, attempt.attemptId, answersFor(test, attempt)),
      409,
      'ATTEMPT_EXPIRED',
    );
    const result = await get(`/api/v1/me/attempts/${attempt.attemptId}`, {
      token: student.token,
      expect: 200,
    });
    expect(result.body.data).toMatchObject({ status: 'expired', score: 0 });
    expectError(await startAny(student, test.id), 409, 'ATTEMPT_ALREADY_COMPLETED');
  });

  it('[security] another student cannot submit my attempt', async () => {
    const owner = taker;
    const test = await createTest(admin, course.id);
    const attempt = (await start(owner, test.id)).body.data;
    const intruder = other;
    expectError(
      await submit(intruder, attempt.attemptId, answersFor(test, attempt)),
      404,
      'NOT_FOUND',
    );
  });

  it('[not-found] answers 404 for an unknown attempt and 400 for a bad id', async () => {
    const student = taker;
    expectError(await submit(student, MISSING_ID, []), 404, 'NOT_FOUND');
    expectError(await submit(student, 'bad', []), 400, 'VALIDATION_ERROR');
  });
});

describe('E29 GET /me/attempts', () => {
  it('[success] lists my finished attempts, newest first, without answers', async () => {
    const student = historian;
    const one = await createTest(admin, course.id, { title: 'History one' });
    const two = await createTest(admin, course.id, { title: 'History two' });
    const a1 = (await start(student, one.id)).body.data;
    await submit(student, a1.attemptId, answersFor(one, a1, 3), 200);
    const a2 = (await start(student, two.id)).body.data;
    await submit(student, a2.attemptId, answersFor(two, a2, 0), 200);
    const open = await createTest(admin, course.id, { title: 'Still open' });
    await start(student, open.id);
    const res = await get('/api/v1/me/attempts', { token: student.token, expect: 200 });
    expect(res.body.data.map((r) => r.testTitle)).toEqual(['History two', 'History one']);
    expect(res.body.data[1]).toMatchObject({
      status: 'submitted',
      score: 3,
      totalQuestions: 3,
      percent: 100,
    });
    expect(res.text).not.toMatch(/isCorrect|selectedOptionId/);
  });

  it('[security] never shows other students’ attempts', async () => {
    const res = await get('/api/v1/me/attempts', { token: outsider.token, expect: 200 });
    expect(res.body).toEqual({ data: [], meta: { page: 1, pageSize: 20, total: 0 } });
  });
});

describe('E30 GET /me/attempts/:id', () => {
  it('[security] an attempt in progress shows no questions or answers', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const attempt = (await start(student, test.id)).body.data;
    const res = await get(`/api/v1/me/attempts/${attempt.attemptId}`, {
      token: student.token,
      expect: 200,
    });
    expect(Object.keys(res.body.data).sort()).toEqual([
      'attemptId',
      'deadlineAt',
      'status',
      'testId',
    ]);
    expect(res.body.data.status).toBe('in_progress');
  });

  it('[success] a finished attempt shows score, selections and correct answers', async () => {
    const student = taker;
    const test = await createTest(admin, course.id);
    const attempt = (await start(student, test.id)).body.data;
    await submit(student, attempt.attemptId, answersFor(test, attempt, 2), 200);
    const res = await get(`/api/v1/me/attempts/${attempt.attemptId}`, {
      token: student.token,
      expect: 200,
    });
    expect(res.body.data).toMatchObject({ score: 2, percent: 67, courseTitle: 'Attempts course' });
    expect(res.body.data.questions.map((q) => q.options.filter((o) => o.isCorrect).length)).toEqual(
      [1, 1, 1],
    );
  });

  it('[security] another student gets 404 for my result', async () => {
    const owner = taker;
    const test = await createTest(admin, course.id);
    const attempt = (await start(owner, test.id)).body.data;
    await submit(owner, attempt.attemptId, [], 200);
    const snoop = other;
    expectError(
      await get(`/api/v1/me/attempts/${attempt.attemptId}`, { token: snoop.token }),
      404,
      'NOT_FOUND',
    );
  });

  it('[business] results stay readable after the test and course are deleted', async () => {
    const student = taker;
    const temp = await createCourse(admin, { title: 'Temporary course' });
    await enroll(student, temp.id);
    const test = await createTest(admin, temp.id, { title: 'Temporary test' });
    const attempt = (await start(student, test.id)).body.data;
    await submit(student, attempt.attemptId, answersFor(test, attempt, 1), 200);
    await del(`/api/v1/admin/tests/${test.id}`, { token: admin.token, expect: 204 });
    await del(`/api/v1/admin/courses/${temp.id}`, { token: admin.token, expect: 204 });
    const res = await get(`/api/v1/me/attempts/${attempt.attemptId}`, {
      token: student.token,
      expect: 200,
    });
    expect(res.body.data).toMatchObject({ testTitle: 'Temporary test', score: 1 });
  });

  it('[not-found] answers 404 for an unknown attempt', async () => {
    const student = taker;
    expectError(
      await get(`/api/v1/me/attempts/${MISSING_ID}`, { token: student.token }),
      404,
      'NOT_FOUND',
    );
  });
});
