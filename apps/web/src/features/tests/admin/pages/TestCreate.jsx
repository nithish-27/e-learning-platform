// SCR-A07.
import { ERROR_CODES } from '@elearn/shared';
import { Button } from '@mantine/core';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { PageHeader } from '../../../../components/PageHeader.jsx';
import { StateBoundary } from '../../../../components/StateBoundary.jsx';
import { notifySuccess } from '../../../../lib/errors.js';
import { invalidate, keys } from '../../../../lib/queryKeys.js';
import * as api from '../api.js';
import { TestForm } from '../components/TestForm.jsx';

export function Component() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const courses = useQuery({
    queryKey: keys.adminCourses({ pageSize: 100 }),
    queryFn: ({ signal }) => api.listAllCourses(signal),
  });

  const create = async (values) => {
    try {
      const { data } = await api.createTest(values);
      notifySuccess('Test created. Add its questions.');
      invalidate(queryClient, 'test');
      navigate(`/admin/tests/${data.id}/questions`);
    } catch (error) {
      // The course was deleted meanwhile: reload the selector (IX-24).
      if (error.code === ERROR_CODES.NOT_FOUND) courses.refetch();
      throw error;
    }
  };

  return (
    <>
      <PageHeader title="New test" back={{ to: '/admin/tests', label: 'Back to tests' }} />
      <StateBoundary
        {...courses}
        isEmpty={courses.data?.data.length === 0}
        onRetry={courses.refetch}
        emptyMessage="Create a course first."
        emptyAction={
          <Button component={Link} to="/admin/courses/new">
            New course
          </Button>
        }
      >
        <TestForm
          courses={courses.data?.data ?? []}
          onSubmit={create}
          submitLabel="Create and add questions"
          cancelTo="/admin/tests"
        />
      </StateBoundary>
    </>
  );
}
