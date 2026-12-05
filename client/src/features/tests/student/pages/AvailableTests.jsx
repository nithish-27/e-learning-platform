// SCR-S05.
import { Button, Text } from '@mantine/core';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { DataTable } from '../../../../components/DataTable.jsx';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { StatusBadge } from '../../../../components/StatusBadge.jsx';
import { usePageParam } from '../../../../hooks/usePageParam.js';
import { keys } from '../../../../lib/queryKeys.js';
import * as api from '../api.js';
import { openStartDialog } from '../components/StartDialog.js';
import { useStartAttempt } from '../useStartAttempt.js';

export function Component() {
  const [page, setPage] = usePageParam();
  const navigate = useNavigate();
  const query = useQuery({
    queryKey: keys.myTests({ page }),
    queryFn: ({ signal }) => api.listMyTests({ page }, signal),
    placeholderData: keepPreviousData,
  });
  const start = useStartAttempt({
    onStarted: (attempt) => navigate(`/student/tests/${attempt.testId}/attempt`),
  });
  const starting = (id) => start.isPending && start.variables === id;

  const action = (test) => {
    if (test.myStatus === 'submitted' || test.myStatus === 'expired') {
      return (
        <Button
          size="xs"
          variant="default"
          component={Link}
          to={`/student/results/${test.attemptId}`}
          aria-label={`View result of ${test.title}`}
        >
          View result
        </Button>
      );
    }
    const resume = test.myStatus === 'in_progress';
    return (
      <Button
        size="xs"
        loading={starting(test.id)}
        disabled={start.isPending}
        aria-label={`${resume ? 'Resume' : 'Start'} ${test.title}`}
        onClick={() =>
          resume ? start.mutate(test.id) : openStartDialog(test, () => start.mutate(test.id))
        }
      >
        {resume ? 'Resume' : 'Start'}
      </Button>
    );
  };

  return (
    <>
      <PageHeader title="Tests" />
      <Text c="dimmed" mb="md">
        Each test can be taken once.
      </Text>
      <StateBoundary
        {...query}
        isEmpty={query.data?.meta.total === 0}
        onRetry={query.refetch}
        emptyMessage="No tests available. Enroll in a course."
        emptyAction={
          <Button component={Link} to="/student/courses">
            Browse courses
          </Button>
        }
      >
        <DataTable
          stack
          label="Available tests"
          rows={query.data?.data ?? []}
          meta={query.data?.meta}
          onPageChange={setPage}
          columns={[
            { key: 'title', label: 'Test' },
            { key: 'courseTitle', label: 'Course' },
            { key: 'duration', label: 'Duration', render: (t) => `${t.durationMinutes} min` },
            { key: 'questionCount', label: 'Questions' },
            {
              key: 'myStatus',
              label: 'Status',
              render: (t) => <StatusBadge status={t.myStatus} />,
            },
            { key: 'action', label: 'Action', render: action },
          ]}
        />
      </StateBoundary>
    </>
  );
}
