// SCR-S08. Newest first, deleted tests and courses included.
import { Button } from '../../../../components/ui/Button.jsx';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FilterableTable } from '../../../../components/FilterableTable.jsx';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { StatCard } from '../../../../components/StatCard.jsx';
import { SummaryPanel } from '../../../../components/Summary.jsx';
import { useAllRows } from '../../../../hooks/useAllRows.js';
import { StatusBadge } from '../../../../components/StatusBadge.jsx';
import { usePageParam } from '../../../../hooks/usePageParam.js';
import { formatDate } from '../../../../lib/format.js';
import { keys } from '../../../../lib/queryKeys.js';
import * as api from '../api.js';

function Overview() {
  const rows = useAllRows(keys.attempts, api.listAttempts);
  if (!rows) return null;
  const submitted = rows.filter((a) => a.status === 'submitted').length;
  const percents = rows.map((a) => (a.totalQuestions ? (a.score / a.totalQuestions) * 100 : 0));
  return (
    <>
      <SummaryPanel
        title="finished attempts"
        segments={[
          { label: 'Submitted', value: submitted, tone: 'success' },
          { label: 'Expired', value: rows.length - submitted, tone: 'error' },
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Average score"
          value={`${Math.round(percents.reduce((n, p) => n + p, 0) / rows.length)}%`}
          caption="Over all attempts"
        />
        <StatCard
          label="Best score"
          value={`${Math.round(Math.max(...percents))}%`}
          caption="Your highest result"
        />
        <StatCard
          label="Full marks"
          value={percents.filter((p) => p === 100).length}
          caption="Attempts at 100%"
        />
      </div>
    </>
  );
}

export function Component() {
  const [page, setPage] = usePageParam();
  const query = useQuery({
    queryKey: keys.attempts({ page }),
    queryFn: ({ signal }) => api.listAttempts({ page }, signal),
    placeholderData: keepPreviousData,
  });
  const allRows = useAllRows(keys.attempts, api.listAttempts);

  return (
    <>
      <PageHeader title="History" description="Every finished attempt, newest first." />
      <StateBoundary
        {...query}
        isEmpty={query.data?.meta.total === 0}
        onRetry={query.refetch}
        emptyMessage="No results yet."
        emptyAction={<Button to="/student/tests">View tests</Button>}
      >
        <div className="mb-4 flex flex-col gap-4 empty:hidden">
          <Overview />
        </div>
        <FilterableTable
          allRows={allRows}
          search={{ label: 'Search attempts', of: (a) => `${a.testTitle} ${a.courseTitle}` }}
          status={{
            label: 'Filter by status',
            options: [
              ['submitted', 'Submitted'],
              ['expired', 'Expired'],
            ],
            of: (a) => a.status,
          }}
          stack
          title="All attempts"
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
                  size="sm"
                  variant="view"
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
