// Admin statistics (E19): four totals and the five latest enrollments and submissions.
// Deleted courses and tests are not counted; every attempt is (A23). Names only, no email.
import { ATTEMPT_STATUS, ROLES } from '@elearn/shared';
import { Attempt } from '../attempts/attempt.model.js';
import { expireOverdue } from '../attempts/attempts.service.js';
import { Course } from '../courses/course.model.js';
import { Enrollment } from '../enrollments/enrollment.model.js';
import { Test } from '../tests/test.model.js';
import { User } from '../users/user.model.js';

const RECENT = 5;

export async function getAdminStats() {
  await expireOverdue();
  const [students, courses, tests, attempts, enrollments, submissions] = await Promise.all([
    User.countDocuments({ role: ROLES.STUDENT }),
    Course.countDocuments({ deletedAt: null }),
    Test.countDocuments({ deletedAt: null }),
    // The hint keeps this exact count off a collection scan.
    Attempt.countDocuments().hint({ _id: 1 }),
    Enrollment.find()
      .sort({ enrolledAt: -1, _id: -1 })
      .limit(RECENT)
      .populate('studentId', 'name')
      .populate('courseId', 'title')
      .lean(),
    Attempt.find({ status: ATTEMPT_STATUS.SUBMITTED })
      .sort({ submittedAt: -1, _id: -1 })
      .limit(RECENT)
      .select('studentId testId score totalQuestions submittedAt')
      .populate('studentId', 'name')
      .populate('testId', 'title')
      .lean(),
  ]);
  return {
    totals: { students, courses, tests, attempts },
    recentEnrollments: enrollments.map((row) => ({
      studentName: row.studentId?.name ?? null,
      courseTitle: row.courseId?.title ?? null,
      enrolledAt: row.enrolledAt,
    })),
    recentSubmissions: submissions.map((row) => ({
      studentName: row.studentId?.name ?? null,
      testTitle: row.testId?.title ?? null,
      score: row.score,
      totalQuestions: row.totalQuestions,
      submittedAt: row.submittedAt,
    })),
  };
}
