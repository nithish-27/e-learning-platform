// Progress (TC-STU-07, 08), student dashboard (TC-STU-09) and admin statistics (TC-DASH-01 to 04).
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { Attempt } from '../src/modules/attempts/attempt.model.js';
import { Enrollment } from '../src/modules/enrollments/enrollment.model.js';
import { bearer, makeApp, makeCourse, makeTest, makeUser, useDatabase } from './helpers.js';

useDatabase();
const app = makeApp();
const minutes = (n) => new Date(Date.now() + n * 60_000);

const attempt = (student, test, overrides = {}) =>
  Attempt.create({
    studentId: student._id,
    testId: test._id,
    status: 'submitted',
    startedAt: minutes(-20),
    deadlineAt: minutes(-5),
    submittedAt: minutes(-10),
    score: 1,
    totalQuestions: 2,
    ...overrides,
  });

describe('course progress', () => {
  let student;
  let auth;
  let course;
  beforeEach(async () => {
    student = await makeUser();
    auth = await bearer(student);
    course = await makeCourse();
    await Enrollment.create({ studentId: student._id, courseId: course._id });
  });

  const progress = async () => {
    const detail = await request(app).get(`/api/v1/courses/${course._id}`).set(auth);
    const mine = await request(app).get('/api/v1/me/courses').set(auth);
    expect(mine.body.data[0].progress).toEqual(detail.body.data.progress);
    return detail.body.data.progress;
  };

  it('TC-STU-07: no tests, one of two done, all done', async () => {
    expect(await progress()).toEqual({ completed: 0, total: 0, percent: null });
    const first = await makeTest({ courseId: course._id });
    const second = await makeTest({ courseId: course._id, title: 'Second quiz' });
    await attempt(student, first);
    expect(await progress()).toEqual({ completed: 1, total: 2, percent: 50 });
    await attempt(student, second, { status: 'expired', score: 0, submittedAt: null });
    expect(await progress()).toEqual({ completed: 2, total: 2, percent: 100 });
  });

  it('TC-STU-08: deactivating an unattempted test removes it from the total', async () => {
    const first = await makeTest({ courseId: course._id });
    const second = await makeTest({ courseId: course._id, title: 'Second quiz' });
    await attempt(student, first);
    second.status = 'inactive';
    await second.save();
    first.status = 'inactive';
    await first.save();
    expect(await progress()).toEqual({ completed: 1, total: 1, percent: 100 });
  });

  it('expires an overdue attempt before counting it', async () => {
    const test = await makeTest({ courseId: course._id });
    await attempt(student, test, {
      status: 'in_progress',
      deadlineAt: minutes(-2),
      submittedAt: null,
      score: null,
    });
    expect(await progress()).toEqual({ completed: 1, total: 1, percent: 100 });
    expect((await Attempt.findOne()).status).toBe('expired');
  });

  it('does not count another student’s attempts', async () => {
    const test = await makeTest({ courseId: course._id });
    await attempt(await makeUser(), test);
    expect(await progress()).toEqual({ completed: 0, total: 1, percent: 0 });
  });
});

describe('GET /me/dashboard', () => {
  it('TC-STU-09: a new student gets an empty dashboard', async () => {
    const res = await request(app)
      .get('/api/v1/me/dashboard')
      .set(await bearer(await makeUser()));
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      enrolledCount: 0,
      completedTests: 0,
      courses: [],
      latestResults: [],
    });
  });

  it('TC-STU-09: an active student gets correct numbers, own data only', async () => {
    const student = await makeUser();
    const course = await makeCourse({ title: 'JavaScript Basics' });
    const deleted = await makeCourse({ deletedAt: new Date() });
    await Enrollment.create({ studentId: student._id, courseId: course._id });
    await Enrollment.create({ studentId: student._id, courseId: deleted._id });
    const tests = await Promise.all(
      Array.from({ length: 6 }, (_, i) => makeTest({ courseId: course._id, title: `Quiz ${i}` })),
    );
    for (const [i, test] of tests.entries())
      await attempt(student, test, { startedAt: minutes(-60 + i) });
    await attempt(await makeUser(), tests[0]);

    const res = await request(app)
      .get('/api/v1/me/dashboard')
      .set(await bearer(student));
    expect(res.status).toBe(200);
    const { data } = res.body;
    expect(data.enrolledCount).toBe(1);
    expect(data.completedTests).toBe(6);
    expect(data.courses).toEqual([
      {
        id: String(course._id),
        title: 'JavaScript Basics',
        available: true,
        progress: { completed: 6, total: 6, percent: 100 },
      },
    ]);
    expect(data.latestResults.map((r) => r.testTitle)).toEqual([
      'Quiz 5',
      'Quiz 4',
      'Quiz 3',
      'Quiz 2',
      'Quiz 1',
    ]);
    expect(data.latestResults[0]).toMatchObject({
      courseTitle: 'JavaScript Basics',
      status: 'submitted',
      score: 1,
      totalQuestions: 2,
    });
    expect(data.latestResults[0]).not.toHaveProperty('answers');
  });

  it('is for students only', async () => {
    const res = await request(app)
      .get('/api/v1/me/dashboard')
      .set(await bearer(await makeUser({ role: 'admin' })));
    expect(res.status).toBe(403);
  });
});

describe('GET /admin/stats', () => {
  let admin;
  beforeEach(async () => {
    admin = await bearer(await makeUser({ role: 'admin' }));
  });
  const stats = async () => {
    const res = await request(app).get('/api/v1/admin/stats').set(admin);
    expect(res.status).toBe(200);
    return res.body.data;
  };

  it('TC-DASH-01: zeros on an empty database, exact counts when seeded', async () => {
    expect(await stats()).toEqual({
      totals: { students: 0, courses: 0, tests: 0, attempts: 0 },
      recentEnrollments: [],
      recentSubmissions: [],
    });
    await makeUser();
    await makeUser();
    const course = await makeCourse();
    await makeCourse({ deletedAt: new Date() });
    await makeTest({ courseId: course._id });
    expect((await stats()).totals).toEqual({ students: 2, courses: 1, tests: 1, attempts: 0 });
  });

  it('TC-DASH-02: deleted tests are excluded, attempts of every status counted', async () => {
    const student = await makeUser();
    const kept = await makeTest();
    const deleted = await makeTest({ deletedAt: new Date() });
    const third = await makeTest();
    await attempt(student, kept);
    await attempt(student, deleted, { status: 'expired', score: 0, submittedAt: null });
    await attempt(student, third, {
      status: 'in_progress',
      deadlineAt: minutes(10),
      submittedAt: null,
      score: null,
    });
    const { totals } = await stats();
    expect(totals.tests).toBe(2);
    expect(totals.attempts).toBe(3);
  });

  it('expires overdue attempts first', async () => {
    await attempt(await makeUser(), await makeTest(), {
      status: 'in_progress',
      deadlineAt: minutes(-2),
      submittedAt: null,
      score: null,
    });
    await stats();
    expect((await Attempt.findOne()).status).toBe('expired');
  });

  it('TC-DASH-03: latest five enrollments and submissions, newest first, names only', async () => {
    const course = await makeCourse({ title: 'JavaScript Basics' });
    const test = await makeTest({ courseId: course._id, title: 'Functions quiz' });
    for (let i = 0; i < 7; i += 1) {
      const student = await makeUser({ name: `Student ${i}` });
      await Enrollment.create({
        studentId: student._id,
        courseId: course._id,
        enrolledAt: minutes(-60 + i),
      });
      await attempt(student, test, { submittedAt: minutes(-30 + i), score: i % 3 });
    }
    const other = await makeTest();
    await attempt(await makeUser(), other, { status: 'expired', submittedAt: null, score: 0 });

    const data = await stats();
    expect(data.recentEnrollments).toHaveLength(5);
    expect(data.recentEnrollments.map((e) => e.studentName)).toEqual([
      'Student 6',
      'Student 5',
      'Student 4',
      'Student 3',
      'Student 2',
    ]);
    expect(Object.keys(data.recentEnrollments[0]).sort()).toEqual([
      'courseTitle',
      'enrolledAt',
      'studentName',
    ]);
    expect(data.recentEnrollments[0].courseTitle).toBe('JavaScript Basics');
    expect(data.recentSubmissions.map((s) => s.studentName)).toEqual([
      'Student 6',
      'Student 5',
      'Student 4',
      'Student 3',
      'Student 2',
    ]);
    expect(data.recentSubmissions[0]).toEqual({
      studentName: 'Student 6',
      testTitle: 'Functions quiz',
      score: 0,
      totalQuestions: 2,
      submittedAt: expect.any(String),
    });
    expect(JSON.stringify(data)).not.toContain('@example.test');
  });

  it('TC-DASH-04: a student gets 403, no token gets 401', async () => {
    const student = await request(app)
      .get('/api/v1/admin/stats')
      .set(await bearer(await makeUser()));
    expect(student.status).toBe(403);
    expect((await request(app).get('/api/v1/admin/stats')).status).toBe(401);
  });
});
