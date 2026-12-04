// SCR-S04.
import { Box, Button, SimpleGrid, Stack } from '@mantine/core';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Pager } from '../../../components/DataTable.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { ProgressBar } from '../../../components/ProgressBar.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { usePageParam } from '../../../hooks/usePageParam.js';
import { keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';
import { CourseCard } from '../components/CourseCard.jsx';

export function Component() {
  const [page, setPage] = usePageParam();
  const query = useQuery({
    queryKey: keys.myCourses({ page }),
    queryFn: ({ signal }) => api.listMyCourses({ page }, signal),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader title="My courses" />
      <StateBoundary
        {...query}
        isEmpty={query.data?.meta.total === 0}
        onRetry={query.refetch}
        emptyMessage="Not enrolled yet."
        emptyAction={
          <Button component={Link} to="/student/courses">
            Browse courses
          </Button>
        }
      >
        <Stack>
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
            {query.data?.data.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                badge={course.available ? null : 'unavailable'}
              >
                <Box mt="sm">
                  <ProgressBar progress={course.progress} label={course.title} />
                </Box>
              </CourseCard>
            ))}
          </SimpleGrid>
          <Pager meta={query.data?.meta} onPageChange={setPage} />
        </Stack>
      </StateBoundary>
    </>
  );
}
