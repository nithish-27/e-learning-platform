// Disabled with a loader while its request runs.
import { Button } from '@mantine/core';

export function SubmitButton({ pending, disabled, children, ...props }) {
  return (
    <Button type="submit" loading={pending} disabled={pending || disabled} {...props}>
      {children}
    </Button>
  );
}
