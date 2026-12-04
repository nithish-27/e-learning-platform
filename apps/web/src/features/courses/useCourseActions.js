// Status switch and delete, shared by the course list and course detail (IX-20, IX-21).
import { COURSE_STATUS, ERROR_CODES } from '@elearn/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { confirmDialog } from '../../components/ConfirmDialog.jsx';
import { notifyError, notifySuccess } from '../../lib/errors.js';
import { invalidate } from '../../lib/queryKeys.js';
import * as api from './api.js';

export const DISABLE_EFFECT = 'Hidden from catalogue; no new enrollments or test starts.';

export function useCourseActions({ onDeleted } = {}) {
  const queryClient = useQueryClient();

  const status = useMutation({
    mutationFn: ({ id, enabled }) =>
      api.updateCourse(id, { status: enabled ? COURSE_STATUS.ENABLED : COURSE_STATUS.DISABLED }),
    onSuccess: async (_, { enabled }) => {
      notifySuccess(enabled ? 'Course enabled.' : 'Course disabled.');
      await invalidate(queryClient, 'course');
    },
    onError: (error) => {
      notifyError(error);
      if (error.code === ERROR_CODES.NOT_FOUND) invalidate(queryClient, 'course');
    },
  });

  const remove = useMutation({
    mutationFn: ({ id }) => api.deleteCourse(id),
    onSuccess: () => {
      notifySuccess('Course deleted.');
      onDeleted?.();
      invalidate(queryClient, 'course');
    },
    onError: (error) => {
      if (error.code !== ERROR_CODES.NOT_FOUND) return notifyError(error);
      notifyError('This course was already deleted.');
      onDeleted?.();
      return invalidate(queryClient, 'course');
    },
  });

  return {
    pendingId: status.isPending ? status.variables.id : null,
    deletingId: remove.isPending ? remove.variables.id : null,
    setStatus: (course, enabled) => {
      const change = () => status.mutate({ id: course.id, enabled });
      if (enabled) return change();
      return confirmDialog({
        title: `Disable "${course.title}"?`,
        message: DISABLE_EFFECT,
        confirmLabel: 'Disable course',
        onConfirm: change,
      });
    },
    confirmDelete: (course) =>
      confirmDialog({
        title: `Delete "${course.title}"?`,
        message:
          'The course leaves every list and its tests can no longer be started. Running attempts can finish and past results stay.',
        confirmLabel: 'Delete course',
        danger: true,
        onConfirm: () => remove.mutate({ id: course.id }),
      }),
  };
}
