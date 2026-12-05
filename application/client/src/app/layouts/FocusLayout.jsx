// No navigation: used by the timed attempt screen.
import { Container } from '@mantine/core';
import { Outlet } from 'react-router';

export function FocusLayout() {
  return (
    <Container component="main" size="md" py="md">
      <Outlet />
    </Container>
  );
}
