// Start or resume (IX-07, IX-08). The response carries the questions, so it is handed to the
// attempt page instead of being fetched again.
import { ERROR_CODES } from '@elearn/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notifyError } from '../../../lib/errors.js';
import { invalidate, keys } from '../../../lib/queryKeys.js';
import * as api from './api.js';

const MESSAGES = {
  [ERROR_CODES.NOT_ENROLLED]: 'You must enroll in this course first.',
  [ERROR_CODES.NOT_FOUND]: 'This test is not available.',
  [ERROR_CODES.ATTEMPT_ALREADY_COMPLETED]: 'You have already completed this test.',
};

export function useStartAttempt({ onStarted }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (testId) => {
      const { data } = await api.startAttempt(testId);
      // Server time offset, so a wrong device clock does not matter (E-01).
      return { ...data, offset: Date.parse(data.serverTime) - Date.now() };
    },
    onSuccess: (attempt) => {
      // Cache first: the attempt page reads it when it opens.
      queryClient.setQueryData(keys.activeAttempt(attempt.testId), attempt);
      onStarted(attempt);
      return invalidate(queryClient, 'attemptStart');
    },
    onError: (error) => {
      notifyError(MESSAGES[error.code] ?? error);
      // Show the current state, such as the result link after a 409.
      return invalidate(queryClient, 'attemptStart');
    },
  });
}
