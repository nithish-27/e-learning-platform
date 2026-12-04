// SCR-G01.
import { Button, Stack } from '@mantine/core';
import { Link } from 'react-router';
import { PageHeader } from '../../components/PageHeader.jsx';

export function ForbiddenPage() {
  return (
    <Stack align="center" ta="center">
      <PageHeader title="You do not have access to this page." />
      <Button component={Link} to="/">
        Go to home
      </Button>
    </Stack>
  );
}
