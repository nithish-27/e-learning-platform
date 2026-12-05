// Server errors that belong to no single field.
import { Alert } from './ui/feedback.jsx';

export function FormErrorBanner({ message, tone = 'error', children }) {
  if (!message) return null;
  return (
    <Alert tone={tone} role="alert">
      {message} {children}
    </Alert>
  );
}
