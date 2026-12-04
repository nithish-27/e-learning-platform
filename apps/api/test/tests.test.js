// TC-TST-01 to 07, and the edit lock part of TC-TST-08 (attempts set the flag in module 5).
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { Test } from '../src/modules/tests/test.model.js';
import {
  bearer,
  makeApp,
  makeCourse,
  makeTest,
  makeUser,
  question,
  useDatabase,
} from './helpers.js';

useDatabase();
const app = makeApp();
let auth;
beforeEach(async () => {
  auth = await bearer(await makeUser({ role: 'admin' }));
});
const base = '/api/v1/admin/tests';
const api = {
  list: (query = '') => request(app).get(`${base}${query}`).set(auth),
  get: (id) => request(app).get(`${base}/${id}`).set(auth),
  create: (body) => request(app).post(base).set(auth).send(body),
  patch: (id, body) => request(app).patch(`${base}/${id}`).set(auth).send(body),
  delete: (id) => request(app).delete(`${base}/${id}`).set(auth),
  save: (id, questions) =>
    request(app).put(`${base}/${id}/questions`).set(auth).send({ questions }),
};

describe('test authoring', () => {
  it('creates inactive tests for live courses only (TC-TST-01)', async () => {
    const course = await makeCourse({ title: 'JavaScript Basics' });
    const created = await api.create({
      courseId: String(course._id),
      title: 'Functions quiz',
      durationMinutes: 15,
    });
    expect(created.status).toBe(201);
    expect(created.body.data).toEqual({
      id: expect.any(String),
      courseId: String(course._id),
      courseTitle: 'JavaScript Basics',
      courseStatus: 'enabled',
      courseDeleted: false,
      title: 'Functions quiz',
      durationMinutes: 15,
      status: 'inactive',
      hasAttempts: false,
      questionCount: 0,
      isComplete: false,
      questions: [],
    });
    const deleted = await makeCourse({ deletedAt: new Date() });
    const refused = await api.create({
      courseId: String(deleted._id),
      title: 'Quiz',
      durationMinutes: 5,
    });
    expect(refused.status).toBe(404);
    const unknown = await api.create({
      courseId: '6750a1000000000000000999',
      title: 'Quiz',
      durationMinutes: 5,
    });
    expect(unknown.status).toBe(404);
  });

  it('lists without question text, filters, edits and deletes (TC-TST-02)', async () => {
    const course = await makeCourse();
    const other = await makeCourse({ deletedAt: new Date() });
    const first = await makeTest({ courseId: course._id, title: 'First' });
    await makeTest({ courseId: other._id, title: 'Of deleted course' });
    const list = await api.list();
    expect(list.body.meta.total).toBe(2);
    expect(list.body.data[0]).toMatchObject({
      title: 'Of deleted course',
      courseDeleted: true,
      questionCount: 2,
    });
    expect(list.body.data[0]).not.toHaveProperty('questions');
    expect(JSON.stringify(list.body)).not.toContain('Question 1');
    const filtered = await api.list(`?courseId=${course._id}`);
    expect(filtered.body.data.map((t) => t.title)).toEqual(['First']);
    expect((await api.list('?courseId=bad')).status).toBe(400);

    const detail = await api.get(first._id);
    expect(detail.body.data.questions[0].options[0]).toEqual({
      id: expect.any(String),
      text: 'Option 1.0',
      isCorrect: true,
    });
    expect((await api.patch(first._id, { title: 'Renamed' })).body.data.title).toBe('Renamed');
    expect((await api.patch(first._id, { courseId: String(other._id) })).status).toBe(400);
    expect((await api.delete(first._id)).status).toBe(204);
    expect((await api.delete(first._id)).status).toBe(404);
    expect((await api.get(first._id)).status).toBe(404);
    expect((await api.list(`?courseId=${course._id}`)).body.data).toEqual([]);
  });

  it('saves 1 and 100 long questions, refuses 101, keeps ids (TC-TST-03)', async () => {
    const test = await makeTest({ status: 'inactive', questions: [] });
    const one = await api.save(test._id, [question(1)]);
    expect(one.status).toBe(200);
    expect(one.body.data.questionCount).toBe(1);

    const long = (n) => ({
      text: `${n} ${'q'.repeat(990)}`,
      options: Array.from({ length: 6 }, (_, i) => ({
        text: `${i} ${'o'.repeat(490)}`,
        isCorrect: i === 0,
      })),
    });
    const hundred = Array.from({ length: 100 }, (_, i) => long(i));
    const big = await api.save(test._id, hundred);
    expect(big.status).toBe(200);
    expect(big.body.data.questionCount).toBe(100);
    expect((await api.save(test._id, [...hundred, long(100)])).status).toBe(400);

    // Ids are kept on edit; unknown or repeated ids are refused.
    const saved = big.body.data.questions[0];
    const kept = await api.save(test._id, [{ ...saved, text: 'Edited' }, question(2)]);
    expect(kept.body.data.questions[0].id).toBe(saved.id);
    expect(kept.body.data.questions[0].options[0].id).toBe(saved.options[0].id);
    const foreign = await api.save(test._id, [{ ...question(1), id: '6750a1000000000000000999' }]);
    expect(foreign.status).toBe(400);
    expect(foreign.body.error.details[0].path).toBe('questions.0.id');
    const repeated = kept.body.data.questions[0];
    expect((await api.save(test._id, [repeated, repeated])).status).toBe(400);
  });

  it('accepts 2 to 6 options (TC-TST-04)', async () => {
    const test = await makeTest({ status: 'inactive', questions: [] });
    const withOptions = (n) => ({
      text: 'Q',
      options: Array.from({ length: n }, (_, i) => ({ text: `O${i}`, isCorrect: i === 0 })),
    });
    const statuses = [];
    for (const n of [1, 2, 6, 7])
      statuses.push((await api.save(test._id, [withOptions(n)])).status);
    expect(statuses).toEqual([400, 200, 200, 400]);
  });

  it('needs exactly one correct option (TC-TST-05)', async () => {
    const test = await makeTest({ status: 'inactive', questions: [] });
    const none = {
      text: 'Q',
      options: [
        { text: 'A', isCorrect: false },
        { text: 'B', isCorrect: false },
      ],
    };
    const two = {
      text: 'Q',
      options: [
        { text: 'A', isCorrect: true },
        { text: 'B', isCorrect: true },
      ],
    };
    for (const q of [none, two]) {
      const response = await api.save(test._id, [question(1), q]);
      expect(response.status).toBe(400);
      expect(response.body.error.details[0].path).toBe('questions.1.options');
    }
    // The model refuses it too.
    await expect(
      Test.create({ courseId: test.courseId, title: 'Bad', durationMinutes: 5, questions: [two] }),
    ).rejects.toThrow('exactly one correct option');
  });

  it('accepts durations from 1 to 300 whole minutes (TC-TST-06)', async () => {
    const course = await makeCourse();
    const statuses = [];
    for (const durationMinutes of [0, 1, 300, 301, 1.5]) {
      statuses.push(
        (await api.create({ courseId: String(course._id), title: 'Timed', durationMinutes }))
          .status,
      );
    }
    expect(statuses).toEqual([400, 201, 201, 400, 400]);
    const test = await makeTest({ courseId: course._id });
    expect((await api.patch(test._id, { durationMinutes: '20' })).status).toBe(400);
    expect((await api.patch(test._id, { durationMinutes: 20 })).body.data.durationMinutes).toBe(20);
  });

  it('activates complete tests only (TC-TST-07)', async () => {
    const complete = await makeTest({ status: 'inactive' });
    const empty = await makeTest({ status: 'inactive', questions: [] });
    const active = await api.patch(complete._id, { status: 'active' });
    expect([active.status, active.body.data.status, active.body.data.isComplete]).toEqual([
      200,
      'active',
      true,
    ]);
    const refused = await api.patch(empty._id, { status: 'active', title: 'Changed' });
    expect([refused.status, refused.body.error.code]).toEqual([409, 'TEST_INCOMPLETE']);
    // The whole request fails: the title did not change either.
    expect((await Test.findById(empty._id)).title).toBe('Functions quiz');
    // An active test cannot be emptied.
    const emptied = await api.save(complete._id, []);
    expect([emptied.status, emptied.body.error.code]).toEqual([409, 'TEST_INCOMPLETE']);
    expect((await api.patch(complete._id, { status: 'inactive' })).body.data.status).toBe(
      'inactive',
    );
    expect((await api.save(complete._id, [])).status).toBe(200);
  });

  it('locks questions and duration once attempts exist (TC-TST-08, flag set directly)', async () => {
    const test = await makeTest({ hasAttempts: true });
    const questions = await api.save(test._id, [question(1)]);
    expect([questions.status, questions.body.error.code]).toEqual([409, 'TEST_LOCKED']);
    const duration = await api.patch(test._id, { durationMinutes: 30 });
    expect([duration.status, duration.body.error.code]).toEqual([409, 'TEST_LOCKED']);
    // Title and status stay editable.
    expect((await api.patch(test._id, { title: 'New title', status: 'inactive' })).status).toBe(
      200,
    );
  });

  it('refuses students', async () => {
    const student = await bearer(await makeUser());
    const test = await makeTest();
    expect((await request(app).get(base).set(student)).status).toBe(403);
    expect((await request(app).get(`${base}/${test._id}`).set(student)).status).toBe(403);
    expect(
      (await request(app).put(`${base}/${test._id}/questions`).set(student).send({ questions: [] }))
        .status,
    ).toBe(403);
  });
});
