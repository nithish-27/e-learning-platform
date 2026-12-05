// E20 to E23: the student catalogue, course details, enrollment and my courses.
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
  useServer,
} from './harness.js';

useServer();

let admin;
let student;
beforeAll(async () => {
  admin = await loginAdmin();
  student = await newStudent('Catalogue Student');
});

describe('E20 GET /courses', () => {
  it('[success] lists enabled courses only, marking the ones the student joined', async () => {
    const open = await createCourse(admin, { title: 'Open course' });
    const joined = await createCourse(admin, { title: 'Joined course' });
    const hidden = await createCourse(admin, { title: 'Hidden course', status: 'disabled' });
    await enroll(student, joined.id);
    const res = await get('/api/v1/courses?pageSize=100', { token: student.token, expect: 200 });
    const byId = Object.fromEntries(res.body.data.map((c) => [c.id, c]));
    expect(byId[open.id]).toEqual({
      id: open.id,
      title: 'Open course',
      description: open.description,
      thumbnailUrl: null,
      enrolled: false,
    });
    expect(byId[joined.id].enrolled).toBe(true);
    expect(byId[hidden.id]).toBeUndefined();
    expect(res.text).not.toMatch(/enrolledCount|createdBy|deletedAt|status/);
  });

  it('[edge] paginates with page and pageSize', async () => {
    const res = await get('/api/v1/courses?page=1&pageSize=1', {
      token: student.token,
      expect: 200,
    });
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta.pageSize).toBe(1);
    expectError(
      await get('/api/v1/courses?pageSize=0', { token: student.token }),
      400,
      'VALIDATION_ERROR',
    );
  });
});

describe('E21 GET /courses/:id', () => {
  it('[success] shows an enabled course; progress appears once enrolled', async () => {
    const course = await createCourse(admin);
    await createTest(admin, course.id);
    const before = await get(`/api/v1/courses/${course.id}`, { token: student.token, expect: 200 });
    expect(before.body.data).toMatchObject({
      id: course.id,
      available: true,
      enrolled: false,
      progress: null,
    });
    await enroll(student, course.id);
    const after = await get(`/api/v1/courses/${course.id}`, { token: student.token, expect: 200 });
    expect(after.body.data).toMatchObject({
      enrolled: true,
      progress: { completed: 0, total: 1, percent: 0 },
    });
  });

  it('[business] a disabled course is hidden from new students but stays visible to enrolled ones', async () => {
    const course = await createCourse(admin);
    await enroll(student, course.id);
    await patch(`/api/v1/admin/courses/${course.id}`, {
      token: admin.token,
      body: { status: 'disabled' },
      expect: 200,
    });
    const enrolled = await get(`/api/v1/courses/${course.id}`, {
      token: student.token,
      expect: 200,
    });
    expect(enrolled.body.data).toMatchObject({ available: false, enrolled: true });
    const stranger = await newStudent('Stranger');
    expectError(
      await get(`/api/v1/courses/${course.id}`, { token: stranger.token }),
      404,
      'NOT_FOUND',
    );
  });

  it('[not-found] answers 404 for unknown and deleted courses, 400 for a bad id', async () => {
    expectError(
      await get(`/api/v1/courses/${MISSING_ID}`, { token: student.token }),
      404,
      'NOT_FOUND',
    );
    expectError(
      await get('/api/v1/courses/xyz', { token: student.token }),
      400,
      'VALIDATION_ERROR',
    );
    const course = await createCourse(admin);
    await del(`/api/v1/admin/courses/${course.id}`, { token: admin.token, expect: 204 });
    expectError(
      await get(`/api/v1/courses/${course.id}`, { token: student.token }),
      404,
      'NOT_FOUND',
    );
  });
});

describe('E22 POST /courses/:id/enrollments', () => {
  it('[success] enrolls the student', async () => {
    const course = await createCourse(admin);
    const res = await post(`/api/v1/courses/${course.id}/enrollments`, {
      token: student.token,
      body: {},
      expect: 201,
    });
    expect(res.body.data).toEqual({ courseId: course.id, enrolledAt: expect.any(String) });
  });

  it('[duplicate] a second enrollment answers 409 ALREADY_ENROLLED and creates nothing', async () => {
    const course = await createCourse(admin);
    await enroll(student, course.id);
    expectError(
      await post(`/api/v1/courses/${course.id}/enrollments`, { token: student.token, body: {} }),
      409,
      'ALREADY_ENROLLED',
    );
    const roster = await get(`/api/v1/admin/courses/${course.id}/students`, {
      token: admin.token,
      expect: 200,
    });
    expect(roster.body.meta.total).toBe(1);
  });

  it('[duplicate] simultaneous enrollments create exactly one', async () => {
    const course = await createCourse(admin);
    const racer = await newStudent('Racer');
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        post(`/api/v1/courses/${course.id}/enrollments`, { token: racer.token, body: {} }),
      ),
    );
    expect(results.map((r) => r.status).sort()).toEqual([201, 409, 409, 409, 409]);
  });

  it('[business] cannot enroll in a disabled or deleted course', async () => {
    const disabled = await createCourse(admin, { status: 'disabled' });
    expectError(
      await post(`/api/v1/courses/${disabled.id}/enrollments`, { token: student.token, body: {} }),
      404,
      'NOT_FOUND',
    );
    const deleted = await createCourse(admin);
    await del(`/api/v1/admin/courses/${deleted.id}`, { token: admin.token, expect: 204 });
    expectError(
      await post(`/api/v1/courses/${deleted.id}/enrollments`, { token: student.token, body: {} }),
      404,
      'NOT_FOUND',
    );
  });

  it('[validation] the body must be empty', async () => {
    const course = await createCourse(admin);
    expectError(
      await post(`/api/v1/courses/${course.id}/enrollments`, {
        token: student.token,
        body: { studentId: MISSING_ID },
      }),
      400,
      'VALIDATION_ERROR',
    );
  });
});

describe('E23 GET /me/courses', () => {
  it('[success] lists only my enrollments with availability and progress', async () => {
    const me = await newStudent('My Courses');
    const a = await createCourse(admin, { title: 'Mine A' });
    const b = await createCourse(admin, { title: 'Mine B' });
    await createCourse(admin, { title: 'Not mine' });
    await enroll(me, a.id);
    await enroll(me, b.id);
    await patch(`/api/v1/admin/courses/${b.id}`, {
      token: admin.token,
      body: { status: 'disabled' },
      expect: 200,
    });
    const res = await get('/api/v1/me/courses', { token: me.token, expect: 200 });
    expect(res.body.meta.total).toBe(2);
    const byTitle = Object.fromEntries(res.body.data.map((c) => [c.title, c]));
    expect(Object.keys(byTitle).sort()).toEqual(['Mine A', 'Mine B']);
    expect(byTitle['Mine A']).toMatchObject({ available: true, enrolledAt: expect.any(String) });
    expect(byTitle['Mine B'].available).toBe(false);
  });

  it('[edge] a new student has an empty list', async () => {
    const fresh = await newStudent('Fresh');
    const res = await get('/api/v1/me/courses', { token: fresh.token, expect: 200 });
    expect(res.body).toEqual({ data: [], meta: { page: 1, pageSize: 20, total: 0 } });
  });
});
