// SCR-A05.
import { COURSE_STATUS } from '@elearn/shared';
import { Button, Stack, Text } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router';
import { CourseThumbnail } from '../../../components/CourseThumbnail.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { StatusSwitch } from '../../../components/StatusSwitch.jsx';
import { keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';
import { EnrolledStudentsTable } from '../components/EnrolledStudentsTable.jsx';
import { useCourseActions } from '../useCourseActions.js';

export function Component() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const query = useQuery({
    queryKey: keys.adminCourse(courseId),
    queryFn: ({ signal }) => api.getCourse(courseId, signal),
  });
  const course = query.data?.data;
  const actions = useCourseActions({ onDeleted: () => navigate('/admin/courses') });

  return (
    <StateBoundary {...query} onRetry={query.refetch}>
      {course && (
        <Stack gap="xl">
          <div>
            <PageHeader
              title={course.title}
              back={{ to: '/admin/courses', label: 'Back to courses' }}
            >
              <StatusSwitch
                name={course.title}
                checked={course.status === COURSE_STATUS.ENABLED}
                onLabel="Enabled"
                offLabel="Disabled"
                pending={actions.pendingId === course.id}
                onChange={(enabled) => actions.setStatus(course, enabled)}
              />
              <Button variant="default" component={Link} to={`/admin/courses/${course.id}/edit`}>
                Edit
              </Button>
              <Button
                color="red"
                variant="light"
                loading={actions.deletingId === course.id}
                onClick={() => actions.confirmDelete(course)}
              >
                Delete
              </Button>
            </PageHeader>
            <Stack>
              <CourseThumbnail
                src={course.thumbnailUrl}
                title={course.title}
                w="min(100%, 360px)"
              />
              <Text maw="70ch" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {course.description}
              </Text>
            </Stack>
          </div>
          <EnrolledStudentsTable courseId={course.id} />
        </Stack>
      )}
    </StateBoundary>
  );
}
