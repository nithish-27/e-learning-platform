// Progress for several courses of one student in two reads.
import mongoose from 'mongoose';
import { COURSE_STATUS } from '@elearn/shared';
import { Attempt } from '../attempts/attempt.model.js';
import { Test } from '../tests/test.model.js';
import { computeProgress } from './progress.js';

const { trusted } = mongoose;

// Returns a Map of courseId string to { completed, total, percent }. Expire overdue attempts first.
export async function progressByCourse(studentId, courses) {
  const tests = await Test.find({ courseId: trusted({ $in: courses.map((c) => c._id) }) })
    .select('courseId status deletedAt')
    .lean();
  const attempts = await Attempt.find({
    studentId,
    testId: trusted({ $in: tests.map((t) => t._id) }),
  })
    .select('testId status')
    .lean();
  const statusByTest = new Map(attempts.map((a) => [String(a.testId), a.status]));
  const testsByCourse = Map.groupBy(tests, (test) => String(test.courseId));
  return new Map(
    courses.map((course) => {
      const id = String(course._id);
      const enabled = course.status === COURSE_STATUS.ENABLED && !course.deletedAt;
      return [id, computeProgress(testsByCourse.get(id) ?? [], statusByTest, enabled)];
    }),
  );
}
