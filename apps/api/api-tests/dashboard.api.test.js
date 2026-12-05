// E19 and E24: admin statistics and the student dashboard.
import { beforeAll, describe, expect, it } from 'vitest';
import {
  answersFor,
  createCourse,
  createTest,
  del,
  enroll,
  get,
  loginAdmin,
  newStudent,
  patch,
  post,
  useServer,
} from './harness.js';

useServer();

let admin;
beforeAll(async () => {
  admin = await loginAdmin();
});

describe('E19 GET /admin/stats', () => {
  it('[success] counts students, live courses, live tests and attempts, with recent activity', async () => {
    const empty = await get('/api/v1/admin/stats', { token: admin.token, expect: 200 });
    expect(empty.body.data).toEqual({
      totals: { students: 0, courses: 0, tests: 0, attempts: 0 },
      recentEnrollments: [],
      recentSubmissions: [],
    });

    const student = await newStudent('Stats Student');
    const course = await createCourse(admin, { title: 'Stats course' });
    const gone = await createCourse(admin);
    await del(`/api/v1/admin/courses/${gone.id}`, { token: admin.token, expect: 204 });
    const test = await createTest(admin, course.id, { title: 'Stats test' });
    await enroll(student, course.id);
    const attempt = (
      await post(`/api/v1/tests/${test.id}/attempts`, {
        token: student.token,
        body: {},
        expect: 201,
      })
    ).body.data;
    await post(`/api/v1/attempts/${attempt.attemptId}/submit`, {
      token: student.token,
      body: { answers: answersFor(test, attempt, 2) },
      expect: 200,
    });

    const res = await get('/api/v1/admin/stats', { token: admin.token, expect: 200 });
    // The admin is not a student, and the deleted course is not counted.
    expect(res.body.data.totals).toEqual({ students: 1, courses: 1, tests: 1, attempts: 1 });
    expect(res.body.data.recentEnrollments).toEqual([
      { studentName: 'Stats Student', courseTitle: 'Stats course', enrolledAt: expect.any(String) },
    ]);
    expect(res.body.data.recentSubmissions).toEqual([
      {
        studentName: 'Stats Student',
        testTitle: 'Stats test',
        score: 2,
        totalQuestions: 3,
        submittedAt: expect.any(String),
      },
    ]);
    expect(res.text).not.toMatch(/email|password/i);
  });

  it('[edge] recent lists stop at five entries', async () => {
    const student = await newStudent('Busy Student');
    for (let i = 0; i < 6; i += 1) await enroll(student, (await createCourse(admin)).id);
    const res = await get('/api/v1/admin/stats', { token: admin.token, expect: 200 });
    expect(res.body.data.recentEnrollments).toHaveLength(5);
  });
});

describe('E24 GET /me/dashboard', () => {
  it('[success] summarises courses, progress and the latest results', async () => {
    const student = await newStudent('Dashboard Student');
    const course = await createCourse(admin, { title: 'Dashboard course' });
    const one = await createTest(admin, course.id, { title: 'Dash one' });
    await createTest(admin, course.id, { title: 'Dash two' });
    await enroll(student, course.id);
    const attempt = (
      await post(`/api/v1/tests/${one.id}/attempts`, {
        token: student.token,
        body: {},
        expect: 201,
      })
    ).body.data;
    await post(`/api/v1/attempts/${attempt.attemptId}/submit`, {
      token: student.token,
      body: { answers: answersFor(one, attempt, 3) },
      expect: 200,
    });
    const res = await get('/api/v1/me/dashboard', { token: student.token, expect: 200 });
    expect(res.body.data).toMatchObject({
      enrolledCount: 1,
      completedTests: 1,
      courses: [
        {
          id: course.id,
          title: 'Dashboard course',
          available: true,
          progress: { completed: 1, total: 2, percent: 50 },
        },
      ],
      latestResults: [expect.objectContaining({ testTitle: 'Dash one', score: 3, percent: 100 })],
    });
  });

  it('[business] a disabled course keeps attempted tests in progress but drops untaken ones', async () => {
    const student = await newStudent('Progress Student');
    const course = await createCourse(admin);
    const taken = await createTest(admin, course.id);
    await createTest(admin, course.id);
    await enroll(student, course.id);
    const attempt = (
      await post(`/api/v1/tests/${taken.id}/attempts`, {
        token: student.token,
        body: {},
        expect: 201,
      })
    ).body.data;
    await post(`/api/v1/attempts/${attempt.attemptId}/submit`, {
      token: student.token,
      body: { answers: [] },
      expect: 200,
    });
    await patch(`/api/v1/admin/courses/${course.id}`, {
      token: admin.token,
      body: { status: 'disabled' },
      expect: 200,
    });
    const res = await get('/api/v1/me/dashboard', { token: student.token, expect: 200 });
    expect(res.body.data.courses[0]).toMatchObject({
      available: false,
      progress: { completed: 1, total: 1, percent: 100 },
    });
  });

  it('[edge] a new student sees zeros and empty lists', async () => {
    const fresh = await newStudent('Fresh Student');
    const res = await get('/api/v1/me/dashboard', { token: fresh.token, expect: 200 });
    expect(res.body.data).toEqual({
      enrolledCount: 0,
      completedTests: 0,
      courses: [],
      latestResults: [],
    });
  });
});
