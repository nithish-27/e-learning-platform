// SCR-S05.
import { Button } from '../../../../components/ui/Button.jsx';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { FilterableTable } from '../../../../components/FilterableTable.jsx';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { StatusBadge } from '../../../../components/StatusBadge.jsx';
import { SummaryPanel } from '../../../../components/Summary.jsx';
import { useAllRows } from '../../../../hooks/useAllRows.js';
import { usePageParam } from '../../../../hooks/usePageParam.js';
import { keys } from '../../../../lib/queryKeys.js';
import * as api from '../api.js';
import { openStartDialog } from '../components/StartDialog.js';
import { useStartAttempt } from '../useStartAttempt.js';

const SEGMENTS = [
  ['not_started', 'Not started', 'neutral'],
  ['in_progress', 'In progress', 'primary'],
  ['submitted', 'Submitted', 'success'],
  ['expired', 'Expired', 'error'],
];

function Overview() {
  const rows = useAllRows(keys.myTests, api.listMyTests);
  if (!rows) return null;
  return (
    <SummaryPanel
      title="tests in your courses"
      segments={SEGMENTS.map(([status, label, tone]) => ({
        label,
        tone,
        value: rows.filter((t) => t.myStatus === status).length,
      }))}
    />
  );
}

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
  const allRows = useAllRows(keys.myTests, api.listMyTests);

  const action = (test) => {
    if (test.myStatus === 'submitted' || test.myStatus === 'expired') {
      return (
        <Button
          size="sm"
          variant="view"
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
        size="sm"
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
      <PageHeader title="Tests" description="Each test can be taken once." />
      <StateBoundary
        {...query}
        isEmpty={query.data?.meta.total === 0}
        onRetry={query.refetch}
        emptyMessage="No tests available. Enroll in a course."
        emptyAction={<Button to="/student/courses">Browse courses</Button>}
      >
        <div className="mb-4 empty:hidden">
          <Overview />
        </div>
        <FilterableTable
          allRows={allRows}
          search={{ label: 'Search tests', of: (t) => `${t.title} ${t.courseTitle}` }}
          status={{
            label: 'Filter by status',
            options: SEGMENTS.map(([value, label]) => [value, label]),
            of: (t) => t.myStatus,
          }}
          stack
          title="All tests"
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
