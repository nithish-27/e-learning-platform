// SCR-S03. The description is plain text; line breaks are kept.
import { Button } from '../../../components/ui/Button.jsx';
import { Alert } from '../../../components/ui/feedback.jsx';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { CourseThumbnail } from '../../../components/CourseThumbnail.jsx';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { ProgressBar } from '../../../components/ProgressBar.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { StatusBadge } from '../../../components/StatusBadge.jsx';
import { SectionCard } from '../../../components/Summary.jsx';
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
        <div className="max-w-5xl">
          <PageHeader
            title={course.title}
            back={{ to: '/student/courses', label: 'Back to courses' }}
          />
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="flex flex-col gap-5">
              <CourseThumbnail src={course.thumbnailUrl} title={course.title} />
              {!course.available && (
                <Alert tone="warning">
                  This course is unavailable at the moment. New tests cannot be started.
                </Alert>
              )}
              <SectionCard title="About this course" className="p-5 sm:p-6">
                <p className="prose-plain max-w-[70ch] leading-relaxed">{course.description}</p>
              </SectionCard>
            </div>
            <aside className="surface flex flex-col gap-4 p-5 lg:sticky lg:top-6">
              {course.progress && <ProgressBar progress={course.progress} label={course.title} />}
              {course.enrolled ? (
                <>
                  <div>
                    <StatusBadge status="enrolled" />
                  </div>
                  <Button to="/student/tests">View tests</Button>
                </>
              ) : (
                <EnrollButton courseId={course.id} />
              )}
            </aside>
          </div>
        </div>
      )}
    </StateBoundary>
  );
}
