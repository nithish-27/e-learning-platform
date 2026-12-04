import { Alert, Button, Container, Text } from '@mantine/core';

export function RouteErrorBoundary() {
  return (
    <Container py="xl">
      <Alert color="red" title="Something went wrong">
        <Text size="sm" mb="sm">
          Reload the page to try again.
        </Text>
        <Button variant="light" color="red" onClick={() => window.location.reload()}>
          Reload
        </Button>
      </Alert>
    </Container>
  );
}
