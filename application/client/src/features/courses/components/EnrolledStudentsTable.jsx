// SCR-A05 roster: name, email, date.
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FilterableTable } from '../../../components/FilterableTable.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { useAllRows } from '../../../hooks/useAllRows.js';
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
  const allRows = useAllRows(
    (params) => keys.adminStudents(courseId, params),
    (params, signal) => api.listStudents(courseId, params, signal),
  );

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-bold tracking-tight">
        Enrolled students{total === undefined ? '' : ` (${total})`}
      </h2>
      <StateBoundary
        {...query}
        isEmpty={total === 0}
        onRetry={query.refetch}
        emptyMessage="No students enrolled."
      >
        <FilterableTable
          allRows={allRows}
          search={{ label: 'Search students', of: (s) => `${s.name} ${s.email}` }}
          title="All students"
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
    </section>
  );
}
