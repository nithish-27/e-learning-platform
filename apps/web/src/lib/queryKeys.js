// Query keys and what each change makes stale (system-architecture.md section 4).
export const keys = {
  courses: (params) => ['courses', params],
  course: (id) => ['course', id],
  myCourses: (params) => ['myCourses', params],
  studentDashboard: ['dashboard', 'student'],
  myTests: (params) => ['myTests', params],
  testSummary: (id) => ['testSummary', id],
  attempts: (params) => ['attempts', params],
  attempt: (id) => ['attempt', id],
  activeAttempt: (testId) => ['activeAttempt', testId],
  adminCourses: (params) => ['admin', 'courses', params],
  adminCourse: (id) => ['admin', 'course', id],
  adminStudents: (id, params) => ['admin', 'students', id, params],
  adminTests: (params) => ['admin', 'tests', params],
  adminTest: (id) => ['admin', 'test', id],
  adminStats: ['admin', 'stats'],
};

const stale = {
  course: [
    ['admin', 'courses'],
    ['admin', 'course'],
    ['admin', 'tests'],
    ['admin', 'stats'],
    ['courses'],
    ['course'],
  ],
  enrollment: [['courses'], ['course'], ['myCourses'], ['myTests'], ['dashboard']],
  test: [
    ['admin', 'tests'],
    ['admin', 'test'],
    ['admin', 'stats'],
  ],
  attemptStart: [['myTests'], ['testSummary']],
  submit: [
    ['myTests'],
    ['testSummary'],
    ['attempts'],
    ['attempt'],
    ['myCourses'],
    ['course'],
    ['dashboard'],
  ],
};

export const invalidate = (queryClient, change) =>
  Promise.all(stale[change].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
