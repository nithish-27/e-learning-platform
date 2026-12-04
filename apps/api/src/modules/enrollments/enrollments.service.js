// Enrollment: enroll (E22), my courses (E23), roster (E12) and counts.
import mongoose from 'mongoose';
import { COURSE_STATUS, ERROR_CODES } from '@elearn/shared';
import { AppError } from '../../lib/AppError.js';
import { pageWindow } from '../../lib/pagination.js';
import { Enrollment } from './enrollment.model.js';

const objectIds = (ids) => ids.map((id) => new mongoose.Types.ObjectId(String(id)));

// { courseId: count } for the given courses, in one aggregation.
export async function countByCourse(courseIds) {
  if (!courseIds.length) return {};
  const rows = await Enrollment.aggregate([
    { $match: { courseId: { $in: objectIds(courseIds) } } },
    { $group: { _id: '$courseId', count: { $sum: 1 } } },
  ]);
  return Object.fromEntries(rows.map(({ _id, count }) => [String(_id), count]));
}

// Set of course ids, among the given ones, the student is enrolled in.
export async function enrolledCourseIds(studentId, courseIds) {
  const rows = await Enrollment.find({
    studentId,
    courseId: mongoose.trusted({ $in: objectIds(courseIds) }),
  })
    .select('courseId')
    .lean();
  return new Set(rows.map((row) => String(row.courseId)));
}

export const isEnrolled = async (studentId, courseId) =>
  Boolean(await Enrollment.exists({ studentId, courseId }));

export async function enroll(studentId, course) {
  if (course.status !== COURSE_STATUS.ENABLED) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, 'We could not find that item.');
  }
  try {
    const enrollment = await Enrollment.create({ studentId, courseId: course._id });
    return { courseId: String(enrollment.courseId), enrolledAt: enrollment.enrolledAt };
  } catch (error) {
    if (error.code !== 11000) throw error;
    throw new AppError(
      409,
      ERROR_CODES.ALREADY_ENROLLED,
      'You are already enrolled in this course.',
    );
  }
}

// Enrollments in non-deleted courses, newest first, with the course joined.
export async function listMyEnrollments(studentId, page) {
  const { skip, limit } = pageWindow(page);
  const [result] = await Enrollment.aggregate([
    { $match: { studentId: new mongoose.Types.ObjectId(String(studentId)) } },
    { $lookup: { from: 'courses', localField: 'courseId', foreignField: '_id', as: 'course' } },
    { $unwind: '$course' },
    { $match: { 'course.deletedAt': null } },
    { $sort: { enrolledAt: -1, _id: -1 } },
    {
      $facet: {
        items: [{ $skip: skip }, { $limit: limit }],
        total: [{ $count: 'count' }],
      },
    },
  ]);
  return { items: result.items, total: result.total[0]?.count ?? 0 };
}

export async function listRoster(courseId, page) {
  const { skip, limit } = pageWindow(page);
  const [rows, total] = await Promise.all([
    Enrollment.find({ courseId })
      .sort({ enrolledAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate('studentId', 'name email')
      .lean(),
    Enrollment.countDocuments({ courseId }),
  ]);
  return {
    items: rows.map((row) => ({
      studentId: String(row.studentId._id),
      name: row.studentId.name,
      email: row.studentId.email,
      enrolledAt: row.enrolledAt,
    })),
    total,
  };
}
