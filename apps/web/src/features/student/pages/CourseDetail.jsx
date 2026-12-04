// SCR-S03. The description is plain text; line breaks are kept.
import { Alert, Button, Group, Stack, Text } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { CourseThumbnail } from '../../../components/CourseThumbnail.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { ProgressBar } from '../../../components/ProgressBar.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { StatusBadge } from '../../../components/StatusBadge.jsx';
import { keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';
import { EnrollButton } from '../components/EnrollButton.jsx';

export function Component() {
  const { courseId } = useParams();
  const query = useQuery({
    queryKey: keys.course(courseId),
    queryFn: ({ signal }) => api.getCourse(courseId, signal),
  });
  const course = query.data?.data;

  return (
    <StateBoundary {...query} onRetry={query.refetch}>
      {course && (
        <Stack maw={720}>
          <PageHeader
            title={course.title}
            back={{ to: '/student/courses', label: 'Back to courses' }}
          />
          <CourseThumbnail src={course.thumbnailUrl} title={course.title} />
          {!course.available && (
            <Alert color="yellow">
              This course is unavailable at the moment. New tests cannot be started.
            </Alert>
          )}
          <Text maw="70ch" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {course.description}
          </Text>
          {course.progress && <ProgressBar progress={course.progress} label={course.title} />}
          <Group>
            {course.enrolled ? (
              <>
                <StatusBadge status="enrolled" />
                <Button component={Link} to="/student/tests">
                  View tests
                </Button>
              </>
            ) : (
              <EnrollButton courseId={course.id} />
            )}
          </Group>
        </Stack>
      )}
    </StateBoundary>
  );
}
