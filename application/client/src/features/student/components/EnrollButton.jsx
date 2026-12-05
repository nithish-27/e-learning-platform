// IX-06.
import { Button } from '../../../components/ui/Button.jsx';
import { ERROR_CODES } from '@elearn/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notifyError, notifySuccess } from '../../../lib/errors.js';
import { invalidate } from '../../../lib/queryKeys.js';
import * as api from '../api.js';

export function EnrollButton({ courseId }) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => api.enroll(courseId),
    onSuccess: () => {
      notifySuccess('Enrolled. Your tests are under Tests.');
      return invalidate(queryClient, 'enrollment');
    },
    onError: (error) => {
      if (error.code === ERROR_CODES.NOT_FOUND) {
        notifyError('This course is no longer available.');
      } else notifyError(error);
      // Already enrolled or gone: show the current state.
      if (error.status === 404 || error.status === 409)
        return invalidate(queryClient, 'enrollment');
      return undefined;
    },
  });
  return (
    <Button onClick={() => mutation.mutate()} loading={mutation.isPending}>
      Enroll
    </Button>
  );
}
