export const thumbnailUrl = (course) =>
  course.thumbnailPath ? `/uploads/${course.thumbnailPath}` : null;

export const serializeAdminCourse = (course, enrolledCount) => ({
  id: String(course._id),
  title: course.title,
  description: course.description,
  status: course.status,
  thumbnailUrl: thumbnailUrl(course),
  enrolledCount,
  createdAt: course.createdAt,
  updatedAt: course.updatedAt,
});

export const serializeCourseCard = (course, enrolled) => ({
  id: String(course._id),
  title: course.title,
  description: course.description,
  thumbnailUrl: thumbnailUrl(course),
  enrolled,
});

export const serializeCourseDetail = (course, { enrolled, progress }) => ({
  id: String(course._id),
  title: course.title,
  description: course.description,
  thumbnailUrl: thumbnailUrl(course),
  available: course.status === 'enabled',
  enrolled,
  progress,
});

export const serializeMyCourse = (course, enrolledAt, progress) => ({
  id: String(course._id),
  title: course.title,
  thumbnailUrl: thumbnailUrl(course),
  available: course.status === 'enabled',
  enrolledAt,
  progress,
});
