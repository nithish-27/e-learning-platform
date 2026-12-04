// "x of y tests" with a bar. progress: { completed, total, percent }
import { Progress, Stack, Text } from '@mantine/core';

export function ProgressBar({ progress, label = 'Progress' }) {
  if (!progress?.total) {
    return (
      <Text size="sm" c="dimmed">
        No tests yet
      </Text>
    );
  }
  const summary = `${progress.completed} of ${progress.total} tests`;
  return (
    <Stack gap={4}>
      <Progress value={progress.percent} aria-label={`${label}: ${summary}`} />
      <Text size="sm" c="dimmed">
        {summary}
      </Text>
    </Stack>
  );
}
