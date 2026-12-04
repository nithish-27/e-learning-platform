// Student views. Objects are built field by field: before an attempt is finished
// nothing here may carry isCorrect.
import { ATTEMPT_STATUS } from '@elearn/shared';
import { percentOf } from './scoring.js';

export const serializeTestSummary = (test, course, attempt) => ({
  id: String(test._id),
  title: test.title,
  courseId: String(test.courseId),
  courseTitle: course?.title ?? null,
  durationMinutes: test.durationMinutes,
  questionCount: test.questionCount ?? test.questions.length,
  myStatus: attempt?.status ?? 'not_started',
  attemptId: attempt ? String(attempt._id) : null,
  deadlineAt: attempt?.deadlineAt ?? null,
});

export const serializeActiveAttempt = (attempt, test, now) => ({
  attemptId: String(attempt._id),
  testId: String(test._id),
  title: test.title,
  startedAt: attempt.startedAt,
  deadlineAt: attempt.deadlineAt,
  serverTime: now,
  questions: test.questions.map((question) => ({
    id: String(question._id),
    text: question.text,
    options: question.options.map((option) => ({ id: String(option._id), text: option.text })),
  })),
});

const finishedAt = (attempt) => attempt.submittedAt ?? attempt.deadlineAt;

export const serializeAttemptRow = (attempt, test, course) => ({
  attemptId: String(attempt._id),
  testTitle: test?.title ?? null,
  courseTitle: course?.title ?? null,
  status: attempt.status,
  score: attempt.score,
  totalQuestions: attempt.totalQuestions,
  percent: percentOf(attempt.score, attempt.totalQuestions),
  finishedAt: finishedAt(attempt),
});

// The review with correct answers exists only once the attempt is finished.
export function serializeResult(attempt, test, course) {
  if (attempt.status === ATTEMPT_STATUS.IN_PROGRESS) {
    return {
      attemptId: String(attempt._id),
      testId: String(attempt.testId),
      status: attempt.status,
      deadlineAt: attempt.deadlineAt,
    };
  }
  const selected = new Map(attempt.answers.map((a) => [String(a.questionId), String(a.optionId)]));
  const { attemptId, ...row } = serializeAttemptRow(attempt, test, course);
  return {
    attemptId,
    testId: String(attempt.testId),
    ...row,
    questions: test.questions.map((question) => ({
      id: String(question._id),
      text: question.text,
      selectedOptionId: selected.get(String(question._id)) ?? null,
      options: question.options.map((option) => ({
        id: String(option._id),
        text: option.text,
        isCorrect: option.isCorrect,
      })),
    })),
  };
}
