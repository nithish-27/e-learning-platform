// SCR-A03. Create first, then upload: a failed upload keeps the course (IX-17).
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { PageHeader } from '../../../components/PageHeader.jsx';
import { errorMessage, notifySuccess, notifyWarning } from '../../../lib/errors.js';
import { invalidate } from '../../../lib/queryKeys.js';
import * as api from '../api.js';
import { CourseForm } from '../components/CourseForm.jsx';

export function Component() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const save = async (values, file, allowLeave) => {
    const { data } = await api.createCourse(values);
    try {
      if (file) await api.uploadThumbnail(data.id, file);
      notifySuccess('Course created.');
    } catch (error) {
      notifyWarning(
        `Course saved. Image not uploaded: ${errorMessage(error)} Edit the course to try again.`,
      );
    }
    invalidate(queryClient, 'course');
    allowLeave();
    navigate(`/admin/courses/${data.id}`);
  };

  return (
    <>
      <PageHeader title="New course" back={{ to: '/admin/courses', label: 'Back to courses' }} />
      <CourseForm onSubmit={save} cancelTo="/admin/courses" />
    </>
  );
}
