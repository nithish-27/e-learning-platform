// SCR-A04.
import { ERROR_CODES } from '@elearn/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../components/StateBoundary.jsx';
import { errorMessage, notifyError, notifySuccess, notifyWarning } from '../../../lib/errors.js';
import { invalidate, keys } from '../../../lib/queryKeys.js';
import * as api from '../api.js';
import { CourseForm } from '../components/CourseForm.jsx';

export function Component() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: keys.adminCourse(courseId),
    queryFn: ({ signal }) => api.getCourse(courseId, signal),
  });
  // The form keeps its first values, so wait for the refetch on mount: a cached copy can be
  // out of date (for example after the status was changed in the course list).
  const course = query.isFetchedAfterMount ? query.data?.data : undefined;
  const detail = `/admin/courses/${courseId}`;

  const save = async (values, file, allowLeave) => {
    await api.updateCourse(courseId, values);
    try {
      if (file) await api.uploadThumbnail(courseId, file);
      notifySuccess('Course saved.');
    } catch (error) {
      notifyWarning(`Course saved. Image not uploaded: ${errorMessage(error)}`);
    }
    allowLeave();
    navigate(detail);
    invalidate(queryClient, 'course');
  };

  // Deleted by someone else while editing (IX-19).
  const onError = (error, allowLeave) => {
    if (error.code !== ERROR_CODES.NOT_FOUND) return;
    notifyError('This course no longer exists.');
    allowLeave();
    navigate('/admin/courses');
    invalidate(queryClient, 'course');
  };

  return (
    <>
      <PageHeader title="Edit course" back={{ to: detail, label: 'Back to course' }} />
      <StateBoundary
        {...query}
        isPending={query.isPending || (!course && !query.isError)}
        onRetry={query.refetch}
      >
        {course && (
          <CourseForm
            key={course.id}
            course={course}
            onSubmit={save}
            onError={onError}
            cancelTo={detail}
          />
        )}
      </StateBoundary>
    </>
  );
}
