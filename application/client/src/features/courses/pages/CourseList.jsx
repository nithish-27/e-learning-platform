// SCR-A02.
import { Button } from '../../../components/ui/Button.jsx';
import { IconPlus } from '@tabler/icons-react';
import { COURSE_STATUS } from '@elearn/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { CourseThumbnail } from '../../../components/CourseThumbnail.jsx';
import { FilterableTable } from '../../../components/FilterableTable.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { StatCard } from '../../../components/StatCard.jsx';
import { SummaryPanel } from '../../../components/Summary.jsx';
import { useAllRows } from '../../../hooks/useAllRows.js';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { StatusSwitch } from '../../../components/StatusSwitch.jsx';
import { usePageParam } from '../../../hooks/usePageParam.js';
import { keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';
import { useCourseActions } from '../useCourseActions.js';

const newCourse = (
  <Button to="/admin/courses/new">
    <IconPlus size={18} aria-hidden />
    New course
  </Button>
);

function Overview() {
  const rows = useAllRows(keys.adminCourses, api.listCourses);
  if (!rows) return null;
  const enabled = rows.filter((c) => c.status === COURSE_STATUS.ENABLED).length;
  const withStudents = rows.filter((c) => c.enrolledCount > 0).length;
  return (
    <>
      <SummaryPanel
        title="active courses"
        note="Enabled and disabled. Deleted courses are not counted."
        segments={[
          { label: 'Enabled', value: enabled, tone: 'success' },
          { label: 'Disabled', value: rows.length - enabled, tone: 'neutral' },
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Enrollments"
          value={rows.reduce((n, c) => n + c.enrolledCount, 0)}
          caption="Across all courses"
        />
        <StatCard label="With students" value={withStudents} caption="At least one enrolled" />
        <StatCard
          label="Without students"
          value={rows.length - withStudents}
          caption="Nobody enrolled yet"
          tone={rows.length > withStudents ? 'warning' : 'success'}
        />
      </div>
    </>
  );
}

export function Component() {
  const [page, setPage] = usePageParam();
  const query = useQuery({
    queryKey: keys.adminCourses({ page }),
    queryFn: ({ signal }) => api.listCourses({ page }, signal),
    placeholderData: keepPreviousData,
  });
  const actions = useCourseActions();
  const allRows = useAllRows(keys.adminCourses, api.listCourses);

  const columns = [
    {
      key: 'image',
      label: 'Image',
      render: (c) => (
        <CourseThumbnail
          src={c.thumbnailUrl}
          title={c.title}
          className="rounded-field w-[4.5rem]"
        />
      ),
    },
    {
      key: 'title',
      label: 'Title',
      render: (c) => (
        <Link
          to={`/admin/courses/${c.id}`}
          title={c.title}
          className="hover:text-primary line-clamp-2 w-max max-w-xs font-semibold [overflow-wrap:anywhere]"
        >
          {c.title}
        </Link>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (c) => (
        <StatusSwitch
          name={c.title}
          checked={c.status === COURSE_STATUS.ENABLED}
          onLabel="Enabled"
          offLabel="Disabled"
          pending={actions.pendingId === c.id}
          onChange={(enabled) => actions.setStatus(c, enabled)}
        />
      ),
    },
    { key: 'enrolledCount', label: 'Enrolled' },
    {
      key: 'actions',
      label: 'Actions',
      render: (c) => (
        <div className="flex gap-1">
          <Button size="sm" variant="view" to={`/admin/courses/${c.id}`}>
            View
          </Button>
          <Button size="sm" variant="edit" to={`/admin/courses/${c.id}/edit`}>
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger-soft"
            loading={actions.deletingId === c.id}
            onClick={() => actions.confirmDelete(c)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Courses" description="Create, publish and follow enrollment.">
        {newCourse}
      </PageHeader>
      <StateBoundary
        {...query}
        isEmpty={query.data?.meta.total === 0}
        onRetry={query.refetch}
        emptyMessage="No courses yet."
        emptyAction={newCourse}
      >
        <div className="flex flex-col gap-4">
          <Overview />
          <FilterableTable
            allRows={allRows}
            search={{ label: 'Search courses', of: (c) => c.title }}
            status={{
              label: 'Filter by status',
              options: [
                [COURSE_STATUS.ENABLED, 'Enabled'],
                [COURSE_STATUS.DISABLED, 'Disabled'],
              ],
              of: (c) => c.status,
            }}
            title="All courses"
            label="Courses"
            columns={columns}
            rows={query.data?.data ?? []}
            meta={query.data?.meta}
            onPageChange={setPage}
          />
        </div>
      </StateBoundary>
    </>
  );
}
