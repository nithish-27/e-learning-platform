// Student catalogue (E20), detail (E21), enroll (E22) and my courses (E23).
import { COURSE_STATUS } from '@elearn/shared';
import { pageWindow } from '../../lib/pagination.js';
import * as enrollments from '../enrollments/enrollments.service.js';
import { Course } from './course.model.js';
import {
  serializeCourseCard,
  serializeCourseDetail,
  serializeMyCourse,
} from './course.serializer.js';
import { findLiveCourse, notFound } from './courses.service.js';

// Progress arrives with test taking (module 6); until then no course has tests.
const noProgress = () => ({ completed: 0, total: 0, percent: null });

export async function listCatalogue(studentId, page) {
  const filter = { status: COURSE_STATUS.ENABLED, deletedAt: null };
  const { skip, limit } = pageWindow(page);
  const [courses, total] = await Promise.all([
    Course.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Course.countDocuments(filter),
  ]);
  const enrolled = await enrollments.enrolledCourseIds(
    studentId,
    courses.map((course) => course._id),
  );
  return {
    items: courses.map((course) => serializeCourseCard(course, enrolled.has(String(course._id)))),
    total,
  };
}

export async function getCourseDetail(studentId, courseId) {
  const course = await findLiveCourse(courseId);
  const enrolled = await enrollments.isEnrolled(studentId, course._id);
  if (course.status !== COURSE_STATUS.ENABLED && !enrolled) throw notFound();
  return serializeCourseDetail(course, { enrolled, progress: enrolled ? noProgress() : null });
}

export const enroll = async (studentId, courseId) =>
  enrollments.enroll(studentId, await findLiveCourse(courseId));

export async function listMyCourses(studentId, page) {
  const { items, total } = await enrollments.listMyEnrollments(studentId, page);
  return {
    items: items.map((row) => serializeMyCourse(row.course, row.enrolledAt, noProgress())),
    total,
  };
}
