// SCR-S08. Newest first, deleted tests and courses included.
import { Button } from '@mantine/core';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { DataTable } from '../../../../components/DataTable.jsx';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { StatusBadge } from '../../../../components/StatusBadge.jsx';
import { usePageParam } from '../../../../hooks/usePageParam.js';
import { formatDate } from '../../../../lib/format.js';
import { keys } from '../../../../lib/queryKeys.js';
import * as api from '../api.js';

export function Component() {
  const [page, setPage] = usePageParam();
  const query = useQuery({
    queryKey: keys.attempts({ page }),
    queryFn: ({ signal }) => api.listAttempts({ page }, signal),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader title="History" />
      <StateBoundary
        {...query}
        isEmpty={query.data?.meta.total === 0}
        onRetry={query.refetch}
        emptyMessage="No results yet."
        emptyAction={
          <Button component={Link} to="/student/tests">
            View tests
          </Button>
        }
      >
        <DataTable
          stack
          label="Test history"
          rowKey="attemptId"
          rows={query.data?.data ?? []}
          meta={query.data?.meta}
          onPageChange={setPage}
          columns={[
            { key: 'testTitle', label: 'Test' },
            { key: 'courseTitle', label: 'Course' },
            { key: 'finishedAt', label: 'Date', render: (a) => formatDate(a.finishedAt) },
            { key: 'score', label: 'Score', render: (a) => `${a.score} / ${a.totalQuestions}` },
            { key: 'status', label: 'Status', render: (a) => <StatusBadge status={a.status} /> },
            {
              key: 'view',
              label: 'Action',
              render: (a) => (
                <Button
                  size="xs"
                  variant="default"
                  component={Link}
                  to={`/student/results/${a.attemptId}`}
                  aria-label={`View result of ${a.testTitle}`}
                >
                  View
                </Button>
              ),
            },
          ]}
        />
      </StateBoundary>
    </>
  );
}
