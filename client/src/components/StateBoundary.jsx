// One implementation of the loading, error, not-found, empty and success states.
import { Alert, Anchor, Button, Skeleton, Stack, Text, Title } from '@mantine/core';
import { Link, Navigate } from 'react-router';
import { errorMessage } from '../lib/errors.js';

export function StateBoundary({
  isPending,
  isError,
  error,
  isEmpty,
  onRetry,
  emptyMessage = 'Nothing here yet.',
  emptyAction,
  children,
}) {
  if (isPending) {
    return (
      <Stack role="status" aria-label="Loading">
        <Skeleton height={28} width="40%" />
        <Skeleton height={80} />
        <Skeleton height={80} />
      </Stack>
    );
  }
  if (isError) {
    if (error?.status === 403) return <Navigate to="/403" replace />;
    if (error?.status === 404) {
      return (
        <Stack align="flex-start">
          <Title order={2} size="h3">
            We could not find that page.
          </Title>
          <Anchor component={Link} to="/">
            Go to home
          </Anchor>
        </Stack>
      );
    }
    return (
      <Alert color="red" title="Could not load this page">
        <Text size="sm" mb="sm">
          {errorMessage(error)}
        </Text>
        <Button variant="light" color="red" onClick={() => onRetry()}>
          Retry
        </Button>
      </Alert>
    );
  }
  if (isEmpty) {
    return (
      <Stack align="center" py="xl">
        <Text c="dimmed" ta="center">
          {emptyMessage}
        </Text>
        {emptyAction}
      </Stack>
    );
  }
  return children;
}
