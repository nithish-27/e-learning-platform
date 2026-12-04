// E13 to E18: test authoring for the admin.
import { beforeAll, describe, expect, it } from 'vitest';
import {
  createCourse,
  createTest,
  del,
  enroll,
  expectError,
  get,
  loginAdmin,
  MISSING_ID,
  newStudent,
  patch,
  post,
  put,
  question,
  useServer,
} from './harness.js';

useServer();

const TESTS = '/api/v1/admin/tests';
let admin;
let course;
beforeAll(async () => {
  admin = await loginAdmin();
  course = await createCourse(admin, { title: 'Authoring course' });
});

// Starts one attempt so the test becomes locked.
async function lockWithAttempt(test, courseId) {
  const student = await newStudent('Locker');
  await enroll(student, courseId);
  await post(`/api/v1/tests/${test.id}/attempts`, { token: student.token, body: {}, expect: 201 });
}

describe('E13 GET /admin/tests', () => {
  it('[success] lists tests with course, counts and status, without the questions', async () => {
    const test = await createTest(admin, course.id, { title: 'Listed test' });
    const res = await get(`${TESTS}?courseId=${course.id}`, { token: admin.token, expect: 200 });
    const row = res.body.data.find((t) => t.id === test.id);
    expect(row).toEqual({
      id: test.id,
      courseId: course.id,
      courseTitle: 'Authoring course',
      courseStatus: 'enabled',
      courseDeleted: false,
      title: 'Listed test',
      durationMinutes: 10,
      status: 'active',
      hasAttempts: false,
      questionCount: 3,
      isComplete: true,
    });
    expect(res.body.meta).toMatchObject({ page: 1, pageSize: 20 });
  });

  it('[success] filters by course', async () => {
    const other = await createCourse(admin);
    const mine = await createTest(admin, other.id);
    const res = await get(`${TESTS}?courseId=${other.id}`, { token: admin.token, expect: 200 });
    expect(res.body.data.map((t) => t.id)).toEqual([mine.id]);
    expect(res.body.meta.total).toBe(1);
  });

  it('[validation] rejects a malformed course filter', async () => {
    expectError(
      await get(`${TESTS}?courseId=abc`, { token: admin.token }),
      400,
      'VALIDATION_ERROR',
    );
  });
});

describe('E14 POST /admin/tests', () => {
  it('[success] creates an inactive, empty test', async () => {
    const res = await post(TESTS, {
      token: admin.token,
      body: { courseId: course.id, title: 'Closures', durationMinutes: 20 },
      expect: 201,
    });
    expect(res.body.data).toMatchObject({
      title: 'Closures',
      durationMinutes: 20,
      status: 'inactive',
      questionCount: 0,
      isComplete: false,
      questions: [],
    });
  });

  it('[validation] needs a course, a title and a whole duration from 1 to 300', async () => {
    const res = await post(TESTS, { token: admin.token, body: {} });
    expectError(res, 400, 'VALIDATION_ERROR');
    expect(res.body.error.details.map((d) => d.path).sort()).toEqual([
      'courseId',
      'durationMinutes',
      'title',
    ]);
    for (const durationMinutes of [0, 301, 2.5, '10']) {
      expectError(
        await post(TESTS, {
          token: admin.token,
          body: { courseId: course.id, title: 'Quiz', durationMinutes },
        }),
        400,
        'VALIDATION_ERROR',
      );
    }
  });

  it('[edge] accepts durations of 1 and 300 minutes', async () => {
    for (const durationMinutes of [1, 300]) {
      await post(TESTS, {
        token: admin.token,
        body: { courseId: course.id, title: 'Edge', durationMinutes },
        expect: 201,
      });
    }
  });

  it('[not-found] answers 404 for an unknown or deleted course', async () => {
    expectError(
      await post(TESTS, {
        token: admin.token,
        body: { courseId: MISSING_ID, title: 'Quiz', durationMinutes: 5 },
      }),
      404,
      'NOT_FOUND',
    );
    const gone = await createCourse(admin);
    await del(`/api/v1/admin/courses/${gone.id}`, { token: admin.token, expect: 204 });
    expectError(
      await post(TESTS, {
        token: admin.token,
        body: { courseId: gone.id, title: 'Quiz', durationMinutes: 5 },
      }),
      404,
      'NOT_FOUND',
    );
  });
});

describe('E15 GET /admin/tests/:id', () => {
  it('[success] returns the test with questions and the correct answers', async () => {
    const test = await createTest(admin, course.id);
    const res = await get(`${TESTS}/${test.id}`, { token: admin.token, expect: 200 });
    expect(res.body.data.questions).toHaveLength(3);
    for (const q of res.body.data.questions) {
      expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
    }
  });

  it('[not-found] answers 404 for unknown and deleted tests and 400 for a bad id', async () => {
    expectError(await get(`${TESTS}/${MISSING_ID}`, { token: admin.token }), 404, 'NOT_FOUND');
    expectError(await get(`${TESTS}/123`, { token: admin.token }), 400, 'VALIDATION_ERROR');
    const test = await createTest(admin, course.id);
    await del(`${TESTS}/${test.id}`, { token: admin.token, expect: 204 });
    expectError(await get(`${TESTS}/${test.id}`, { token: admin.token }), 404, 'NOT_FOUND');
  });
});

describe('E16 PATCH /admin/tests/:id', () => {
  it('[success] edits title and duration, activates and deactivates', async () => {
    const test = await createTest(admin, course.id, { active: false });
    const edited = await patch(`${TESTS}/${test.id}`, {
      token: admin.token,
      body: { title: 'Renamed', durationMinutes: 45 },
      expect: 200,
    });
    expect(edited.body.data).toMatchObject({
      title: 'Renamed',
      durationMinutes: 45,
      status: 'inactive',
    });
    const active = await patch(`${TESTS}/${test.id}`, {
      token: admin.token,
      body: { status: 'active' },
      expect: 200,
    });
    expect(active.body.data.status).toBe('active');
    const inactive = await patch(`${TESTS}/${test.id}`, {
      token: admin.token,
      body: { status: 'inactive' },
      expect: 200,
    });
    expect(inactive.body.data.status).toBe('inactive');
  });

  it('[business] cannot activate a test without questions', async () => {
    const test = await createTest(admin, course.id, { questions: [], active: false });
    expectError(
      await patch(`${TESTS}/${test.id}`, { token: admin.token, body: { status: 'active' } }),
      409,
      'TEST_INCOMPLETE',
    );
  });

  it('[business] locks the duration once a student has started, but the title stays editable', async () => {
    const test = await createTest(admin, course.id);
    await lockWithAttempt(test, course.id);
    expectError(
      await patch(`${TESTS}/${test.id}`, { token: admin.token, body: { durationMinutes: 99 } }),
      409,
      'TEST_LOCKED',
    );
    const renamed = await patch(`${TESTS}/${test.id}`, {
      token: admin.token,
      body: { title: 'Still editable' },
      expect: 200,
    });
    expect(renamed.body.data).toMatchObject({
      title: 'Still editable',
      durationMinutes: 10,
      hasAttempts: true,
    });
  });

  it('[validation] needs one known field; the course cannot change', async () => {
    const test = await createTest(admin, course.id);
    for (const body of [{}, { status: 'archived' }, { courseId: course.id }, { title: 'ab' }]) {
      expectError(
        await patch(`${TESTS}/${test.id}`, { token: admin.token, body }),
        400,
        'VALIDATION_ERROR',
      );
    }
  });

  it('[not-found] answers 404 for an unknown test', async () => {
    expectError(
      await patch(`${TESTS}/${MISSING_ID}`, { token: admin.token, body: { title: 'Nope' } }),
      404,
      'NOT_FOUND',
    );
  });
});

describe('E17 DELETE /admin/tests/:id', () => {
  it('[success] soft deletes the test; a second delete answers 404', async () => {
    const test = await createTest(admin, course.id);
    await del(`${TESTS}/${test.id}`, { token: admin.token, expect: 204 });
    const list = await get(`${TESTS}?courseId=${course.id}&pageSize=100`, {
      token: admin.token,
      expect: 200,
    });
    expect(list.body.data.map((t) => t.id)).not.toContain(test.id);
    expectError(await del(`${TESTS}/${test.id}`, { token: admin.token }), 404, 'NOT_FOUND');
  });

  it('[validation] rejects a malformed id', async () => {
    expectError(await del(`${TESTS}/abc`, { token: admin.token }), 400, 'VALIDATION_ERROR');
  });
});

describe('E18 PUT /admin/tests/:id/questions', () => {
  it('[success] replaces the questions, keeping ids that are sent back', async () => {
    const test = await createTest(admin, course.id, { active: false });
    const kept = test.questions[0];
    const res = await put(`${TESTS}/${test.id}/questions`, {
      token: admin.token,
      body: { questions: [{ ...kept, text: 'Edited text' }, question(9, 1, 2)] },
      expect: 200,
    });
    expect(res.body.data.questionCount).toBe(2);
    expect(res.body.data.questions[0]).toMatchObject({ id: kept.id, text: 'Edited text' });
    expect(res.body.data.questions[1].id).not.toBe(kept.id);
  });

  it('[validation] needs 2 to 6 options with exactly one correct, and text in each', async () => {
    const test = await createTest(admin, course.id, { active: false });
    const bad = [
      { ...question(1), options: question(1).options.map((o) => ({ ...o, isCorrect: false })) },
      { ...question(1), options: question(1).options.map((o) => ({ ...o, isCorrect: true })) },
      question(1, 0, 1),
      question(1, 0, 7),
      { ...question(1), text: '' },
    ];
    for (const q of bad) {
      expectError(
        await put(`${TESTS}/${test.id}/questions`, {
          token: admin.token,
          body: { questions: [q] },
        }),
        400,
        'VALIDATION_ERROR',
      );
    }
  });

  it('[edge] accepts 100 questions and rejects 101', async () => {
    const test = await createTest(admin, course.id, { active: false });
    const many = (n) => Array.from({ length: n }, (_, i) => question(i + 1, i % 3));
    const ok = await put(`${TESTS}/${test.id}/questions`, {
      token: admin.token,
      body: { questions: many(100) },
      expect: 200,
    });
    expect(ok.body.data.questionCount).toBe(100);
    expectError(
      await put(`${TESTS}/${test.id}/questions`, {
        token: admin.token,
        body: { questions: many(101) },
      }),
      400,
      'VALIDATION_ERROR',
    );
  });

  it('[edge] a body over the 1 MB limit for this route answers 413 before validation', async () => {
    // Valid questions top out near 400 kB, so one oversized text is used to pass the limit.
    const test = await createTest(admin, course.id, { active: false });
    const body = { questions: [{ ...question(1), text: 'x'.repeat(1024 * 1024 + 1) }] };
    expectError(
      await put(`${TESTS}/${test.id}/questions`, { token: admin.token, body }),
      413,
      'PAYLOAD_TOO_LARGE',
    );
  });

  it('[edge] the route accepts bodies over the general 100 kB limit', async () => {
    const test = await createTest(admin, course.id, { active: false });
    const long = (n) => ({ ...question(n), text: `Q${n} ${'x'.repeat(990)}` });
    const body = { questions: Array.from({ length: 100 }, (_, i) => long(i)) };
    expect(JSON.stringify(body).length).toBeGreaterThan(100 * 1024);
    await put(`${TESTS}/${test.id}/questions`, { token: admin.token, body, expect: 200 });
  });

  it('[validation] refuses ids that belong to another test', async () => {
    const one = await createTest(admin, course.id, { active: false });
    const two = await createTest(admin, course.id, { active: false });
    const res = await put(`${TESTS}/${two.id}/questions`, {
      token: admin.token,
      body: { questions: [one.questions[0]] },
    });
    expectError(res, 400, 'VALIDATION_ERROR');
    expect(res.body.error.details[0].path).toBe('questions.0.id');
  });

  it('[business] an active test cannot be emptied', async () => {
    const test = await createTest(admin, course.id);
    expectError(
      await put(`${TESTS}/${test.id}/questions`, { token: admin.token, body: { questions: [] } }),
      409,
      'TEST_INCOMPLETE',
    );
  });

  it('[business] questions are locked once a student has started', async () => {
    const test = await createTest(admin, course.id);
    await lockWithAttempt(test, course.id);
    expectError(
      await put(`${TESTS}/${test.id}/questions`, {
        token: admin.token,
        body: { questions: [question(1)] },
      }),
      409,
      'TEST_LOCKED',
    );
  });

  it('[not-found] answers 404 for an unknown test', async () => {
    expectError(
      await put(`${TESTS}/${MISSING_ID}/questions`, {
        token: admin.token,
        body: { questions: [question(1)] },
      }),
      404,
      'NOT_FOUND',
    );
  });
});
