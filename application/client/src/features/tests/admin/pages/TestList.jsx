// SCR-A06.
import { Button } from '../../../../components/ui/Button.jsx';
import { Select } from '../../../../components/ui/fields.jsx';
import { IconPlus } from '@tabler/icons-react';
import { TEST_STATUS } from '@elearn/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { FilterableTable } from '../../../../components/FilterableTable.jsx';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { StatCard } from '../../../../components/StatCard.jsx';
import { SummaryPanel } from '../../../../components/Summary.jsx';
import { useAllRows } from '../../../../hooks/useAllRows.js';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { StatusSwitch } from '../../../../components/StatusSwitch.jsx';
import { usePageParam } from '../../../../hooks/usePageParam.js';
import { keys } from '../../../../lib/queryKeys.js';
import * as api from '../api.js';
import { useTestActions } from '../useTestActions.js';

const newTest = (
  <Button to="/admin/tests/new">
    <IconPlus size={18} aria-hidden />
    New test
  </Button>
);

// w-max stops the table squeezing a cell to a few letters; the max-w class still caps it.
const clipped = (text, width) => (
  <span className={`line-clamp-2 w-max [overflow-wrap:anywhere] ${width}`} title={text}>
    {text}
  </span>
);

// Counts every test, whatever the course filter shows.
function Overview() {
  const rows = useAllRows(keys.adminTests, api.listTests);
  if (!rows) return null;
  const active = rows.filter((t) => t.status === TEST_STATUS.ACTIVE).length;
  const empty = rows.filter((t) => !t.isComplete).length;
  const questions = rows.reduce((n, t) => n + t.questionCount, 0);
  const minutes = rows.reduce((n, t) => n + t.durationMinutes, 0);
  return (
    <>
      <SummaryPanel
        title="active and draft tests"
        note="Across all courses. Deleted tests are not counted."
        segments={[
          { label: 'Active', value: active, tone: 'success' },
          { label: 'Inactive', value: rows.length - active - empty, tone: 'slate' },
          { label: 'Needs questions', value: empty, tone: 'neutral' },
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Questions" value={questions} caption="Across all tests" />
        <StatCard
          label="Attempted"
          value={rows.filter((t) => t.hasAttempts).length}
          caption="Tests students have started"
        />
        <StatCard
          label="Average duration"
          value={`${Math.round(minutes / rows.length)} min`}
          caption="Per test"
        />
      </div>
    </>
  );
}

export function Component() {
  const [params, setParams] = useSearchParams();
  const [page, setPage] = usePageParam();
  const courseId = params.get('courseId') ?? '';
  const query = useQuery({
    queryKey: keys.adminTests({ page, courseId }),
    queryFn: ({ signal }) => api.listTests({ page, courseId }, signal),
    placeholderData: keepPreviousData,
  });
  const courses = useQuery({
    queryKey: keys.adminCourses({ pageSize: 100 }),
    queryFn: ({ signal }) => api.listAllCourses(signal),
  });
  const actions = useTestActions();
  const allRows = useAllRows(keys.adminTests, api.listTests);

  const columns = [
    {
      key: 'title',
      label: 'Title',
      render: (t) => clipped(t.title, 'max-w-60 font-semibold'),
    },
    {
      key: 'course',
      label: 'Course',
      render: (t) =>
        clipped(t.courseDeleted ? `${t.courseTitle} (deleted)` : t.courseTitle, 'max-w-48'),
    },
    { key: 'questions', label: 'Questions', render: (t) => t.questionCount || 'No questions' },
    { key: 'duration', label: 'Duration', render: (t) => `${t.durationMinutes} min` },
    {
      key: 'status',
      label: 'Status',
      render: (t) => (
        <>
          <StatusSwitch
            name={t.title}
            checked={t.status === TEST_STATUS.ACTIVE}
            onLabel="Active"
            offLabel="Inactive"
            pending={actions.pendingId === t.id}
            disabled={!t.isComplete}
            onChange={(active) => actions.setStatus(t, active)}
          />
          {!t.isComplete && <p className="text-muted mt-1 text-xs">Add a question to activate.</p>}
        </>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (t) => (
        <div className="flex gap-1">
          <Button size="sm" variant="edit" to={`/admin/tests/${t.id}/edit`}>
            Edit
          </Button>
          <Button size="sm" variant="manage" to={`/admin/tests/${t.id}/questions`}>
            Questions
          </Button>
          <Button
            size="sm"
            variant="danger-soft"
            loading={actions.deletingId === t.id}
            onClick={() => actions.confirmDelete(t)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Tests" description="Build tests, add questions and activate them.">
        {newTest}
      </PageHeader>
      <div className="flex flex-col gap-4">
        <Overview />
        <Select
          label="Course"
          className="max-w-sm"
          value={courseId}
          data={[
            { value: '', label: 'All courses' },
            ...(courses.data?.data ?? []).map((c) => ({ value: c.id, label: c.title })),
          ]}
          // A new filter starts at page 1.
          onChange={(event) => {
            const value = event.currentTarget.value;
            setParams(value ? { courseId: value } : {});
          }}
        />
        <StateBoundary
          {...query}
          isEmpty={query.data?.meta.total === 0}
          onRetry={query.refetch}
          emptyMessage={courseId ? 'No tests for this course.' : 'No tests yet.'}
          emptyAction={newTest}
        >
          <FilterableTable
            allRows={allRows}
            scope={(t) => !courseId || t.courseId === courseId}
            search={{ label: 'Search tests', of: (t) => `${t.title} ${t.courseTitle}` }}
            status={{
              label: 'Filter by status',
              options: [
                [TEST_STATUS.ACTIVE, 'Active'],
                [TEST_STATUS.INACTIVE, 'Inactive'],
                ['empty', 'Needs questions'],
              ],
              of: (t) => (t.isComplete ? t.status : 'empty'),
            }}
            title="All tests"
            label="Tests"
            columns={columns}
            rows={query.data?.data ?? []}
            meta={query.data?.meta}
            onPageChange={setPage}
          />
        </StateBoundary>
      </div>
    </>
  );
}
