// Admin course management: E06 to E11.
import { ERROR_CODES } from '@elearn/shared';
import { AppError } from '../../lib/AppError.js';
import { pageWindow } from '../../lib/pagination.js';
import { countByCourse } from '../enrollments/enrollments.service.js';
import { Enrollment } from '../enrollments/enrollment.model.js';
import { serializeAdminCourse } from './course.serializer.js';
import { Course } from './course.model.js';
import { removeThumbnail, toWebp, writeThumbnail } from './thumbnail.service.js';

export const notFound = () =>
  new AppError(404, ERROR_CODES.NOT_FOUND, 'We could not find that item.');

const withCount = async (course) =>
  serializeAdminCourse(course, await Enrollment.countDocuments({ courseId: course._id }));

export async function listCourses(page) {
  const filter = { deletedAt: null };
  const { skip, limit } = pageWindow(page);
  const [courses, total] = await Promise.all([
    Course.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Course.countDocuments(filter),
  ]);
  const counts = await countByCourse(courses.map((course) => course._id));
  return {
    items: courses.map((course) => serializeAdminCourse(course, counts[String(course._id)] ?? 0)),
    total,
  };
}

export async function createCourse(input, adminId) {
  const course = await Course.create({ ...input, createdBy: adminId });
  return serializeAdminCourse(course.toObject(), 0);
}

export async function findLiveCourse(id) {
  const course = await Course.findOne({ _id: id, deletedAt: null }).lean();
  if (!course) throw notFound();
  return course;
}

export const getCourse = async (id) => withCount(await findLiveCourse(id));

export async function updateCourse(id, changes) {
  const course = await Course.findOneAndUpdate({ _id: id, deletedAt: null }, changes, {
    returnDocument: 'after',
  }).lean();
  if (!course) throw notFound();
  return withCount(course);
}

export async function deleteCourse(id) {
  const { matchedCount } = await Course.updateOne(
    { _id: id, deletedAt: null },
    { deletedAt: new Date() },
  );
  if (!matchedCount) throw notFound();
}

export async function replaceThumbnail(id, file, { uploadDir, log }) {
  const existing = await findLiveCourse(id);
  const webp = await toWebp(file?.buffer);
  const relative = await writeThumbnail(uploadDir, webp);
  let course;
  try {
    course = await Course.findOneAndUpdate(
      { _id: id, deletedAt: null },
      { thumbnailPath: relative },
      { returnDocument: 'after' },
    ).lean();
  } catch (error) {
    await removeThumbnail(uploadDir, relative, log);
    throw error;
  }
  if (!course) {
    await removeThumbnail(uploadDir, relative, log);
    throw notFound();
  }
  await removeThumbnail(uploadDir, existing.thumbnailPath, log);
  return withCount(course);
}
