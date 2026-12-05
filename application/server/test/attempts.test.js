// TC-ATT-01 to 12, 15, 16, TC-TST-08 and many students starting one test at once.
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { Attempt } from '../src/modules/attempts/attempt.model.js';
import { Enrollment } from '../src/modules/enrollments/enrollment.model.js';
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
let student;
let auth;
let course;
let test;
beforeEach(async () => {
  student = await makeUser();
  auth = await bearer(student);
  course = await makeCourse({ title: 'JavaScript Basics' });
  // Question 1: option 0 correct; question 2: option 1 correct.
  test = await makeTest({ courseId: course._id });
  await Enrollment.create({ studentId: student._id, courseId: course._id });
});

const v1 = (path) => `/api/v1${path}`;
const get = (path, headers = auth) => request(app).get(v1(path)).set(headers);
const start = (id = test._id, headers = auth) =>
  request(app)
    .post(v1(`/tests/${id}/attempts`))
    .set(headers);
const submit = (attemptId, answers, headers = auth) =>
  request(app)
    .post(v1(`/attempts/${attemptId}/submit`))
    .set(headers)
    .send({ answers });
const admin = async () => bearer(await makeUser({ role: 'admin' }));

const answersFor = (picks) =>
  picks.map((pick, i) => ({
    questionId: String(test.questions[i]._id),
    optionId: String(test.questions[i].options[pick]._id),
  }));
const ALL_RIGHT = [0, 1];
const ALL_WRONG = [1, 0];

async function enrolledStudent() {
  const other = await makeUser();
  await Enrollment.create({ studentId: other._id, courseId: course._id });
  return bearer(other);
}

describe('availability and access', () => {
  it('lists active tests of enrolled courses only (TC-ATT-01)', async () => {
    await makeTest({ status: 'inactive', courseId: course._id, title: 'Inactive' });
    await makeTest({ title: 'Not enrolled' });
    const list = await get('/me/tests');
    expect(list.body.data).toEqual([
      {
        id: String(test._id),
        title: 'Functions quiz',
        courseId: String(course._id),
        courseTitle: 'JavaScript Basics',
        durationMinutes: 15,
        questionCount: 2,
        myStatus: 'not_started',
        attemptId: null,
        deadlineAt: null,
      },
    ]);
    const stranger = await bearer(await makeUser());
    expect((await get('/me/tests', stranger)).body.data).toEqual([]);
  });

  it('starts once and resumes the same attempt (TC-ATT-02)', async () => {
    const first = await start();
    expect(first.status).toBe(201);
    const second = await start();
    expect(second.status).toBe(200);
    expect(second.body.data.attemptId).toBe(first.body.data.attemptId);
    expect(second.body.data.deadlineAt).toBe(first.body.data.deadlineAt);
    const { startedAt, deadlineAt, serverTime } = first.body.data;
    expect(Date.parse(deadlineAt) - Date.parse(startedAt)).toBe(15 * 60 * 1000);
    expect(serverTime).toEqual(expect.any(String));
    expect(await Attempt.countDocuments()).toBe(1);
  });

  it('refuses the unenrolled, inactive tests and disabled courses (TC-ATT-03)', async () => {
    const stranger = await bearer(await makeUser());
    const notEnrolled = await start(test._id, stranger);
    expect([notEnrolled.status, notEnrolled.body.error.code]).toEqual([403, 'NOT_ENROLLED']);
    const inactive = await makeTest({ courseId: course._id, status: 'inactive' });
    expect((await start(inactive._id)).status).toBe(404);
    const disabled = await makeCourse({ status: 'disabled' });
    await Enrollment.create({ studentId: student._id, courseId: disabled._id });
    const ofDisabled = await makeTest({ courseId: disabled._id });
    expect((await start(ofDisabled._id)).status).toBe(404);
    expect((await start('6750a1000000000000000999')).status).toBe(404);
    expect(await Attempt.countDocuments()).toBe(0);
  });

  it('never sends correct answers before the attempt is finished (TC-ATT-04)', async () => {
    const responses = [await get('/me/tests'), await get(`/tests/${test._id}`)];
    const started = await start();
    responses.push(started, await start(), await get('/me/tests'), await get(`/tests/${test._id}`));
    responses.push(await get(`/me/attempts/${started.body.data.attemptId}`));
    const correctIds = test.questions.map((q) => String(q.options.find((o) => o.isCorrect)._id));
    for (const response of responses) {
      expect(response.status).toBeLessThan(300);
      const body = JSON.stringify(response.body);
      expect(body).not.toContain('isCorrect');
      // Correct option ids appear only as ordinary options of the attempt, never singled out.
      if (!body.includes('"options"')) for (const id of correctIds) expect(body).not.toContain(id);
    }
    expect(started.body.data.questions[0].options[0]).toEqual({
      id: expect.any(String),
      text: 'Option 1.0',
    });
  });
});

describe('submission and scoring', () => {
  it('scores full and partial answers on the server (TC-ATT-05, 09)', async () => {
    const mine = (await start()).body.data.attemptId;
    const full = await submit(mine, answersFor(ALL_RIGHT));
    expect(full.status).toBe(200);
    expect(full.body.data).toMatchObject({
      status: 'submitted',
      score: 2,
      totalQuestions: 2,
      percent: 100,
    });
    expect(full.body.data.questions[0].selectedOptionId).toBe(
      String(test.questions[0].options[0]._id),
    );
    expect(full.body.data.questions[0].options[0].isCorrect).toBe(true);

    const other = await enrolledStudent();
    const theirs = (await start(test._id, other)).body.data.attemptId;
    const partial = await submit(theirs, answersFor([0]), other);
    expect(partial.body.data).toMatchObject({ score: 1, percent: 50 });
    expect(partial.body.data.questions[1].selectedOptionId).toBeNull();
  });

  it('scores all wrong and none as 0 and rejects a client score (TC-ATT-09)', async () => {
    const wrong = (await start()).body.data.attemptId;
    expect((await submit(wrong, answersFor(ALL_WRONG))).body.data.score).toBe(0);
    const other = await enrolledStudent();
    const none = (await start(test._id, other)).body.data.attemptId;
    const tampered = await request(app)
      .post(v1(`/attempts/${none}/submit`))
      .set(other)
      .send({ answers: [], score: 2 });
    expect(tampered.status).toBe(400);
    expect((await submit(none, [], other)).body.data).toMatchObject({
      score: 0,
      status: 'submitted',
    });
  });

  it('accepts one submission, also in parallel, and no new start (TC-ATT-06)', async () => {
    const id = (await start()).body.data.attemptId;
    const results = await Promise.all([
      submit(id, answersFor(ALL_RIGHT)),
      submit(id, answersFor(ALL_WRONG)),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(results.find((r) => r.status === 409).body.error.code).toBe('ATTEMPT_ALREADY_COMPLETED');
    const again = await submit(id, answersFor(ALL_RIGHT));
    expect([again.status, again.body.error.code]).toEqual([409, 'ATTEMPT_ALREADY_COMPLETED']);
    const restart = await start();
    expect([restart.status, restart.body.error.code]).toEqual([409, 'ATTEMPT_ALREADY_COMPLETED']);
    expect(await Attempt.countDocuments()).toBe(1);
  });

  it('rejects foreign options and repeated questions, keeping the attempt open (TC-ATT-07)', async () => {
    const id = (await start()).body.data.attemptId;
    const [q1, q2] = test.questions;
    const foreign = await submit(id, [
      { questionId: String(q1._id), optionId: String(q2.options[0]._id) },
    ]);
    expect(foreign.status).toBe(400);
    const unknown = await submit(id, [
      { questionId: '6750a1000000000000000999', optionId: String(q1.options[0]._id) },
    ]);
    expect(unknown.status).toBe(400);
    const repeated = await submit(id, [
      { questionId: String(q1._id), optionId: String(q1.options[0]._id) },
      { questionId: String(q1._id), optionId: String(q1.options[1]._id) },
    ]);
    expect(repeated.status).toBe(400);
    expect((await Attempt.findById(id)).status).toBe('in_progress');
    expect((await submit(id, answersFor(ALL_RIGHT))).status).toBe(200);
  });

  it("refuses another student's attempt and result (TC-ATT-08, 10)", async () => {
    const id = (await start()).body.data.attemptId;
    const other = await enrolledStudent();
    expect((await submit(id, answersFor(ALL_RIGHT), other)).status).toBe(404);
    await submit(id, answersFor(ALL_RIGHT));
    expect((await get(`/me/attempts/${id}`, other)).status).toBe(404);
    expect((await get('/me/attempts', other)).body.data).toEqual([]);
    expect((await get(`/me/attempts/${id}`, await admin())).status).toBe(403);
  });

  it('keeps history after the test is deleted (TC-ATT-11)', async () => {
    const id = (await start()).body.data.attemptId;
    await submit(id, answersFor(ALL_RIGHT));
    await request(app)
      .delete(v1(`/admin/tests/${test._id}`))
      .set(await admin());
    const history = await get('/me/attempts');
    expect(history.body.data).toEqual([
      {
        attemptId: id,
        testTitle: 'Functions quiz',
        courseTitle: 'JavaScript Basics',
        status: 'submitted',
        score: 2,
        totalQuestions: 2,
        percent: 100,
        finishedAt: expect.any(String),
      },
    ]);
    expect((await get(`/me/attempts/${id}`)).body.data.score).toBe(2);
  });

  it('accepts at deadline +29 s and expires at +31 s (TC-ATT-12)', async () => {
    const setDeadline = (id, secondsAgo) =>
      Attempt.collection.updateOne(
        { _id: Attempt.castObject({ _id: id })._id },
        { $set: { deadlineAt: new Date(Date.now() - secondsAgo * 1000) } },
      );
    const inside = (await start()).body.data.attemptId;
    await setDeadline(inside, 29);
    expect((await submit(inside, answersFor(ALL_RIGHT))).status).toBe(200);

    const other = await enrolledStudent();
    const outside = (await start(test._id, other)).body.data.attemptId;
    await setDeadline(outside, 31);
    const late = await submit(outside, answersFor(ALL_RIGHT), other);
    expect([late.status, late.body.error.code]).toEqual([409, 'ATTEMPT_EXPIRED']);
    const stored = await Attempt.findById(outside);
    expect([stored.status, stored.score, stored.submittedAt]).toEqual(['expired', 0, null]);
    const review = await get(`/me/attempts/${outside}`, other);
    expect(review.body.data).toMatchObject({ status: 'expired', score: 0 });
    expect(review.body.data.finishedAt).toBe(stored.deadlineAt.toISOString());
  });
});

describe('running attempts and summaries', () => {
  it('lets a running attempt finish after the test or course goes away (TC-ATT-15)', async () => {
    const adminAuth = await admin();
    const changes = [
      () =>
        request(app)
          .patch(v1(`/admin/tests/${test._id}`))
          .set(adminAuth)
          .send({ status: 'inactive' }),
      () =>
        request(app)
          .delete(v1(`/admin/tests/${test._id}`))
          .set(adminAuth),
      () =>
        request(app)
          .patch(v1(`/admin/courses/${course._id}`))
          .set(adminAuth)
          .send({ status: 'disabled' }),
      () =>
        request(app)
          .delete(v1(`/admin/courses/${course._id}`))
          .set(adminAuth),
    ];
    const id = (await start()).body.data.attemptId;
    const latecomer = await enrolledStudent();
    for (const change of changes) {
      expect((await change()).status).toBeLessThan(300);
      const listed = await get('/me/tests');
      expect(listed.body.data.map((t) => [t.id, t.myStatus])).toEqual([
        [String(test._id), 'in_progress'],
      ]);
      const resumed = await start();
      expect([resumed.status, resumed.body.data.attemptId]).toEqual([200, id]);
      expect((await start(test._id, latecomer)).status).toBe(404);
    }
    expect((await submit(id, answersFor(ALL_RIGHT))).body.data.score).toBe(2);
  });

  it('summarises the test in each state without questions (TC-ATT-16)', async () => {
    const summary = () => get(`/tests/${test._id}`);
    expect((await summary()).body.data).toMatchObject({
      myStatus: 'not_started',
      attemptId: null,
      questionCount: 2,
    });
    const id = (await start()).body.data.attemptId;
    const running = (await summary()).body.data;
    expect(running).toMatchObject({ myStatus: 'in_progress', attemptId: id });
    expect(running.deadlineAt).toEqual(expect.any(String));
    expect((await get(`/me/attempts/${id}`)).body.data).toEqual({
      attemptId: id,
      testId: String(test._id),
      status: 'in_progress',
      deadlineAt: running.deadlineAt,
    });
    await submit(id, answersFor(ALL_RIGHT));
    const done = (await summary()).body.data;
    expect(done.myStatus).toBe('submitted');
    expect(done).not.toHaveProperty('questions');
    const stranger = await bearer(await makeUser());
    expect((await get(`/tests/${test._id}`, stranger)).status).toBe(403);
  });

  it('locks question and duration edits after the first start (TC-TST-08)', async () => {
    await start();
    const adminAuth = await admin();
    const save = await request(app)
      .put(v1(`/admin/tests/${test._id}/questions`))
      .set(adminAuth)
      .send({ questions: [question(1)] });
    expect([save.status, save.body.error.code]).toEqual([409, 'TEST_LOCKED']);
    const duration = await request(app)
      .patch(v1(`/admin/tests/${test._id}`))
      .set(adminAuth)
      .send({ durationMinutes: 60 });
    expect([duration.status, duration.body.error.code]).toEqual([409, 'TEST_LOCKED']);
    expect((await Test.findById(test._id)).hasAttempts).toBe(true);
  });

  it('lets many students start the same test at once', async () => {
    const students = await Promise.all(Array.from({ length: 15 }, () => enrolledStudent()));
    const results = await Promise.all(students.map((headers) => start(test._id, headers)));
    expect(results.map((r) => r.status)).toEqual(Array(15).fill(201));
    expect(await Attempt.countDocuments()).toBe(15);
  });

  it('returns the same attempt to parallel starts of one student', async () => {
    const results = await Promise.all([start(), start(), start()]);
    expect(new Set(results.map((r) => r.body.data.attemptId)).size).toBe(1);
    expect(results.map((r) => r.status).sort()).toEqual([200, 200, 201]);
  });
});
