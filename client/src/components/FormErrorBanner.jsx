// Server errors that belong to no single field.
import { Alert } from '@mantine/core';

export function FormErrorBanner({ message, color = 'red', children }) {
  if (!message) return null;
  return (
    <Alert color={color} role="alert">
      {message} {children}
    </Alert>
  );
}
