// Disabled with a loader while its request runs.
import { Button } from './ui/Button.jsx';

export function SubmitButton({ pending, disabled, children, ...props }) {
  return (
    <Button type="submit" loading={pending} disabled={disabled} {...props}>
      {children}
    </Button>
  );
}
