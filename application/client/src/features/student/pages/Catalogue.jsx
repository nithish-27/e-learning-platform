// SCR-S02.
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Pager } from '../../../components/DataTable.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { SummaryPanel } from '../../../components/Summary.jsx';
import { useAllRows } from '../../../hooks/useAllRows.js';
import { usePageParam } from '../../../hooks/usePageParam.js';
import { keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';
import { CourseCard } from '../components/CourseCard.jsx';

function Overview() {
  const rows = useAllRows(keys.courses, api.listCatalogue);
  if (!rows) return null;
  const enrolled = rows.filter((c) => c.enrolled).length;
  return (
    <SummaryPanel
      title="courses available"
      segments={[
        { label: 'Enrolled', value: enrolled, tone: 'success' },
        { label: 'Not enrolled', value: rows.length - enrolled, tone: 'neutral' },
      ]}
    />
  );
}

export function Component() {
  const [page, setPage] = usePageParam();
  const query = useQuery({
    queryKey: keys.courses({ page }),
    queryFn: ({ signal }) => api.listCatalogue({ page }, signal),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader title="Courses" description="Choose a course and enroll to take its tests." />
      <StateBoundary
        {...query}
        isEmpty={query.data?.meta.total === 0}
        onRetry={query.refetch}
        emptyMessage="No courses available."
      >
        <div className="flex flex-col gap-4">
          <Overview />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {query.data?.data.map((course, i) => (
              <CourseCard
                key={course.id}
                order={i}
                course={course}
                badge={course.enrolled ? 'enrolled' : null}
              />
            ))}
          </div>
          <Pager meta={query.data?.meta} onPageChange={setPage} />
        </div>
      </StateBoundary>
    </>
  );
}
