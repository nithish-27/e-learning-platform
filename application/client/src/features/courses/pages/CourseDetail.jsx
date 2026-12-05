// SCR-A05.
import { Button } from '../../../components/ui/Button.jsx';
import { COURSE_STATUS } from '@elearn/shared';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { CourseThumbnail } from '../../../components/CourseThumbnail.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { StatusSwitch } from '../../../components/StatusSwitch.jsx';
import { SectionCard } from '../../../components/Summary.jsx';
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
        <div className="flex flex-col gap-8">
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
              <Button variant="edit" to={`/admin/courses/${course.id}/edit`}>
                Edit
              </Button>
              <Button
                variant="danger-soft"
                loading={actions.deletingId === course.id}
                onClick={() => actions.confirmDelete(course)}
              >
                Delete
              </Button>
            </PageHeader>
            <SectionCard title="Course details" className="flex flex-col gap-5 p-5 lg:flex-row">
              <CourseThumbnail
                src={course.thumbnailUrl}
                title={course.title}
                className="rounded-field w-full max-w-sm self-start"
              />
              <p className="prose-plain max-w-[70ch] leading-relaxed">{course.description}</p>
            </SectionCard>
          </div>
          <EnrolledStudentsTable courseId={course.id} />
        </div>
      )}
    </StateBoundary>
  );
}
