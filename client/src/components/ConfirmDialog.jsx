// Every confirmation: states the consequence and focuses Cancel first.
import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';

export const confirmDialog = ({
  title,
  message,
  confirmLabel,
  danger = false,
  onConfirm,
  ...rest
}) =>
  modals.openConfirmModal({
    title,
    children: <Text size="sm">{message}</Text>,
    labels: { confirm: confirmLabel, cancel: 'Cancel' },
    cancelProps: { 'data-autofocus': true },
    confirmProps: danger ? { color: 'red' } : undefined,
    onConfirm,
    ...rest,
  });
