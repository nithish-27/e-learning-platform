// SCR-S04.
import { Button } from '../../../components/ui/Button.jsx';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Pager } from '../../../components/DataTable.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { ProgressBar } from '../../../components/ProgressBar.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { SummaryPanel } from '../../../components/Summary.jsx';
import { useAllRows } from '../../../hooks/useAllRows.js';
import { progressSegments } from '../progressSegments.js';
import { usePageParam } from '../../../hooks/usePageParam.js';
import { keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';
import { CourseCard } from '../components/CourseCard.jsx';

function Overview() {
  const rows = useAllRows(keys.myCourses, api.listMyCourses);
  if (!rows) return null;
  return <SummaryPanel title="enrolled courses" segments={progressSegments(rows)} />;
}

export function Component() {
  const [page, setPage] = usePageParam();
  const query = useQuery({
    queryKey: keys.myCourses({ page }),
    queryFn: ({ signal }) => api.listMyCourses({ page }, signal),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader title="My courses" description="Your enrollments and how far you are in each." />
      <StateBoundary
        {...query}
        isEmpty={query.data?.meta.total === 0}
        onRetry={query.refetch}
        emptyMessage="Not enrolled yet."
        emptyAction={<Button to="/student/courses">Browse courses</Button>}
      >
        <div className="flex flex-col gap-4">
          <Overview />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {query.data?.data.map((course, i) => (
              <CourseCard
                key={course.id}
                order={i}
                course={course}
                badge={course.available ? null : 'unavailable'}
              >
                <ProgressBar progress={course.progress} label={course.title} />
              </CourseCard>
            ))}
          </div>
          <Pager meta={query.data?.meta} onPageChange={setPage} />
        </div>
      </StateBoundary>
    </>
  );
}
