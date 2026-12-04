// SCR-A05 roster: name, email, date.
import { Stack, Title } from '@mantine/core';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { DataTable } from '../../../components/DataTable.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { usePageParam } from '../../../hooks/usePageParam.js';
import { formatDate } from '../../../lib/format.js';
import { keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';

export function EnrolledStudentsTable({ courseId }) {
  const [page, setPage] = usePageParam();
  const query = useQuery({
    queryKey: keys.adminStudents(courseId, { page }),
    queryFn: ({ signal }) => api.listStudents(courseId, { page }, signal),
    placeholderData: keepPreviousData,
  });
  const total = query.data?.meta.total;

  return (
    <Stack>
      <Title order={2} size="h3">
        Enrolled students{total === undefined ? '' : ` (${total})`}
      </Title>
      <StateBoundary
        {...query}
        isEmpty={total === 0}
        onRetry={query.refetch}
        emptyMessage="No students enrolled."
      >
        <DataTable
          label="Enrolled students"
          rowKey="studentId"
          rows={query.data?.data ?? []}
          meta={query.data?.meta}
          onPageChange={setPage}
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'email', label: 'Email' },
            { key: 'enrolledAt', label: 'Enrolled', render: (s) => formatDate(s.enrolledAt) },
          ]}
        />
      </StateBoundary>
    </Stack>
  );
}
