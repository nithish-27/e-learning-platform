import { Container, Text } from '@mantine/core';
import { Outlet } from 'react-router';

export function PublicLayout() {
  return (
    <Container component="main" size={460} py={{ base: 'xl', sm: 64 }}>
      <Text fw={700} size="xl" ta="center" mb="lg">
        E-Learning
      </Text>
      <Outlet />
    </Container>
  );
}
