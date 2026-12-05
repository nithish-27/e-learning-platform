// SCR-S07. Correct answers arrive only for finished attempts.
import { Alert, Button, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { Link, Navigate, useParams } from 'react-router';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { QuestionCard } from '../../../../components/QuestionCard.jsx';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { StatusBadge } from '../../../../components/StatusBadge.jsx';
import { formatDateTime, formatPercent } from '../../../../lib/format.js';
import { keys } from '../../../../lib/queryKeys.js';
import * as api from '../api.js';

export function Component() {
  const { attemptId } = useParams();
  const query = useQuery({
    queryKey: keys.attempt(attemptId),
    queryFn: ({ signal }) => api.getResult(attemptId, signal),
  });
  const result = query.data?.data;

  // Still running: no review, go to the attempt screen (E-11).
  if (result?.status === 'in_progress') {
    return <Navigate to={`/student/tests/${result.testId}/attempt`} replace />;
  }

  return (
    <StateBoundary {...query} onRetry={query.refetch}>
      {result && (
        <Stack maw={720}>
          <PageHeader title={result.testTitle} />
          {result.status === 'expired' && (
            <Alert color="yellow">Time expired before the answers were submitted. Score 0.</Alert>
          )}
          <Paper withBorder p="lg">
            <Group justify="space-between" align="flex-start">
              <div>
                <Title order={2} fz={40} lh={1.1}>
                  {result.score} / {result.totalQuestions}
                </Title>
                <Text size="xl">{formatPercent(result.score, result.totalQuestions)}</Text>
              </div>
              <StatusBadge status={result.status} />
            </Group>
            <Text size="sm" c="dimmed" mt="sm">
              {result.courseTitle}. Finished {formatDateTime(result.finishedAt)}.
            </Text>
          </Paper>
          {result.questions.map((question, index) => (
            <QuestionCard key={question.id} mode="review" number={index + 1} question={question} />
          ))}
          <Group>
            <Button component={Link} to="/student/tests">
              Back to tests
            </Button>
            <Button variant="default" component={Link} to="/student/history">
              History
            </Button>
          </Group>
        </Stack>
      )}
    </StateBoundary>
  );
}
