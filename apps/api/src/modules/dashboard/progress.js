// Course progress (A3, STU-005): finished tests over the tests that count.
// A test counts while a student could take it, or once the student has attempted it.
import { ATTEMPT_STATUS, TEST_STATUS } from '@elearn/shared';

const takeable = (test, courseEnabled) =>
  courseEnabled && test.status === TEST_STATUS.ACTIVE && !test.deletedAt;

// tests: the course's tests; statusByTest: Map of testId string to the student's attempt status.
export function computeProgress(tests, statusByTest, courseEnabled) {
  let completed = 0;
  let total = 0;
  for (const test of tests) {
    const status = statusByTest.get(String(test._id));
    if (!status && !takeable(test, courseEnabled)) continue;
    total += 1;
    if (status && status !== ATTEMPT_STATUS.IN_PROGRESS) completed += 1;
  }
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : null };
}
