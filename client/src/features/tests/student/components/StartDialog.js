// Rules shown before the timer starts.
import { confirmDialog } from '../../../../components/ConfirmDialog.jsx';
import { plural } from '../../../../lib/format.js';

export const openStartDialog = (test, onConfirm) =>
  confirmDialog({
    title: `Start "${test.title}"?`,
    message: `You have ${plural(test.durationMinutes, 'minute')}. You can take this test once. The timer keeps running if you leave, and reloading the page clears your selected answers.`,
    confirmLabel: 'Start test',
    onConfirm,
  });
