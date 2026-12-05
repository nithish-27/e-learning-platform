// Test authoring: E13 to E18.
import mongoose from 'mongoose';
import { ERROR_CODES, TEST_STATUS } from '@elearn/shared';
import { AppError } from '../../lib/AppError.js';
import { pageWindow } from '../../lib/pagination.js';
import { Course } from '../courses/course.model.js';
import { findLiveCourse, notFound } from '../courses/courses.service.js';
import { serializeAdminTest, serializeTestRow } from './test.serializer.js';
import { Test } from './test.model.js';

const locked = (what) =>
  new AppError(409, ERROR_CODES.TEST_LOCKED, `This test has attempts, so ${what} cannot change.`);
const incomplete = (message) => new AppError(409, ERROR_CODES.TEST_INCOMPLETE, message);

const courseOf = (test) => Course.findById(test.courseId).lean();
const toAdmin = async (test) => serializeAdminTest(test, await courseOf(test));

export async function listTests({ courseId, ...page }) {
  const match = { deletedAt: null };
  if (courseId) match.courseId = new mongoose.Types.ObjectId(courseId);
  const { skip, limit } = pageWindow(page);
  const [result] = await Test.aggregate([
    { $match: match },
    { $sort: { createdAt: -1, _id: -1 } },
    {
      $facet: {
        items: [
          { $skip: skip },
          { $limit: limit },
          { $addFields: { questionCount: { $size: '$questions' } } },
          { $project: { questions: 0 } },
        ],
        total: [{ $count: 'count' }],
      },
    },
  ]);
  const courses = await Course.find({
    _id: mongoose.trusted({ $in: result.items.map((test) => test.courseId) }),
  })
    .select('title status deletedAt')
    .lean();
  const byId = new Map(courses.map((course) => [String(course._id), course]));
  return {
    items: result.items.map((test) => serializeTestRow(test, byId.get(String(test.courseId)))),
    total: result.total[0]?.count ?? 0,
  };
}

export async function createTest({ courseId, title, durationMinutes }) {
  const course = await findLiveCourse(courseId);
  const test = await Test.create({ courseId: course._id, title, durationMinutes });
  return serializeAdminTest(test.toObject(), course);
}

async function findLiveTest(id) {
  const test = await Test.findOne({ _id: id, deletedAt: null }).lean();
  if (!test) throw notFound();
  return test;
}

export const getTest = async (id) => toAdmin(await findLiveTest(id));

// One conditional update; on no match, re-read to choose 404 or 409 (E16).
export async function updateTest(id, changes) {
  const filter = { _id: id, deletedAt: null };
  if (changes.durationMinutes !== undefined) filter.hasAttempts = false;
  if (changes.status === TEST_STATUS.ACTIVE)
    filter['questions.0'] = mongoose.trusted({ $exists: true });
  const test = await Test.findOneAndUpdate(filter, changes, { returnDocument: 'after' }).lean();
  if (test) return toAdmin(test);

  const current = await findLiveTest(id);
  if (changes.durationMinutes !== undefined && current.hasAttempts) throw locked('the duration');
  if (changes.status === TEST_STATUS.ACTIVE && !current.questions.length) {
    throw incomplete('Add at least one question before activating.');
  }
  throw notFound();
}

export async function deleteTest(id) {
  const { matchedCount } = await Test.updateOne(
    { _id: id, deletedAt: null },
    { deletedAt: new Date() },
  );
  if (!matchedCount) throw notFound();
}

const badId = (path) =>
  new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Check the highlighted fields.', [
    { path, message: 'This item does not belong to this test.' },
  ]);

// Optional ids must already belong to this test and appear once; new items get new ids.
function withIds(questions, current) {
  const known = new Set();
  for (const question of current.questions) {
    known.add(String(question._id));
    for (const option of question.options) known.add(String(option._id));
  }
  const seen = new Set();
  const keep = (id, path) => {
    if (!id) return new mongoose.Types.ObjectId();
    if (!known.has(id) || seen.has(id)) throw badId(path);
    seen.add(id);
    return new mongoose.Types.ObjectId(id);
  };
  return questions.map((question, q) => ({
    _id: keep(question.id, `questions.${q}.id`),
    text: question.text,
    options: question.options.map((option, o) => ({
      _id: keep(option.id, `questions.${q}.options.${o}.id`),
      text: option.text,
      isCorrect: option.isCorrect,
    })),
  }));
}

export async function saveQuestions(id, questions) {
  const current = await findLiveTest(id);
  if (current.hasAttempts) throw locked('the questions');
  const filter = { _id: id, deletedAt: null, hasAttempts: false };
  if (!questions.length) filter.status = TEST_STATUS.INACTIVE;
  const test = await Test.findOneAndUpdate(
    filter,
    { questions: withIds(questions, current) },
    { returnDocument: 'after' },
  ).lean();
  if (test) return toAdmin(test);

  const latest = await findLiveTest(id);
  if (latest.hasAttempts) throw locked('the questions');
  throw incomplete('An active test needs at least one question.');
}
