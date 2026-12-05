// SCR-G02.
import { Button, Stack } from '@mantine/core';
import { Link } from 'react-router';
import { PageHeader } from '../../components/PageHeader.jsx';

export function NotFoundPage() {
  return (
    <Stack align="center" ta="center">
      <PageHeader title="We could not find that page." />
      <Button component={Link} to="/">
        Go to home
      </Button>
    </Stack>
  );
}
