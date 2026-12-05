// Student dashboard (E24): counts, progress per course and the latest five results.
import { listHistory } from '../attempts/attempts.service.js';
import { listMyCourses } from '../courses/courses.student.service.js';

export async function getStudentDashboard(studentId) {
  // Both reads expire the student's overdue attempts first.
  const [courses, history] = await Promise.all([
    listMyCourses(studentId, { page: 1, pageSize: 100 }),
    listHistory(studentId, { page: 1, pageSize: 5 }),
  ]);
  return {
    enrolledCount: courses.total,
    completedTests: history.total,
    courses: courses.items.map(({ id, title, available, progress }) => ({
      id,
      title,
      available,
      progress,
    })),
    latestResults: history.items,
  };
}
