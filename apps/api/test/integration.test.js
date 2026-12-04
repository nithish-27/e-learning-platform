// Cross-module effects through the public API: disable a course during use (TC-INT-02, A8, A19)
// and delete a course with history (TC-INT-03).
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, makeApp, makeUser, question, useDatabase } from './helpers.js';

useDatabase();
const app = makeApp();
const api = (method, path, auth, body) => {
  const req = request(app)[method](`/api/v1${path}`).set(auth);
  return body === undefined ? req : req.send(body);
};

let admin;
let student;
let course;
let running;
let finished;
let fresh;

// Admin builds a course with three active tests; the student enrolls, finishes one test
// and leaves another running.
beforeEach(async () => {
  admin = await bearer(await makeUser({ role: 'admin' }));
  student = await bearer(await makeUser());
  course = (
    await api('post', '/admin/courses', admin, {
      title: 'JavaScript Basics',
      description: 'Variables, functions and arrays.',
      status: 'enabled',
    })
  ).body.data;
  const makeTest = async (title) => {
    const test = (
      await api('post', '/admin/tests', admin, { courseId: course.id, title, durationMinutes: 10 })
    ).body.data;
    await api('put', `/admin/tests/${test.id}/questions`, admin, {
      questions: [question(1, 0), question(2, 1)],
    });
    await api('patch', `/admin/tests/${test.id}`, admin, { status: 'active' });
    return test;
  };
  [finished, running, fresh] = [
    await makeTest('Finished quiz'),
    await makeTest('Running quiz'),
    await makeTest('Fresh quiz'),
  ];
  expect((await api('post', `/courses/${course.id}/enrollments`, student, {})).status).toBe(201);
  const done = (await api('post', `/tests/${finished.id}/attempts`, student, {})).body.data;
  const answers = done.questions.map((q) => ({ questionId: q.id, optionId: q.options[0].id }));
  expect(
    (await api('post', `/attempts/${done.attemptId}/submit`, student, { answers })).status,
  ).toBe(200);
  expect((await api('post', `/tests/${running.id}/attempts`, student, {})).status).toBe(201);
});

const submitRunning = async () => {
  const resumed = await api('post', `/tests/${running.id}/attempts`, student, {});
  expect(resumed.status).toBe(200);
  const { attemptId, questions } = resumed.body.data;
  const answers = questions.map((q) => ({ questionId: q.id, optionId: q.options[1].id }));
  return api('post', `/attempts/${attemptId}/submit`, student, { answers });
};

describe('TC-INT-02: disable a course while a student uses it', () => {
  beforeEach(async () => {
    expect(
      (await api('patch', `/admin/courses/${course.id}`, admin, { status: 'disabled' })).status,
    ).toBe(200);
  });

  it('leaves the catalogue and blocks new enrollments (A8)', async () => {
    expect((await api('get', '/courses', student)).body.meta.total).toBe(0);
    const other = await bearer(await makeUser());
    expect((await api('post', `/courses/${course.id}/enrollments`, other, {})).status).toBe(404);
    expect((await api('get', `/courses/${course.id}`, other)).status).toBe(404);
  });

  it('stays visible to the enrolled student as unavailable, with progress', async () => {
    const mine = (await api('get', '/me/courses', student)).body.data;
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ available: false });
    // Finished counts; the running attempt counts as attempted; the fresh test drops out.
    expect(mine[0].progress).toEqual({ completed: 1, total: 2, percent: 50 });
    const detail = await api('get', `/courses/${course.id}`, student);
    expect(detail.status).toBe(200);
    expect(detail.body.data.enrolled).toBe(true);
  });

  it('blocks new attempts but keeps the running one (A19)', async () => {
    const tests = (await api('get', '/me/tests', student)).body.data.map((t) => t.title);
    expect(tests).toEqual(['Running quiz']);
    expect((await api('post', `/tests/${fresh.id}/attempts`, student, {})).status).toBe(404);
    const submitted = await submitRunning();
    expect(submitted.status).toBe(200);
    expect(submitted.body.data).toMatchObject({ status: 'submitted', score: 1 });
  });

  it('shows the change on both dashboards', async () => {
    const dash = (await api('get', '/me/dashboard', student)).body.data;
    expect(dash.courses[0]).toMatchObject({ available: false });
    const stats = (await api('get', '/admin/stats', admin)).body.data;
    expect(stats.totals).toMatchObject({ courses: 1, tests: 3, attempts: 2 });
  });

  it('comes back when re-enabled', async () => {
    await api('patch', `/admin/courses/${course.id}`, admin, { status: 'enabled' });
    expect((await api('get', '/courses', student)).body.meta.total).toBe(1);
    expect((await api('post', `/tests/${fresh.id}/attempts`, student, {})).status).toBe(201);
  });
});

describe('TC-INT-03: delete a course with history', () => {
  beforeEach(async () => {
    expect((await api('delete', `/admin/courses/${course.id}`, admin)).status).toBe(204);
  });

  it('removes the course everywhere', async () => {
    expect((await api('get', '/admin/courses', admin)).body.meta.total).toBe(0);
    expect((await api('get', `/admin/courses/${course.id}`, admin)).status).toBe(404);
    expect((await api('get', '/courses', student)).body.meta.total).toBe(0);
    expect((await api('get', '/me/courses', student)).body.meta.total).toBe(0);
    expect((await api('get', `/courses/${course.id}`, student)).status).toBe(404);
    const stats = (await api('get', '/admin/stats', admin)).body.data;
    expect(stats.totals.courses).toBe(0);
    const dash = (await api('get', '/me/dashboard', student)).body.data;
    expect(dash).toMatchObject({ enrolledCount: 0, courses: [], completedTests: 1 });
  });

  it('keeps the history and the result', async () => {
    const history = (await api('get', '/me/attempts', student)).body.data;
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({
      testTitle: 'Finished quiz',
      courseTitle: 'JavaScript Basics',
    });
    const result = await api('get', `/me/attempts/${history[0].attemptId}`, student);
    expect(result.status).toBe(200);
    expect(result.body.data.questions).toHaveLength(2);
  });

  it('lets the running attempt finish (A19)', async () => {
    const submitted = await submitRunning();
    expect(submitted.status).toBe(200);
    expect((await api('get', '/me/attempts', student)).body.meta.total).toBe(2);
  });
});
