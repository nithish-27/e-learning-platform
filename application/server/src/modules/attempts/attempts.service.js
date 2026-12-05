// Available tests, summary, start or resume, submit, history and result (E25 to E30).
import mongoose from 'mongoose';
import { ATTEMPT_STATUS, COURSE_STATUS, ERROR_CODES, TEST_STATUS } from '@elearn/shared';
import { AppError } from '../../lib/AppError.js';
import { pageWindow } from '../../lib/pagination.js';
import { Course } from '../courses/course.model.js';
import { notFound } from '../courses/courses.service.js';
import { Enrollment } from '../enrollments/enrollment.model.js';
import { isEnrolled } from '../enrollments/enrollments.service.js';
import { Test } from '../tests/test.model.js';
import {
  serializeActiveAttempt,
  serializeAttemptRow,
  serializeResult,
  serializeTestSummary,
} from './attempt.serializer.js';
import { Attempt } from './attempt.model.js';
import { deadlineFor, isWithinGrace, overdueCutoff } from './deadline.js';
import { scoreAnswers } from './scoring.js';

const { trusted } = mongoose;
const FINISHED = [ATTEMPT_STATUS.SUBMITTED, ATTEMPT_STATUS.EXPIRED];
// Student reads never load the correct answers.
const NO_ANSWERS = '-questions.options.isCorrect';

const notEnrolled = () =>
  new AppError(403, ERROR_CODES.NOT_ENROLLED, 'You must enroll in this course first.');
const completed = () =>
  new AppError(409, ERROR_CODES.ATTEMPT_ALREADY_COMPLETED, 'You have already completed this test.');
const expired = () =>
  new AppError(409, ERROR_CODES.ATTEMPT_EXPIRED, 'Time expired. Your score is 0.');

// Overdue attempts become expired with score 0 (ADR-11). Optionally for one student.
export function expireOverdue({ studentId, now = new Date() } = {}) {
  const filter = {
    status: ATTEMPT_STATUS.IN_PROGRESS,
    deadlineAt: trusted({ $lt: overdueCutoff(now) }),
  };
  if (studentId) filter.studentId = studentId;
  return Attempt.updateMany(filter, { status: ATTEMPT_STATUS.EXPIRED, score: 0 });
}

const isAvailable = (test, course) =>
  test.status === TEST_STATUS.ACTIVE &&
  !test.deletedAt &&
  course?.status === COURSE_STATUS.ENABLED &&
  !course.deletedAt;

const coursesById = async (ids) => {
  const courses = await Course.find({ _id: trusted({ $in: ids }) })
    .select('title status deletedAt')
    .lean();
  return new Map(courses.map((course) => [String(course._id), course]));
};

export async function listMyTests(studentId, page) {
  await expireOverdue({ studentId });
  const [enrollments, running] = await Promise.all([
    Enrollment.find({ studentId }).select('courseId').lean(),
    Attempt.find({ studentId, status: ATTEMPT_STATUS.IN_PROGRESS }).select('testId').lean(),
  ]);
  const liveCourses = await Course.find({
    _id: trusted({ $in: enrollments.map((e) => e.courseId) }),
    status: COURSE_STATUS.ENABLED,
    deletedAt: null,
  })
    .select('_id')
    .lean();
  const { skip, limit } = pageWindow(page);
  const [result] = await Test.aggregate([
    {
      $match: {
        $or: [
          {
            courseId: { $in: liveCourses.map((c) => c._id) },
            status: TEST_STATUS.ACTIVE,
            deletedAt: null,
          },
          { _id: { $in: running.map((a) => a.testId) } },
        ],
      },
    },
    { $sort: { createdAt: -1, _id: -1 } },
    {
      $facet: {
        items: [
          { $skip: skip },
          { $limit: limit },
          {
            $project: {
              title: 1,
              courseId: 1,
              durationMinutes: 1,
              questionCount: { $size: '$questions' },
            },
          },
        ],
        total: [{ $count: 'count' }],
      },
    },
  ]);
  const testIds = result.items.map((test) => test._id);
  const [attempts, courses] = await Promise.all([
    Attempt.find({ studentId, testId: trusted({ $in: testIds }) }).lean(),
    coursesById(result.items.map((test) => test.courseId)),
  ]);
  const attemptOf = new Map(attempts.map((a) => [String(a.testId), a]));
  return {
    items: result.items.map((test) =>
      serializeTestSummary(
        test,
        courses.get(String(test.courseId)),
        attemptOf.get(String(test._id)),
      ),
    ),
    total: result.total[0]?.count ?? 0,
  };
}

export async function getTestSummary(studentId, testId) {
  await expireOverdue({ studentId });
  const test = await Test.findById(testId).select(NO_ANSWERS).lean();
  if (!test) throw notFound();
  const [course, attempt] = await Promise.all([
    Course.findById(test.courseId).lean(),
    Attempt.findOne({ studentId, testId }).lean(),
  ]);
  if (!attempt && !isAvailable(test, course)) throw notFound();
  if (!(await isEnrolled(studentId, test.courseId))) throw notEnrolled();
  return serializeTestSummary(test, course, attempt);
}

// Running and in time: resume it. Overdue: expire it, then 409. Finished: 409.
async function resumeOrRefuse(attempt, test, now) {
  if (attempt.status === ATTEMPT_STATUS.SUBMITTED) throw completed();
  if (attempt.status === ATTEMPT_STATUS.IN_PROGRESS && isWithinGrace(attempt.deadlineAt, now)) {
    return { created: false, data: serializeActiveAttempt(attempt, test, now) };
  }
  await expireOverdue({ studentId: attempt.studentId, now });
  throw completed();
}

export async function startAttempt(studentId, testId, now = new Date()) {
  // 1. The test exists, deleted included.
  const test = await Test.findById(testId).select(NO_ANSWERS).lean();
  if (!test) throw notFound();
  // 2. Enrolled.
  if (!(await isEnrolled(studentId, test.courseId))) throw notEnrolled();
  // 3. An existing attempt decides, whatever the test's availability now (A19).
  const existing = await Attempt.findOne({ studentId, testId }).lean();
  if (existing) return resumeOrRefuse(existing, test, now);
  // 4. Available.
  const course = await Course.findById(test.courseId).lean();
  if (!isAvailable(test, course)) throw notFound();

  // 5. Lock the test for edits and create the attempt together.
  let attempt;
  let current;
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      current = await Test.findOneAndUpdate(
        { _id: testId, status: TEST_STATUS.ACTIVE, deletedAt: null },
        { hasAttempts: true },
        {
          session,
          timestamps: false,
          returnDocument: 'after',
          projection: { 'questions.options.isCorrect': 0 },
        },
      ).lean();
      if (!current) throw notFound();
      [attempt] = await Attempt.create(
        [
          {
            testId,
            studentId,
            startedAt: now,
            deadlineAt: deadlineFor(now, current.durationMinutes),
            totalQuestions: current.questions.length,
          },
        ],
        { session },
      );
    });
  } catch (error) {
    // A parallel start of the same student won: return that attempt.
    if (error.code !== 11000) throw error;
    const winner = await Attempt.findOne({ studentId, testId }).lean();
    return resumeOrRefuse(winner, test, now);
  } finally {
    await session.endSession();
  }
  return { created: true, data: serializeActiveAttempt(attempt.toObject(), current, now) };
}

async function finishedView(attempt) {
  const test = await Test.findById(attempt.testId).lean();
  const course = await Course.findById(test.courseId).lean();
  return serializeResult(attempt, test, course);
}

export async function submitAttempt(studentId, attemptId, answers, now = new Date()) {
  const attempt = await Attempt.findOne({ _id: attemptId, studentId }).lean();
  if (!attempt) throw notFound();
  if (attempt.status === ATTEMPT_STATUS.SUBMITTED) throw completed();
  if (attempt.status === ATTEMPT_STATUS.EXPIRED) throw expired();
  if (!isWithinGrace(attempt.deadlineAt, now)) {
    await expireOverdue({ studentId, now });
    throw expired();
  }

  // Correct answers come from the database only.
  const test = await Test.findById(attempt.testId).lean();
  const score = scoreAnswers(test.questions, answers);
  if (score === null) {
    throw new AppError(
      400,
      ERROR_CODES.VALIDATION_ERROR,
      'An answer does not belong to this test.',
    );
  }
  const saved = await Attempt.findOneAndUpdate(
    {
      _id: attemptId,
      studentId,
      status: ATTEMPT_STATUS.IN_PROGRESS,
      deadlineAt: trusted({ $gte: overdueCutoff(now) }),
    },
    { status: ATTEMPT_STATUS.SUBMITTED, submittedAt: now, score, answers },
    { returnDocument: 'after' },
  ).lean();
  if (!saved) {
    // Lost to a parallel submit, or the deadline passed in between.
    const latest = await Attempt.findById(attemptId).lean();
    if (latest.status === ATTEMPT_STATUS.SUBMITTED) throw completed();
    await expireOverdue({ studentId, now });
    throw expired();
  }
  const course = await Course.findById(test.courseId).lean();
  return serializeResult(saved, test, course);
}

export async function listHistory(studentId, page) {
  await expireOverdue({ studentId });
  const filter = { studentId, status: trusted({ $in: FINISHED }) };
  const { skip, limit } = pageWindow(page);
  const [attempts, total] = await Promise.all([
    Attempt.find(filter).sort({ startedAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Attempt.countDocuments(filter),
  ]);
  const tests = await Test.find({ _id: trusted({ $in: attempts.map((a) => a.testId) }) })
    .select('title courseId')
    .lean();
  const testById = new Map(tests.map((test) => [String(test._id), test]));
  const courses = await coursesById(tests.map((test) => test.courseId));
  return {
    items: attempts.map((attempt) => {
      const test = testById.get(String(attempt.testId));
      return serializeAttemptRow(attempt, test, courses.get(String(test?.courseId)));
    }),
    total,
  };
}

export async function getResult(studentId, attemptId) {
  await expireOverdue({ studentId });
  const attempt = await Attempt.findOne({ _id: attemptId, studentId }).lean();
  if (!attempt) throw notFound();
  if (attempt.status === ATTEMPT_STATUS.IN_PROGRESS) return serializeResult(attempt);
  return finishedView(attempt);
}
