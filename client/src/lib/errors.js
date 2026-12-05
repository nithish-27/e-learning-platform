// How API and network errors reach the user.
import { notifications } from '@mantine/notifications';

export const errorMessage = (error) => {
  if (!error?.status) return 'Could not reach the server. Check your connection and try again.';
  if (error.status >= 500) return 'Something went wrong. Try again.';
  return error.message;
};

export const notifySuccess = (message) => notifications.show({ color: 'teal', message });
export const notifyWarning = (message) =>
  notifications.show({ color: 'yellow', message, autoClose: 8000 });
export const notifyError = (error) =>
  notifications.show({
    color: 'red',
    title: 'That did not work',
    message: typeof error === 'string' ? error : errorMessage(error),
  });

// Field errors go under their fields; returns the text for the form banner.
export function applyFormError(form, error) {
  if (!error.details?.length) return errorMessage(error);
  for (const { path, message } of error.details) form.setFieldError(path, message);
  return error.message;
}

// Turns a Zod result into the { 'a.0.b': message } shape @mantine/form expects.
export function fieldErrors(schema, values) {
  const result = schema.safeParse(values);
  if (result.success) return {};
  const errors = {};
  for (const { path, message } of result.error.issues) errors[path.join('.')] ??= message;
  return errors;
}

export const focusFirstError = () =>
  requestAnimationFrame(() =>
    document.querySelector('[aria-invalid="true"], [data-invalid="true"]')?.focus(),
  );
