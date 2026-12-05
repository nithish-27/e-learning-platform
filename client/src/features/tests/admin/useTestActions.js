// Activate, deactivate and delete, shared by the list, edit page and builder (IX-30, IX-31).
import { ERROR_CODES, TEST_STATUS } from '@elearn/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { confirmDialog } from '../../../components/ConfirmDialog.jsx';
import { notifyError, notifySuccess, notifyWarning } from '../../../lib/errors.js';
import { invalidate } from '../../../lib/queryKeys.js';
import * as api from './api.js';

export function useTestActions({ onDeleted } = {}) {
  const queryClient = useQueryClient();
  const refresh = () => invalidate(queryClient, 'test');

  const status = useMutation({
    mutationFn: ({ id, active }) =>
      api.updateTest(id, { status: active ? TEST_STATUS.ACTIVE : TEST_STATUS.INACTIVE }),
    onSuccess: ({ data }) => {
      const active = data.status === TEST_STATUS.ACTIVE;
      if (active && data.courseStatus !== 'enabled') {
        notifyWarning('Active, but hidden until the course is enabled.');
      } else notifySuccess(active ? 'Test activated.' : 'Test deactivated.');
      return refresh();
    },
    onError: (error) => {
      notifyError(error);
      return refresh();
    },
  });

  const remove = useMutation({
    mutationFn: ({ id }) => api.deleteTest(id),
    onSuccess: () => {
      notifySuccess('Test deleted.');
      onDeleted?.();
      refresh();
    },
    onError: (error) => {
      if (error.code !== ERROR_CODES.NOT_FOUND) return notifyError(error);
      notifyError('This test was already deleted.');
      onDeleted?.();
      return refresh();
    },
  });

  return {
    pendingId: status.isPending ? status.variables.id : null,
    deletingId: remove.isPending ? remove.variables.id : null,
    setStatus: (test, active) => {
      const change = () => status.mutate({ id: test.id, active });
      if (active) return change();
      return confirmDialog({
        title: `Deactivate "${test.title}"?`,
        message: 'Students cannot start it; running attempts can finish.',
        confirmLabel: 'Deactivate test',
        onConfirm: change,
      });
    },
    confirmDelete: (test) =>
      confirmDialog({
        title: `Delete "${test.title}"?`,
        message: 'Students cannot start it. Running attempts can finish and results stay.',
        confirmLabel: 'Delete test',
        danger: true,
        onConfirm: () => remove.mutate({ id: test.id }),
      }),
  };
}
