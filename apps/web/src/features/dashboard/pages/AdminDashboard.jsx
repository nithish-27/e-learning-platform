// SCR-A01. Recent rows are not links: the admin has no student or attempt page (IX-34).
import { Button, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { DataTable } from '../../../components/DataTable.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { StatCard } from '../../../components/StatCard.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { formatDate } from '../../../lib/format.js';
import { keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';

const newCourse = (
  <Button component={Link} to="/admin/courses/new" w="fit-content">
    New course
  </Button>
);

function Recent({ title, columns, rows, rowKey }) {
  return (
    <Stack>
      <Title order={2} size="h3">
        {title}
      </Title>
      {rows.length === 0 ? (
        <Text c="dimmed">No activity yet.</Text>
      ) : (
        <DataTable label={title} columns={columns} rows={rows} rowKey={rowKey} />
      )}
    </Stack>
  );
}

export function Component() {
  const query = useQuery({
    queryKey: keys.adminStats,
    queryFn: ({ signal }) => api.getStats(signal),
  });
  const stats = query.data?.data;

  return (
    <>
      <PageHeader title="Dashboard" />
      <StateBoundary {...query} onRetry={query.refetch}>
        {stats && (
          <Stack gap="xl">
            <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }}>
              <StatCard label="Students" value={stats.totals.students} />
              <StatCard label="Courses" value={stats.totals.courses} />
              <StatCard label="Tests" value={stats.totals.tests} />
              <StatCard label="Attempts" value={stats.totals.attempts} />
            </SimpleGrid>
            {!stats.recentEnrollments.length && !stats.recentSubmissions.length && newCourse}
            <Recent
              title="Recent enrollments"
              rows={stats.recentEnrollments}
              rowKey={(r) => `${r.studentName}-${r.courseTitle}-${r.enrolledAt}`}
              columns={[
                { key: 'studentName', label: 'Student' },
                { key: 'courseTitle', label: 'Course' },
                { key: 'enrolledAt', label: 'Date', render: (r) => formatDate(r.enrolledAt) },
              ]}
            />
            <Recent
              title="Recent submissions"
              rows={stats.recentSubmissions}
              rowKey={(r) => `${r.studentName}-${r.testTitle}-${r.submittedAt}`}
              columns={[
                { key: 'studentName', label: 'Student' },
                { key: 'testTitle', label: 'Test' },
                { key: 'score', label: 'Score', render: (r) => `${r.score} / ${r.totalQuestions}` },
                { key: 'submittedAt', label: 'Date', render: (r) => formatDate(r.submittedAt) },
              ]}
            />
          </Stack>
        )}
      </StateBoundary>
    </>
  );
}
