// SCR-S01.
import { Anchor, Button, Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { DataTable } from '../../../components/DataTable.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { ProgressBar } from '../../../components/ProgressBar.jsx';
import { StatCard } from '../../../components/StatCard.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { StatusBadge } from '../../../components/StatusBadge.jsx';
import { useAuth } from '../../../hooks/useAuth.js';
import { formatDate } from '../../../lib/format.js';
import { keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';

export function Component() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: keys.studentDashboard,
    queryFn: ({ signal }) => api.getDashboard(signal),
  });
  const data = query.data?.data;

  return (
    <>
      <PageHeader title={`Hello, ${user.name}`}>
        <Button component={Link} to="/student/courses">
          Browse courses
        </Button>
        <Button variant="default" component={Link} to="/student/tests">
          View tests
        </Button>
      </PageHeader>
      <StateBoundary
        {...query}
        // A new student has nothing to summarise.
        isEmpty={data && !data.enrolledCount && !data.completedTests}
        onRetry={query.refetch}
        emptyMessage="Start by browsing courses."
        emptyAction={
          <Button component={Link} to="/student/courses">
            Browse courses
          </Button>
        }
      >
        {data && (
          <Stack gap="xl">
            <SimpleGrid cols={{ base: 1, xs: 2 }}>
              <StatCard label="Enrolled courses" value={data.enrolledCount} />
              <StatCard label="Completed tests" value={data.completedTests} />
            </SimpleGrid>
            <Stack>
              <Title order={2} size="h3">
                Course progress
              </Title>
              {data.courses.map((course) => (
                <Paper key={course.id} withBorder p="md">
                  <Group justify="space-between" mb="xs" wrap="nowrap">
                    <Anchor
                      component={Link}
                      to={`/student/courses/${course.id}`}
                      fw={600}
                      style={{ overflowWrap: 'anywhere', minWidth: 0 }}
                    >
                      {course.title}
                    </Anchor>
                    {!course.available && <StatusBadge status="unavailable" />}
                  </Group>
                  <ProgressBar progress={course.progress} label={course.title} />
                </Paper>
              ))}
            </Stack>
            <Stack>
              <Title order={2} size="h3">
                Latest results
              </Title>
              {data.latestResults.length === 0 ? (
                <Text c="dimmed">No results yet.</Text>
              ) : (
                <DataTable
                  stack
                  label="Latest results"
                  rowKey="attemptId"
                  rows={data.latestResults}
                  columns={[
                    {
                      key: 'testTitle',
                      label: 'Test',
                      render: (r) => (
                        <Anchor component={Link} to={`/student/results/${r.attemptId}`} size="sm">
                          {r.testTitle}
                        </Anchor>
                      ),
                    },
                    { key: 'courseTitle', label: 'Course' },
                    {
                      key: 'score',
                      label: 'Score',
                      render: (r) => `${r.score} / ${r.totalQuestions}`,
                    },
                    { key: 'date', label: 'Date', render: (r) => formatDate(r.finishedAt) },
                  ]}
                />
              )}
            </Stack>
          </Stack>
        )}
      </StateBoundary>
    </>
  );
}
