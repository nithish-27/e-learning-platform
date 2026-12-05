// SCR-A06.
import { TEST_STATUS } from '@elearn/shared';
import { Button, Group, NativeSelect, Stack, Text } from '@mantine/core';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { DataTable } from '../../../../components/DataTable.jsx';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { StatusSwitch } from '../../../../components/StatusSwitch.jsx';
import { usePageParam } from '../../../../hooks/usePageParam.js';
import { keys } from '../../../../lib/queryKeys.js';
import * as api from '../api.js';
import { useTestActions } from '../useTestActions.js';

const newTest = (
  <Button component={Link} to="/admin/tests/new">
    New test
  </Button>
);

const clipped = (text, maw) => (
  <Text size="sm" lineClamp={2} title={text} maw={maw}>
    {text}
  </Text>
);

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

  const columns = [
    { key: 'title', label: 'Title', render: (t) => clipped(t.title, 240) },
    {
      key: 'course',
      label: 'Course',
      render: (t) => clipped(t.courseDeleted ? `${t.courseTitle} (deleted)` : t.courseTitle, 200),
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
          {!t.isComplete && (
            <Text size="xs" c="dimmed">
              Add a question to activate.
            </Text>
          )}
        </>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (t) => (
        <Group gap={4} wrap="nowrap">
          <Button size="xs" variant="subtle" component={Link} to={`/admin/tests/${t.id}/edit`}>
            Edit
          </Button>
          <Button size="xs" variant="subtle" component={Link} to={`/admin/tests/${t.id}/questions`}>
            Questions
          </Button>
          <Button
            size="xs"
            variant="subtle"
            color="red"
            loading={actions.deletingId === t.id}
            onClick={() => actions.confirmDelete(t)}
          >
            Delete
          </Button>
        </Group>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Tests">{newTest}</PageHeader>
      <Stack>
        <NativeSelect
          label="Course"
          maw={360}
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
          <DataTable
            label="Tests"
            columns={columns}
            rows={query.data?.data ?? []}
            meta={query.data?.meta}
            onPageChange={setPage}
          />
        </StateBoundary>
      </Stack>
    </>
  );
}
