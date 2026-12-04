// SCR-A02.
import { COURSE_STATUS } from '@elearn/shared';
import { Anchor, Button, Group } from '@mantine/core';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { CourseThumbnail } from '../../../components/CourseThumbnail.jsx';
import { DataTable } from '../../../components/DataTable.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { StatusSwitch } from '../../../components/StatusSwitch.jsx';
import { usePageParam } from '../../../hooks/usePageParam.js';
import { keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';
import { useCourseActions } from '../useCourseActions.js';

const newCourse = (
  <Button component={Link} to="/admin/courses/new">
    New course
  </Button>
);

export function Component() {
  const [page, setPage] = usePageParam();
  const query = useQuery({
    queryKey: keys.adminCourses({ page }),
    queryFn: ({ signal }) => api.listCourses({ page }, signal),
    placeholderData: keepPreviousData,
  });
  const actions = useCourseActions();

  const columns = [
    {
      key: 'image',
      label: 'Image',
      render: (c) => <CourseThumbnail src={c.thumbnailUrl} title={c.title} w={72} radius="sm" />,
    },
    {
      key: 'title',
      label: 'Title',
      render: (c) => (
        <Anchor
          component={Link}
          to={`/admin/courses/${c.id}`}
          size="sm"
          lineClamp={2}
          title={c.title}
          maw={320}
          style={{ overflowWrap: 'anywhere' }}
        >
          {c.title}
        </Anchor>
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
        <Group gap="xs" wrap="nowrap">
          <Button size="xs" variant="subtle" component={Link} to={`/admin/courses/${c.id}`}>
            View
          </Button>
          <Button size="xs" variant="subtle" component={Link} to={`/admin/courses/${c.id}/edit`}>
            Edit
          </Button>
          <Button
            size="xs"
            variant="subtle"
            color="red"
            loading={actions.deletingId === c.id}
            onClick={() => actions.confirmDelete(c)}
          >
            Delete
          </Button>
        </Group>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Courses">{newCourse}</PageHeader>
      <StateBoundary
        {...query}
        isEmpty={query.data?.meta.total === 0}
        onRetry={query.refetch}
        emptyMessage="No courses yet."
        emptyAction={newCourse}
      >
        <DataTable
          label="Courses"
          columns={columns}
          rows={query.data?.data ?? []}
          meta={query.data?.meta}
          onPageChange={setPage}
        />
      </StateBoundary>
    </>
  );
}
