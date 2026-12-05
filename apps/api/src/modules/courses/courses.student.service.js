// Student catalogue (E20), detail (E21), enroll (E22) and my courses (E23).
import { COURSE_STATUS } from '@elearn/shared';
import { pageWindow } from '../../lib/pagination.js';
import { expireOverdue } from '../attempts/attempts.service.js';
import { progressByCourse } from '../dashboard/progress.service.js';
import * as enrollments from '../enrollments/enrollments.service.js';
import { Course } from './course.model.js';
import {
  serializeCourseCard,
  serializeCourseDetail,
  serializeMyCourse,
} from './course.serializer.js';
import { findLiveCourse, notFound } from './courses.service.js';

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
  if (!enrolled) return serializeCourseDetail(course, { enrolled, progress: null });
  await expireOverdue({ studentId });
  const progress = await progressByCourse(studentId, [course]);
  return serializeCourseDetail(course, { enrolled, progress: progress.get(String(course._id)) });
}

export const enroll = async (studentId, courseId) =>
  enrollments.enroll(studentId, await findLiveCourse(courseId));

export async function listMyCourses(studentId, page) {
  await expireOverdue({ studentId });
  const { items, total } = await enrollments.listMyEnrollments(studentId, page);
  const progress = await progressByCourse(
    studentId,
    items.map((row) => row.course),
  );
  return {
    items: items.map((row) =>
      serializeMyCourse(row.course, row.enrolledAt, progress.get(String(row.course._id))),
    ),
    total,
  };
}
