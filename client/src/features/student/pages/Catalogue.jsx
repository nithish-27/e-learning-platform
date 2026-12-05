// SCR-S02.
import { SimpleGrid, Stack } from '@mantine/core';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Pager } from '../../../components/DataTable.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { usePageParam } from '../../../hooks/usePageParam.js';
import { keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';
import { CourseCard } from '../components/CourseCard.jsx';

export function Component() {
  const [page, setPage] = usePageParam();
  const query = useQuery({
    queryKey: keys.courses({ page }),
    queryFn: ({ signal }) => api.listCatalogue({ page }, signal),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader title="Courses" />
      <StateBoundary
        {...query}
        isEmpty={query.data?.meta.total === 0}
        onRetry={query.refetch}
        emptyMessage="No courses available."
      >
        <Stack>
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
            {query.data?.data.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                badge={course.enrolled ? 'enrolled' : null}
              />
            ))}
          </SimpleGrid>
          <Pager meta={query.data?.meta} onPageChange={setPage} />
        </Stack>
      </StateBoundary>
    </>
  );
}
