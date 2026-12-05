// Create and edit modes. The page supplies the request as onSubmit(values, file).
import { Button } from '../../../components/ui/Button.jsx';
import { Select, Textarea, TextInput } from '../../../components/ui/fields.jsx';
import { COURSE_STATUS, courseSchema } from '@elearn/shared';
import { useForm } from '@mantine/form';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { confirmDialog } from '../../../components/dialogStore.js';
import { FormErrorBanner } from '../../../components/FormErrorBanner.jsx';
import { SubmitButton } from '../../../components/SubmitButton.jsx';
import { useUnsavedChanges } from '../../../hooks/useUnsavedChanges.js';
import { applyFormError, fieldErrors, focusFirstError } from '../../../lib/errors.js';
import { DISABLE_EFFECT } from '../useCourseActions.js';
import { ImageUpload } from './ImageUpload.jsx';

const EMPTY = { title: '', description: '', status: COURSE_STATUS.DISABLED };

export function CourseForm({ course, onSubmit, onError, cancelTo }) {
  const initialValues = course
    ? { title: course.title, description: course.description, status: course.status }
    : EMPTY;
  const [file, setFile] = useState(null);
  const [banner, setBanner] = useState(null);
  const form = useForm({ initialValues, validate: (v) => fieldErrors(courseSchema, v) });
  const dirty = form.isDirty() || Boolean(file);
  const { allowLeave } = useUnsavedChanges(dirty);

  const mutation = useMutation({
    mutationFn: (values) => onSubmit(values, file, allowLeave),
    onError: (error) => {
      setBanner(applyFormError(form, error));
      onError?.(error, allowLeave);
    },
  });

  const submit = form.onSubmit((values) => {
    setBanner(null);
    const disabling =
      course?.status === COURSE_STATUS.ENABLED && values.status === COURSE_STATUS.DISABLED;
    if (!disabling) return mutation.mutate(values);
    return confirmDialog({
      title: `Disable "${course.title}"?`,
      message: DISABLE_EFFECT,
      confirmLabel: 'Disable course',
      onConfirm: () => mutation.mutate(values),
    });
  }, focusFirstError);

  return (
    <form noValidate onSubmit={submit}>
      <div className="surface flex max-w-2xl flex-col gap-5 p-5 sm:p-6">
        <FormErrorBanner message={banner} />
        <TextInput
          label="Title"
          description="3 to 120 characters."
          required
          {...form.getInputProps('title')}
        />
        <div className="flex flex-col gap-1">
          <Textarea label="Description" required rows={5} {...form.getInputProps('description')} />
          <p className="text-muted text-right text-xs tabular-nums">
            {form.values.description.length} / 5000
          </p>
        </div>
        <Select
          label="Status"
          description="Students see enabled courses only."
          data={[
            { value: COURSE_STATUS.DISABLED, label: 'Disabled' },
            { value: COURSE_STATUS.ENABLED, label: 'Enabled' },
          ]}
          {...form.getInputProps('status')}
        />
        <ImageUpload
          file={file}
          onChange={setFile}
          currentUrl={course?.thumbnailUrl}
          title={course?.title}
        />
        <div className="border-base-300 flex gap-2 border-t pt-5">
          <SubmitButton pending={mutation.isPending} disabled={Boolean(course) && !dirty}>
            Save
          </SubmitButton>
          <Button variant="secondary" to={cancelTo}>
            Cancel
          </Button>
        </div>
      </div>
    </form>
  );
}
