// Admin views only: these include the correct answers.
export const serializeTestRow = (test, course) => ({
  id: String(test._id),
  courseId: String(test.courseId),
  courseTitle: course?.title ?? null,
  courseStatus: course?.status ?? null,
  courseDeleted: Boolean(course?.deletedAt),
  title: test.title,
  durationMinutes: test.durationMinutes,
  status: test.status,
  hasAttempts: test.hasAttempts,
  questionCount: test.questionCount ?? test.questions.length,
  isComplete: (test.questionCount ?? test.questions.length) > 0,
});

export const serializeAdminTest = (test, course) => ({
  ...serializeTestRow(test, course),
  questions: test.questions.map((question) => ({
    id: String(question._id),
    text: question.text,
    options: question.options.map((option) => ({
      id: String(option._id),
      text: option.text,
      isCorrect: option.isCorrect,
    })),
  })),
});
