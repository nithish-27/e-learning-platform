// TC-STU-01 to 06, TC-CRS-07, TC-CRS-10.
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { Enrollment } from '../src/modules/enrollments/enrollment.model.js';
import { bearer, makeApp, makeCourse, makeUser, useDatabase } from './helpers.js';

useDatabase();
const app = makeApp();
let student;
let auth;
beforeEach(async () => {
  student = await makeUser();
  auth = await bearer(student);
});
const get = (url, headers = auth) => request(app).get(`/api/v1${url}`).set(headers);
const enroll = (id, headers = auth) =>
  request(app).post(`/api/v1/courses/${id}/enrollments`).set(headers);

describe('catalogue and detail', () => {
  it('lists only enabled, non-deleted courses with the enrolled flag (TC-STU-01)', async () => {
    const enabled = await makeCourse({ title: 'Enabled' });
    const other = await makeCourse({ title: 'Other' });
    await makeCourse({ title: 'Disabled', status: 'disabled' });
    await makeCourse({ title: 'Deleted', deletedAt: new Date() });
    await Enrollment.create({ studentId: student._id, courseId: enabled._id });
    const response = await get('/courses');
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([
      {
        id: String(other._id),
        title: 'Other',
        description: 'A course for tests.',
        thumbnailUrl: null,
        enrolled: false,
      },
      {
        id: String(enabled._id),
        title: 'Enabled',
        description: 'A course for tests.',
        thumbnailUrl: null,
        enrolled: true,
      },
    ]);
    expect(response.body.meta.total).toBe(2);
  });

  it('shows enabled details and hides disabled courses unless enrolled (TC-STU-02)', async () => {
    const enabled = await makeCourse();
    const disabled = await makeCourse({ status: 'disabled' });
    const detail = await get(`/courses/${enabled._id}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data).toMatchObject({ available: true, enrolled: false, progress: null });
    expect(detail.body.data).not.toHaveProperty('status');
    expect((await get(`/courses/${disabled._id}`)).status).toBe(404);
    await Enrollment.create({ studentId: student._id, courseId: disabled._id });
    const enrolledView = await get(`/courses/${disabled._id}`);
    expect(enrolledView.status).toBe(200);
    expect(enrolledView.body.data).toMatchObject({ available: false, enrolled: true });
  });
});

describe('enrollment', () => {
  it('enrolls once (TC-STU-03, 04)', async () => {
    const course = await makeCourse();
    const first = await enroll(course._id);
    expect(first.status).toBe(201);
    expect(first.body.data).toEqual({
      courseId: String(course._id),
      enrolledAt: expect.any(String),
    });
    const again = await enroll(course._id);
    expect([again.status, again.body.error.code]).toEqual([409, 'ALREADY_ENROLLED']);

    const parallelCourse = await makeCourse();
    const results = await Promise.all([enroll(parallelCourse._id), enroll(parallelCourse._id)]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await Enrollment.countDocuments({ courseId: parallelCourse._id })).toBe(1);
    expect((await get(`/courses/${course._id}`)).body.data.enrolled).toBe(true);
  });

  it('refuses disabled courses and admins (TC-STU-05, TC-CRS-07)', async () => {
    const course = await makeCourse({ status: 'disabled' });
    expect((await enroll(course._id)).status).toBe(404);
    const admin = await bearer(await makeUser({ role: 'admin' }));
    expect((await enroll(course._id, admin)).status).toBe(403);

    // Disabling hides an enabled course from the catalogue and blocks enrollment.
    const live = await makeCourse();
    await request(app)
      .patch(`/api/v1/admin/courses/${live._id}`)
      .set(admin)
      .send({ status: 'disabled' });
    expect((await get('/courses')).body.data).toEqual([]);
    expect((await enroll(live._id)).status).toBe(404);
    expect((await enroll('6750a1000000000000000999')).status).toBe(404);
    expect(await Enrollment.countDocuments()).toBe(0);
  });

  it('shows each student only their own courses (TC-STU-06)', async () => {
    const mine = await makeCourse({ title: 'Mine' });
    const theirs = await makeCourse({ title: 'Theirs' });
    const deleted = await makeCourse({ title: 'Deleted' });
    const other = await makeUser();
    await enroll(mine._id);
    await enroll(deleted._id);
    await enroll(theirs._id, await bearer(other));
    deleted.deletedAt = new Date();
    await deleted.save();
    const response = await get('/me/courses');
    expect(response.body.data).toEqual([
      {
        id: String(mine._id),
        title: 'Mine',
        thumbnailUrl: null,
        available: true,
        enrolledAt: expect.any(String),
        progress: { completed: 0, total: 0, percent: null },
      },
    ]);
    expect(response.body.meta).toEqual({ page: 1, pageSize: 20, total: 1 });
    expect((await get('/me/courses', await bearer(other))).body.data.map((c) => c.title)).toEqual([
      'Theirs',
    ]);
  });
});

describe('roster', () => {
  it('lists enrolled students to admins only (TC-CRS-10)', async () => {
    const admin = await bearer(await makeUser({ role: 'admin' }));
    const course = await makeCourse();
    const empty = await makeCourse();
    await enroll(course._id);
    const roster = await get(`/admin/courses/${course._id}/students`, admin);
    expect(roster.body).toEqual({
      data: [
        {
          studentId: String(student._id),
          name: student.name,
          email: student.email,
          enrolledAt: expect.any(String),
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1 },
    });
    expect((await get(`/admin/courses/${empty._id}/students`, admin)).body.data).toEqual([]);
    expect((await get(`/admin/courses/${course._id}/students`)).status).toBe(403);
    expect((await get('/admin/courses/6750a1000000000000000999/students', admin)).status).toBe(404);
    const counted = await get(`/admin/courses/${course._id}`, admin);
    expect(counted.body.data.enrolledCount).toBe(1);
  });
});
