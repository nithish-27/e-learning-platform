// Model rules and database constraints, checked directly against the test database.
import mongoose from 'mongoose';
import { describe, expect, it } from 'vitest';
import { Attempt } from '../src/modules/attempts/attempt.model.js';
import { Course } from '../src/modules/courses/course.model.js';
import { Enrollment } from '../src/modules/enrollments/enrollment.model.js';
import { Test } from '../src/modules/tests/test.model.js';
import { User } from '../src/modules/users/user.model.js';
import { makeCourse, makeTest, makeUser, question, useDatabase } from './helpers.js';

useDatabase();

const id = () => new mongoose.Types.ObjectId();
const invalid = async (doc) => {
  const error = await doc.validate().catch((e) => e);
  expect(error).toBeInstanceOf(mongoose.Error.ValidationError);
  return Object.keys(error.errors);
};

describe('User', () => {
  it('normalises the email and defaults to student', async () => {
    const user = await makeUser({ email: '  Mixed@Example.TEST ', role: undefined });
    expect(user.email).toBe('mixed@example.test');
    expect(user.role).toBe('student');
  });

  it('rejects a bad email, short name, unknown role and missing hash', async () => {
    const paths = await invalid(new User({ name: 'A', email: 'nope', role: 'teacher' }));
    expect(paths.sort()).toEqual(['email', 'name', 'passwordHash', 'role']);
  });

  it('enforces a unique email in the database', async () => {
    await makeUser({ email: 'same@example.test' });
    await expect(makeUser({ email: 'SAME@example.test' })).rejects.toMatchObject({ code: 11000 });
  });

  it('never selects the password hash unless asked', async () => {
    const { _id } = await makeUser();
    expect((await User.findById(_id).lean()).passwordHash).toBeUndefined();
    expect((await User.findById(_id).select('+passwordHash').lean()).passwordHash).toMatch(
      /^\$argon2id\$/,
    );
  });

  it('keeps the role immutable', async () => {
    const user = await makeUser();
    user.role = 'admin';
    await user.save();
    expect((await User.findById(user._id)).role).toBe('student');
  });
});

describe('Course', () => {
  it('defaults to disabled, not deleted and without a thumbnail', async () => {
    const course = await Course.create({ title: 'New one', description: 'd', createdBy: id() });
    expect(course).toMatchObject({ status: 'disabled', deletedAt: null, thumbnailPath: null });
  });

  it('enforces title and description lengths and the status values', async () => {
    const paths = await invalid(
      new Course({ title: 'ab', description: '', status: 'draft', createdBy: id() }),
    );
    expect(paths.sort()).toEqual(['description', 'status', 'title']);
    expect(await invalid(new Course({ title: 'x'.repeat(121), description: 'd' }))).toEqual(
      expect.arrayContaining(['title', 'createdBy']),
    );
  });
});

describe('Enrollment', () => {
  it('allows one enrollment per student and course', async () => {
    const studentId = id();
    const courseId = id();
    await Enrollment.create({ studentId, courseId });
    await expect(Enrollment.create({ studentId, courseId })).rejects.toMatchObject({
      code: 11000,
    });
    await expect(Enrollment.create({ studentId, courseId: id() })).resolves.toBeTruthy();
  });
});

describe('Test', () => {
  it('defaults to inactive with no attempts', async () => {
    const course = await makeCourse();
    const test = await Test.create({ courseId: course._id, title: 'Draft', durationMinutes: 5 });
    expect(test).toMatchObject({ status: 'inactive', hasAttempts: false, questions: [] });
  });

  it.each([
    [0, 'Duration'],
    [301, 'Duration'],
    [1.5, 'Duration must be a whole number.'],
  ])('rejects a duration of %s', async (durationMinutes) => {
    expect(await invalid(new Test({ courseId: id(), title: 'Quiz', durationMinutes }))).toEqual([
      'durationMinutes',
    ]);
  });

  it('needs exactly one correct option per question', async () => {
    const none = { text: 'Q', options: [{ text: 'a' }, { text: 'b' }] };
    const two = {
      text: 'Q',
      options: [
        { text: 'a', isCorrect: true },
        { text: 'b', isCorrect: true },
      ],
    };
    for (const q of [none, two]) {
      const paths = await invalid(
        new Test({ courseId: id(), title: 'Quiz', durationMinutes: 5, questions: [q] }),
      );
      expect(paths).toContain('questions.0.options');
    }
  });

  it('needs 2 to 6 options and at most 100 questions', async () => {
    const options = (n) => Array.from({ length: n }, (_, i) => ({ text: `o${i}`, isCorrect: !i }));
    const base = { courseId: id(), title: 'Quiz', durationMinutes: 5 };
    for (const n of [1, 7]) {
      const paths = await invalid(
        new Test({ ...base, questions: [{ text: 'Q', options: options(n) }] }),
      );
      expect(paths).toContain('questions.0.options');
    }
    const many = Array.from({ length: 101 }, (_, i) => question(i));
    expect(await invalid(new Test({ ...base, questions: many }))).toContain('questions');
    await expect(
      new Test({
        ...base,
        questions: Array.from({ length: 100 }, (_, i) => question(i)),
      }).validate(),
    ).resolves.toBeUndefined();
  });

  it('keeps the course immutable', async () => {
    const test = await makeTest();
    const original = test.courseId;
    test.courseId = id();
    await test.save();
    expect((await Test.findById(test._id)).courseId).toEqual(original);
  });
});

describe('Attempt', () => {
  const attempt = (studentId, testId) => ({
    studentId,
    testId,
    startedAt: new Date(),
    deadlineAt: new Date(Date.now() + 60_000),
    totalQuestions: 2,
  });

  it('allows one attempt per student and test', async () => {
    const studentId = id();
    const testId = id();
    const first = await Attempt.create(attempt(studentId, testId));
    expect(first).toMatchObject({ status: 'in_progress', score: null, submittedAt: null });
    await expect(Attempt.create(attempt(studentId, testId))).rejects.toMatchObject({
      code: 11000,
    });
  });

  it('rejects an unknown status, a negative score and a missing deadline', async () => {
    const doc = new Attempt({ ...attempt(id(), id()), status: 'paused', score: -1 });
    doc.deadlineAt = undefined;
    expect((await invalid(doc)).sort()).toEqual(['deadlineAt', 'score', 'status']);
  });
});
